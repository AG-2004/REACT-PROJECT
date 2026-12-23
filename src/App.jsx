
import { Routes, Route, Navigate } from "react-router-dom";

import Auth from "./pages/Auth";
import Home from "./pages/Home";
import ShopBooks from "./pages/ShopBooks";
import BookDetails from "./pages/BookDetails";

function App() {
  return (
    <Routes>
      {/* Login Page */}
      <Route path="/" element={<Auth />} />

      {/* Home Page */}
      <Route path="/home" element={<Home />} />

      {/* Shop Books Page */}
      <Route path="/books" element={<ShopBooks />} />

      {/* Individual Book Details Page */}
      <Route path="/book/:id" element={<BookDetails />} />

      {/* Redirect unknown pages */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
