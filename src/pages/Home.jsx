import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import BooksSection from "../components/BooksSection";

import "./Home.css";

function getSavedCart() {
  try {
    return JSON.parse(localStorage.getItem("bibliCart") || "[]");
  } catch {
    return [];
  }
}

function getCartCount() {
  return getSavedCart().reduce(
    (total, item) => total + (Number(item.quantity) || 1),
    0
  );
}

function Home() {
  const [books, setBooks] = useState([]);
  const [cartCount, setCartCount] = useState(getCartCount);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    function syncCartCount() {
      setCartCount(getCartCount());
    }

    window.addEventListener("bibliCartUpdated", syncCartCount);
    window.addEventListener("storage", syncCartCount);

    return () => {
      window.removeEventListener("bibliCartUpdated", syncCartCount);
      window.removeEventListener("storage", syncCartCount);
    };
  }, []);

  // Fetch books from Open Library API
  useEffect(() => {
    fetch(
      "https://openlibrary.org/search.json?q=fiction&fields=key,title,author_name,cover_i,first_publish_year,subject&limit=8"
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to fetch books");
        }

        return response.json();
      })
      .then((data) => {
        const bookPromises = data.docs.map((book) => {
          return fetch(`https://openlibrary.org${book.key}.json`)
            .then((response) => response.json())
            .then((workData) => {
              let plot = "";

              if (typeof workData.description === "string") {
                plot = workData.description;
              } else if (workData.description) {
                plot = workData.description.value;
              }

              return {
                id: book.key,
                title: book.title,
                author: book.author_name
                  ? book.author_name[0]
                  : "Unknown Author",
                cover: book.cover_i
                  ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
                  : null,
                year: book.first_publish_year || "Not available",
                genre: book.subject
                  ? book.subject[0]
                  : "General",
                plot: plot
              };
            })
            .catch(() => {
              return {
                id: book.key,
                title: book.title,
                author: book.author_name
                  ? book.author_name[0]
                  : "Unknown Author",
                cover: book.cover_i
                  ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
                  : null,
                year: book.first_publish_year || "Not available",
                genre: book.subject
                  ? book.subject[0]
                  : "General",
                plot: ""
              };
            });
        });

        return Promise.all(bookPromises);
      })
      .then((booksData) => {
        setBooks(booksData);
      })
      .catch((error) => {
        console.log(error);
        setError("Unable to load books. Please try again.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Add selected book to cart
  function addToCart(book) {
    if (!book || !book.id) return;

    const savedCart = getSavedCart();

    const existingIndex = savedCart.findIndex(
      (item) => String(item.id) === String(book.id)
    );

    if (existingIndex !== -1) {
      savedCart[existingIndex] = {
        ...savedCart[existingIndex],
        quantity: (Number(savedCart[existingIndex].quantity) || 1) + 1
      };
    } else {
      savedCart.push({
        ...book,
        quantity: 1
      });
    }

    localStorage.setItem("bibliCart", JSON.stringify(savedCart));

    setCartCount(getCartCount());
    window.dispatchEvent(new Event("bibliCartUpdated"));
  }

  // Newsletter subscription
  function handleSubscribe(event) {
    event.preventDefault();

    if (email.trim() !== "") {
      setSubscribed(true);
      setEmail("");
    }
  }

  return (
    <div className="home-page">
      <Navbar cartCount={cartCount} />

      {/* HERO SECTION */}
      <section className="hero-section" id="home">
        <div className="hero-content">
          <span className="hero-tag">
            A LITTLE WORLD OF STORIES
          </span>

          <h1>
            Find your next
            <br />
            favourite <span>story.</span>
          </h1>

          <p>
            Discover beautiful new books and second-hand
            treasures waiting to be loved again.
          </p>

          <div className="hero-buttons">
            <Link to="/books" className="primary-button">
              Explore Books
            </Link>

            <a href="#how-it-works" className="secondary-button">
              How it works
            </a>
          </div>
        </div>

        <div className="hero-image">
          {/* <img src="/welcome.png" alt="" /> */}
        </div>
      </section>

      {/* BENEFITS SECTION */}
      <section className="benefits-section">
        <div className="benefit">
          <span></span>
          <h3>Books for everyone</h3>
          <p>Stories for every mood and every reader.</p>
        </div>

        <div className="benefit">
          <span></span>
          <h3>Give books a second life</h3>
          <p>Find pre-loved books at lovely prices.</p>
        </div>

        <div className="benefit">
          <span></span>
          <h3>Easy delivery</h3>
          <p>Your next favourite story, delivered home.</p>
        </div>

        <div className="benefit">
          <span></span>
          <h3>Happy reading</h3>
          <p>Discover something wonderful every day.</p>
        </div>
      </section>

      {/* GENRES SECTION */}
      <section className="genres-section" id="genres">
        <div className="section-heading">
          <h2>Explore your favourite genres</h2>
          <p>There is a story for everyone.</p>
        </div>

        <div className="genre-grid">
          <div className="genre-card">
            <span></span>
            <h3>Romance</h3>
          </div>

          <div className="genre-card">
            <span></span>
            <h3>Fantasy</h3>
          </div>

          <div className="genre-card">
            <span></span>
            <h3>Mystery</h3>
          </div>

          <div className="genre-card">
            <span></span>
            <h3>Fiction</h3>
          </div>

          <div className="genre-card">
            <span></span>
            <h3>Thriller</h3>
          </div>
        </div>
      </section>

      {/* BOOKS SECTION */}
      <section>
        {loading && <p>Loading books...</p>}

        {error && <p>{error}</p>}

        {!loading && !error && (
          <BooksSection
            books={books}
            onAddToCart={addToCart}
          />
        )}
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="steps-section" id="how-it-works">
        <div className="section-heading">
          <h2>How BIBLI works</h2>
          <p>Finding your next read is as easy as 1, 2, 3.</p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <span>01</span>
            <h3>Discover</h3>
            <p>Explore our collection of books.</p>
          </div>

          <div className="step-card">
            <span>02</span>
            <h3>Choose</h3>
            <p>Pick the stories you would love to read.</p>
          </div>

          <div className="step-card">
            <span>03</span>
            <h3>Enjoy</h3>
            <p>Get your books delivered and enjoy reading!</p>
          </div>
        </div>
      </section>

      {/* SELL BOOKS SECTION */}
      <section className="sell-section" id="sell-books">
        <div>
          <span>SHARE THE LOVE OF READING</span>

          <h2>Give your books a new home.</h2>

          <p>
            Have books you no longer read?
            Let someone else enjoy those stories.
          </p>
        </div>

        <Link to="/profile" className="primary-button">
          Sell Your Books
        </Link>
      </section>

      {/* REVIEWS SECTION */}
      <section className="reviews-section">
        <div className="section-heading">
          <h2>Readers love BIBLI</h2>
          <p>A little love from our reading community.</p>
        </div>

        <div className="reviews-grid">
          <div className="review-card">
            <span>★★★★★</span>
            <p>"Found some amazing books at wonderful prices!"</p>
            <h4>Happy Reader</h4>
          </div>

          <div className="review-card">
            <span>★★★★★</span>
            <p>"My favourite place to find my next reading adventure."</p>
            <h4>Book Lover</h4>
          </div>

          <div className="review-card">
            <span>★★★★★</span>
            <p>"The second-hand collection is absolutely lovely."</p>
            <h4>Regular Customer</h4>
          </div>
        </div>
      </section>

      {/* NEWSLETTER SECTION */}
      <section className="newsletter-section" id="newsletter">
        <h2>A little bookish goodness in your inbox.</h2>

        <p>
          Subscribe for new arrivals, reading recommendations and offers.
        </p>

        {subscribed ? (
          <p>Thank you for subscribing! 💚</p>
        ) : (
          <form onSubmit={handleSubscribe}>
            <input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <button type="submit">
              Subscribe
            </button>
          </form>
        )}
      </section>

      <Footer />
    </div>
  );
}

export default Home;