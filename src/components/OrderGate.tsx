export default function OrderGate({ failed }: { failed: boolean }) {
  return (
    <section className="section">
      <form method="get" className="container confirm-card" style={{ maxWidth: 480 }}>
        <h1>Verify your order</h1>
        <p>Enter the mobile number used for this order.</p>
        <label className="field">
          <span>Mobile number</span>
          <input name="phone" type="tel" required />
        </label>
        {failed && <p role="alert">That number did not match, or there were too many attempts.</p>}
        <button type="submit" className="btn btn-primary">View order</button>
      </form>
    </section>
  );
}
