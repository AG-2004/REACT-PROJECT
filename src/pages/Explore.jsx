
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

// Four selected bestselling books
const trendingSelection = [
  {
    title: "The Housemaid",
    author: "Freida McFadden",
    isbn: "9781538742570",
    genre: "Thriller",
    price: 399,
    rating: "4.8",
  },
  {
    title: "Fourth Wing",
    author: "Rebecca Yarros",
    isbn: "9781649374042",
    genre: "Fantasy",
    price: 499,
    rating: "4.8",
  },
  {
    title: "Onyx Storm",
    author: "Rebecca Yarros",
    isbn: "9781649374189",
    genre: "Fantasy",
    price: 549,
    rating: "4.7",
  },
  {
    title: "The Women",
    author: "Kristin Hannah",
    isbn: "9781250178633",
    genre: "Historical Fiction",
    price: 449,
    rating: "4.8",
  },
];

function formatBook(item, index, genre) {
  return {
    id: item.key,
    title: item.title || "Untitled",
    author: item.author_name?.[0] || item.authors?.[0]?.name || "Unknown Author",
    cover: item.cover_i
      ? `https://covers.openlibrary.org/b/id/${item.cover_i}-L.jpg`
      : item.cover_id
      ? `https://covers.openlibrary.org/b/id/${item.cover_id}-L.jpg`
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
        {book.cover ? (
          <img src={book.cover} alt={book.title} />
        ) : (
          <div className="explore-no-cover">{book.title}</div>
        )}

        <span className={`explore-condition ${book.condition === "New" ? "new" : "used"}`}>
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
  const [books, setBooks] = useState([]);
  const [trendingBooks, setTrendingBooks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [trendingLoading, setTrendingLoading] = useState(true);

  const [error, setError] = useState("");
  const [trendingError, setTrendingError] = useState("");

  const [retry, setRetry] = useState(0);
  const [trendingRetry, setTrendingRetry] = useState(0);

  // Fetch books for the selected genre or mood
  useEffect(() => {
    const controller = new AbortController();

    async function fetchGenreBooks() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `https://openlibrary.org/subjects/${activeSubject}.json?limit=12`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Could not load books");
        }

        const data = await response.json();

        const results = (data.works || [])
          .filter((book) => book.key)
          .map((book, index) =>
            formatBook(
              {
                ...book,
                cover_i: book.cover_id,
                author_name: book.authors?.map((author) => author.name),
              },
              index,
              activeGenre
            )
          );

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

  // Fetch exactly four selected bestselling books
  useEffect(() => {
    const controller = new AbortController();

    async function fetchTrendingBooks() {
      setTrendingLoading(true);
      setTrendingError("");

      try {
        const results = await Promise.all(
          trendingSelection.map(async (selectedBook) => {
            const response = await fetch(
              `https://openlibrary.org/search.json?isbn=${selectedBook.isbn}&fields=key,title,author_name,cover_i,first_publish_year&limit=1`,
              { signal: controller.signal }
            );

            if (!response.ok) {
              throw new Error("Could not load selected books");
            }

            const data = await response.json();
            const result = data.docs?.[0];

            if (!result?.key) {
              throw new Error(`Could not find ${selectedBook.title}`);
            }

            return {
              ...formatBook(result, 0, selectedBook.genre),
              title: selectedBook.title,
              author: selectedBook.author,
              cover: `https://covers.openlibrary.org/b/isbn/${selectedBook.isbn}-L.jpg`,
              price: selectedBook.price,
              rating: selectedBook.rating,
              condition: "New",
            };
          })
        );

        if (!controller.signal.aborted) {
          setTrendingBooks(results);
        }
      } catch (err) {
        if (err.name !== "AbortError" && !controller.signal.aborted) {
          setTrendingError(
            "We couldn't load the featured books. Please try again."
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

      <section className="explore-genres section-container" id="explore-genres">
        <div className="explore-section-heading">
          <p>FIND YOUR KIND OF STORY</p>
          <h2>Explore by Genre</h2>
          <span>Whatever you're in the mood for, there's a story waiting.</span>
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

      {/* TRENDING BOOKS - ONLY FOUR BOOKS */}
      <section className="explore-trending section-container">
        <div className="explore-section-heading">
          <p>LOVED BY READERS</p>
          <h2>Trending Books</h2>
          <span>Popular bestselling stories worth adding to your shelf.</span>
        </div>

        {trendingLoading ? (
          <p className="explore-message">Loading featured books...</p>
        ) : trendingError ? (
          <div className="explore-message">
            <p>{trendingError}</p>
            <button onClick={() => setTrendingRetry((value) => value + 1)}>
              Try again
            </button>
          </div>
        ) : (
          <div className="explore-books-grid">
            {trendingBooks.map((book) => (
              <BookCard key={book.id} book={book} onOpen={openBook} />
            ))}
          </div>
        )}
      </section>

      <section className="explore-selected-books section-container">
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
              <BookCard key={book.id} book={book} onOpen={openBook} />
            ))}
          </div>
        )}
      </section>

      <section className="explore-bottom-banner">
        <div>
          <p>YOUR NEXT CHAPTER STARTS HERE</p>
          <h2>Every book has a world inside.</h2>
          <span>Find the one that feels like it was written for you.</span>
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
