import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { Info, Package, Globe, X, Shield, ChevronRight, AlertTriangle, CheckCircle, ChevronDown, RefreshCw, Loader } from "lucide-react";

const FTA_DATA = {
  "CEPA": { label: "CEPA", color: "#1d4ed8", desc: "Comprehensive Economic Partnership Agreement with India" },
  "ECTA": { label: "ECTA", color: "#0369a1", desc: "Economic Cooperation & Trade Agreement with India" },
  "FTA":  { label: "FTA",  color: "#047857", desc: "Free Trade Agreement with India" },
  "PTA":  { label: "PTA",  color: "#b45309", desc: "Preferential Trade Agreement with India" },
  "CECA": { label: "CECA", color: "#0e7490", desc: "Comprehensive Economic Cooperation Agreement with India" },
  "TEPA": { label: "TEPA", color: "#7e22ce", desc: "Trade and Economic Partnership Agreement with India" },
  "ASEAN": { label: "ASEAN FTA", color: "#c2410c", desc: "India-ASEAN Free Trade Agreement" },
  "SAFTA": { label: "SAFTA", color: "#15803d", desc: "South Asian Free Trade Area" },
  "APTA": { label: "APTA", color: "#1d4ed8", desc: "Asia-Pacific Trade Agreement" },
  "MERCOSUR": { label: "MERCOSUR PTA", color: "#b91c1c", desc: "India-MERCOSUR Preferential Trade Agreement" },
  "CECPA": { label: "CECPA", color: "#0f766e", desc: "Comprehensive Economic Cooperation & Partnership Agreement" },
};

