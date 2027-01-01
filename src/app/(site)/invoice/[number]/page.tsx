import OrderGate from "@/components/OrderGate";
import { canViewOrder } from "@/lib/order-access";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Truck } from "lucide-react";
import PrintButton from "@/components/PrintButton";
import { getOrderByNumber } from "@/lib/queries";
import { getCurrentUser } from "@/lib/auth";
import { SELLER, buildInvoice, invoiceDate, invoiceNumber } from "@/lib/tax";
import { courierLabel } from "@/lib/courier";
import { formatINR } from "@/lib/settings";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "GST Invoice",
  robots: { index: false, follow: false },
};

function paymentMethodLabel(order: Order): string {
  switch (order.payment_method) {
    case "razorpay":
      return "Online payment (Razorpay)";
    case "bank_transfer":
      return "Bank transfer (NEFT / RTGS)";
    case "upi":
      return "UPI payment";
    case "cod":
      return "Cash on delivery";
    case "invoice":
      return "Credit terms";
    default:
      return order.payment_method;
  }
}

function paymentStatusLabel(order: Order): string {
  if (order.payment_status === "paid") return "Paid";
  if (order.payment_status === "failed") return "Payment failed";
  if (order.payment_status === "pending") return "Payment pending";
  if (order.payment_method === "cod") return "Pay on delivery (after confirmation)";
  return "To be confirmed by our team";
}

