
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Checkout.css";

function Checkout() {
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null);

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
  });

  useEffect(() => {
    try {
      const savedCart = JSON.parse(
        localStorage.getItem("bibliCart") || "[]"
      );

      setCartItems(Array.isArray(savedCart) ? savedCart : []);
    } catch {
      setCartItems([]);
    }
  }, []);

  const getPrice = (book) => {
    return Number(book.price || 0);
  };

  const getQuantity = (book) => {
    return Math.max(1, Number(book.quantity || 1));
  };

  const getTitle = (book) => {
    return book.title || book.name || "Untitled Book";
  };

  const getCover = (book) => {
    return (
      book.cover ||
      book.coverImage ||
      book.image ||
      book.coverUrl ||
      ""
    );
  };

  const subtotal = useMemo(() => {
    return cartItems.reduce(
      (total, book) => total + getPrice(book) * getQuantity(book),
      0
    );
  }, [cartItems]);

  const deliveryCharge = cartItems.length > 0 ? 40 : 0;
  const total = subtotal + deliveryCharge;

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleDemoPayment(event) {
    event.preventDefault();

    if (cartItems.length === 0) {
      return;
    }

    const newOrder = {
      orderId: `BIBLI${Date.now()}`,
      items: cartItems,
      customer: formData,
      subtotal,
      deliveryCharge,
      total,
      paymentMethod: "Demo Payment",
      paymentStatus: "Successful",
      orderDate: new Date().toISOString(),
    };

    try {
      const savedOrders = JSON.parse(
        localStorage.getItem("bibliOrders") || "[]"
      );

      const orders = Array.isArray(savedOrders) ? savedOrders : [];

      localStorage.setItem(
        "bibliOrders",
        JSON.stringify([...orders, newOrder])
      );

      localStorage.removeItem("bibliCart");
      window.dispatchEvent(new Event("bibliCartUpdated"));

      setOrderDetails(newOrder);
      setOrderPlaced(true);
    } catch {
      alert("Something went wrong while placing your order. Please try again.");
    }
  }

  if (orderPlaced && orderDetails) {
    return (
      <>
        <Navbar cartCount={0} />

        <main className="checkout-success">
          <div className="success-icon">✓</div>
          <p className="success-label">ORDER CONFIRMED</p>
          <h1>Your books are on their way!</h1>
          <p className="success-message">
            Your demo payment was successful. Thank you for shopping with BIBLI!
          </p>

          <div className="success-order-card">
            <p>
              <span>Order ID</span>
              <strong>{orderDetails.orderId}</strong>
            </p>
            <p>
              <span>Payment</span>
              <strong>Demo Payment · Successful</strong>
            </p>
            <p>
              <span>Total paid</span>
              <strong>₹{orderDetails.total.toFixed(2)}</strong>
            </p>
            <p>
              <span>Delivering to</span>
              <strong>{orderDetails.customer.fullName}</strong>
            </p>
          </div>

          <Link to="/home" className="checkout-home-btn">
            Continue Shopping
          </Link>
        </main>

        <Footer />
      </>
    );
  }

  if (cartItems.length === 0) {
    return (
      <>
        <Navbar cartCount={0} />

        <main className="checkout-empty">
          <div className="checkout-empty-icon">📚</div>
          <h1>Your cart is empty</h1>
          <p>Add some books before proceeding to checkout.</p>
          <Link to="/books" className="checkout-home-btn">
            Explore Books
          </Link>
        </main>

        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar cartCount={cartItems.reduce(
        (count, book) => count + getQuantity(book),
        0
      )} />

      <main className="checkout-page">
        <div className="checkout-heading">
          <p className="checkout-eyebrow">ALMOST YOURS!</p>
          <h1>Checkout</h1>
          <p>Just a few details before your books find a new home.</p>
        </div>

        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={handleDemoPayment}>
            <section className="checkout-section">
              <h2>01. Delivery Details</h2>

              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={handleChange}
                required
              />

              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="Enter your 10-digit phone number"
                value={formData.phone}
                onChange={handleChange}
                pattern="[0-9]{10}"
                maxLength="10"
                required
              />

              <label htmlFor="address">Full Address</label>
              <textarea
                id="address"
                name="address"
                placeholder="House number, street, area"
                value={formData.address}
                onChange={handleChange}
                rows="3"
                required
              />

              <div className="checkout-input-row">
                <div>
                  <label htmlFor="city">City</label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    placeholder="Your city"
                    value={formData.city}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="pincode">PIN Code</label>
                  <input
                    id="pincode"
                    name="pincode"
                    type="text"
                    placeholder="6-digit PIN"
                    value={formData.pincode}
                    onChange={handleChange}
                    pattern="[0-9]{6}"
                    maxLength="6"
                    required
                  />
                </div>
              </div>
            </section>

            <section className="checkout-section payment-section">
              <h2>02. Payment Method</h2>

              <div className="demo-payment-option">
                <div className="demo-payment-radio">✓</div>
                <div>
                  <h3>Demo Payment</h3>
                  <p>
                    Simulated payment for project demonstration. No real
                    money will be charged.
                  </p>
                </div>
                <span className="demo-tag">DEMO</span>
              </div>

              <button type="submit" className="demo-pay-btn">
                Pay ₹{total.toFixed(2)} with Demo Payment
              </button>

              <p className="demo-disclaimer">
                This is a demo checkout. Do not enter any banking or card details.
              </p>
            </section>
          </form>

          <aside className="checkout-summary">
            <h2>Your Order</h2>

            <div className="checkout-items">
              {cartItems.map((book, index) => (
                <div className="checkout-book" key={book.id || book.key || index}>
                  {getCover(book) ? (
                    <img src={getCover(book)} alt={getTitle(book)} />
                  ) : (
                    <div className="checkout-book-placeholder">📖</div>
                  )}

                  <div className="checkout-book-info">
                    <h3>{getTitle(book)}</h3>
                    <p>Qty: {getQuantity(book)}</p>
                    <strong>
                      ₹{(getPrice(book) * getQuantity(book)).toFixed(2)}
                    </strong>
                  </div>
                </div>
              ))}
            </div>

            <div className="checkout-price-row">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>

            <div className="checkout-price-row">
              <span>Delivery</span>
              <span>₹{deliveryCharge.toFixed(2)}</span>
            </div>

            <div className="checkout-total-row">
              <span>Total</span>
              <strong>₹{total.toFixed(2)}</strong>
            </div>

            <Link to="/cart" className="back-to-cart">
              ← Back to Cart
            </Link>
          </aside>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default Checkout;
