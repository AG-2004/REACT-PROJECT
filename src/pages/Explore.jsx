
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import exploreHero from "../assets/explore-hero.png";
import "./Explore.css";

const genres = [
  { name: "Romance", subject: "romance", description: "Love stories and heartfelt moments." },
  { name: "Fantasy", subject: "fantasy", description: "Magical worlds and extraordinary adventures." },
  { name: "Mystery", subject: "mystery", description: "Secrets, clues and unexpected twists." },
  { name: "Thriller", subject: "thriller", description: "Suspenseful stories that keep you reading." },
  { name: "Horror", subject: "horror", description: "Dark tales and thrilling encounters." },
  { name: "Fiction", subject: "fiction", description: "Stories for every kind of reader." },
  { name: "Science Fiction", subject: "science_fiction", description: "Explore worlds beyond imagination." },
  { name: "Adventure", subject: "adventure", description: "Journeys worth getting lost in." },
];

const moods = [
  { name: "Cozy Reads", subject: "cozy", description: "Gentle stories for slow and peaceful days." },
  { name: "Page-Turners", subject: "thriller", description: "Books that are difficult to put down." },
  { name: "Feel-Good Stories", subject: "humor", description: "A little happiness between the pages." },
  { name: "Magical Escapes", subject: "magic", description: "Step into a world of wonder." },
];

const bookCache = {};

function formatBook(item, index, genre) {
  const coverId = item.cover_i || item.cover_id;

  return {
    id: item.key,
    title: item.title || "Untitled",
    author:
      item.author_name?.[0] ||
      item.authors?.[0]?.name ||
      "Unknown Author",
    cover: coverId
      ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
      : "",
    genre,
    price: 199 + (index % 6) * 40,
    rating: (4.1 + (index % 5) * 0.1).toFixed(1),
    condition: index % 3 === 0 ? "Second-hand" : "New",
    year: item.first_publish_year || "",
    description: item.description || "",
  };
}

function BookCard({ book, onOpen }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article
      className="explore-book-card"
      onClick={() => onOpen(book)}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(book);
        }
      }}
    >
      <div className="explore-book-cover">
        {book.cover && !imageFailed ? (
          <img
            src={book.cover}
            alt={book.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="explore-no-cover">
            <span>{book.title}</span>
            <small>{book.author}</small>
          </div>
        )}

        <span
          className={`explore-condition ${
            book.condition === "New" ? "new" : "used"
          }`}
        >
          {book.condition}
        </span>
      </div>

      <div className="explore-book-info">
        <p className="explore-book-genre">{book.genre}</p>
        <h3>{book.title}</h3>
        <p className="explore-book-author">{book.author}</p>

        <div className="explore-book-rating">
          <span>★</span> {book.rating} / 5
        </div>

        <div className="explore-book-bottom">
          <strong>₹{book.price}</strong>
          <span>View book →</span>
        </div>
      </div>
    </article>
  );
}

