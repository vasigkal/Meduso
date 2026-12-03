import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import "./App.css";
import AdminProducts from "./pages/AdminProducts";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import About from "./pages/About";
import Payment from "./pages/Payment";
import Shipping from "./pages/Shipping";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import ProductDetails from "./pages/ProductDetails";
import Checkout from "./pages/Checkout";
import AdminOrders from "./pages/AdminOrders";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfUse from "./pages/TermsOfUse";
import AdminStoreContent from "./pages/AdminStoreContent";
import { defaultStoreContent, storeContentApi, StoreContentContext } from "./storeContent";
import { LanguageContext } from "./language";
import { localeFromPath, localizedPath } from "./siteRoutes";
import PageMetadata from "./components/PageMetadata";

function App() {
  return <BrowserRouter><StoreApp /></BrowserRouter>;
}

function StoreApp() {
  const location = useLocation();
  const [preferredLanguage, setLanguage] = useState(() =>
    localeFromPath(location.pathname) ?? (localStorage.getItem("storeLanguage") === "el" ? "el" : "en"),
  );
  const language = localeFromPath(location.pathname) ?? preferredLanguage;

  useEffect(() => {
    localStorage.setItem("storeLanguage", language);
    document.documentElement.lang = language;
  }, [language]);

  const [storeContent, setStoreContent] = useState(defaultStoreContent);
  const [storeContentStatus, setStoreContentStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${storeContentApi}/store-content`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Could not load store content.");
        return response.json();
      })
      .then((data) => {
        setStoreContent({
          categories: data.categories,
          categoryTranslations: data.categoryTranslations ?? {},
          sewing: data.sewing ?? defaultStoreContent.sewing,
          sewingEl: data.sewingEl ?? defaultStoreContent.sewingEl,
        });
        setStoreContentStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStoreContentStatus("error");
      });
    return () => controller.abort();
  }, []);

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
  const isAdmin = Boolean(adminToken);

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
    <LanguageContext.Provider value={{ language, setLanguage }}>
    <StoreContentContext.Provider value={storeContent}>
      <PageMetadata />
      <Navbar
        cart={cart}
        isAdmin={isAdmin}
        adminUsername={adminUsername}
        onAdminLogout={handleAdminLogout}
      />

      <Routes>
        {["en", "el"].map((locale) => (
          <Route key={locale} path={`/${locale}`}>
            <Route index element={<Home />} />
            <Route path="products/:id" element={<ProductDetails addToCart={addToCart} cart={cart} isAdmin={isAdmin} />} />
            <Route path="products" element={
              <div className="page-with-footer">
                <Products addToCart={addToCart} cart={cart} isAdmin={isAdmin} />
                <Footer />
              </div>
            } />
            <Route path="about" element={<About />} />
            <Route path="payment" element={<Payment />} />
            <Route path="shipping" element={<Shipping />} />
            <Route path="privacy-policy" element={<PrivacyPolicy />} />
            <Route path="terms-of-use" element={<TermsOfUse />} />
            <Route path="checkout" element={isAdmin ? <Navigate to={`/${locale}/products`} replace /> : (
              <Checkout cart={cart} clearCart={clearCart} removeFromCart={removeFromCart} />
            )} />
            <Route path="cart" element={isAdmin ? <Navigate to={`/${locale}/products`} replace /> : (
              <div className="page-with-footer">
                <Cart cart={cart} increaseQuantity={increaseQuantity} decreaseQuantity={decreaseQuantity} removeFromCart={removeFromCart} />
                <Footer />
              </div>
            )} />
          </Route>
        ))}
        {["/", "/products", "/products/:id", "/about", "/payment", "/shipping", "/privacy-policy", "/terms-of-use", "/cart", "/checkout"].map((path) => (
          <Route key={path} path={path} element={<Navigate to={
            localizedPath(location.pathname, preferredLanguage) + location.search + location.hash
          } replace />} />
        ))}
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
          path="/admin/content"
          element={adminToken ? (
            <AdminStoreContent
              adminToken={adminToken}
              onAuthError={handleAdminLogout}
              status={storeContentStatus}
              onUpdate={(update) => setStoreContent((current) => ({ ...current, ...update }))}
            />
          ) : (
            <Navigate to="/admin/login" replace />
          )}
        />

        <Route
          path="/admin/login"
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
        <Route path="*" element={<main className="about-page"><h1>{language === "el" ? "Η σελίδα δεν βρέθηκε" : "Page not found"}</h1></main>} />
      </Routes>
    </StoreContentContext.Provider>
    </LanguageContext.Provider>
  );
}

export default App;
