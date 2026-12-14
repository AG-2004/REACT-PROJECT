
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">

        <div className="footer-brand">
          <img src="/bibli-logo.png" alt="BIBLI logo" />
          <p>Original and second-hand books for every reader.</p>
        </div>

        <div>
          <h3>Shop</h3>
          <Link to="/books">New books</Link>
          <Link to="/books">Second-hand</Link>
          <Link to="/home#genres">Genres</Link>
        </div>

        <div>
          <h3>Company</h3>
          <Link to="/home#how-it-works">How it works</Link>
          <Link to="/home#sell-books">Sell books</Link>
          <Link to="/home">About us</Link>
        </div>

        <div>
          <h3>Help</h3>
          <Link to="/home">Shipping</Link>
          <Link to="/home">Returns</Link>
          <Link to="/home">Contact</Link>
        </div>

      </div>

      <div className="copyright">
        © 2026 BIBLI. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