function Explore() {
  const navigate = useNavigate();

  const [activeSubject, setActiveSubject] = useState("romance");
  const [activeGenre, setActiveGenre] = useState("Romance");

  const [books, setBooks] = useState(bookCache.romance || []);
  const [trendingBooks, setTrendingBooks] = useState([]);

  const [loading, setLoading] = useState(!bookCache.romance);
  const [trendingLoading, setTrendingLoading] = useState(true);

  const [error, setError] = useState("");
  const [trendingError, setTrendingError] = useState("");

  const [retry, setRetry] = useState(0);
  const [trendingRetry, setTrendingRetry] = useState(0);

  // Fetch selected genre books.
  useEffect(() => {
    const controller = new AbortController();

    async function fetchGenreBooks() {
      if (bookCache[activeSubject] && retry === 0) {
        setBooks(bookCache[activeSubject]);
        setLoading(false);
        setError("");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `https://openlibrary.org/subjects/${activeSubject}.json?limit=8`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Could not load books");
        }

        const data = await response.json();

        const results = (data.works || [])
          .filter((book) => book.key)
          .slice(0, 8)
          .map((book, index) =>
            formatBook(
              {
                ...book,
                cover_i: book.cover_id,
                author_name: book.authors?.map(
                  (author) => author.name
                ),
              },
              index,
              activeGenre
            )
          );

        if (controller.signal.aborted) return;

        bookCache[activeSubject] = results;
        setBooks(results);

        if (results.length === 0) {
          setError("No books found in this category. Try another genre.");
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("We couldn't load these books. Please try again.");
          setBooks([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchGenreBooks();

    return () => controller.abort();
  }, [activeSubject, activeGenre, retry]);

  // Scroll to books after selecting a genre or mood.
  useEffect(() => {
    if (loading) return;

    const booksSection = document.getElementById(
      "explore-selected-books"
    );

    if (booksSection) {
      booksSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [loading, activeSubject]);

  // Fetch trending books separately.
  useEffect(() => {
    const controller = new AbortController();

    async function fetchTrendingBooks() {
      setTrendingLoading(true);
      setTrendingError("");

      try {
        let results = [];

        const response = await fetch(
          "https://openlibrary.org/trending/daily.json?limit=8",
          { signal: controller.signal }
        );

        if (response.ok) {
          const data = await response.json();

          results = (data.works || [])
            .filter((book) => book.key)
            .slice(0, 8)
            .map((book, index) =>
              formatBook(
                {
                  ...book,
                  cover_i: book.cover_id,
                  author_name: book.author_name ||
                    book.authors?.map((author) => author.name),
                },
                index,
                "Trending"
              )
            );
        }

        // Fallback collection if the trending endpoint has no books.
        if (results.length === 0) {
          const fallbackResponse = await fetch(
            "https://openlibrary.org/search.json?q=subject:fiction&sort=editions&fields=key,title,author_name,cover_i,first_publish_year&limit=8",
            { signal: controller.signal }
          );

          if (!fallbackResponse.ok) {
            throw new Error("Could not load books");
          }

          const fallbackData = await fallbackResponse.json();

          results = (fallbackData.docs || [])
            .filter((book) => book.key)
            .slice(0, 8)
            .map((book, index) =>
              formatBook(book, index, "Trending")
            );
        }

        if (controller.signal.aborted) return;

        setTrendingBooks(results);

        if (results.length === 0) {
          setTrendingError("No trending books are available right now.");
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setTrendingError(
            "We couldn't load trending books. Please try again."
          );
          setTrendingBooks([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setTrendingLoading(false);
        }
      }
    }

    fetchTrendingBooks();

    return () => controller.abort();
  }, [trendingRetry]);

  function chooseGenre(genre) {
    setActiveGenre(genre.name);
    setActiveSubject(genre.subject);
  }

  function chooseMood(mood) {
    setActiveGenre(mood.name);
    setActiveSubject(mood.subject);
  }

  function openBook(book) {
    localStorage.setItem("selectedBook", JSON.stringify(book));
    navigate(`/book/${book.id.split("/").pop()}`);
  }

  return (
    <div className="explore-page">
      <Navbar />

      {/* HERO */}
      <section className="explore-hero">
        <div className="explore-hero-content">
          <p className="explore-eyebrow">A WORLD OF STORIES AWAITS</p>
          <h1>Find your next favourite read</h1>
          <p>
            Discover stories that match your mood, spark your imagination
            and take you somewhere new.
          </p>

          <button
            className="explore-hero-button"
            onClick={() =>
              document.getElementById("explore-genres")?.scrollIntoView({
                behavior: "smooth",
              })
            }
          >
            Explore genres
          </button>
        </div>

        <div className="explore-hero-image">
          <img src={exploreHero} alt="Books and reading illustration" />
        </div>
      </section>

      {/* GENRES */}
      <section
        className="explore-genres section-container"
        id="explore-genres"
      >
        <div className="explore-section-heading">
          <p>FIND YOUR KIND OF STORY</p>
          <h2>Explore by Genre</h2>
          <span>
            Whatever you're in the mood for, there's a story waiting.
          </span>
        </div>

        <div className="explore-genre-grid">
          {genres.map((genre) => (
            <button
              key={genre.name}
              className={`explore-genre-card ${
                activeGenre === genre.name ? "active" : ""
              }`}
              onClick={() => chooseGenre(genre)}
            >
              <h3>{genre.name}</h3>
              <p>{genre.description}</p>
              <span>Explore →</span>
            </button>
          ))}
        </div>
      </section>

      {/* MOODS */}
      <section className="explore-moods section-container">
        <div className="explore-section-heading">
          <p>LET YOUR MOOD DECIDE</p>
          <h2>What are you in the mood for?</h2>
          <span>Choose a feeling and find a book to match it.</span>
        </div>

        <div className="explore-mood-grid">
          {moods.map((mood) => (
            <button
              key={mood.name}
              className={`explore-mood-card ${
                activeGenre === mood.name ? "active" : ""
              }`}
              onClick={() => chooseMood(mood)}
            >
              <h3>{mood.name}</h3>
              <p>{mood.description}</p>
              <span>Discover books →</span>
            </button>
          ))}
        </div>
      </section>

      {/* TRENDING BOOKS */}
      <section className="explore-trending section-container">
        <div className="explore-section-heading">
          <p>LOVED BY READERS</p>
          <h2>Trending Books</h2>
          <span>Stories readers are exploring right now.</span>
        </div>

        {trendingLoading ? (
          <p className="explore-message">Loading trending books...</p>
        ) : trendingError ? (
          <div className="explore-message">
            <p>{trendingError}</p>
            <button
              onClick={() =>
                setTrendingRetry((value) => value + 1)
              }
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="explore-books-grid">
            {trendingBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onOpen={openBook}
              />
            ))}
          </div>
        )}
      </section>

      {/* SELECTED GENRE BOOKS */}
      <section
        className="explore-selected-books section-container"
        id="explore-selected-books"
      >
        <div className="explore-section-heading">
          <p>HANDPICKED FOR YOUR INTERESTS</p>
          <h2>{activeGenre} Books</h2>
          <span>Explore books from this collection.</span>
        </div>

        {loading ? (
          <p className="explore-message">Finding books for you...</p>
        ) : error ? (
          <div className="explore-message">
            <p>{error}</p>
            <button onClick={() => setRetry((value) => value + 1)}>
              Try again
            </button>
          </div>
        ) : (
          <div className="explore-books-grid">
            {books.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onOpen={openBook}
              />
            ))}
          </div>
        )}
      </section>

      {/* BOTTOM BANNER */}
      <section className="explore-bottom-banner">
        <div>
          <p>YOUR NEXT CHAPTER STARTS HERE</p>
          <h2>Every book has a world inside.</h2>
          <span>
            Find the one that feels like it was written for you.
          </span>
        </div>

        <button onClick={() => navigate("/books")}>
          Shop all books →
        </button>
      </section>

      <Footer />
    </div>
  );
}

export default Explore;
