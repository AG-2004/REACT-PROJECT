
import { Routes, Route, Navigate } from "react-router-dom";
import Auth from "./pages/Auth";
import Home from "./pages/Home";
import ShopBooks from "./pages/ShopBooks";
import BookDetails from "./pages/BookDetails";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Auth />} />
      <Route path="/home" element={<Home />} />
      <Route path="/books" element={<ShopBooks />} />
      <Route path="/book/:id" element={<BookDetails />} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
