function BookCard({ book, onAddToCart }) {
  function handleAddToCart(event) {
    event.stopPropagation();
    onAddToCart(book);
  }

  return (
    <div className="book-card">
      <div className="book-cover">
        {book.cover ? (
          <img src={book.cover} alt={book.title} />
        ) : (
          <div className="no-cover">
            {book.title}
          </div>
        )}
      </div>

      <div className="book-info">
        <h3>{book.title}</h3>

        <p>{book.author}</p>

        <div className="book-meta">
          <span>{book.genre}</span>
          <span>{book.year}</span>
        </div>

        <button
          className="add-cart"
          type="button"
          onClick={handleAddToCart}
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}

export default BookCard;