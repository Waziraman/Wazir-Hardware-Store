import { useCallback, useEffect, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import DataTable from "./DataTable";
import ConfirmModal from "./ConfirmModal";

function RecordForm({ config, record, onClose, onSave, saving }) {
  const [values, setValues] = useState({});
  const [options, setOptions] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    setValues(record ? { ...record } : Object.fromEntries(config.fields.map((field) => [field.key, field.default ?? ""])));
  }, [config, record]);
  useEffect(() => {
    let active = true;
    const optionFields = config.fields.filter((field) => field.optionsResource);
    Promise.all(optionFields.map(async (field) => {
      const { data } = await api.get(`/${field.optionsResource}`);
      return [field.key, data];
    })).then((pairs) => { if (active) setOptions(Object.fromEntries(pairs)); })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); });
    return () => { active = false; };
  }, [config]);

  const updateValue = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    const payload = {};
    for (const field of config.fields) {
      const value = values[field.key];
      if (value === "" || value === undefined) {
        if (field.required) { setError(`${field.label} is required.`); return; }
        payload[field.key] = null;
      } else if (field.type === "number") payload[field.key] = Number(value);
      else payload[field.key] = value;
    }
    try { await onSave(payload); }
    catch (saveError) { setError(getErrorMessage(saveError)); }
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="form-modal" role="dialog" aria-modal="true" aria-labelledby="form-title">
        <div className="form-modal-header"><div><span className="eyebrow">{record ? "UPDATE DETAILS" : "NEW RECORD"}</span><h2 id="form-title">{record ? `Edit ${config.singular}` : `Add ${config.singular}`}</h2><p>{record ? "Make changes to this record." : config.formHint}</p></div><button className="modal-close" onClick={onClose} aria-label="Close"><X size={19} /></button></div>
        <form onSubmit={submit}>
          <div className="form-grid">{config.fields.map((field) => <label key={field.key} className={`form-control ${field.wide ? "form-control-wide" : ""}`}>
            <span className="form-label">{field.label}{field.required && <i>*</i>}</span>
            {field.type === "select" ? <select className="input-control" value={values[field.key] ?? ""} onChange={(event) => updateValue(field.key, event.target.value)}>
              <option value="">Select {field.label.toLowerCase()}</option>
              {(field.options || options[field.key] || []).map((option) => typeof option === "string"
                ? <option key={option} value={option}>{option}</option>
                : <option key={option.id} value={option.id}>{option[field.optionLabel || "name"]}</option>)}
            </select> : field.type === "textarea" ? <textarea className="input-control textarea-control" rows="3" placeholder={field.placeholder || ""} value={values[field.key] ?? ""} onChange={(event) => updateValue(field.key, event.target.value)} />
              : <input className="input-control" type={field.type || "text"} min={field.type === "number" ? field.min ?? 0 : undefined} step={field.type === "number" ? field.step ?? "any" : undefined} placeholder={field.placeholder || ""} value={values[field.key] ?? ""} onChange={(event) => updateValue(field.key, event.target.value)} />}
            {field.hint && <small>{field.hint}</small>}
          </label>)}</div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="modal-actions"><button type="button" className="button button-muted" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? "Saving…" : record ? "Save changes" : `Create ${config.singular}`}</button></div>
        </form>
      </section>
    </div>
  );
}

export default function ResourcePage({ config }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [record, setRecord] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteRecord, setDeleteRecord] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try { const { data } = await api.get(`/${config.endpoint}`); setRows(data); }
    catch (error) { setNotice({ type: "error", text: getErrorMessage(error) }); }
    finally { setLoading(false); }
  }, [config.endpoint]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!notice) return undefined; const timer = setTimeout(() => setNotice(null), 4200); return () => clearTimeout(timer); }, [notice]);
  const visibleRows = rows.filter((row) => Object.values(row).some((value) => String(value ?? "").toLowerCase().includes(query.toLowerCase())));
  const save = async (payload) => {
    setBusy(true);
    try {
      if (record) await api.patch(`/${config.endpoint}/${record.id}`, payload);
      else await api.post(`/${config.endpoint}`, payload);
      setNotice({ type: "success", text: `${config.singular} ${record ? "updated" : "created"} successfully.` });
      setFormOpen(false); setRecord(null); await load();
    } finally { setBusy(false); }
  };
  const remove = async () => {
    setBusy(true);
    try {
      await api.delete(`/${config.endpoint}/${deleteRecord.id}`);
      setNotice({ type: "success", text: `${config.singular} deleted successfully.` });
      setDeleteRecord(null); await load();
    } catch (error) { setNotice({ type: "error", text: getErrorMessage(error) }); setDeleteRecord(null); }
    finally { setBusy(false); }
  };
  const openNew = () => { setRecord(null); setFormOpen(true); };
  const openEdit = (selected) => { setRecord(selected); setFormOpen(true); };

  return (
    <div className="page-content">
      <div className="page-heading"><div><span className="eyebrow">{config.kicker}</span><h1>{config.title}</h1><p>{config.description}</p></div><button className="button button-primary" onClick={openNew}><Plus size={17} />Add {config.singular}</button></div>
      <div className="content-card">
        <div className="card-toolbar"><div><h2>{config.tableTitle || `All ${config.title}`}</h2><span>{rows.length} {rows.length === 1 ? config.singular.toLowerCase() : config.plural.toLowerCase()}</span></div><label className="search-box"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${config.plural.toLowerCase()}…`} aria-label={`Search ${config.plural}`} />{query && <button onClick={() => setQuery("")} aria-label="Clear search"><X size={14} /></button>}</label></div>
        <DataTable columns={config.columns} rows={visibleRows} onEdit={openEdit} onDelete={setDeleteRecord} loading={loading} emptyTitle={query ? "No matching records" : `No ${config.plural.toLowerCase()} yet`} emptyDescription={query ? "Try another search." : config.emptyDescription} />
      </div>
      {notice && <div className={`toast-message toast-${notice.type}`} role="status">{notice.text}<button onClick={() => setNotice(null)} aria-label="Dismiss"><X size={16} /></button></div>}
      {formOpen && <RecordForm config={config} record={record} onClose={() => setFormOpen(false)} onSave={save} saving={busy} />}
      <ConfirmModal record={deleteRecord} label={config.singular} onCancel={() => setDeleteRecord(null)} onConfirm={remove} busy={busy} />
    </div>
  );
}
