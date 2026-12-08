import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Edit3, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

const formatValue = (value, column, row) => {
  if (value === null || value === undefined || value === "") return <span className="empty-value">—</span>;
  if (column.type === "currency" || ["total", "amount", "price", "cost"].includes(column.key)) {
    const formatted = new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 2 }).format(Number(value));
    return column.perUnit ? `${formatted} / ${row.unit || "piece"}` : formatted;
  }
  if (column.type === "date" || column.key.endsWith("_date")) {
    return new Intl.DateTimeFormat("en", { year: "numeric", month: "short", day: "numeric" }).format(new Date(value));
  }
  if (column.key === "status") return <span className={`status-badge status-${String(value).toLowerCase()}`}>{value}</span>;
  return value;
};

export default function DataTable({ columns, rows, onEdit, onDelete, loading, emptyTitle = "No records yet", emptyDescription = "Create your first record to get started." }) {
  const [sortKey, setSortKey] = useState("");
  const [sortDirection, setSortDirection] = useState("asc");
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const sortedRows = useMemo(() => {
    if (!sortKey) return rows;
    return [...rows].sort((a, b) => {
      const left = a[sortKey] ?? "";
      const right = b[sortKey] ?? "";
      const result = typeof left === "number" && typeof right === "number"
        ? left - right
        : String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: "base" });
      return result * (sortDirection === "asc" ? 1 : -1);
    });
  }, [rows, sortKey, sortDirection]);
  const pageCount = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleRows = sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const sortBy = (key) => {
    if (sortKey === key) setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDirection("asc"); }
    setPage(1);
  };

  return (
    <div className="table-wrap">
      {loading ? <div className="table-state"><span className="loading loading-spinner loading-md text-primary" /><span>Loading your records…</span></div>
        : rows.length === 0 ? <div className="table-state"><div className="empty-icon"><span>0</span></div><strong>{emptyTitle}</strong><span>{emptyDescription}</span></div>
          : <>
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr>{columns.map((column) => <th key={column.key}>
                  <button className="sort-button" onClick={() => sortBy(column.key)}>
                    {column.label}
                    {sortKey === column.key ? (sortDirection === "asc" ? <ArrowUp size={13} /> : <ArrowDown size={13} />) : <ArrowUpDown size={13} />}
                  </button>
                </th>)}<th className="actions-heading">ACTIONS</th></tr></thead>
                <tbody>{visibleRows.map((row) => <tr key={row.id}>
                  {columns.map((column) => <td key={column.key}>{column.render ? column.render(row) : formatValue(row[column.key], column, row)}</td>)}
                  <td><div className="row-actions">
                    <button className="icon-button" onClick={() => onEdit(row)} title="Edit record" aria-label="Edit record"><Edit3 size={16} /></button>
                    <button className="icon-button icon-button-danger" onClick={() => onDelete(row)} title="Delete record" aria-label="Delete record"><Trash2 size={16} /></button>
                  </div></td>
                </tr>)}</tbody>
              </table>
            </div>
            <div className="table-footer"><span>Showing {Math.min((currentPage - 1) * pageSize + 1, rows.length)}–{Math.min(currentPage * pageSize, rows.length)} of {rows.length}</span>
              <div className="pagination"><button disabled={currentPage === 1} aria-label="Previous page" onClick={() => setPage(currentPage - 1)}><ChevronLeft size={17} /></button><span>{currentPage} / {pageCount}</span><button disabled={currentPage === pageCount} aria-label="Next page" onClick={() => setPage(currentPage + 1)}><ChevronRight size={17} /></button></div>
            </div>
          </>}
    </div>
  );
}
