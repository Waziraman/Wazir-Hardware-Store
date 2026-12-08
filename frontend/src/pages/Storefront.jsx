import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown, ArrowRight, BadgeCheck, Hammer, Mail, Menu, MessageCircle,
  PaintBucket, Phone, ShieldCheck, ShoppingBasket, X,
} from "lucide-react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../services/api";
import { storeContact, whatsappLink } from "../constants/store";

const categories = [
  { name: "Steel sheets & roofing", image: "/images/steel-roofing.svg", description: "Roofing sheets, ridges and fittings", keywords: ["steel", "sheet", "roof", "roofing", "iron"] },
  { name: "Cement & masonry", image: "/images/cement-bags.svg", description: "Cement and everyday building supplies", keywords: ["cement", "masonry", "brick", "sand", "block"] },
  { name: "Paints & colours", image: "/images/paint-cans.svg", description: "Paint, colour and finishing essentials", keywords: ["paint", "colour", "color", "primer"] },
  { name: "Nails & fasteners", image: "/images/nails-fasteners.svg", description: "Nails, screws, bolts and fixings", keywords: ["nail", "fastener", "screw", "bolt"] },
  { name: "Tools & hardware", image: "/images/hand-tools.svg", description: "Hammers, pliers and useful hand tools", keywords: ["tool", "hammer", "plier", "palayi", "hardware"] },
];

const productImage = (categoryName = "") => {
  const categoryText = (categoryName || "").toLowerCase();
  const category = categories.find((item) => item.keywords.some((keyword) => categoryText.includes(keyword)));
  return category?.image || "/images/hand-tools.svg";
};

const formatPrice = (value) => new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  maximumFractionDigits: 2,
}).format(Number(value));

