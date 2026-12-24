
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Cart.css";

function Cart() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    loadCart();
  }, []);

  function loadCart() {
    try {
      const savedCart = JSON.parse(
        localStorage.getItem("bibliCart") || "[]"
      );

      const updatedCart = savedCart.map((item) => ({
        ...item,
        quantity: Math.max(1, Number(item.quantity) || 1),
      }));

      setCartItems(updatedCart);
      localStorage.setItem("bibliCart", JSON.stringify(updatedCart));
    } catch (error) {
      console.error("Error loading cart:", error);
      setCartItems([]);
    }
  }

  function updateCart(updatedCart) {
    setCartItems(updatedCart);
    localStorage.setItem("bibliCart", JSON.stringify(updatedCart));
    window.dispatchEvent(new Event("bibliCartUpdated"));
  }

  function increaseQuantity(id) {
    const updatedCart = cartItems.map((item) =>
      item.id === id
        ? { ...item, quantity: item.quantity + 1 }
        : item
    );

    updateCart(updatedCart);
  }

  function decreaseQuantity(id) {
    const updatedCart = cartItems.map((item) =>
      item.id === id
        ? { ...item, quantity: Math.max(1, item.quantity - 1) }
        : item
    );

    updateCart(updatedCart);
  }

  function removeItem(id) {
    const updatedCart = cartItems.filter((item) => item.id !== id);
    updateCart(updatedCart);
  }

  function clearCart() {
    updateCart([]);
  }

  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.price || 0) * item.quantity,
    0
  );

  function getBookImage(item) {
    return (
      item.cover ||
      item.image ||
      item.coverImage ||
      item.thumbnail ||
      ""
    );
  }

  return (
    <>
      <Navbar cartCount={totalItems} />

      <main className="bibli-cart-page">
        <section className="bibli-cart-heading">
          <p className="bibli-cart-label">YOUR BIBLI COLLECTION</p>
          <h1>Your Cart<span>.</span></h1>
          <p>Your next favourite read might be waiting right here.</p>
        </section>

        {cartItems.length === 0 ? (
          <section className="bibli-empty-cart">
            <div className="bibli-empty-icon">♡</div>

            <h2>Your cart is feeling a little empty!</h2>

            <p>
              You haven't added any books yet. Explore our collection
              and find a story worth keeping.
            </p>

            <Link to="/books" className="bibli-cart-shop-btn">
              Explore Books
            </Link>
          </section>
        ) : (
          <section className="bibli-cart-content">
            <div className="bibli-cart-products">
              <div className="bibli-cart-products-heading">
                <h2>Your Books</h2>
                <span>{totalItems} items</span>
              </div>

              {cartItems.map((item) => (
                <article className="bibli-cart-item" key={item.id}>
                  <div className="bibli-cart-book-image">
                    {getBookImage(item) ? (
                      <img
                        src={getBookImage(item)}
                        alt={item.title || "Book cover"}
                      />
                    ) : (
                      <div className="bibli-cart-no-image">
                        {item.title || "Book"}
                      </div>
                    )}
                  </div>

                  <div className="bibli-cart-book-info">
                    <p className="bibli-cart-book-category">
                      {item.genre || item.category || "BIBLI BOOK"}
                    </p>

                    <h3>{item.title || "Untitled Book"}</h3>

                    <p className="bibli-cart-author">
                      By {item.author || "Unknown Author"}
                    </p>

                    <div className="bibli-cart-item-bottom">
                      <div className="bibli-cart-quantity">
                        <button
                          type="button"
                          onClick={() => decreaseQuantity(item.id)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          type="button"
                          onClick={() => increaseQuantity(item.id)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <strong>
                        ₹{Number(item.price || 0) * item.quantity}
                      </strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="bibli-cart-remove"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove book"
                    title="Remove book"
                  >
                    ×
                  </button>
                </article>
              ))}

              <div className="bibli-cart-actions">
                <Link to="/books">← Continue Shopping</Link>

                <button type="button" onClick={clearCart}>
                  Clear Cart
                </button>
              </div>
            </div>

            <aside className="bibli-cart-summary">
              <h2>Order Summary</h2>

              <div className="bibli-summary-row">
                <span>Books ({totalItems})</span>
                <span>₹{subtotal}</span>
              </div>

              <div className="bibli-summary-row">
                <span>Delivery</span>
                <span className="bibli-delivery-text">
                  Calculated later
                </span>
              </div>

              <div className="bibli-summary-line" />

              <div className="bibli-summary-total">
                <span>Subtotal</span>
                <strong>₹{subtotal}</strong>
              </div>

              <button
                type="button"
                className="bibli-checkout-btn"
                onClick={() => navigate("/checkout")}
              >
                Checkout
              </button>

              <p className="bibli-summary-note">
                Review your order and complete your demo payment at checkout.
              </p>
            </aside>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}

export default Cart;
