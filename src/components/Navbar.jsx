
import { Link } from "react-router-dom";

function Navbar({ cartCount }) {
  return (
    <>
      <div className="announcement">
        PICK YOUR 3 FAVOURITE BOOKS AND GET 20–45% OFF.
        CHRISTMAS SALE IS LIVE. PICK YOUR STORIES TODAY!
      </div>

      <header className="navbar">
        <Link to="/home" className="brand">
          <img src="/bibli-logo.png" alt="BIBLI logo" />
        </Link>

        <nav className="nav-links">
          <Link to="/home">Home</Link>
          <Link to="/books">Shop books</Link>
          <Link to="/home#genres">Genres</Link>
          <Link to="/home#how-it-works">How it works</Link>
        </nav>

        <div className="nav-right">
          <input
            type="text"
            placeholder="Search a title, author or ISBN..."
            className="search-input"
          />

          <Link to="/cart" className="cart-button">
            Cart <span>{cartCount}</span>
          </Link>

          <button className="icon-button">♡</button>

          <Link to="/profile" className="icon-button">
            ♙
          </Link>
        </div>
      </header>
    </>
  );
}

export default Navbar;