export default async function InvoicePage({
  params,
  searchParams,
}: {
  params: Promise<{ number: string }>;
  searchParams: Promise<{ phone?: string }>;
}) {
  const { number } = await params;
  const { phone } = await searchParams;
  const order = await getOrderByNumber(number);
  if (!order) notFound();
  if (!(await canViewOrder(order, phone))) return <OrderGate failed={Boolean(phone)} />;
  const user = await getCurrentUser();
  const isAdmin = user?.role === "admin";

  const inv = buildInvoice(order);
  const invNo = invoiceNumber(order);
  const rateLabel = `${inv.rate}%`;

  return (
    <div className="invoice-wrap">
      <div className="invoice-actions no-print">
        <Link href={`/order-confirmation/${order.order_number}`} className="link-arrow">
          <ArrowLeft size={15} /> Back to order
        </Link>
        <PrintButton />
      </div>

      {!SELLER.gstin && isAdmin && (
        <p className="invoice-config-note no-print">
          <strong>Owner note:</strong> GSTIN is not added yet. Put <code>GSTIN=...</code> in <code>.env.local</code> and restart
          so your GSTIN prints on customer invoices.
        </p>
      )}

      <article className="invoice-sheet">
        <header className="invoice-head">
          <div>
            <div className="invoice-brand">ALL IN ONE</div>
            <div className="invoice-brand-sub">Wholesale Co.</div>
            <p className="invoice-seller">
              {SELLER.name}
              <br />
              {SELLER.address}
              <br />
              State: {SELLER.state} (Code {SELLER.stateCode})
              <br />
              GSTIN: <strong>{SELLER.gstin || "Not added"}</strong>
              <br />
              Phone: {SELLER.phone} · Email: {SELLER.email}
            </p>
          </div>
          <div className="invoice-title-block">
            <h1>TAX INVOICE</h1>
            <table className="invoice-meta">
              <tbody>
                <tr>
                  <th>Invoice no.</th>
                  <td>{invNo}</td>
                </tr>
                <tr>
                  <th>Invoice date</th>
                  <td>{invoiceDate(order)}</td>
                </tr>
                <tr>
                  <th>Order no.</th>
                  <td>{order.order_number}</td>
                </tr>
                <tr>
                  <th>Place of supply</th>
                  <td>{inv.placeOfSupply}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </header>

        <section className="invoice-parties">
          <div>
            <h2>Billed to (Buyer)</h2>
            <p>
              <strong>{order.customer_name}</strong>
              {order.company ? (
                <>
                  <br />
                  {order.company}
                </>
              ) : null}
              <br />
              {order.address}
              <br />
              {order.city}, {order.state} — {order.pincode}
              <br />
              Phone: {order.phone}
              <br />
              Email: {order.email}
            </p>
          </div>
          <div>
            <h2>Payment &amp; dispatch</h2>
            <p>
              Payment method: {paymentMethodLabel(order)}
              <br />
              Payment status: <strong>{paymentStatusLabel(order)}</strong>
              {order.razorpay_payment_id ? (
                <>
                  <br />
                  Payment ID: {order.razorpay_payment_id}
                </>
              ) : null}
              {order.tracking_number ? (
                <>
                  <br />
                  Courier: {order.courier_name ? courierLabel(order.courier_name) : "Courier"} · AWB: {order.tracking_number}
                </>
              ) : null}
              {order.notes ? (
                <>
                  <br />
                  Order note: {order.notes}
                </>
              ) : null}
            </p>
          </div>
        </section>

        <table className="invoice-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Description of goods</th>
              <th>HSN</th>
              <th className="num">Qty (pcs)</th>
              <th className="num">Rate / pc (incl. GST)</th>
              <th className="num">Taxable value</th>
              <th className="num">GST ({rateLabel})</th>
              <th className="num">Amount (incl. GST)</th>
            </tr>
          </thead>
          <tbody>
            {inv.lines.map((line, i) => (
              <tr key={`${line.name}-${i}`}>
                <td>{i + 1}</td>
                <td>{line.name}</td>
                <td>{line.hsn}</td>
                <td className="num">{line.quantity}</td>
                <td className="num">{formatINR(line.rate)}</td>
                <td className="num">{formatINR(line.taxable)}</td>
                <td className="num">{formatINR(line.tax)}</td>
                <td className="num">{formatINR(line.gross)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="invoice-summary">
          <div className="invoice-tax">
            <h3>Tax summary</h3>
            <table>
              <tbody>
                <tr>
                  <th>Taxable value</th>
                  <td>{formatINR(inv.taxableTotal)}</td>
                </tr>
                {inv.intraState ? (
                  <>
                    <tr>
                      <th>CGST @ {inv.rate / 2}%</th>
                      <td>{formatINR(inv.cgst)}</td>
                    </tr>
                    <tr>
                      <th>SGST @ {inv.rate / 2}%</th>
                      <td>{formatINR(inv.sgst)}</td>
                    </tr>
                  </>
                ) : (
                  <tr>
                    <th>IGST @ {inv.rate}%</th>
                    <td>{formatINR(inv.igst)}</td>
                  </tr>
                )}
                <tr className="invoice-tax-total">
                  <th>Total GST</th>
                  <td>{formatINR(inv.totalTax)}</td>
                </tr>
              </tbody>
            </table>
            <p className="invoice-tax-note">
              {inv.intraState ? "Intra-state supply (CGST + SGST)." : "Inter-state supply (IGST)."} Catalogue prices include GST.
            </p>
          </div>

          <div className="invoice-totals">
            <table>
              <tbody>
                <tr>
                  <th>Subtotal (incl. GST)</th>
                  <td>{formatINR(inv.subtotal)}</td>
                </tr>
                <tr>
                  <th>Shipping (incl. GST)</th>
                  <td>{inv.shipping === 0 ? "FREE" : formatINR(inv.shipping)}</td>
                </tr>
                <tr className="invoice-grand">
                  <th>Invoice total</th>
                  <td>{formatINR(inv.total)}</td>
                </tr>
              </tbody>
            </table>
            <p className="invoice-words">
              <strong>Amount in words:</strong> {inv.amountInWords}
            </p>
          </div>
        </div>

        <footer className="invoice-foot">
          <p>
            <strong>Declaration:</strong> We declare that this invoice shows the actual price of the goods described and
            that all particulars are true and correct. This is a computer-generated tax invoice.
          </p>
          <p className="invoice-sign">
            For <strong>{SELLER.name}</strong>
            <br />
            <span>Authorised signatory</span>
          </p>
        </footer>
      </article>

      <div className="invoice-actions no-print" style={{ marginTop: 18 }}>
        <Link href={`/order-confirmation/${order.order_number}`} className="btn btn-outline">
          <CheckCircle2 size={16} /> Order page
        </Link>
        {order.tracking_number && (
          <Link href={`/order-confirmation/${order.order_number}#tracking`} className="btn btn-outline">
            <Truck size={16} /> Track shipment
          </Link>
        )}
      </div>
    </div>
  );
}