const COUNTRIES = [
  { name: "Afghanistan", threshold: 0, fta: ["SAFTA"], note: "SAFTA member — reduced tariffs on select Indian goods. Limited postal services; delivery may be delayed." },
  { name: "Albania", threshold: 22, fta: [], note: null },
  { name: "Algeria", threshold: 0, fta: [], note: "Strict import controls. Some goods require special permits." },
  { name: "Angola", threshold: 0, fta: [], note: null },
  { name: "Argentina", threshold: 400, fta: ["MERCOSUR"], note: "India-MERCOSUR PTA: Preferential tariffs on ~450 Indian product lines. $400 threshold applies to small parcel (pequeño envío) channel only." },
  { name: "Armenia", threshold: 200, fta: [], note: null },
  { name: "Aruba", threshold: 0, fta: [], note: null },
  { name: "Australia", threshold: 660, fta: ["ECTA"], note: "India-Australia ECTA (2022): Zero duty on 98.3% of tariff lines for Indian goods incl. textiles, gems, jewelry, leather & footwear. Threshold is AUD 1,000 (~$660 USD). Strict biosecurity — no food, plants, or animal products." },
  { name: "Austria", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (20%) applies on ALL imports. EU introducing €3 flat customs duty on sub-€150 parcels from July 2026." },
  { name: "Azerbaijan", threshold: 200, fta: [], note: null },
  { name: "Bahrain", threshold: 795, fta: [], note: "Threshold is BHD 300 (~$795 USD) for B2C shipments only. B2B shipments have $0 de minimis. GCC member. India-GCC FTA under negotiation." },
  { name: "Bangladesh", threshold: 0, fta: ["SAFTA", "APTA"], note: "SAFTA member — reduced tariffs on many Indian goods. APTA benefits also apply. High duty on electronics & textiles." },
  { name: "Barbados", threshold: 0, fta: [], note: null },
  { name: "Belarus", threshold: 200, fta: [], note: "Sanctions may affect delivery. Verify serviceability before shipping." },
  { name: "Belgium", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (21%) on ALL imports. India-EU FTA negotiations ongoing." },
  { name: "Benin", threshold: 0, fta: [], note: null },
  { name: "Bermuda", threshold: 0, fta: [], note: "High import duties. Clothing taxed at ~25%." },
  { name: "Bhutan", threshold: 0, fta: ["SAFTA", "FTA"], note: "India-Bhutan FTA: Duty-free access for most Indian goods. One of India's strongest bilateral trade agreements." },
  { name: "Bosnia and Herzegovina", threshold: 50, fta: [], note: null },
  { name: "Botswana", threshold: 0, fta: [], note: null },
  { name: "Brazil", threshold: 50, fta: ["MERCOSUR"], note: "India-MERCOSUR PTA: Preferential tariffs on ~450 product lines. Very high base rates — electronics and luxury goods taxed up to 60%." },
  { name: "Brunei Darussalam", threshold: 0, fta: ["ASEAN"], note: "India-ASEAN FTA: Reduced tariffs on many product categories for Indian exporters." },
  { name: "Bulgaria", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (20%) on ALL imports." },
  { name: "Burkina Faso", threshold: 0, fta: [], note: null },
  { name: "Burundi", threshold: 0, fta: [], note: null },
  { name: "Cambodia", threshold: 50, fta: ["ASEAN"], note: "India-ASEAN FTA: Reduced tariffs on many Indian goods." },
  { name: "Cameroon", threshold: 0, fta: [], note: null },
  { name: "Canada", threshold: 15, fta: [], note: "De minimis is CAD 20 (~$15 USD) for non-CUSMA countries like India. Most shipments attract duty." },
  { name: "Cape Verde", threshold: 0, fta: [], note: null },
  { name: "Cayman Islands", threshold: 0, fta: [], note: null },
  { name: "Chile", threshold: 40, fta: ["PTA"], note: "India-Chile PTA (2007): Preferential tariffs on ~2,800 product lines covering textiles, chemicals, and machinery." },
  { name: "China", threshold: 0, fta: ["APTA"], note: "APTA member — limited preferential tariffs. Commercial e-commerce shipments face $0 de minimis." },
  { name: "Colombia", threshold: 200, fta: [], note: null },
  { name: "Costa Rica", threshold: 0, fta: [], note: null },
  { name: "Cote d'Ivoire", threshold: 0, fta: [], note: null },
  { name: "Croatia", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (25%) on ALL imports." },
  { name: "Cuba", threshold: 0, fta: [], note: "Import restrictions in place. Not all goods accepted." },
  { name: "Curacao", threshold: 0, fta: [], note: null },
  { name: "Cyprus", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (19%) on ALL imports." },
  { name: "Czechia", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (21%) on ALL imports." },
  { name: "Democratic Republic of Congo", threshold: 0, fta: [], note: null },
  { name: "Denmark", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (25%) on ALL imports." },
  { name: "Djibouti", threshold: 0, fta: [], note: null },
  { name: "Dominican Republic", threshold: 200, fta: [], note: null },
  { name: "Ecuador", threshold: 400, fta: [], note: null },
  { name: "Egypt", threshold: 0, fta: [], note: "High duties on electronics and luxury goods." },
  { name: "El Salvador", threshold: 0, fta: [], note: null },
  { name: "Eritrea", threshold: 0, fta: [], note: null },
  { name: "Estonia", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (22%) on ALL imports." },
  { name: "Eswatini", threshold: 0, fta: [], note: null },
  { name: "Ethiopia", threshold: 0, fta: [], note: null },
  { name: "Fiji", threshold: 0, fta: [], note: null },
  { name: "Finland", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (25.5%) on ALL imports." },
  { name: "France", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (20%) on ALL imports. India-EU FTA negotiations ongoing." },
  { name: "Gabon", threshold: 0, fta: [], note: null },
  { name: "Gambia", threshold: 0, fta: [], note: null },
  { name: "Georgia", threshold: 300, fta: [], note: null },
  { name: "Germany", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (19%) on ALL imports. India's largest EU trade partner. India-EU FTA under negotiation." },
  { name: "Ghana", threshold: 0, fta: [], note: "Textiles and electronics may face additional levies." },
  { name: "Gibraltar", threshold: 0, fta: [], note: null },
  { name: "Greece", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (24%) on ALL imports." },
  { name: "Guyana", threshold: 0, fta: [], note: null },
  { name: "Hong Kong", threshold: 0, fta: [], note: "Free port — zero customs duty on virtually all goods." },
  { name: "Hungary", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (27%) on ALL imports — highest in EU." },
  { name: "Iceland", threshold: 65, fta: ["TEPA"], note: "India-EFTA TEPA (2024): Reduced tariffs on Indian goods to Iceland, Switzerland, Norway & Liechtenstein." },
  { name: "Indonesia", threshold: 0, fta: ["ASEAN"], note: "India-ASEAN FTA: Reduced tariffs on many categories. De minimis effectively $0 for standard commercial shipments." },
  { name: "Iran (Islamic Republic)", threshold: 0, fta: [], note: "Sanctions and restrictions may affect delivery." },
  { name: "Iraq", threshold: 0, fta: [], note: null },
  { name: "Ireland", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (23%) on ALL imports." },
  { name: "Israel", threshold: 75, fta: [], note: "India-Israel trade relations strong. FTA discussions explored." },
  { name: "Italy", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (22%) on ALL imports." },
  { name: "Japan", threshold: 64, fta: ["CEPA"], note: "India-Japan CEPA (2011): Zero/reduced duty on ~90% of bilateral trade. Threshold is ¥10,000 (~$64 USD). Leather, footwear & knitted apparel excluded (taxed from $0). Japan planning to abolish de minimis by late 2026." },
  { name: "Jersey", threshold: 170, fta: [], note: "British Crown Dependency. Threshold similar to UK (~£135)." },
  { name: "Jordan", threshold: 0, fta: [], note: "High duties. Electronics may face 30%+ charges." },
  { name: "Kazakhstan", threshold: 200, fta: [], note: null },
  { name: "Kenya", threshold: 0, fta: [], note: "Electronics and clothing attract high duty." },
  { name: "Kiribati", threshold: 0, fta: [], note: null },
  { name: "Korea (Republic)", threshold: 150, fta: ["CEPA"], note: "India-Korea CEPA (2010): Reduced duties on Indian textiles, auto parts, chemicals, and seafood." },
  { name: "Kuwait", threshold: 0, fta: [], note: "GCC member. India-GCC FTA under negotiation." },
  { name: "Kyrgyzstan", threshold: 200, fta: [], note: null },
  { name: "Laos", threshold: 50, fta: ["ASEAN"], note: "India-ASEAN FTA: Preferential tariffs on many Indian goods." },
  { name: "Latvia", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (21%) on ALL imports." },
  { name: "Liberia", threshold: 0, fta: [], note: null },
  { name: "Liechtenstein", threshold: 0, fta: ["TEPA"], note: "India-EFTA TEPA (2024): Reduced tariffs for Indian goods. Follows Swiss customs." },
  { name: "Lithuania", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (21%) on ALL imports." },
  { name: "Luxembourg", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (17%) on ALL imports — lowest in EU." },
  { name: "Macao (China)", threshold: 0, fta: [], note: "Free port — zero customs duty on virtually all goods." },
  { name: "Malawi", threshold: 0, fta: [], note: null },
  { name: "Malaysia", threshold: 105, fta: ["ASEAN", "CECA"], note: "India-Malaysia CECA (2011): Zero/reduced duty on palm oil, electronics, textiles & more. Threshold is MYR 500 (~$105 USD)." },
  { name: "Maldives", threshold: 0, fta: ["SAFTA"], note: "SAFTA member — preferential tariffs on Indian goods." },
  { name: "Mali", threshold: 0, fta: [], note: null },
  { name: "Malta", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (18%) on ALL imports." },
  { name: "Mauritius", threshold: 0, fta: ["CECPA"], note: "India-Mauritius CECPA (2021): Zero duty on many Indian goods including textiles, food products, and jewelry." },
  { name: "Mexico", threshold: 0, fta: [], note: "De minimis eliminated January 2025. All courier/postal imports now subject to duty." },
  { name: "Moldova", threshold: 200, fta: [], note: null },
  { name: "Mongolia", threshold: 200, fta: [], note: null },
  { name: "Montenegro", threshold: 50, fta: [], note: null },
  { name: "Morocco", threshold: 0, fta: [], note: "Very high duties. Textiles may attract 40%+." },
  { name: "Mozambique", threshold: 0, fta: [], note: null },
  { name: "Myanmar", threshold: 0, fta: ["ASEAN"], note: "India-ASEAN FTA: Some preferential tariffs. Verify serviceability." },
  { name: "Namibia", threshold: 0, fta: [], note: null },
  { name: "Nauru", threshold: 0, fta: [], note: null },
  { name: "Nepal", threshold: 0, fta: ["SAFTA", "FTA"], note: "India-Nepal Treaty of Trade: Most Indian goods enter duty-free or at very low rates." },
  { name: "Netherlands", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (21%) on ALL imports. Major re-export hub." },
  { name: "New Zealand", threshold: 600, fta: [], note: "Threshold is NZD 1,000 (~$600 USD). Strict biosecurity — no food, plants, or animal products." },
  { name: "Niger", threshold: 0, fta: [], note: null },
  { name: "Nigeria", threshold: 0, fta: [], note: "Electronics and textiles face stricter customs checks." },
  { name: "North Macedonia", threshold: 100, fta: [], note: null },
  { name: "Norway", threshold: 32, fta: ["TEPA"], note: "India-EFTA TEPA (2024): Reduced tariffs on Indian goods. Threshold is NOK 350 (~$32 USD)." },
  { name: "Oman", threshold: 0, fta: [], note: "GCC member. India-GCC FTA under negotiation." },
  { name: "Pakistan", threshold: 0, fta: ["SAFTA"], note: "SAFTA member (limited implementation). Trade relations subject to political conditions." },
  { name: "Panama (Republic)", threshold: 0, fta: [], note: null },
  { name: "Papua New Guinea", threshold: 0, fta: [], note: null },
  { name: "Paraguay", threshold: 0, fta: ["MERCOSUR"], note: "India-MERCOSUR PTA: Preferential tariffs on select product lines." },
  { name: "Philippines", threshold: 175, fta: ["ASEAN"], note: "India-ASEAN FTA: Reduced tariffs on many categories. Threshold is PHP 10,000 (~$175 USD)." },
  { name: "Poland", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (23%) on ALL imports." },
  { name: "Portugal", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (23%) on ALL imports." },
  { name: "Qatar", threshold: 0, fta: [], note: "GCC member. India-GCC FTA under negotiation." },
  { name: "Romania", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (19%) on ALL imports." },
  { name: "Russian Federation", threshold: 200, fta: [], note: "Sanctions may affect delivery. Verify serviceability." },
  { name: "Rwanda", threshold: 0, fta: [], note: null },
  { name: "Saudi Arabia", threshold: 266, fta: [], note: "Threshold is SAR 1,000 (~$266 USD). 15% VAT applies. GCC member. India-GCC FTA under negotiation." },
  { name: "Senegal", threshold: 0, fta: [], note: null },
  { name: "Serbia", threshold: 50, fta: [], note: null },
  { name: "Sierra Leone", threshold: 0, fta: [], note: null },
  { name: "Singapore", threshold: 300, fta: ["ASEAN", "CECA"], note: "India-Singapore CECA (2005): Zero customs duty on virtually all goods. Threshold is SGD 400 (~$300 USD) for GST exemption. 9% GST applies above threshold." },
  { name: "Slovakia", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (20%) on ALL imports." },
  { name: "Slovenia", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (22%) on ALL imports." },
  { name: "Solomon Islands", threshold: 0, fta: [], note: null },
  { name: "South Africa", threshold: 25, fta: [], note: "Threshold is ZAR 500 (~$25 USD). Very low — most parcels attract duty." },
  { name: "Spain", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (21%) on ALL imports. Canary Islands have separate duties." },
  { name: "Sri Lanka", threshold: 0, fta: ["SAFTA", "FTA"], note: "India-Sri Lanka FTA (2000): Zero duty on ~5,000 Indian product lines including textiles, spices, machinery & plastics." },
  { name: "Sudan", threshold: 0, fta: [], note: null },
  { name: "Sweden", threshold: 160, fta: [], note: "EU member. Threshold is €150 (~$160 USD). VAT (25%) on ALL imports." },
  { name: "Switzerland", threshold: 0, fta: ["TEPA"], note: "India-EFTA TEPA (2024): Tariff reductions for Indian exports incl. textiles, pharma & chemicals. Duties waived only if calculated tax < 5 CHF — effectively $0 threshold." },
  { name: "Taiwan", threshold: 50, fta: [], note: null },
  { name: "Tajikistan", threshold: 200, fta: [], note: null },
  { name: "Tanzania", threshold: 0, fta: [], note: null },
  { name: "Thailand", threshold: 0, fta: ["ASEAN"], note: "India-ASEAN FTA + India-Thailand EHS: Reduced tariffs on ~82 product lines. De minimis (1,500 THB) eliminated January 1, 2026. All imports now face duty." },
  { name: "Togo", threshold: 0, fta: [], note: null },
  { name: "Tunisia", threshold: 0, fta: [], note: "Very high duties. Most imported goods taxed heavily." },
  { name: "Türkiye", threshold: 0, fta: [], note: "De minimis (€30) removed February 6, 2026. All imports now face duty. Textiles face up to 30%." },
  { name: "Turkmenistan", threshold: 200, fta: [], note: null },
  { name: "Tuvalu", threshold: 0, fta: [], note: null },
  { name: "Uganda", threshold: 0, fta: [], note: null },
  { name: "Ukraine", threshold: 150, fta: [], note: "Verify serviceability before shipping." },
  { name: "United Arab Emirates", threshold: 81, fta: ["CEPA"], note: "India-UAE CEPA (2022): Zero duty on Indian textiles, gems, jewelry, leather, plastics, furniture & more — regardless of value. Threshold is AED 300 (~$81 USD). 5% VAT applies. India's 3rd largest trade partner." },
  { name: "United Kingdom", threshold: 170, fta: ["FTA"], note: "India-UK FTA: Reduced tariffs on Indian goods. Threshold is £135 (~$170 USD). VAT (20%) on ALL imports. UK plans to review this threshold by March 2029." },
  { name: "United States of America", threshold: 0, fta: [], note: "De minimis ($800) formally suspended for all countries, effective August 29, 2025. 10% baseline tariff applies on all imports. Additional tariffs may apply by product category." },
  { name: "Uruguay", threshold: 200, fta: ["MERCOSUR"], note: "India-MERCOSUR PTA: Preferential tariffs on select product lines." },
  { name: "Uzbekistan", threshold: 200, fta: [], note: null },
  { name: "Vietnam", threshold: 0, fta: ["ASEAN"], note: "India-ASEAN FTA: Reduced tariffs on many Indian goods. De minimis (VND 1M / ~$40) eliminated February 18, 2025. All imports now face duty." },
  { name: "Yemen", threshold: 0, fta: [], note: "Limited services. Delivery may be severely delayed." },
  { name: "Zambia", threshold: 0, fta: [], note: null },
  { name: "Zimbabwe", threshold: 0, fta: [], note: "Very high duties on most imported goods." },
];

const POPULAR = [
  { name: "United States of America", short: "USA", flag: "\u{1F1FA}\u{1F1F8}" },
  { name: "United Kingdom", short: "UK", flag: "\u{1F1EC}\u{1F1E7}" },
  { name: "United Arab Emirates", short: "UAE", flag: "\u{1F1E6}\u{1F1EA}" },
  { name: "Australia", short: "Australia", flag: "\u{1F1E6}\u{1F1FA}" },
  { name: "Germany", short: "Germany", flag: "\u{1F1E9}\u{1F1EA}" },
  { name: "Japan", short: "Japan", flag: "\u{1F1EF}\u{1F1F5}" },
  { name: "Singapore", short: "Singapore", flag: "\u{1F1F8}\u{1F1EC}" },
  { name: "Canada", short: "Canada", flag: "\u{1F1E8}\u{1F1E6}" },
  { name: "Saudi Arabia", short: "KSA", flag: "\u{1F1F8}\u{1F1E6}" },
];

const CURRENCIES = [
  { code: "USD", symbol: "$", name: "US Dollar", flag: "\u{1F1FA}\u{1F1F8}" },
  { code: "INR", symbol: "\u20B9", name: "Indian Rupee", flag: "\u{1F1EE}\u{1F1F3}" },
  { code: "EUR", symbol: "\u20AC", name: "Euro", flag: "\u{1F1EA}\u{1F1FA}" },
  { code: "GBP", symbol: "\u00A3", name: "British Pound", flag: "\u{1F1EC}\u{1F1E7}" },
  { code: "AED", symbol: "AED", name: "UAE Dirham", flag: "\u{1F1E6}\u{1F1EA}" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar", flag: "\u{1F1E6}\u{1F1FA}" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar", flag: "\u{1F1E8}\u{1F1E6}" },
  { code: "JPY", symbol: "\u00A5", name: "Japanese Yen", flag: "\u{1F1EF}\u{1F1F5}" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar", flag: "\u{1F1F8}\u{1F1EC}" },
  { code: "SAR", symbol: "SAR", name: "Saudi Riyal", flag: "\u{1F1F8}\u{1F1E6}" },
];

const C = {
  xOrange: "#F5921B",
  xYellow: "#F9B233",
  xBlue: "#1A75BB",
  xNavy: "#1B3A6B",
  ipRed: "#C8102E",
  ipYellow: "#F4C430",
};

export default function App() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [showFta, setShowFta] = useState(false);
  const [showAlert, setShowAlert] = useState(true);
  const [currency, setCurrency] = useState(CURRENCIES[0]);
  const [showCurr, setShowCurr] = useState(false);
  const [rates, setRates] = useState(null);
  const [ratesLoading, setRatesLoading] = useState(false);
  const [ratesError, setRatesError] = useState(false);
  const inputRef = useRef(null);
  const dropRef = useRef(null);
  const valRef = useRef(null);
  const currRef = useRef(null);

  // Fetch exchange rates
  useEffect(() => {
    setRatesLoading(true);
    fetch("https://api.exchangerate-api.com/v4/latest/USD")
      .then(r => r.json())
      .then(d => { setRates(d.rates); setRatesLoading(false); })
      .catch(() => { setRatesError(true); setRatesLoading(false); });
  }, []);

  // Convert input value to USD
  const valueInUSD = useMemo(() => {
    if (!value || isNaN(parseFloat(value))) return null;
    const v = parseFloat(value);
    if (v <= 0) return null;
    if (currency.code === "USD") return v;
    if (!rates || !rates[currency.code]) return v;
    return v / rates[currency.code];
  }, [value, currency, rates]);

  const filtered = useMemo(() => {
    if (!query.trim()) return [];
    return COUNTRIES.filter(c => c.name.toLowerCase().includes(query.toLowerCase())).slice(0, 8);
  }, [query]);

  const result = useMemo(() => {
    if (!selected || valueInUSD === null) return null;
    return { dutyFree: valueInUSD <= selected.threshold, v: valueInUSD, inputVal: parseFloat(value) };
  }, [selected, valueInUSD, value]);

  useEffect(() => {
    const h = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target) && inputRef.current && !inputRef.current.contains(e.target)) setOpen(false);
      if (currRef.current && !currRef.current.contains(e.target)) setShowCurr(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const pick = (c) => { setSelected(c); setQuery(c.name); setOpen(false); setShowFta(false); setTimeout(() => valRef.current?.focus(), 80); };
  const clear = () => { setSelected(null); setQuery(""); setValue(""); setShowFta(false); inputRef.current?.focus(); };
  const ftaCount = useMemo(() => COUNTRIES.filter(c => c.fta?.length > 0).length, []);
  const fmtUSD = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const fmtCurr = (n) => currency.symbol + " " + parseFloat(n).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(180deg, #f8f9fb 0%, #ffffff 50%, #f0f4f8 100%)", fontFamily: "'Inter', -apple-system, system-ui, sans-serif", overflowX: "hidden" }}>

      {/* ══ HEADER ══ */}
      <div style={{ background: `linear-gradient(135deg, ${C.xNavy} 0%, ${C.xBlue} 35%, ${C.xOrange} 100%)`, position: "relative", overflow: "hidden", boxShadow: "0 8px 32px rgba(27, 58, 107, 0.15)" }}>
        <div style={{ position: "absolute", top: "-80px", right: "-60px", width: "280px", height: "280px", borderRadius: "50%", background: `radial-gradient(circle, ${C.xYellow}20, transparent 70%)` }} />
        <div style={{ position: "absolute", bottom: "-50px", left: "-50px", width: "200px", height: "200px", borderRadius: "50%", background: `radial-gradient(circle, ${C.ipRed}15, transparent 70%)` }} />
        <div style={{ position: "absolute", bottom: "5%", right: "5%", width: "150px", height: "150px", borderRadius: "50%", background: `radial-gradient(circle, ${C.xBlue}08, transparent 70%)` }} />

        <div style={{ maxWidth: "100%", margin: "0 auto", padding: "clamp(16px, 5vw, 24px) clamp(16px, 5vw, 32px) clamp(32px, 8vw, 48px)", position: "relative", zIndex: 1 }}>
          {/* Top bar */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "clamp(16px, 4vw, 24px)", flexWrap: "wrap", gap: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "clamp(8px, 2vw, 12px)" }}>
              <div style={{ width: "clamp(32px, 8vw, 42px)", height: "clamp(32px, 8vw, 42px)", borderRadius: "12px", background: "rgba(255,255,255,0.15)", border: "1.5px solid rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 24px rgba(0,0,0,0.1)" }}>
                <Package size="clamp(16px, 4vw, 20px)" color="#fff" strokeWidth={1.5} />
              </div>
              <div>
                <div style={{ fontSize: "clamp(12px, 3vw, 14px)", fontWeight: 800, color: "#fff", letterSpacing: "0.03em" }}>XINDUS</div>
                <div style={{ fontSize: "clamp(7px, 1.8vw, 8px)", fontWeight: 600, color: "rgba(255,255,255,0.6)", letterSpacing: "0.16em", marginTop: "-2px" }}>TRADE NETWORKS</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: "clamp(4px, 2vw, 8px)", flexWrap: "wrap", justifyContent: "flex-end" }}>
              {[`${COUNTRIES.length} Countries`, `${ftaCount} FTA`].map(t => (
                <div key={t} style={{ background: "rgba(255,255,255,0.12)", backdropFilter: "blur(8px)", borderRadius: "20px", padding: "clamp(4px, 1vw, 6px) clamp(8px, 2vw, 12px)", border: "1px solid rgba(255,255,255,0.12)", transition: "all 0.3s ease" }}>
                  <span style={{ color: "rgba(255,255,255,0.9)", fontSize: "clamp(9px, 2vw, 11px)", fontWeight: 700, letterSpacing: "0.05em" }}>{t}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Title block */}
          <div style={{ maxWidth: "85%" }}>
            <h1 style={{ fontSize: "clamp(24px, 7vw, 40px)", fontWeight: 900, color: "#fff", margin: "0 0 clamp(8px, 2vw, 14px)", lineHeight: 1.05, letterSpacing: "-0.02em", textShadow: "0 2px 8px rgba(0,0,0,0.15)" }}>
              Export Duty Calculator
            </h1>
            <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "clamp(12px, 2.5vw, 15px)", margin: 0, lineHeight: 1.6, fontWeight: 400 }}>
              Verify de minimis thresholds & unlock{" "}
              <span style={{ color: C.ipYellow, fontWeight: 800 }}>India Post</span>{" "}
              FTA benefits on shipments worldwide
            </p>
          </div>

          {/* India Post badge */}
          <div style={{ marginTop: "clamp(12px, 3vw, 16px)", display: "inline-flex", alignItems: "center", gap: "8px", background: `linear-gradient(135deg, ${C.ipRed}30, ${C.ipYellow}12)`, border: `1.5px solid rgba(200, 16, 46, 0.35)`, borderRadius: "10px", padding: "clamp(6px, 1.5vw, 8px) clamp(10px, 2vw, 14px)", boxShadow: "0 4px 12px rgba(200, 16, 46, 0.15)" }}>
            <div style={{ width: "8px", height: "8px", borderRadius: "3px", background: C.ipYellow, boxShadow: `0 0 8px ${C.ipYellow}60` }} />
            <span style={{ fontSize: "clamp(8px, 1.8vw, 10px)", fontWeight: 800, color: "#fff", letterSpacing: "0.08em" }}>FOR INDIA POST EXPORTS</span>
          </div>
        </div>
      </div>

      {/* ══ MAIN ══ */}
      <div style={{ maxWidth: "100%", width: "100%", margin: "-clamp(12px, 3vw, 20px) auto 0", padding: "0 clamp(12px, 3vw, 16px) clamp(40px, 8vw, 60px)", position: "relative", zIndex: 2 }}>

        {/* ── INPUT CARD ── */}
        <div style={{ background: "rgba(255,255,255,0.95)", backdropFilter: "blur(8px)", borderRadius: "clamp(14px, 3vw, 24px)", padding: "clamp(18px, 4vw, 28px)", boxShadow: `0 4px 24px ${C.xNavy}12, 0 12px 48px rgba(0,0,0,0.06)`, border: `1px solid rgba(26, 117, 187, 0.08)`, marginBottom: "clamp(12px, 2vw, 16px)", transition: "all 0.3s ease" }}>

          {/* Quick select */}
          <div style={{ marginBottom: "clamp(14px, 3vw, 18px)" }}>
            <p style={{ fontSize: "clamp(9px, 1.8vw, 10px)", fontWeight: 800, color: "#9ca3af", letterSpacing: "0.15em", textTransform: "uppercase", margin: "0 0 clamp(8px, 2vw, 10px)" }}>Popular Destinations</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "clamp(6px, 1.5vw, 8px)" }}>
              {POPULAR.map(p => {
                const c = COUNTRIES.find(x => x.name === p.name);
                const active = selected?.name === p.name;
                const hasFta = c?.fta?.length > 0;
                return (
                  <button key={p.name} onClick={() => c && pick(c)} style={{
                    padding: "clamp(6px, 1.2vw, 8px) clamp(10px, 2vw, 12px)", borderRadius: "10px",
                    border: active ? `2px solid ${C.xBlue}` : "1.5px solid #e8eaef",
                    background: active ? `linear-gradient(135deg, ${C.xBlue}12, ${C.xOrange}08)` : "rgba(255,255,255,0.6)",
                    color: active ? C.xNavy : "#6b7280", fontSize: "clamp(11px, 2vw, 13px)", fontWeight: active ? 700 : 600,
                    cursor: "pointer", transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)", outline: "none",
                    display: "flex", alignItems: "center", gap: "5px", boxShadow: active ? `0 4px 12px ${C.xBlue}18` : "none",
                  }}>
                    <span style={{ fontSize: "clamp(12px, 2.5vw, 14px)" }}>{p.flag}</span>
                    <span>{p.short}</span>
                    {hasFta && <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#10b981", flexShrink: 0, boxShadow: "0 0 6px #10b98145" }} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ height: "1px", background: `linear-gradient(90deg, transparent, ${C.xBlue}15, transparent)`, marginBottom: "clamp(14px, 3vw, 18px)" }} />

          {/* Country input */}
          <div style={{ marginBottom: "clamp(12px, 2.5vw, 16px)", position: "relative" }}>
            <label style={{ display: "block", fontSize: "clamp(9px, 1.8vw, 11px)", fontWeight: 800, color: C.xNavy, marginBottom: "clamp(4px, 1vw, 6px)", letterSpacing: "0.05em", textTransform: "uppercase" }}>Destination Country</label>
            <div style={{ position: "relative" }}>
              <Globe size="clamp(14px, 3vw, 16px)" style={{ position: "absolute", left: "clamp(12px, 2.5vw, 16px)", top: "50%", transform: "translateY(-50%)", color: focused ? C.xBlue : "#bcc3d0", transition: "color 0.25s", pointerEvents: "none" }} />
              <input ref={inputRef} type="text" value={query} placeholder="Search country..." autoComplete="off"
                onFocus={() => { setFocused(true); if (query && !selected) setOpen(true); }}
                onBlur={() => setFocused(false)}
                onChange={(e) => { setQuery(e.target.value); setOpen(true); if (selected && e.target.value !== selected.name) { setSelected(null); setShowFta(false); } }}
                style={{
                  width: "100%", padding: "clamp(10px, 2.2vw, 14px) clamp(38px, 8vw, 44px) clamp(10px, 2.2vw, 14px) clamp(40px, 8vw, 46px)", borderRadius: "12px",
                  border: focused ? `2px solid ${C.xBlue}` : "1.5px solid #dfe3ea",
                  fontSize: "clamp(12px, 2.5vw, 14px)", outline: "none", background: focused ? "rgba(26, 117, 187, 0.02)" : "#fafafa",
                  transition: "all 0.25s", boxSizing: "border-box", color: "#111", fontWeight: 500,
                }}
              />
              {query && <button onClick={clear} style={{ position: "absolute", right: "clamp(12px, 2.5vw, 16px)", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", padding: 0, color: "#aaa", display: "flex", transition: "all 0.2s" }} onMouseEnter={(e) => e.target.style.color = C.xNavy} onMouseLeave={(e) => e.target.style.color = "#aaa"}><X size="clamp(13px, 3vw, 16px)" strokeWidth={2.5} /></button>}
            </div>
            {open && filtered.length > 0 && (
              <div ref={dropRef} style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, background: "rgba(255,255,255,0.98)", backdropFilter: "blur(8px)", borderRadius: "14px", border: "1px solid rgba(26, 117, 187, 0.1)", boxShadow: `0 16px 48px ${C.xNavy}20`, zIndex: 50, overflow: "hidden", maxHeight: "clamp(200px, 60vh, 280px)", overflowY: "auto", animation: "dropDown 0.25s ease" }}>
                {filtered.map((c, i) => (
                  <button key={c.name} onMouseDown={() => pick(c)} style={{
                    display: "flex", width: "100%", textAlign: "left", padding: "clamp(10px, 2vw, 12px) clamp(14px, 3vw, 16px)",
                    background: "#fff", border: "none",
                    borderBottom: i < filtered.length - 1 ? "1px solid #f3f4f6" : "none",
                    cursor: "pointer", fontSize: "clamp(12px, 2.5vw, 13px)", color: "#111", transition: "all 0.15s",
                    alignItems: "center", justifyContent: "space-between", gap: "8px",
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = `${C.xBlue}08`}
                    onMouseLeave={e => e.currentTarget.style.background = "#fff"}>
                    <span style={{ fontWeight: 600, flex: 1 }}>{c.name}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
                      {c.fta?.length > 0 && <span style={{ fontSize: "clamp(8px, 1.5vw, 9px)", fontWeight: 700, color: "#10b981", background: "#f0fdf4", padding: "2px 6px", borderRadius: "4px", whiteSpace: "nowrap" }}>FTA</span>}
                      <span style={{ fontSize: "clamp(10px, 2vw, 11px)", color: "#aaa", fontWeight: 600, whiteSpace: "nowrap" }}>
                        {c.threshold === 0 ? "$0" : `\u2264$${c.threshold}`}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── CURRENCY + VALUE ROW ── */}
          <div style={{ marginBottom: "clamp(14px, 3vw, 18px)" }}>
            <label style={{ display: "block", fontSize: "clamp(9px, 1.8vw, 11px)", fontWeight: 800, color: C.xNavy, marginBottom: "clamp(4px, 1vw, 6px)", letterSpacing: "0.05em", textTransform: "uppercase" }}>Order Value</label>
            <div style={{ display: "flex", gap: "clamp(6px, 1.5vw, 8px)", alignItems: "stretch", flexDirection: "row", flexWrap: "nowrap" }}>
              {/* Currency selector */}
              <div ref={currRef} style={{ position: "relative", flexShrink: 0 }}>
                <button onClick={() => setShowCurr(!showCurr)} style={{
                  height: "100%", padding: "clamp(10px, 2vw, 12px) clamp(10px, 2vw, 12px)", borderRadius: "12px",
                  border: `1.5px solid ${showCurr ? C.xBlue : "#dfe3ea"}`,
                  background: showCurr ? "rgba(26, 117, 187, 0.04)" : "#fafafa",
                  cursor: "pointer", display: "flex", alignItems: "center", gap: "clamp(4px, 1vw, 6px)",
                  transition: "all 0.25s", outline: "none", minWidth: "clamp(80px, 20vw, 100px)", boxShadow: showCurr ? `0 4px 12px ${C.xBlue}12` : "none",
                }}>
                  <span style={{ fontSize: "clamp(14px, 3vw, 16px)" }}>{currency.flag}</span>
                  <span style={{ fontSize: "clamp(12px, 2.2vw, 13px)", fontWeight: 700, color: C.xNavy }}>{currency.code}</span>
                  <ChevronDown size="clamp(11px, 2.2vw, 13px)" color="#9ca3af" style={{ transform: showCurr ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
                </button>
                {showCurr && (
                  <div style={{
                    position: "absolute", top: "calc(100% + 6px)", left: 0, width: "clamp(180px, 50vw, 240px)",
                    background: "rgba(255,255,255,0.98)", backdropFilter: "blur(8px)", borderRadius: "14px", border: "1px solid rgba(26, 117, 187, 0.1)",
                    boxShadow: `0 16px 48px ${C.xNavy}20`, zIndex: 60, overflow: "hidden",
                    maxHeight: "clamp(200px, 60vh, 320px)", overflowY: "auto", animation: "dropDown 0.25s ease",
                  }}>
                    {CURRENCIES.map((cur, i) => (
                      <button key={cur.code} onMouseDown={() => { setCurrency(cur); setShowCurr(false); }} style={{
                        display: "flex", width: "100%", textAlign: "left", padding: "clamp(9px, 2vw, 11px) clamp(12px, 2.5vw, 14px)",
                        background: currency.code === cur.code ? `${C.xBlue}12` : "#fff",
                        border: "none", borderBottom: i < CURRENCIES.length - 1 ? "1px solid #f3f4f6" : "none",
                        cursor: "pointer", alignItems: "center", gap: "clamp(8px, 2vw, 10px)", transition: "all 0.15s",
                      }}
                        onMouseEnter={e => { if (currency.code !== cur.code) e.currentTarget.style.background = "#f9fafb"; }}
                        onMouseLeave={e => { if (currency.code !== cur.code) e.currentTarget.style.background = "#fff"; }}>
                        <span style={{ fontSize: "clamp(14px, 3vw, 16px)" }}>{cur.flag}</span>
                        <div style={{ flex: 1 }}>
                          <span style={{ fontSize: "clamp(11px, 2.2vw, 13px)", fontWeight: 700, color: C.xNavy, display: "block" }}>{cur.code}</span>
                          <span style={{ fontSize: "clamp(10px, 1.8vw, 11px)", color: "#9ca3af" }}>{cur.name}</span>
                        </div>
                        {currency.code === cur.code && <CheckCircle size="clamp(13px, 2.5vw, 16px)" color={C.xBlue} style={{ flexShrink: 0 }} />}
                      </button>
                    ))}
                    {ratesLoading && <div style={{ padding: "10px 14px", fontSize: "clamp(10px, 1.8vw, 11px)", color: "#9ca3af", display: "flex", alignItems: "center", gap: "6px" }}><Loader size={12} style={{ animation: "spin 1s linear infinite" }} /> Loading rates...</div>}
                    {ratesError && <div style={{ padding: "10px 14px", fontSize: "clamp(10px, 1.8vw, 11px)", color: C.ipRed }}>Could not fetch live rates. Using USD only.</div>}
                  </div>
                )}
              </div>

              {/* Value input */}
              <div style={{ position: "relative", flex: 1, minWidth: 0 }}>
                <span style={{ position: "absolute", left: "clamp(12px, 2.5vw, 14px)", top: "50%", transform: "translateY(-50%)", fontSize: "clamp(12px, 2.5vw, 14px)", fontWeight: 700, color: value ? C.xOrange : "#bcc3d0", pointerEvents: "none", transition: "color 0.25s" }}>{currency.symbol}</span>
                <input ref={valRef} type="number" min="0" step="0.01" value={value} placeholder="0.00"
                  onChange={(e) => setValue(e.target.value)}
                  style={{
                    width: "100%", padding: "clamp(10px, 2.2vw, 14px) clamp(14px, 3vw, 16px) clamp(10px, 2.2vw, 14px) clamp(36px, 8vw, 42px)", borderRadius: "12px",
                    border: value ? `2px solid ${C.xOrange}` : "1.5px solid #dfe3ea",
                    fontSize: "clamp(12px, 2.5vw, 14px)", outline: "none", background: value ? "rgba(245, 146, 27, 0.02)" : "#fafafa",
                    transition: "all 0.25s", boxSizing: "border-box", color: "#111", fontWeight: 500,
                  }}
                />
              </div>
            </div>
            {/* Conversion hint */}
            {currency.code !== "USD" && valueInUSD !== null && rates && (
              <div style={{ marginTop: "clamp(6px, 1.5vw, 8px)", fontSize: "clamp(10px, 1.8vw, 11px)", color: "#9ca3af", display: "flex", alignItems: "center", gap: "4px", flexWrap: "wrap" }}>
                <RefreshCw size="clamp(10px, 2vw, 12px)" strokeWidth={2} />
                <span>{fmtCurr(value)} = <strong style={{ color: C.xNavy }}>{fmtUSD(valueInUSD)}</strong> USD</span>
                <span style={{ marginLeft: "auto", fontSize: "clamp(9px, 1.6vw, 10px)", color: "#c0c0c0", width: "100%" }}>1 USD = {rates[currency.code]?.toFixed(2)} {currency.code}</span>
              </div>
            )}
          </div>

          {/* Pre-result */}
          {selected && !result && (
            <div style={{ background: `linear-gradient(135deg, ${C.xBlue}08, ${C.xOrange}05)`, borderRadius: "14px", padding: "clamp(12px, 2.5vw, 16px) clamp(14px, 3vw, 18px)", display: "flex", gap: "clamp(10px, 2vw, 12px)", alignItems: "flex-start", border: `1px solid ${C.xBlue}20`, boxShadow: `0 4px 12px ${C.xBlue}08` }}>
              <Globe size="clamp(13px, 2.5vw, 16px)" color={C.xBlue} style={{ marginTop: "2px", flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: "clamp(12px, 2.2vw, 13px)", color: "#1f2937", fontWeight: 700 }}>
                  {selected.name} — {" "}
                  <span style={{ color: selected.threshold === 0 ? C.ipRed : C.xBlue, fontWeight: 800 }}>
                    {selected.threshold === 0 ? "$0" : fmtUSD(selected.threshold)}
                  </span>
                </p>
                {selected.fta?.length > 0 && (
                  <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", marginTop: "clamp(6px, 1.5vw, 8px)" }}>
                    {selected.fta.map(f => { const d = FTA_DATA[f]; return d ? <span key={f} style={{ fontSize: "clamp(8px, 1.5vw, 9px)", fontWeight: 700, color: d.color, background: `${d.color}12`, padding: "2px 8px", borderRadius: "4px", border: `1px solid ${d.color}25` }}>{d.label}</span> : null; })}
                  </div>
                )}
                <p style={{ margin: "clamp(4px, 1vw, 6px) 0 0", fontSize: "clamp(10px, 1.8vw, 11px)", color: "#9ca3af" }}>Enter order value to check duty status</p>
              </div>
            </div>
          )}
        </div>

        {/* ── RESULT CARD ── */}
        {result && (
          <div style={{ background: "#fff", borderRadius: "clamp(16px, 4vw, 24px)", overflow: "hidden", boxShadow: `0 4px 24px ${result.dutyFree ? "#10b98120" : C.ipRed}20, 0 12px 48px rgba(0,0,0,0.08)`, border: `2px solid ${result.dutyFree ? "#d1fae5" : "#fed7d7"}`, animation: "fadeUp 0.4s cubic-bezier(0.4, 0, 0.2, 1)", marginBottom: "clamp(12px, 2.5vw, 16px)" }}>
            {/* Banner */}
            <div style={{
              background: result.dutyFree
                ? "linear-gradient(135deg, #0f5f2e 0%, #059669 50%, #10b981 100%)"
                : `linear-gradient(135deg, ${C.ipRed} 0%, ${C.xOrange} 100%)`,
              padding: "clamp(16px, 4vw, 24px) clamp(18px, 4vw, 28px)", display: "flex", alignItems: "center", gap: "clamp(12px, 2.5vw, 16px)",
              position: "relative", overflow: "hidden",
            }}>
              <div style={{ position: "absolute", top: "-30px", right: "-30px", width: "120px", height: "120px", borderRadius: "50%", background: "rgba(255,255,255,0.08)" }} />
              <div style={{ position: "absolute", bottom: "-20px", left: "10%", width: "100px", height: "100px", borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />
              {result.dutyFree ? <CheckCircle size="clamp(26px, 5vw, 32px)" color="#fff" strokeWidth={2.2} /> : <AlertTriangle size="clamp(26px, 5vw, 32px)" color="#fff" strokeWidth={2.2} />}
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, color: "#fff", fontWeight: 900, fontSize: "clamp(18px, 5vw, 24px)", letterSpacing: "-0.01em" }}>
                  {result.dutyFree ? "✓ Duty-Free" : "⚠ Duty Likely"}
                </p>
                <p style={{ margin: "clamp(2px, 0.5vw, 4px) 0 0", color: "rgba(255,255,255,0.92)", fontSize: "clamp(11px, 2vw, 13px)", fontWeight: 500, lineHeight: 1.4 }}>
                  {result.dutyFree ? "Order is within duty-free threshold" : "Order exceeds threshold — customer may pay duty at delivery"}
                </p>
              </div>
            </div>

            <div style={{ padding: "clamp(16px, 3.5vw, 24px)" }}>
              {/* Comparison */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "clamp(10px, 2.5vw, 14px)", marginBottom: "clamp(14px, 3vw, 18px)" }}>
                <div style={{ background: "linear-gradient(135deg, #f8f9fb, #ffffff)", borderRadius: "14px", padding: "clamp(14px, 3vw, 18px)", textAlign: "center", position: "relative", overflow: "hidden", border: `1px solid ${C.xBlue}12` }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "3px", background: `linear-gradient(90deg, ${C.xNavy}, ${C.xBlue})` }} />
                  <p style={{ margin: "clamp(4px, 1vw, 6px) 0 clamp(3px, 0.8vw, 4px)", fontSize: "clamp(8px, 1.5vw, 9px)", color: "#9ca3af", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.12em" }}>Your Order Value</p>
                  <p style={{ margin: 0, fontSize: "clamp(20px, 5vw, 26px)", fontWeight: 900, color: C.xNavy }}>{fmtUSD(result.v)}</p>
                  {currency.code !== "USD" && <p style={{ margin: "clamp(3px, 0.8vw, 5px) 0 0", fontSize: "clamp(10px, 1.8vw, 11px)", color: "#9ca3af" }}>{fmtCurr(result.inputVal)}</p>}
                </div>
                <div style={{ background: result.dutyFree ? "linear-gradient(135deg, #f0fdf4, #ecfdf5)" : "linear-gradient(135deg, #fef2f2, #fff1f2)", borderRadius: "14px", padding: "clamp(14px, 3vw, 18px)", textAlign: "center", position: "relative", overflow: "hidden", border: `1px solid ${result.dutyFree ? "#d1fae5" : "#fed7d7"}` }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "3px", background: result.dutyFree ? "linear-gradient(90deg, #059669, #10b981)" : `linear-gradient(90deg, ${C.ipRed}, ${C.xOrange})` }} />
                  <p style={{ margin: "clamp(4px, 1vw, 6px) 0 clamp(3px, 0.8vw, 4px)", fontSize: "clamp(8px, 1.5vw, 9px)", color: "#9ca3af", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.12em" }}>Duty-Free Threshold</p>
                  <p style={{ margin: 0, fontSize: "clamp(20px, 5vw, 26px)", fontWeight: 900, color: result.dutyFree ? "#059669" : C.ipRed }}>
                    {selected.threshold === 0 ? "$0" : fmtUSD(selected.threshold)}
                  </p>
                </div>
              </div>

              {/* Destination */}
              <div style={{ background: `linear-gradient(135deg, ${C.xBlue}06, ${C.xOrange}03)`, borderRadius: "12px", padding: "clamp(10px, 2.2vw, 12px) clamp(14px, 3vw, 16px)", marginBottom: "clamp(12px, 2.5vw, 16px)", display: "flex", justifyContent: "space-between", alignItems: "center", border: `1px solid ${C.xBlue}15` }}>
                <span style={{ fontSize: "clamp(11px, 2vw, 12px)", color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>📍 Destination</span>
                <span style={{ fontSize: "clamp(12px, 2.2vw, 13px)", fontWeight: 800, color: C.xNavy }}>{selected.name}</span>
              </div>

              {/* Message */}
              <div style={{
                borderRadius: "14px", padding: "clamp(14px, 3vw, 18px) clamp(16px, 3.5vw, 20px)",
                background: result.dutyFree ? "linear-gradient(135deg, #f0fdf4, #ecfdf5)" : "linear-gradient(135deg, #fef2f2, #fff1f2)",
                border: `1px solid ${result.dutyFree ? "#d1fae5" : "#fed7d7"}`, marginBottom: "clamp(12px, 2.5vw, 16px)",
              }}>
                <p style={{ margin: 0, fontSize: "clamp(11px, 2.2vw, 13px)", color: result.dutyFree ? "#065f46" : "#7f1d1d", lineHeight: 1.8, fontWeight: 500 }}>
                  {result.dutyFree
                    ? `✓ Order of ${fmtUSD(result.v)} is safely within ${selected.name}'s duty-free threshold of ${fmtUSD(selected.threshold)}. No customs duty expected.`
                    : selected.threshold === 0
                      ? `⚠ ${selected.name} has no duty-free threshold. All imports are subject to customs duty. Your customer will likely pay duty on this ${fmtUSD(result.v)} order at delivery.`
                      : `⚠ Order of ${fmtUSD(result.v)} exceeds ${selected.name}'s threshold of ${fmtUSD(selected.threshold)}. Your customer may pay import duty at delivery.`
                  }
                </p>
              </div>

              {/* FTA */}
              {selected.fta?.length > 0 && (
                <div style={{ borderRadius: "14px", padding: "clamp(12px, 2.5vw, 16px) clamp(14px, 3vw, 18px)", background: "linear-gradient(135deg, #f0fdf4, #ecfdf5)", border: "1px solid #d1fae5", marginBottom: "clamp(12px, 2.5vw, 16px)", cursor: "pointer", transition: "all 0.25s" }} onClick={() => setShowFta(!showFta)}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "clamp(6px, 1.5vw, 8px)" }}>
                      <Shield size="clamp(14px, 2.5vw, 16px)" color="#059669" />
                      <span style={{ fontSize: "clamp(11px, 2vw, 12px)", fontWeight: 800, color: "#065f46", textTransform: "uppercase", letterSpacing: "0.03em" }}>🎁 India FTA Active</span>
                    </div>
                    <ChevronDown size="clamp(13px, 2.5vw, 15px)" color="#059669" style={{ transform: showFta ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.25s" }} />
                  </div>
                  <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", marginTop: "clamp(8px, 2vw, 10px)" }}>
                    {selected.fta.map(f => { const d = FTA_DATA[f]; return d ? <span key={f} style={{ fontSize: "clamp(8px, 1.5vw, 9px)", fontWeight: 700, color: d.color, background: "#fff", padding: "3px 8px", borderRadius: "5px", border: `1px solid ${d.color}20` }}>{d.label}</span> : null; })}
                  </div>
                  {showFta && (
                    <div style={{ marginTop: "clamp(8px, 2vw, 10px)", paddingTop: "clamp(8px, 2vw, 10px)", borderTop: "1px solid #d1fae5" }}>
                      {selected.fta.map(f => { const d = FTA_DATA[f]; return d ? <p key={f} style={{ margin: "clamp(3px, 0.8vw, 4px) 0", fontSize: "clamp(11px, 1.8vw, 12px)", color: "#065f46", lineHeight: 1.6, fontWeight: 500 }}>{d.desc}</p> : null; })}
                      <p style={{ margin: "clamp(6px, 1.5vw, 8px) 0 0", fontSize: "clamp(10px, 1.8vw, 11px)", color: "#6b7280", fontStyle: "italic" }}>Preferential rates depend on HS code & Certificate of Origin.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Note */}
              {selected.note && (
                <div style={{ borderRadius: "14px", padding: "clamp(12px, 2.5vw, 16px) clamp(14px, 3vw, 18px)", background: `linear-gradient(135deg, ${C.xYellow}12, ${C.xOrange}08)`, border: `1px solid ${C.xOrange}25`, display: "flex", gap: "clamp(8px, 2vw, 10px)", alignItems: "flex-start" }}>
                  <Info size="clamp(13px, 2.5vw, 16px)" color={C.xOrange} style={{ marginTop: "2px", flexShrink: 0 }} />
                  <p style={{ margin: 0, fontSize: "clamp(11px, 2vw, 12px)", color: "#78350f", lineHeight: 1.7, fontWeight: 500 }}>{selected.note}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── EMPTY STATE ── */}
        {!selected && !result && (
          <div style={{ textAlign: "center", padding: "clamp(28px, 6vw, 42px) clamp(16px, 3vw, 24px)" }}>
            <div style={{ width: "clamp(56px, 12vw, 72px)", height: "clamp(56px, 12vw, 72px)", borderRadius: "18px", background: `linear-gradient(135deg, ${C.xBlue}12, ${C.xOrange}08)`, margin: "0 auto clamp(12px, 2.5vw, 16px)", display: "flex", alignItems: "center", justifyContent: "center", border: `1.5px solid ${C.xBlue}15`, boxShadow: `0 8px 24px ${C.xBlue}08` }}>
              <Globe size="clamp(26px, 5vw, 32px)" color={C.xBlue} strokeWidth={1.4} />
            </div>
            <p style={{ fontSize: "clamp(14px, 3vw, 17px)", fontWeight: 900, color: C.xNavy, margin: "0 0 clamp(4px, 1vw, 6px)" }}>Ready to Calculate?</p>
            <p style={{ fontSize: "clamp(11px, 2vw, 13px)", lineHeight: 1.6, margin: 0, color: "#9ca3af" }}>
              Pick a destination & enter order value to verify customs compliance instantly
            </p>
            <div style={{ marginTop: "clamp(12px, 2.5vw, 16px)", display: "inline-flex", alignItems: "center", gap: "clamp(4px, 1vw, 6px)", fontSize: "clamp(10px, 1.8vw, 11px)", color: "#9ca3af" }}>
              <span style={{ width: "clamp(5px, 1.2vw, 7px)", height: "clamp(5px, 1.2vw, 7px)", borderRadius: "50%", background: "#10b981" }} />
              <span>🎁 Green dot = FTA partner country</span>
            </div>
          </div>
        )}

        {/* ── POLICY ALERT ── */}
        {showAlert && (
          <div style={{ background: `linear-gradient(135deg, ${C.xNavy} 0%, ${C.xBlue} 100%)`, borderRadius: "16px", padding: "clamp(14px, 3vw, 20px) clamp(16px, 3.5vw, 24px)", marginBottom: "clamp(12px, 2.5vw, 16px)", position: "relative", overflow: "hidden", boxShadow: `0 8px 24px ${C.xNavy}20`, border: `1px solid rgba(255,255,255,0.1)` }}>
            <div style={{ position: "absolute", top: "-30px", right: "-30px", width: "120px", height: "120px", borderRadius: "50%", background: `${C.xOrange}12` }} />
            <button onClick={() => setShowAlert(false)} style={{ position: "absolute", top: "clamp(10px, 2vw, 14px)", right: "clamp(12px, 2.5vw, 16px)", background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.4)", display: "flex", padding: 0, transition: "color 0.2s" }} onMouseEnter={(e) => e.target.style.color = "rgba(255,255,255,0.7)"} onMouseLeave={(e) => e.target.style.color = "rgba(255,255,255,0.4)"}><X size="clamp(14px, 2.5vw, 18px)" strokeWidth={2.5} /></button>
            <div style={{ display: "flex", alignItems: "center", gap: "clamp(6px, 1.5vw, 8px)", marginBottom: "clamp(8px, 2vw, 10px)", paddingRight: "32px" }}>
              <AlertTriangle size="clamp(13px, 2.5vw, 16px)" color={C.ipYellow} strokeWidth={2.2} />
              <span style={{ fontSize: "clamp(9px, 1.7vw, 10px)", fontWeight: 900, color: C.ipYellow, letterSpacing: "0.1em", textTransform: "uppercase" }}>⚡ Global Policy Alert 2025–2026</span>
            </div>
            <p style={{ margin: 0, fontSize: "clamp(11px, 2vw, 12px)", color: "rgba(255,255,255,0.85)", lineHeight: 1.8, fontWeight: 500 }}>
              Multiple countries eliminated de minimis: <strong style={{ color: C.ipYellow }}>USA</strong> (Aug '25) • <strong style={{ color: C.ipYellow }}>Mexico</strong> (Jan '25) • <strong style={{ color: C.ipYellow }}>Vietnam</strong> (Feb '25) • <strong style={{ color: C.ipYellow }}>Thailand</strong> (Jan '26) • <strong style={{ color: C.ipYellow }}>Türkiye</strong> (Feb '26). EU introducing €3 flat duty on sub-€150 from <strong style={{ color: C.ipYellow }}>July 2026</strong>.
            </p>
          </div>
        )}

        {/* ── FOOTER ── */}
        <div style={{ marginTop: "clamp(20px, 4vw, 32px)", textAlign: "center", padding: "0 clamp(12px, 2.5vw, 16px)" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "clamp(8px, 2vw, 10px)", marginBottom: "clamp(8px, 2vw, 10px)" }}>
            <div style={{ width: "clamp(16px, 3vw, 20px)", height: "3px", borderRadius: "2px", background: `linear-gradient(90deg, ${C.xOrange}, ${C.xYellow})` }} />
            <span style={{ fontSize: "clamp(9px, 1.8vw, 10px)", fontWeight: 800, letterSpacing: "0.1em", color: C.xNavy }}>🚀 XINDUS TRADE NETWORKS</span>
            <div style={{ width: "clamp(16px, 3vw, 20px)", height: "3px", borderRadius: "2px", background: `linear-gradient(90deg, ${C.xBlue}, ${C.xNavy})` }} />
          </div>
          <p style={{ fontSize: "clamp(10px, 1.8vw, 11px)", color: "#9ca3af", lineHeight: 1.8, margin: "0 0 clamp(3px, 0.8vw, 4px)", fontWeight: 500 }}>
            💳 VAT/GST typically prepaid • Duties paid by customer at delivery
          </p>
          <p style={{ fontSize: "clamp(9px, 1.6vw, 10px)", color: "#c0c0c0", margin: "0 0 clamp(3px, 0.8vw, 4px)" }}>
            📋 FTA benefits need Certificate of Origin • Thresholds in USD • Always verify with customs
          </p>
          <p style={{ fontSize: "clamp(8px, 1.5vw, 9px)", color: "#d4d4d8", margin: 0 }}>
            Last updated: March 2026 | WTO • DGFT • CBIC • National authorities
          </p>
        </div>
      </div>

      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes dropDown { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideIn { from { opacity: 0; transform: translateX(-8px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes glow { 0%, 100% { box-shadow: 0 0 8px ${C.xBlue}40; } 50% { box-shadow: 0 0 16px ${C.xBlue}60; } }

        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; }
        input[type=number] { -moz-appearance: textfield; }

        * { box-sizing: border-box; }

        ::selection { background: ${C.xBlue}40; color: #fff; }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${C.xBlue}30; border-radius: 4px; transition: background 0.2s; }
        ::-webkit-scrollbar-thumb:hover { background: ${C.xBlue}50; }

        /* Mobile optimization */
        @media (max-width: 480px) {
          body { font-size: 14px; }
          input, button { min-height: 44px; }
        }

        /* Smooth transitions */
        button, input { transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1); }

        /* Focus states for accessibility */
        button:focus-visible, input:focus-visible { outline: 2px solid ${C.xBlue}; outline-offset: 2px; }
      `}</style>
    </div>
  );
}