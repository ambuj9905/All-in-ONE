import "server-only";
import { dbAll, dbGet } from "./db";
import type { Banner, Category, Enquiry, Order, OrderItem, Product, User } from "./types";

type Row = Record<string, unknown>;

function mapCategory(row: Row): Category {
  return {
    id: Number(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: String(row.description ?? ""),
    image: String(row.image ?? ""),
    sort_order: Number(row.sort_order ?? 0),
    ...(row.product_count !== undefined ? { product_count: Number(row.product_count) } : {}),
  };
}

/** Removes old MOQ wording from catalogue copy shown on the site. */
export function cleanCatalogCopy(text: string): string {
  return text
    .replace(/\s*·\s*MOQ\s*\d+\s*pcs/gi, "")
    .replace(/Minimum order quantity is \d+ pcs \(1 carton\), priced at/gi, "Priced at")
    .replace(/Minimum order quantity is [^.]+\.\s*/gi, "")
    .replace(/\bMOQ\s*\d*\s*pcs?/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function mapProduct(row: Row): Product {
  let images: string[] = [];
  try {
    const parsed = JSON.parse(String(row.images ?? "[]"));
    if (Array.isArray(parsed)) images = parsed.filter((i) => typeof i === "string" && i.length > 0);
  } catch {
    images = [];
  }
  return {
    id: Number(row.id),
    name: String(row.name),
    slug: String(row.slug),
    category_id: Number(row.category_id),
    ...(row.category_name ? { category_name: String(row.category_name) } : {}),
    ...(row.category_slug ? { category_slug: String(row.category_slug) } : {}),
    short_description: cleanCatalogCopy(String(row.short_description ?? "")),
    description: cleanCatalogCopy(String(row.description ?? "")),
    price: Number(row.price),
    price_max: Number(row.price_max ?? 0) || Number(row.price),
    mrp: Number(row.mrp),
    moq: 1,
    stock: row.stock === null || row.stock === undefined ? null : Number(row.stock),
    images,
    is_new: Number(row.is_new ?? 0),
    is_featured: Number(row.is_featured ?? 0),
    in_stock: Number(row.in_stock ?? 1),
    badge: String(row.badge ?? ""),
    created_at: String(row.created_at ?? ""),
  };
}

export function isPlaceholderEmail(email: string): boolean {
  return /@phone\.allinone\.local$/i.test(email);
}

export function mapUser(row: Row): User {
  const rawEmail = String(row.email ?? "");
  return {
    id: Number(row.id),
    name: String(row.name),
    email: isPlaceholderEmail(rawEmail) ? "" : rawEmail,
    phone: String(row.phone ?? ""),
    role: String(row.role) === "admin" ? "admin" : "customer",
    provider: String(row.provider ?? "email"),
    email_verified: Number(row.email_verified ?? 0),
    phone_verified: Number(row.phone_verified ?? 0),
    avatar: String(row.avatar ?? ""),
    created_at: String(row.created_at ?? ""),
  };
}

export async function getCategories(): Promise<Category[]> {
  const rows = await dbAll<Row>(
    `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS product_count
     FROM categories c ORDER BY c.sort_order ASC, c.id ASC`
  );
  return rows.map(mapCategory);
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const row = await dbGet<Row>("SELECT * FROM categories WHERE slug = ?", slug);
  return row ? mapCategory(row) : null;
}

export async function getCategoryById(id: number): Promise<Category | null> {
  const row = await dbGet<Row>("SELECT * FROM categories WHERE id = ?", id);
  return row ? mapCategory(row) : null;
}

const PRODUCT_SELECT = `SELECT p.*, c.name AS category_name, c.slug AS category_slug
  FROM products p JOIN categories c ON c.id = p.category_id`;

export interface ProductQuery {
  q?: string;
  category?: string;
  sort?: string;
  isNew?: boolean;
  featured?: boolean;
  limit?: number;
  offset?: number;
}

function buildProductWhere(opts: ProductQuery): { where: string[]; params: (string | number)[] } {
  const where: string[] = [];
  const params: (string | number)[] = [];

  if (opts.q) {
    where.push("(p.name LIKE ? OR p.short_description LIKE ? OR p.description LIKE ? OR c.name LIKE ?)");
    const term = `%${opts.q}%`;
    params.push(term, term, term, term);
  }
  if (opts.category) {
    where.push("c.slug = ?");
    params.push(opts.category);
  }
  if (opts.isNew) where.push("p.is_new = 1");
  if (opts.featured) where.push("p.is_featured = 1");
  return { where, params };
}

export async function countProducts(opts: ProductQuery = {}): Promise<number> {
  const { where, params } = buildProductWhere(opts);
  const row = await dbGet<Row>(
    `SELECT COUNT(*) AS c FROM products p JOIN categories c ON c.id = p.category_id ${
      where.length ? "WHERE " + where.join(" AND ") : ""
    }`,
    ...params
  );
  return Number(row?.c ?? 0);
}

export async function getProducts(opts: ProductQuery = {}): Promise<Product[]> {
  const { where, params } = buildProductWhere(opts);

  let order = "p.id ASC";
  switch (opts.sort) {
    case "price-asc":
      order = "p.price ASC, p.id ASC";
      break;
    case "price-desc":
      order = "p.price DESC, p.id ASC";
      break;
    case "name-asc":
      order = "p.name ASC";
      break;
    case "newest":
      order = "p.is_new DESC, p.id DESC";
      break;
    default:
      order = "p.id ASC";
  }

  let sql = `${PRODUCT_SELECT} ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY ${order}`;
  if (opts.limit) {
    sql += " LIMIT ? OFFSET ?";
    params.push(opts.limit, opts.offset ?? 0);
  }
  const rows = await dbAll<Row>(sql, ...params);
  return rows.map(mapProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const row = await dbGet<Row>(`${PRODUCT_SELECT} WHERE p.slug = ?`, slug);
  return row ? mapProduct(row) : null;
}

export async function getProductById(id: number): Promise<Product | null> {
  const row = await dbGet<Row>(`${PRODUCT_SELECT} WHERE p.id = ?`, id);
  return row ? mapProduct(row) : null;
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const rows = await dbAll<Row>(
    `${PRODUCT_SELECT} WHERE p.category_id = ? AND p.id != ? ORDER BY p.is_featured DESC, p.id ASC LIMIT ?`,
    product.category_id,
    product.id,
    limit
  );
  if (rows.length >= limit) return rows.map(mapProduct);
  const extra = await dbAll<Row>(
    `${PRODUCT_SELECT} WHERE p.category_id != ? ORDER BY p.is_featured DESC, p.id ASC LIMIT ?`,
    product.category_id,
    limit - rows.length
  );
  return [...rows, ...extra].map(mapProduct);
}

export async function getBanners(activeOnly = true): Promise<Banner[]> {
  const rows = await dbAll<Row>(`SELECT * FROM banners ${activeOnly ? "WHERE active = 1" : ""} ORDER BY sort_order ASC, id ASC`);
  return rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title),
    subtitle: String(r.subtitle ?? ""),
    button_text: String(r.button_text ?? ""),
    button_link: String(r.button_link ?? "/catalogue"),
    image: String(r.image ?? ""),
    active: Number(r.active ?? 1),
    sort_order: Number(r.sort_order ?? 0),
  }));
}

