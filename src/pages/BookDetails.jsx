
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./BookDetails.css";

function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [plot, setPlot] = useState("");
  const [loading, setLoading] = useState(true);
  const [inCart, setInCart] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [similarBooks, setSimilarBooks] = useState([]);
  const [showAllSpecifications, setShowAllSpecifications] = useState(false);

  const [specifications, setSpecifications] = useState({
    format: "Books",
    type: "Not available",
    publisher: "Not available",
    pages: "Not available",
    language: "Not available",
  });

  useEffect(() => {
    async function loadBookDetails() {
      setLoading(true);
      setBook(null);
      setPlot("");
      setSimilarBooks([]);
      setShowAllSpecifications(false);

      try {
        const savedBook = localStorage.getItem("selectedBook");

        if (!savedBook) {
          setLoading(false);
          return;
        }

        const bookData = JSON.parse(savedBook);

        if (!bookData.id || bookData.id.split("/").pop() !== id) {
          setLoading(false);
          return;
        }

        setBook(bookData);

        const cart = JSON.parse(localStorage.getItem("bibliCart")) || [];
        const wishlist =
          JSON.parse(localStorage.getItem("bibliWishlist")) || [];

        setInCart(cart.some((item) => item.id === bookData.id));
        setWishlisted(wishlist.some((item) => item.id === bookData.id));

        // Fetch book description
        try {
          const response = await fetch(
            `https://openlibrary.org${bookData.id}.json`
          );

          if (!response.ok) {
            throw new Error("Description request failed");
          }

          const workData = await response.json();

          if (typeof workData.description === "string") {
            setPlot(workData.description);
          } else if (workData.description?.value) {
            setPlot(workData.description.value);
          } else {
            setPlot("Description is not available for this book yet.");
          }
        } catch (error) {
          setPlot("Description is not available for this book yet.");
        }

        // Fetch book specifications
        try {
          const response = await fetch(
            `https://openlibrary.org${bookData.id}/editions.json?limit=10`
          );

          if (!response.ok) {
            throw new Error("Specifications request failed");
          }

          const editionData = await response.json();

          if (editionData.entries && editionData.entries.length > 0) {
            const edition =
              editionData.entries.find(
                (item) =>
                  item.physical_format ||
                  item.publishers ||
                  item.number_of_pages ||
                  item.languages
              ) || editionData.entries[0];

            setSpecifications({
              format: "Books",
              type: edition.physical_format || "Not available",
              publisher: edition.publishers?.[0] || "Not available",
              pages: edition.number_of_pages
                ? `${edition.number_of_pages} pages`
                : "Not available",
              language: edition.languages
                ? edition.languages
                    .map((item) => item.key.split("/").pop())
                    .join(", ")
                : "Not available",
            });
          }
        } catch (error) {
          console.log("Specifications could not be loaded:", error);
        }

        // Fetch similar genre books
        try {
          const genreSlug = (bookData.genre || "fiction")
            .toLowerCase()
            .replace(/ /g, "_");

          const response = await fetch(
            `https://openlibrary.org/subjects/${genreSlug}.json?limit=12`
          );

          if (!response.ok) {
            throw new Error("Similar books request failed");
          }

          const data = await response.json();

          if (data.works) {
            const similar = data.works
              .filter((item) => item.key !== bookData.id)
              .slice(0, 6)
              .map((item, index) => ({
                id: item.key,
                title: item.title,
                author:
                  item.authors?.length > 0
                    ? item.authors[0].name
                    : "Unknown Author",
                cover: item.cover_id
                  ? `https://covers.openlibrary.org/b/id/${item.cover_id}-M.jpg`
                  : null,
                genre: bookData.genre || "Fiction",
                price: 199 + index * 50,
                rating: (4.1 + index * 0.1).toFixed(1),
                condition: index % 2 === 0 ? "New" : "Second-hand",
              }));

            setSimilarBooks(similar);
          }
        } catch (error) {
          console.log("Similar books could not be loaded:", error);
        }
      } catch (error) {
        console.log("Book details could not be loaded:", error);
      } finally {
        setLoading(false);
      }
    }

    loadBookDetails();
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

  function openSimilarBook(similarBook) {
    localStorage.setItem("selectedBook", JSON.stringify(similarBook));
    navigate(`/book/${similarBook.id.split("/").pop()}`);
    window.scrollTo(0, 0);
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

  const allSpecifications = [
    { label: "Author", value: book.author || "Not available" },
    { label: "Format", value: specifications.format },
    { label: "Type", value: specifications.type },
    { label: "Publisher", value: specifications.publisher },
    { label: "Number of pages", value: specifications.pages },
    { label: "Language", value: specifications.language },
    { label: "Condition", value: book.condition || "Not available" },
    { label: "Genre", value: book.genre || "Not available" },
  ];

  const visibleSpecifications = showAllSpecifications
    ? allSpecifications
    : allSpecifications.slice(0, 4);

  return (
    <>
      <Navbar />

      <main className="details-page">
        <Link
          to="/books"
          className="back-arrow"
          aria-label="Back to Shop Books"
          title="Back to Shop Books"
        >
          ←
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

            <div className="details-price">₹{book.price}</div>

            <p className="delivery-message">
              📦 This book can be delivered to your area.
            </p>

            <div className="details-buttons">
              <button className="details-cart-button" onClick={toggleCart}>
                {inCart ? "Remove from Cart" : "Add to Cart"}
              </button>

              <button
                className={`wishlist-icon ${wishlisted ? "active" : ""}`}
                onClick={toggleWishlist}
                aria-label={
                  wishlisted ? "Remove from wishlist" : "Add to wishlist"
                }
                title={wishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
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

          {/* Sponsored Promotion */}
          <aside className="sponsored-ad">
            <span className="sponsored-label">SPONSORED</span>

            <div className="ad-illustration">
              <div className="ad-book ad-book-one">READ</div>
              <div className="ad-book ad-book-two">DREAM</div>
              <div className="ad-book ad-book-three">REPEAT</div>
            </div>

            <p className="ad-small-heading">A LITTLE BIBLI MAGIC</p>

            <h2>Your next favourite story is waiting.</h2>

            <p className="ad-description">
              Find fresh reads, hidden gems and pre-loved stories waiting for
              a new home.
            </p>

            <div className="ad-offer">
              <span>BOOK LOVERS' SPECIAL</span>
              <strong>Save up to 20%</strong>
              <small>On selected reads</small>
            </div>

            <Link to="/books" className="ad-button">
              Explore Books →
            </Link>

            <span className="ad-footer">Made for curious readers ♡</span>
          </aside>
        </section>

        {/* Book Description */}
        <section className="book-description">
          <h2>Description</h2>
          <p>
            {plot || "Description is not available for this book yet."}
          </p>
        </section>

        {/* Book Specifications */}
        <section className="book-specifications">
          <div className="specifications-heading">
            <h2>Book Specifications</h2>

            <button
              className={`specifications-toggle ${
                showAllSpecifications ? "expanded" : ""
              }`}
              onClick={() =>
                setShowAllSpecifications(!showAllSpecifications)
              }
              aria-label={
                showAllSpecifications
                  ? "Show fewer specifications"
                  : "Show all specifications"
              }
              aria-expanded={showAllSpecifications}
              title={
                showAllSpecifications
                  ? "Show fewer specifications"
                  : "Show all specifications"
              }
            >
              <span>⌄</span>
            </button>
          </div>

          <div className="specifications-grid">
            {visibleSpecifications.map((item) => (
              <div className="specification-item" key={item.label}>
                <strong>{item.label}:</strong>
                <span>{item.value}</span>
              </div>
            ))}
          </div>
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
                A great choice for anyone looking for their next interesting
                read.
              </p>
              <span>— BIBLI Reader</span>
            </div>
          </div>
        </section>

        {/* Similar Genre Books */}
        {similarBooks.length > 0 && (
          <section className="similar-books-section">
            <div className="similar-books-heading">
              <h2>More to Explore</h2>
              <p>More stories from the {book.genre} genre.</p>
            </div>

            <div className="similar-books-grid">
              {similarBooks.map((similarBook) => (
                <div
                  className="similar-book-card"
                  key={similarBook.id}
                  onClick={() => openSimilarBook(similarBook)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      openSimilarBook(similarBook);
                    }
                  }}
                >
                  <div className="similar-book-cover">
                    {similarBook.cover ? (
                      <img
                        src={similarBook.cover}
                        alt={similarBook.title}
                      />
                    ) : (
                      <div className="similar-no-cover">
                        {similarBook.title}
                      </div>
                    )}

                    <span
                      className={
                        similarBook.condition === "New"
                          ? "similar-condition new"
                          : "similar-condition used"
                      }
                    >
                      {similarBook.condition}
                    </span>
                  </div>

                  <div className="similar-book-info">
                    <p>{similarBook.genre}</p>
                    <h3>{similarBook.title}</h3>

                    <span className="similar-author">
                      {similarBook.author}
                    </span>

                    <div className="similar-rating">
                      ★ {similarBook.rating} / 5
                    </div>

                    <div className="similar-price">
                      ₹{similarBook.price}
                    </div>

                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        openSimilarBook(similarBook);
                      }}
                    >
                      View Book
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}

export default BookDetails;
