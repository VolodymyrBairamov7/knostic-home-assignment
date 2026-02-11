import { Routes, Route, NavLink } from "react-router-dom";
import ProductList from "./pages/ProductsList";
import ProductDetails from "./pages/ProductDetails";
import Dashboard from "./pages/Dashboard";

function App() {
  return (
    <>
      <header className="navbar">
        <div className="nav-container">
          <NavLink to="/" className="logo">
            MyStore
          </NavLink>

          <nav className="nav-links">
            <NavLink
              to="/"
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              Products
            </NavLink>
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              Dashboard
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<ProductList />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
