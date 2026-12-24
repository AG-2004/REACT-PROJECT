import { Link } from "react-router-dom";
import cartIcon from "../assets/cart-icon.svg";
import logo from "../assets/logo.png";
import "./Navbar.css";

function Navbar({ cartCount = 0 }) {
  let loggedInUser = null;

  try {
    loggedInUser = JSON.parse(
      localStorage.getItem("loggedInUser") || "null"
    );
  } catch {
    loggedInUser = null;
  }

  const isLoggedIn = Boolean(loggedInUser);

  return (
    <>
      <div className="announcement">
        PICK YOUR 3 FAVOURITE BOOKS AND GET 20–45% OFF.
        CHRISTMAS SALE IS LIVE. PICK YOUR STORIES TODAY!
      </div>

      <header className="navbar">
        <Link to="/home" className="brand">
          <img src={logo} alt="BIBLI logo" className="navbar-logo" />
        </Link>

        <nav className="nav-links">
          <Link to="/home">Home</Link>
          <Link to="/books">Shop books</Link>
          <Link to="/explore">Explore</Link>
          <Link to="/orders">My Orders</Link>
        </nav>

        <div className="nav-right">
          <input
            type="text"
            placeholder="Search a title, author or ISBN..."
            className="search-input"
          />

          {/* Cart */}
          <Link
            to="/cart"
            className="navbar-icon-link cart-button"
            aria-label={`Shopping cart with ${cartCount} items`}
            title="Shopping Cart"
          >
            <img
              src={cartIcon}
              alt=""
              className="navbar-action-icon"
            />

            {cartCount > 0 && (
              <span className="cart-count">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          {/* Wishlist */}
          <Link
            to="/wishlist"
            className="navbar-icon-link"
            aria-label="Wishlist"
            title="Wishlist"
          >
            <svg
              className="navbar-action-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.8 8.8c0 4.2-8.8 10-8.8 10s-8.8-5.8-8.8-10A4.8 4.8 0 0 1 12 6.2a4.8 4.8 0 0 1 8.8 2.6Z" />
            </svg>
          </Link>

          {/* Profile */}
          <Link
            to="/profile"
            className={`navbar-icon-link profile-icon-button ${
              isLoggedIn ? "logged-in" : ""
            }`}
            aria-label={isLoggedIn ? "Logged in profile" : "Profile"}
            title={isLoggedIn ? "Logged in" : "Not logged in"}
          >
            <svg
              className="navbar-action-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="9" r="3" />
              <path d="M6.5 19a6 6 0 0 1 11 0" />
            </svg>

            {isLoggedIn && <span className="profile-status-dot" />}
          </Link>
        </div>
      </header>
    </>
  );
}

export default Navbar;