export async function getEnquiries(): Promise<Enquiry[]> {
  const rows = await dbAll<Row>(
    `SELECT e.*, p.name AS product_name FROM enquiries e
     LEFT JOIN products p ON p.id = e.product_id ORDER BY e.id DESC`
  );
  return rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    email: String(r.email ?? ""),
    phone: String(r.phone ?? ""),
    company: String(r.company ?? ""),
    product_id: r.product_id === null || r.product_id === undefined ? null : Number(r.product_id),
    product_name: r.product_name ? String(r.product_name) : null,
    message: String(r.message ?? ""),
    type: String(r.type ?? "contact"),
    status: String(r.status ?? "new"),
    created_at: String(r.created_at ?? ""),
  }));
}

export async function getOrderItems(orderId: number): Promise<OrderItem[]> {
  const rows = await dbAll<Row>("SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC", orderId);
  return rows.map((r) => ({
    id: Number(r.id),
    order_id: Number(r.order_id),
    product_id: r.product_id === null ? null : Number(r.product_id),
    product_name: String(r.product_name),
    price: Number(r.price),
    quantity: Number(r.quantity),
    image: String(r.image ?? ""),
  }));
}

async function mapOrder(row: Row, withItems = true): Promise<Order> {
  const order: Order = {
    id: Number(row.id),
    order_number: String(row.order_number),
    user_id: row.user_id === null || row.user_id === undefined ? null : Number(row.user_id),
    customer_name: String(row.customer_name),
    email: String(row.email),
    phone: String(row.phone),
    company: String(row.company ?? ""),
    address: String(row.address),
    city: String(row.city),
    state: String(row.state),
    pincode: String(row.pincode),
    notes: String(row.notes ?? ""),
    subtotal: Number(row.subtotal),
    shipping: Number(row.shipping),
    total: Number(row.total),
    status: String(row.status),
    payment_method: String(row.payment_method),
    payment_status: String(row.payment_status ?? "unpaid"),
    razorpay_order_id: String(row.razorpay_order_id ?? ""),
    razorpay_payment_id: String(row.razorpay_payment_id ?? ""),
    paid_at: String(row.paid_at ?? ""),
    tax_rate: Number(row.tax_rate ?? 0) || 18,
    courier_name: String(row.courier_name ?? ""),
    tracking_number: String(row.tracking_number ?? ""),
    tracking_url: String(row.tracking_url ?? ""),
    courier_updated_at: String(row.courier_updated_at ?? ""),
    confirmation_email_at: String(row.confirmation_email_at ?? ""),
    admin_alert_at: String(row.admin_alert_at ?? ""),
    shipped_email_at: String(row.shipped_email_at ?? ""),
    created_at: String(row.created_at),
  };
  if (withItems) order.items = await getOrderItems(order.id);
  return order;
}

export async function getOrderByNumber(orderNumber: string): Promise<Order | null> {
  const row = await dbGet<Row>("SELECT * FROM orders WHERE order_number = ?", orderNumber);
  return row ? mapOrder(row) : null;
}

export async function getOrderById(id: number): Promise<Order | null> {
  const row = await dbGet<Row>("SELECT * FROM orders WHERE id = ?", id);
  return row ? mapOrder(row) : null;
}

export async function getOrders(): Promise<Order[]> {
  const rows = await dbAll<Row>("SELECT * FROM orders ORDER BY id DESC");
  return Promise.all(rows.map((r) => mapOrder(r, true)));
}

export async function getOrdersByUser(userId: number): Promise<Order[]> {
  const rows = await dbAll<Row>("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC", userId);
  return Promise.all(rows.map((r) => mapOrder(r, true)));
}

export async function getUsers(): Promise<User[]> {
  const rows = await dbAll<Row>("SELECT * FROM users ORDER BY id DESC");
  return rows.map(mapUser);
}
