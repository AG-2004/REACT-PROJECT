
import { Routes, Route, Navigate } from "react-router-dom";

import Auth from "./pages/Auth";
import Home from "./pages/Home";
import ShopBooks from "./pages/ShopBooks";
import BookDetails from "./pages/BookDetails";
import Explore from "./pages/Explore";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Auth />} />
      <Route path="/home" element={<Home />} />
      <Route path="/books" element={<ShopBooks />} />
      <Route path="/explore" element={<Explore />} />
      <Route path="/book/:id" element={<BookDetails />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
