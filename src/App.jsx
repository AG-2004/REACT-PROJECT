
import { Routes, Route, Navigate } from "react-router-dom";

import Auth from "./pages/Auth";
// import Home from "./pages/Home";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Auth />} />
      {/* <Route path="/home" element={<Home />} /> */}

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
