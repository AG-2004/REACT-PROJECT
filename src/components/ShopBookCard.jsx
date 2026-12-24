import { useNavigate } from "react-router-dom";

function ShopBookCard({ book, onAddToCart }) {
  const navigate = useNavigate();

  function openDetails() {
    localStorage.setItem("selectedBook", JSON.stringify(book));

    navigate(`/book/${encodeURIComponent(book.id.split("/").pop())}`);
  }

  function handleAddToCart(event) {
    event.stopPropagation();
    onAddToCart(book);
  }

  return (
    <div
      className="shop-book-card"
      onClick={openDetails}
      role="button"
      tabIndex="0"
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          openDetails();
        }
      }}
    >
      <div className="shop-book-cover">
        {book.cover ? (
          <img src={book.cover} alt={book.title} />
        ) : (
          <div className="no-shop-cover">{book.title}</div>
        )}

        <span
          className={
            book.condition === "New"
              ? "condition new"
              : "condition used"
          }
        >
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

        <div className="shop-price">₹{book.price}</div>

        <button
          className="shop-add-button"
          type="button"
          onClick={handleAddToCart}
        >
          Add to Cart +
        </button>
      </div>
    </div>
  );
}

export default ShopBookCard;