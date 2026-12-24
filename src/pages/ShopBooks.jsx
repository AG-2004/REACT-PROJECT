import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ShopBookCard from "../components/ShopBookCard";
import FilterSidebar from "../components/FilterSidebar";
import "./ShopBooks.css";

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

function ShopBooks() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("All");
  const [condition, setCondition] = useState("All");
  const [rating, setRating] = useState("0");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [cartCount, setCartCount] = useState(getCartCount);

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

  useEffect(() => {
    const bookList = [
      { title: "The Housemaid", genre: "Thriller" },
      { title: "The Silent Patient", genre: "Thriller" },
      { title: "Verity", genre: "Thriller" },
      { title: "A Good Girl's Guide to Murder", genre: "Mystery" },
      { title: "The Seven Husbands of Evelyn Hugo", genre: "Fiction" },
      { title: "The Love Hypothesis", genre: "Romance" },
      { title: "It Ends with Us", genre: "Romance" },
      { title: "The Fault in Our Stars", genre: "Romance" },
      { title: "Fourth Wing", genre: "Fantasy" },
      { title: "The Cruel Prince", genre: "Fantasy" },
      { title: "The Hunger Games", genre: "Fantasy" },
      { title: "The Shining", genre: "Horror" },
      { title: "Dracula", genre: "Horror" },
      { title: "Frankenstein", genre: "Horror" },
      { title: "The Midnight Library", genre: "Fiction" },
      { title: "The Song of Achilles", genre: "Fiction" },
      { title: "Pride and Prejudice", genre: "Romance" },
      { title: "Crime and Punishment", genre: "Mystery" }
    ];

    const fetchBooks = bookList.map((item) => {
      return fetch(
        `https://openlibrary.org/search.json?title=${encodeURIComponent(item.title)}&fields=key,title,author_name,cover_i&limit=1`
      )
        .then((response) => response.json())
        .then((data) => {
          if (!data.docs || data.docs.length === 0) {
            return null;
          }

          const book = data.docs[0];

          return {
            id: book.key,
            title: book.title,
            author: book.author_name
              ? book.author_name[0]
              : "Unknown Author",
            cover: book.cover_i
              ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`
              : null,
            genre: item.genre
          };
        })
        .catch(() => null);
    });

    Promise.all(fetchBooks)
      .then((results) => {
        const availableBooks = results.filter((book) => book !== null);

        const booksWithDetails = availableBooks.map((book, index) => ({
          ...book,
          price: 199 + (index % 5) * 50,
          rating: (4 + (index % 10) / 10).toFixed(1),
          condition: index % 2 === 0 ? "New" : "Second-hand"
        }));

        setBooks(booksWithDetails);
      })
      .catch((error) => {
        console.log("Error fetching books:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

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

  function clearFilters() {
    setGenre("All");
    setCondition("All");
    setRating("0");
    setMaxPrice("");
    setSearch("");
    setSortBy("default");
  }

  let filteredBooks = books.filter((book) => {
    const matchesSearch =
      book.title.toLowerCase().includes(search.toLowerCase()) ||
      book.author.toLowerCase().includes(search.toLowerCase());

    const matchesGenre = genre === "All" || book.genre === genre;
    const matchesCondition =
      condition === "All" || book.condition === condition;
    const matchesRating = Number(book.rating) >= Number(rating);
    const matchesPrice =
      maxPrice === "" || book.price <= Number(maxPrice);

    return (
      matchesSearch &&
      matchesGenre &&
      matchesCondition &&
      matchesRating &&
      matchesPrice
    );
  });

  if (sortBy === "low") {
    filteredBooks.sort((a, b) => a.price - b.price);
  } else if (sortBy === "high") {
    filteredBooks.sort((a, b) => b.price - a.price);
  } else if (sortBy === "rating") {
    filteredBooks.sort((a, b) => b.rating - a.rating);
  }

  return (
    <>
      <Navbar cartCount={cartCount} />

      <main className="shop-page">
        <div className="shop-heading">
          <p className="shop-small-heading">THE BIBLI BOOK CLUB</p>
          <h1>Find your next obsession.</h1>
          <p>
            From page-turning thrillers to romances that give you butterflies.
          </p>
        </div>

        <div className="shop-toolbar">
          <input
            type="text"
            placeholder="Search by book title or author..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="default">Sort by: Featured</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        <div className="shop-layout">
          <FilterSidebar
            genre={genre}
            setGenre={setGenre}
            condition={condition}
            setCondition={setCondition}
            rating={rating}
            setRating={setRating}
            maxPrice={maxPrice}
            setMaxPrice={setMaxPrice}
            clearFilters={clearFilters}
          />

          <section className="shop-results">
            <div className="results-heading">
              <h2>Books worth talking about</h2>
              <p>{filteredBooks.length} books found</p>
            </div>

            {loading ? (
              <p className="shop-message">Finding your next read...</p>
            ) : filteredBooks.length === 0 ? (
              <p className="shop-message">
                No books found. Try changing your filters.
              </p>
            ) : (
              <div className="shop-book-grid">
                {filteredBooks.map((book) => (
                  <ShopBookCard
                    key={book.id}
                    book={book}
                    onAddToCart={addToCart}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default ShopBooks;