export default function Storefront() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    api.get("/store/products")
      .then(({ data }) => { if (active) setProducts(data); })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const visibleProducts = useMemo(() => {
    if (!selectedCategory) return products;
    const category = categories.find((item) => item.name === selectedCategory);
    if (!category) return products;
    return products.filter((product) => category.keywords.some((word) => (product.category_name || "").toLowerCase().includes(word)));
  }, [products, selectedCategory]);

  const catalogMessage = (product) =>
    `Assalam-o-Alaikum, I am interested in ${product.name} (${formatPrice(product.price)} per ${product.unit}). Is it available?`;

  return (
    <div className="storefront">
      <header className="store-header">
        <Link className="store-brand" to="/" aria-label="Wazir Hardware Store home">
          <span className="store-brand-mark"><Hammer size={21} /></span>
          <span><strong>Wazir Hardware<span>.</span></strong><small>BUILDING MATERIALS &amp; MORE</small></span>
        </Link>
        <button className="store-mobile-menu" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Close menu" : "Open menu"}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={`store-nav ${menuOpen ? "store-nav-open" : ""}`} aria-label="Store navigation">
          <a href="#materials" onClick={() => setMenuOpen(false)}>Our materials</a>
          <a href="#catalog" onClick={() => setMenuOpen(false)}>Product prices</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          <Link className="store-admin-link" to="/admin">Store management <ArrowRight size={14} /></Link>
        </nav>
      </header>

      <main>
        <section className="store-hero">
          <div className="store-hero-copy">
            <span className="store-eyebrow"><span /> YOUR LOCAL BUILDING-MATERIALS STORE</span>
            <h1>Build a stronger<br />home, <em>together.</em></h1>
            <p>From steel-sheet roofing to cement, paint and everyday hardware, find the essentials for your next build right here at home.</p>
            <div className="store-hero-actions">
              <a className="store-button store-button-primary" href={whatsappLink()} target="_blank" rel="noreferrer">
                <MessageCircle size={18} /> Chat with us on WhatsApp
              </a>
              <a className="store-text-button" href="#catalog">Browse priced products <ArrowDown size={16} /></a>
            </div>
            <div className="store-trust-row">
              <span><BadgeCheck size={16} /> Helpful local service</span>
              <span><ShieldCheck size={16} /> Quality building essentials</span>
            </div>
          </div>
          <div className="store-hero-art">
            <img src="/images/rural-steel-roof-home.svg" alt="Illustration of a rural home with a steel-sheet roof" />
            <div className="hero-art-note"><span className="hero-art-note-icon"><ShoppingBasket size={19} /></span><span><strong>Materials for every build</strong><small>From the roof to the finishing touches</small></span></div>
          </div>
          <div className="hero-sunburst" aria-hidden="true" />
        </section>

        <section className="store-categories store-section" id="materials">
          <div className="store-section-heading">
            <div><span className="store-eyebrow">WHAT ARE YOU BUILDING?</span><h2>Find the right materials</h2><p>Everyday essentials for homes, farms and local projects.</p></div>
            <a href="#catalog" className="store-section-link">See product prices <ArrowRight size={16} /></a>
          </div>
          <div className="store-category-grid">
            {categories.map((category, index) => (
              <button
                type="button"
                key={category.name}
                className={`store-category-card ${selectedCategory === category.name ? "store-category-active" : ""}`}
                onClick={() => { setSelectedCategory((current) => current === category.name ? "" : category.name); document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" }); }}
              >
                <span className={`category-image category-image-${index}`}><img src={category.image} alt="" loading="lazy" /></span>
                <span className="category-card-copy"><strong>{category.name}</strong><small>{category.description}</small></span>
                <ArrowRight className="category-arrow" size={16} />
              </button>
            ))}
          </div>
        </section>

        <section className="store-catalog store-section" id="catalog">
          <div className="store-section-heading catalog-heading">
            <div><span className="store-eyebrow">OUR CURRENT CATALOG</span><h2>Clear prices, by the unit</h2><p>Prices shown are in PKR. Contact us to confirm availability and today's rates.</p></div>
            <a className="store-whatsapp-small" href={whatsappLink("Assalam-o-Alaikum, please share your latest product prices and availability.")} target="_blank" rel="noreferrer"><MessageCircle size={16} /> Ask for today's rates</a>
          </div>
          <div className="catalog-filters" aria-label="Filter products by category">
            <button type="button" className={!selectedCategory ? "catalog-filter-active" : ""} onClick={() => setSelectedCategory("")}>All materials</button>
            {categories.map((category) => <button type="button" key={category.name} className={selectedCategory === category.name ? "catalog-filter-active" : ""} onClick={() => setSelectedCategory((current) => current === category.name ? "" : category.name)}>{category.name}</button>)}
          </div>
          {loading ? <div className="catalog-state"><span className="loading loading-spinner loading-md text-primary" /><span>Loading current products…</span></div>
            : error ? <div className="catalog-state catalog-empty"><div className="catalog-state-icon"><MessageCircle size={22} /></div><strong>We can help with today's prices</strong><span>Our live catalog is temporarily unavailable. Send us a WhatsApp message and we’ll help you.</span><a className="store-button store-button-primary" href={whatsappLink()} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Ask on WhatsApp</a></div>
              : visibleProducts.length ? <div className="store-product-grid">{visibleProducts.map((product) => (
                <article className="store-product-card" key={product.id}>
                  <div className="store-product-image"><img src={productImage(product.category_name)} alt="" loading="lazy" /><span>{product.category_name || "Building materials"}</span></div>
                  <div className="store-product-info">
                    <h3>{product.name}</h3>
                    <p>{product.description || "A dependable choice for your home and building project."}</p>
                    <div className="store-price-row"><strong>{formatPrice(product.price)}</strong><span>per {product.unit}</span></div>
                    <a className="store-product-cta" href={whatsappLink(catalogMessage(product))} target="_blank" rel="noreferrer"><MessageCircle size={16} /> Ask / order on WhatsApp</a>
                  </div>
                </article>
              ))}</div>
                : <div className="catalog-state catalog-empty">
                  <div className="catalog-state-icon"><PaintBucket size={22} /></div>
                  <strong>{selectedCategory ? `No ${selectedCategory.toLowerCase()} listed yet` : "Our product list is being prepared"}</strong>
                  <span>For the latest availability and prices, talk to us directly. We’ll be happy to help you find what you need.</span>
                  <a className="store-button store-button-primary" href={whatsappLink()} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Ask us on WhatsApp</a>
                  <Link className="catalog-admin-hint" to="/admin">Are you the store owner? Add products and prices</Link>
                </div>}
        </section>

        <section className="store-contact" id="contact">
          <div className="contact-copy"><span className="store-eyebrow">HERE TO HELP</span><h2>Planning a build?<br /><em>Let’s talk materials.</em></h2><p>Ask about products, current prices or what you need for your project. We’re just a message away.</p></div>
          <div className="contact-actions">
            <a className="contact-card contact-whatsapp" href={whatsappLink()} target="_blank" rel="noreferrer"><span><MessageCircle size={20} /></span><span><small>CHAT WITH US</small><strong>WhatsApp</strong><em>{storeContact.phoneDisplay}</em></span><ArrowRight size={18} /></a>
            <a className="contact-card contact-email" href={`mailto:${storeContact.email}`}><span><Mail size={20} /></span><span><small>WRITE TO US</small><strong>Email</strong><em>{storeContact.email}</em></span><ArrowRight size={18} /></a>
            <a className="contact-phone-link" href={`tel:+${storeContact.whatsappNumber}`}><Phone size={15} /> Call {storeContact.phoneDisplay}</a>
          </div>
        </section>
      </main>

      <footer className="store-footer">
        <Link className="store-brand store-footer-brand" to="/"><span className="store-brand-mark"><Hammer size={19} /></span><span><strong>Wazir Hardware<span>.</span></strong><small>BUILDING MATERIALS &amp; MORE</small></span></Link>
        <span>Serving local homes, farms and builders with care.</span>
        <a href={`mailto:${storeContact.email}`}>{storeContact.email}</a>
        <Link className="store-footer-admin" to="/admin">Owner sign in <ArrowRight size={14} /></Link>
      </footer>
    </div>
  );
}
