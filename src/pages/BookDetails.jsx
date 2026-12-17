
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./BookDetails.css";

function BookDetails() {
  const { id } = useParams();

  const [book, setBook] = useState(null);
  const [plot, setPlot] = useState("");
  const [loading, setLoading] = useState(true);
  const [inCart, setInCart] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  const [specifications, setSpecifications] = useState({
    format: "Books",
    type: "Not available",
    publisher: "Not available",
    pages: "Not available",
    language: "Not available"
  });

  useEffect(() => {
    const savedBook = localStorage.getItem("selectedBook");

    if (!savedBook) {
      setLoading(false);
      return;
    }

    const bookData = JSON.parse(savedBook);

    if (bookData.id.split("/").pop() !== id) {
      setLoading(false);
      return;
    }

    setBook(bookData);

    const cart = JSON.parse(localStorage.getItem("bibliCart")) || [];
    const wishlist =
      JSON.parse(localStorage.getItem("bibliWishlist")) || [];

    setInCart(cart.some((item) => item.id === bookData.id));
    setWishlisted(wishlist.some((item) => item.id === bookData.id));

    fetch(`https://openlibrary.org${bookData.id}.json`)
      .then((response) => response.json())
      .then((workData) => {
        if (typeof workData.description === "string") {
          setPlot(workData.description);
        } else if (workData.description) {
          setPlot(workData.description.value);
        } else {
          setPlot("Description is not available for this book yet.");
        }
      })
      .catch(() => {
        setPlot("Description is not available for this book yet.");
      });

    fetch(`https://openlibrary.org${bookData.id}/editions.json?limit=10`)
      .then((response) => response.json())
      .then((editionData) => {
        if (editionData.entries && editionData.entries.length > 0) {
          const edition = editionData.entries.find(
            (item) =>
              item.physical_format ||
              item.publishers ||
              item.number_of_pages ||
              item.languages
          ) || editionData.entries[0];

          setSpecifications({
            format: "Books",
            type: edition.physical_format || "Not available",
            publisher: edition.publishers
              ? edition.publishers[0]
              : "Not available",
            pages: edition.number_of_pages
              ? edition.number_of_pages + " pages"
              : "Not available",
            language: edition.languages
              ? edition.languages
                  .map((item) => item.key.split("/").pop())
                  .join(", ")
              : "Not available"
          });
        }
      })
      .catch((error) => {
        console.log("Specifications could not be loaded:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  function toggleCart() {
    let cart = JSON.parse(localStorage.getItem("bibliCart")) || [];

    if (inCart) {
      cart = cart.filter((item) => item.id !== book.id);
      setInCart(false);
    } else {
      cart.push(book);
      setInCart(true);
    }

    localStorage.setItem("bibliCart", JSON.stringify(cart));
  }

  function toggleWishlist() {
    let wishlist =
      JSON.parse(localStorage.getItem("bibliWishlist")) || [];

    if (wishlisted) {
      wishlist = wishlist.filter((item) => item.id !== book.id);
      setWishlisted(false);
    } else {
      wishlist.push(book);
      setWishlisted(true);
    }

    localStorage.setItem("bibliWishlist", JSON.stringify(wishlist));
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="details-message">Loading book details...</div>
        <Footer />
      </>
    );
  }

  if (!book) {
    return (
      <>
        <Navbar />
        <div className="details-message">
          <h2>Book details not found.</h2>
          <Link to="/books">Back to Shop Books</Link>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="details-page">
        <Link to="/books" className="back-to-shop">
          ← Back to Shop Books
        </Link>

        <section className="book-details-main">

          {/* Book Cover */}
          <div className="details-cover">
            {book.cover ? (
              <img src={book.cover} alt={book.title} />
            ) : (
              <div className="details-no-cover">{book.title}</div>
            )}

            <span
              className={
                book.condition === "New"
                  ? "details-condition new"
                  : "details-condition used"
              }
            >
              {book.condition}
            </span>
          </div>

          {/* Book Information */}
          <div className="details-info">
            <p className="details-genre">{book.genre}</p>

            <h1>{book.title}</h1>

            <p className="details-author">by {book.author}</p>

            <div className="details-rating">
              <span>★</span> {book.rating} / 5
              <small> (Sample rating)</small>
            </div>

            <div className="details-price">
              ₹{book.price}
            </div>

            <p className="delivery-message">
              📦 This book can be delivered to your area.
            </p>

            <div className="details-buttons">
              <button
                className="details-cart-button"
                onClick={toggleCart}
              >
                {inCart ? "Remove from Cart" : "Add to Cart"}
              </button>

              <button
                className={`wishlist-icon ${wishlisted ? "active" : ""}`}
                onClick={toggleWishlist}
                aria-label={
                  wishlisted
                    ? "Remove from wishlist"
                    : "Add to wishlist"
                }
                title={
                  wishlisted
                    ? "Remove from Wishlist"
                    : "Add to Wishlist"
                }
              >
                {wishlisted ? "♥" : "♡"}
              </button>
            </div>

            <p className="details-condition-text">
              {book.condition === "Second-hand"
                ? "♻️ Pre-loved book — giving stories another life."
                : "✨ Brand-new book, ready for your bookshelf."}
            </p>
          </div>

          {/* Full Specifications - Always Visible */}
          <div className="book-specifications">
            <h2>Full Specifications</h2>

            <div className="specification-item">
              <strong>Author:</strong>
              <span>{book.author || "Not available"}</span>
            </div>

            <div className="specification-item">
              <strong>Format:</strong>
              <span>{specifications.format}</span>
            </div>

            <div className="specification-item">
              <strong>Type:</strong>
              <span>{specifications.type}</span>
            </div>

            <div className="specification-item">
              <strong>Publisher:</strong>
              <span>{specifications.publisher}</span>
            </div>

            <div className="specification-item">
              <strong>Number of pages:</strong>
              <span>{specifications.pages}</span>
            </div>

            <div className="specification-item">
              <strong>Language:</strong>
              <span>{specifications.language}</span>
            </div>

            <div className="specification-item">
              <strong>Condition:</strong>
              <span>{book.condition}</span>
            </div>

            <div className="specification-item">
              <strong>Genre:</strong>
              <span>{book.genre}</span>
            </div>
          </div>

        </section>

        {/* Book Description */}
        <section className="book-description">
          <h2>Description</h2>
          <p>
            {plot || "Description is not available for this book yet."}
          </p>
        </section>

        {/* Reader Reviews */}
        <section className="book-reviews">
          <div className="reviews-heading">
            <h2>Reader Reviews</h2>
            <span>Sample reviews</span>
          </div>

          <div className="review-grid">
            <div className="review-card">
              <div className="review-stars">★★★★★</div>
              <h3>A wonderful read!</h3>
              <p>
                A lovely addition to my reading list. I would recommend
                exploring this book.
              </p>
              <span>— BIBLI Reader</span>
            </div>

            <div className="review-card">
              <div className="review-stars">★★★★☆</div>
              <h3>Worth picking up</h3>
              <p>
                A great choice for anyone looking for their next
                interesting read.
              </p>
              <span>— BIBLI Reader</span>
            </div>
          </div>
        </section>

      </main>

      <Footer />
    </>
  );
}

export default BookDetails;
