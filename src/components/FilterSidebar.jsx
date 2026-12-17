
function FilterSidebar({
  genre,
  setGenre,
  condition,
  setCondition,
  rating,
  setRating,
  maxPrice,
  setMaxPrice,
  clearFilters
}) {
  return (
    <aside className="filter-sidebar">

      <div className="filter-heading">
        <h2>Filters</h2>

        <button onClick={clearFilters}>
          Clear All
        </button>
      </div>

      {/* Genre Filter */}
      <div className="filter-group">
        <h3>Genre</h3>

        <select
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
        >
          <option value="All">All Genres</option>
          <option value="Fiction">Fiction</option>
          <option value="Romance">Romance</option>
          <option value="Fantasy">Fantasy</option>
          <option value="Mystery">Mystery</option>
          <option value="Thriller">Thriller</option>
          <option value="Science Fiction">Science Fiction</option>
        </select>
      </div>

      {/* Price Filter */}
      <div className="filter-group">
        <h3>Maximum Price</h3>

        <input
          type="number"
          min="0"
          placeholder="Enter maximum price"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
        />

        <p>Show books up to ₹{maxPrice || "Any price"}</p>
      </div>

      {/* Condition Filter */}
      <div className="filter-group">
        <h3>Book Condition</h3>

        <select
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
        >
          <option value="All">All Books</option>
          <option value="New">New</option>
          <option value="Second-hand">Second-hand</option>
        </select>
      </div>

      {/* Rating Filter */}
      <div className="filter-group">
        <h3>Customer Rating</h3>

        <select
          value={rating}
          onChange={(e) => setRating(e.target.value)}
        >
          <option value="0">All Ratings</option>
          <option value="4">4 stars and above</option>
          <option value="3">3 stars and above</option>
        </select>
      </div>

    </aside>
  );
}

export default FilterSidebar;
