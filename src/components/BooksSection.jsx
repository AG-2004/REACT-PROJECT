
import BookCard from "./BookCard";

function BooksSection({ books, onAddToCart }) {

  return (

    <section className="books-section" id="books">

      <div className="section-heading">
        <h2>Fresh on the shelf</h2>
        <p>Discover stories waiting to be read.</p>
      </div>

      <div className="book-grid">

        {books.map((book) => (

          <BookCard
            key={book.id}
            book={book}
            onAddToCart={onAddToCart}
          />

        ))}

      </div>

    </section>

  );
}

export default BooksSection;

