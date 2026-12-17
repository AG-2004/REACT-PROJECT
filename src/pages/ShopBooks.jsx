
import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ShopBookCard from "../components/ShopBookCard";
import FilterSidebar from "../components/FilterSidebar";
import "./ShopBooks.css";

function ShopBooks() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("All");
  const [condition, setCondition] = useState("All");
  const [rating, setRating] = useState("0");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const genres = [
      { name: "Fiction", subject: "fiction" },
      { name: "Romance", subject: "romance" },
      { name: "Fantasy", subject: "fantasy" },
      { name: "Mystery", subject: "mystery" },
      { name: "Science Fiction", subject: "science_fiction" }
    ];

    const fetchBooks = genres.map((item) => {
      return fetch(
        `https://openlibrary.org/subjects/${item.subject}.json?limit=8`
      )
        .then((response) => response.json())
        .then((data) => {
          return data.works.map((book) => ({
            id: book.key,
            title: book.title,
            author: book.authors?.[0]?.name || "Unknown Author",
            cover: book.cover_id
              ? `https://covers.openlibrary.org/b/id/${book.cover_id}-M.jpg`
              : null,
            genre: item.name
          }));
        });
    });

    Promise.all(fetchBooks)
      .then((results) => {
        const allBooks = results.flat();

        // Remove duplicate books
        const uniqueBooks = allBooks.filter(
          (book, index, self) =>
            index === self.findIndex((item) => item.id === book.id)
        );

        // Sample BIBLI details for demonstration
        const booksWithDetails = uniqueBooks.map((book, index) => ({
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

  function addToCart() {
    setCartCount(cartCount + 1);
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

    const matchesGenre =
      genre === "All" || book.genre === genre;

    const matchesCondition =
      condition === "All" || book.condition === condition;

    const matchesRating =
      Number(book.rating) >= Number(rating);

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
          <p className="shop-small-heading">YOUR NEXT FAVOURITE READ</p>
          <h1>Find your next story.</h1>
          <p>Explore popular reads, hidden gems and second-hand treasures.</p>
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
            <option value="default">Sort by: Default</option>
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
              <h2>Explore Books</h2>
              <p>{filteredBooks.length} books found</p>
            </div>

            {loading ? (
              <p className="shop-message">Loading books...</p>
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
