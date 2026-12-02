import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
import AdminProducts from "./pages/AdminProducts";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import ProductDetails from "./pages/ProductDetails";
import Checkout from "./pages/Checkout";
import AdminOrders from "./pages/AdminOrders";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfUse from "./pages/TermsOfUse";

function App() {
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem("cart");

    return savedCart ? JSON.parse(savedCart) : [];
  });

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const [adminToken, setAdminToken] = useState(() =>
    localStorage.getItem("adminToken"),
  );

  const [adminUsername, setAdminUsername] = useState(() =>
    localStorage.getItem("adminUsername"),
  );

  function addToCart(product) {
    setCart((currentCart) => {
      const existingProduct = currentCart.find(
        (item) => item.id === product.id,
      );

      if (existingProduct) {
        if (existingProduct.quantity >= product.stock) {
          return currentCart;
        }

        return currentCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [...currentCart, { ...product, quantity: 1 }];
    });
  }

  function increaseQuantity(productId) {
    setCart((currentCart) =>
      currentCart.map((item) =>
        item.id === productId && item.quantity < item.stock
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      ),
    );
  }

  function decreaseQuantity(productId) {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function removeFromCart(productId) {
    setCart((currentCart) =>
      currentCart.filter((item) => item.id !== productId),
    );
  }

  function clearCart() {
    setCart([]);
  }

  function handleAdminLogin(token, username) {
    localStorage.setItem("adminToken", token);
    localStorage.setItem("adminUsername", username);

    setAdminToken(token);
    setAdminUsername(username);
  }

  function handleAdminLogout() {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUsername");

    setAdminToken(null);
    setAdminUsername(null);
  }

  return (
    <BrowserRouter>
      <Navbar
        cart={cart}
        adminUsername={adminUsername}
        onAdminLogout={handleAdminLogout}
      />

      <Routes>
        <Route
          path="/products/:id"
          element={<ProductDetails addToCart={addToCart} cart={cart} />}
        />
        <Route path="/" element={<Home />} />

        <Route
          path="/checkout"
          element={
            <Checkout
              cart={cart}
              clearCart={clearCart}
              removeFromCart={removeFromCart}
            />
          }
        />

        <Route
          path="/products"
          element={
            <div className="page-with-footer">
              <Products addToCart={addToCart} cart={cart} />
              <Footer />
            </div>
          }
        />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-of-use" element={<TermsOfUse />} />

        <Route
          path="/cart"
          element={
            <Cart
              cart={cart}
              increaseQuantity={increaseQuantity}
              decreaseQuantity={decreaseQuantity}
              removeFromCart={removeFromCart}
            />
          }
        />
        <Route
          path="/admin"
          element={
            adminToken ? (
              <AdminDashboard
                adminToken={adminToken}
                onAuthError={handleAdminLogout}
              />
            ) : (
              <Navigate to="/admin/login" replace />
            )
          }
        />
        <Route
          path="/admin/orders"
          element={
            adminToken ? (
              <AdminOrders
                adminToken={adminToken}
                onAuthError={handleAdminLogout}
              />
            ) : (
              <Navigate to="/admin/login" replace />
            )
          }
        />

        <Route
          path="/mple-syrtari-27"
          element={
            adminToken ? (
              <Navigate to="/admin" replace />
            ) : (
              <AdminLogin onLogin={handleAdminLogin} />
            )
          }
        />

        <Route
          path="/admin/products"
          element={
            adminToken ? (
              <AdminProducts
                adminToken={adminToken}
                onAuthError={handleAdminLogout}
              />
            ) : (
              <Navigate to="/admin/login" replace />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
