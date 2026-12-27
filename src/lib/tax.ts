import "server-only";
import type { Order } from "./types";
import { SITE, formatINR } from "./settings";

/** GST rate used for inclusive catalogue prices. Set GST_RATE in .env.local to change (default 18%). */
export function gstRate(): number {
  const n = Number(process.env.GST_RATE);
  return Number.isFinite(n) && n >= 0 && n <= 50 ? n : 18;
}

/** Seller details printed on the GST invoice. Add GSTIN (and HSN if needed) in .env.local. */
export const SELLER = {
  name: "ALL IN ONE Wholesale Co.",
  address: SITE.address,
  state: "Bihar",
  stateCode: "10",
  gstin: (process.env.GSTIN || "").trim().toUpperCase(),
  email: SITE.email,
  phone: SITE.phone,
  hsn: (process.env.GST_HSN || "").trim(),
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/** Financial-year based invoice number, for example AIO/INV/2026-27/000012. */
export function invoiceNumber(order: { id: number; created_at: string }): string {
  const raw = order.created_at.includes("T") ? new Date(order.created_at) : new Date(order.created_at.replace(" ", "T") + "Z");
  const d = Number.isNaN(raw.getTime()) ? new Date() : raw;
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const startYear = month >= 4 ? year : year - 1;
  const fy = `${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
  return `AIO/INV/${fy}/${String(order.id).padStart(6, "0")}`;
}

/** Date shown on the invoice, for example 27 Dec 2026. */
export function invoiceDate(order: { created_at: string }): string {
  const raw = order.created_at.includes("T") ? new Date(order.created_at) : new Date(order.created_at.replace(" ", "T") + "Z");
  if (Number.isNaN(raw.getTime())) return order.created_at;
  return `${raw.getDate()} ${MONTHS[raw.getMonth()]} ${raw.getFullYear()}`;
}

function inWords(num: number): string {
  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  function two(n: number): string {
    if (n < 20) return ones[n];
    const t = Math.floor(n / 10);
    const o = n % 10;
    return `${tens[t]}${o ? " " + ones[o] : ""}`;
  }
  function three(n: number): string {
    const h = Math.floor(n / 100);
    const rest = n % 100;
    return `${h ? ones[h] + " Hundred" : ""}${h && rest ? " " : ""}${rest ? two(rest) : ""}`.trim();
  }
  if (num === 0) return "Zero";
  const parts: string[] = [];
  const crore = Math.floor(num / 10000000);
  num %= 10000000;
  const lakh = Math.floor(num / 100000);
  num %= 100000;
  const thousand = Math.floor(num / 1000);
  num %= 1000;
  if (crore) parts.push(`${inWords(crore)} Crore`);
  if (lakh) parts.push(`${two(lakh)} Lakh`);
  if (thousand) parts.push(`${two(thousand)} Thousand`);
  if (num) parts.push(three(num));
  return parts.join(" ");
}

/** Amount in words using the Indian numbering system, for example "Rupees Twelve Thousand Only". */
export function amountInWords(value: number): string {
  const rupees = Math.floor(Math.abs(value));
  const paise = Math.round((Math.abs(value) - rupees) * 100);
  let text = `Rupees ${inWords(rupees)}`;
  if (paise > 0) text += ` and ${inWords(paise)} Paise`;
  return `${value < 0 ? "Minus " : ""}${text} Only`;
}

export interface InvoiceLine {
  name: string;
  hsn: string;
  quantity: number;
  /** Catalogue price per piece, inclusive of GST. */
  rate: number;
  /** Line total, inclusive of GST. */
  gross: number;
  taxable: number;
  tax: number;
}

export interface InvoiceBreakdown {
  rate: number;
  lines: InvoiceLine[];
  subtotal: number;
  shipping: number;
  total: number;
  taxableTotal: number;
  totalTax: number;
  cgst: number;
  sgst: number;
  igst: number;
  intraState: boolean;
  placeOfSupply: string;
  amountInWords: string;
}

/** Splits inclusive prices into taxable value and GST. Intra-state (Bihar) = CGST + SGST, otherwise IGST. */
export function buildInvoice(order: Order): InvoiceBreakdown {
  const rate = Number.isFinite(Number(order.tax_rate)) && Number(order.tax_rate) > 0 ? Number(order.tax_rate) : gstRate();
  const r = rate / 100;
  const lines: InvoiceLine[] = (order.items || []).map((item) => {
    const gross = round2(item.price * item.quantity);
    const taxable = r > 0 ? round2(gross / (1 + r)) : gross;
    return {
      name: item.product_name,
      hsn: SELLER.hsn || "—",
      quantity: item.quantity,
      rate: item.price,
      gross,
      taxable,
      tax: round2(gross - taxable),
    };
  });

  const subtotal = round2(Number(order.subtotal));
  const shipping = round2(Number(order.shipping));
  const total = round2(Number(order.total));

  const itemTax = lines.reduce((sum, l) => sum + l.tax, 0);
  const shipTaxable = r > 0 ? round2(shipping / (1 + r)) : shipping;
  const shipTax = round2(shipping - shipTaxable);
  const taxableItems = round2(subtotal - itemTax);
  const taxableTotal = round2(taxableItems + shipTaxable);
  const rawTax = round2(total - taxableTotal);
  const placeOfSupply = (order.state || "").trim() || SELLER.state;
  const intraState = placeOfSupply.toLowerCase() === SELLER.state.toLowerCase() || placeOfSupply.toLowerCase() === "bihar";
  const cgst = intraState ? round2(rawTax / 2) : 0;
  const sgst = intraState ? round2(rawTax - cgst) : 0;
  const igst = intraState ? 0 : rawTax;

  return {
    rate,
    lines,
    subtotal,
    shipping,
    total,
    taxableTotal,
    totalTax: round2(cgst + sgst + igst),
    cgst,
    sgst,
    igst,
    intraState,
    placeOfSupply,
    amountInWords: amountInWords(total),
  };
}

/** Short "₹1,234.50" helper used on invoice rows. */
export function invoiceMoney(value: number): string {
  return formatINR(value);
}
