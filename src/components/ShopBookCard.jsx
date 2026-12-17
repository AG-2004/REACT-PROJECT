
function ShopBookCard({ book, onAddToCart }) {
  return (
    <div className="shop-book-card">

      <div className="shop-book-cover">
        {book.cover ? (
          <img src={book.cover} alt={book.title} />
        ) : (
          <div className="no-shop-cover">
            {book.title}
          </div>
        )}

        <span className={
          book.condition === "New"
            ? "condition new"
            : "condition used"
        }>
          {book.condition}
        </span>
      </div>

      <div className="shop-book-info">

        <p className="shop-genre">{book.genre}</p>

        <h3>{book.title}</h3>

        <p className="shop-author">{book.author}</p>

        <div className="shop-rating">
          <span>★</span> {book.rating} / 5
        </div>

        <div className="shop-price">
          ₹{book.price}
        </div>

        <button
          className="shop-add-button"
          onClick={onAddToCart}
        >
          Add to Cart +
        </button>

      </div>
    </div>
  );
}

export default ShopBookCard;
