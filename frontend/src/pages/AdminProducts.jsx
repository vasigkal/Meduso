import { useLanguage } from "../language";
import "./AdminProducts.css";
import { useContext, useEffect, useState } from "react";
import { storeContentApi, StoreContentContext } from "../storeContent";
import AdminDialog from "../components/AdminDialog";
import { productImage } from "../productImage";
import { productCsv } from "../productCsv";

function productRequest(form, photo, adminToken) {
  const product = { ...form, price: Number(form.price), stock: Number(form.stock) };
  const headers = { Authorization: `Bearer ${adminToken}` };
  if (!photo?.size) {
    headers["Content-Type"] = "application/json";
    return { headers, body: JSON.stringify(product) };
  }
  if (photo.size > 5 * 1024 * 1024) {
    throw new Error("Η φωτογραφία πρέπει να είναι έως 5 MB.");
  }
  const body = new FormData();
  body.set("product", JSON.stringify(product));
  body.set("photo", photo);
  return { headers, body };
}

function ProductPhotoFields({ image, onImageChange, onPhotoChange }) {
  const { t } = useLanguage();
  return (
    <fieldset className="product-form-fields product-photo-fields">
      <legend>{t("Φωτογραφία προϊόντος")}</legend>
      <label>{t("Ανέβασμα φωτογραφίας")}<input type="file" name="photo" accept="image/jpeg,image/png,image/webp" onChange={onPhotoChange} />
      </label>
      <label>{t("Σύνδεσμος εικόνας")}<input name="image" placeholder={t("Σύνδεσμος εικόνας")} value={image} onChange={onImageChange} />
      </label>
      <small>{t("JPG, PNG ή WebP έως 5 MB. Εναλλακτικά, βάλε σύνδεσμο εικόνας.")}</small>
    </fieldset>
  );
}

function GreekProductFields({ values, onChange }) {
  const { t } = useLanguage();
  return (
    <fieldset className="product-form-fields">
      <legend>{t("Greek translation (optional)", "Ελληνική μετάφραση (προαιρετικά)")}</legend>
      <label>
        {t("Product name in Greek", "Όνομα προϊόντος στα ελληνικά")}
        <input name="name_el" value={values.name_el} onChange={onChange} maxLength={100} />
      </label>
      <label className="product-form-field-wide">
        {t("Description in Greek", "Περιγραφή στα ελληνικά")}
        <textarea name="description_el" value={values.description_el} onChange={onChange} maxLength={500} />
      </label>
    </fieldset>
  );
}

function AdminProducts({ adminToken, onAuthError }) {
  const { t, language } = useLanguage();
  const { categories, categoryTranslations } = useContext(StoreContentContext);
  const [exportingProducts, setExportingProducts] = useState(false);
  const [exportError, setExportError] = useState(false);
  const [products, setProducts] = useState([]);
  const [productToDeactivate, setProductToDeactivate] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editPhoto, setEditPhoto] = useState(null);
  const [stockFilter, setStockFilter] = useState("All");
  const [activeFilter, setActiveFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [productSort, setProductSort] = useState("name-asc");
  const [currentProductPage, setCurrentProductPage] = useState(1);
  const productsPerPage = 16;

  const [form, setForm] = useState({
    name: "",
    description: "",
    name_el: "",
    description_el: "",
    price: "",
    category: "",
    image: "",
    stock: "",
  });
  const [editingId, setEditingId] = useState(null);

  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    name_el: "",
    description_el: "",
    price: "",
    category: "",
    image: "",
    stock: "",
  });

  async function exportProducts() {
    setExportingProducts(true);
    setExportError(false);
    try {
      const response = await fetch(`${storeContentApi}/admin/products`, {
        headers: { Authorization: `Bearer ${adminToken}` },
        cache: "no-store",
      });
      if (response.status === 401 || response.status === 422) {
        onAuthError();
        return;
      }
      if (!response.ok) throw new Error("Could not export products.");

      const allProducts = await response.json();
      const csv = productCsv(allProducts, categoryTranslations, language, window.location.href);
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const download = document.createElement("a");
      download.href = url;
      download.download = "meduso-products.csv";
      download.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setExportError(true);
    } finally {
      setExportingProducts(false);
    }
  }

  async function fetchProducts() {
    try {
      const response = await fetch("/api/admin/products", {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });

      if (response.status === 401) {
        onAuthError();
        throw new Error("Your admin session has expired.");
      }

      if (!response.ok) {
        throw new Error("Could not load products.");
      }

      const data = await response.json();
      setProducts(data);
    } catch (error) {
      setError(error.message);
    }
  }

  useEffect(() => {
    let cancelled = false;

    fetch("/api/admin/products", {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    })
      .then((response) => {
        if (response.status === 401) {
          onAuthError();
          throw new Error("Your admin session has expired.");
        }
        if (!response.ok) {
          throw new Error("Could not load products.");
        }

        return response.json();
      })
      .then((data) => {
        if (!cancelled) {
          setProducts(data);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setError(error.message);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  function startEditing(product) {
    setEditPhoto(null);
    setEditingId(product.id);

    setEditForm({
      name: product.name,
      description: product.description || "",
      name_el: product.name_el || "",
      description_el: product.description_el || "",
      price: product.price,
      category: product.category || "",
      image: product.image || "",
      stock: product.stock,
    });

    setMessage("");
    setError("");
  }

  function cancelEditing() {
    setEditingId(null);
  }

  function handleEditChange(event) {
    setEditForm({
      ...editForm,
      [event.target.name]: event.target.value,
    });
  }

  async function saveProduct(productId) {
    setIsSavingEdit(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${storeContentApi}/products/${productId}`,
        {
          method: "PATCH",
          ...productRequest(editForm, editPhoto, adminToken),
        },
      );

      if (response.status === 401) {
        onAuthError();
        throw new Error("Your admin session has expired.");
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || (response.status === 413
          ? "Η φωτογραφία πρέπει να είναι έως 5 MB."
          : "Δεν ήταν δυνατή η ενημέρωση του προϊόντος."));
      }

      setProducts((currentProducts) =>
        currentProducts.map((product) =>
          product.id === productId ? data.product : product,
        ),
      );

      setEditingId(null);
      setMessage("Product updated successfully.");
    } catch (error) {
      setError(error.message);
    } finally {
      setIsSavingEdit(false);
    }
  }

  async function deleteProduct() {
    setDeletingProduct(true);
    setDeleteError("");
    try {
      const response = await fetch(`${storeContentApi}/products/${productToDelete.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (response.status === 401) {
        onAuthError();
        return;
      }
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Δεν ήταν δυνατή η διαγραφή του προϊόντος.");
      }
      setProducts((current) => current.filter((product) => product.id !== productToDelete.id));
      if (paginatedProducts.length === 1) {
        setCurrentProductPage((page) => Math.max(1, page - 1));
      }
      setProductToDelete(null);
      setMessage("Το προϊόν διαγράφηκε οριστικά.");
    } catch (error) {
      setDeleteError(error instanceof TypeError ? "Δεν ήταν δυνατή η σύνδεση. Δοκίμασε ξανά." : error.message);
    } finally {
      setDeletingProduct(false);
    }
  }

  function confirmProductStatusChange(product) {
    if (product.is_active) {
      setProductToDeactivate(product);
      return;
    }

    toggleProductActive(product);
  }

  async function toggleProductActive(product) {
    setError("");
    setMessage("");

    const newActiveStatus = !product.is_active;

    try {
      const response = await fetch(
        `/api/products/${product.id}/active`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({
            is_active: newActiveStatus,
          }),
        },
      );

      if (response.status === 401) {
        onAuthError();
        throw new Error("Your admin session has expired.");
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not update product status.");
      }

      setProducts((currentProducts) =>
        currentProducts.map((currentProduct) =>
          currentProduct.id === product.id
            ? {
                ...currentProduct,
                is_active: data.is_active,
              }
            : currentProduct,
        ),
      );

      setMessage(data.message);
    } catch (error) {
      setError(error.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const productForm = event.currentTarget;
    const photo = new FormData(productForm).get("photo");

    setError("");
    setMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch(`${storeContentApi}/products`, {
        method: "POST",
        ...productRequest(form, photo, adminToken),
      });

      if (response.status === 401) {
        onAuthError();
        throw new Error("Your admin session has expired.");
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || (response.status === 413
          ? "Η φωτογραφία πρέπει να είναι έως 5 MB."
          : "Δεν ήταν δυνατή η προσθήκη του προϊόντος."));
      }

      setMessage("Product added successfully.");
      productForm.reset();

      setForm({
        name: "",
        description: "",
        name_el: "",
        description_el: "",
        price: "",
        category: "",
        image: "",
        stock: "",
      });

      await fetchProducts();
    } catch (error) {
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  const normalizedProductSearch = productSearch.trim().toLowerCase();

  const filteredProducts = products.filter((product) => {
    const matchesStock =
      stockFilter === "All" ||
      (stockFilter === "InStock" && product.stock > 0) ||
      (stockFilter === "LowStock" && product.stock > 0 && product.stock <= 3) ||
      (stockFilter === "OutOfStock" && product.stock === 0);

    const matchesActive =
      activeFilter === "All" ||
      (activeFilter === "Active" && product.is_active) ||
      (activeFilter === "Inactive" && !product.is_active);

    const matchesSearch =
      String(product.id).includes(normalizedProductSearch) ||
      product.name.toLowerCase().includes(normalizedProductSearch) ||
      (product.category || "").toLowerCase().includes(normalizedProductSearch);

    const matchesCategory = !categoryFilter || product.category === categoryFilter;
    return matchesStock && matchesActive && matchesCategory && matchesSearch;
  });

  const sortedProducts = [...filteredProducts].sort(
    (firstProduct, secondProduct) => {
      if (productSort === "price-asc") {
        return firstProduct.price - secondProduct.price;
      }

      if (productSort === "price-desc") {
        return secondProduct.price - firstProduct.price;
      }

      if (productSort === "stock-asc") {
        return firstProduct.stock - secondProduct.stock;
      }

      if (productSort === "stock-desc") {
        return secondProduct.stock - firstProduct.stock;
      }

      return firstProduct.name.localeCompare(secondProduct.name);
    },
  );

  const totalProductPages = Math.ceil(sortedProducts.length / productsPerPage);

  const productStartIndex = (currentProductPage - 1) * productsPerPage;

  const paginatedProducts = sortedProducts.slice(
    productStartIndex,
    productStartIndex + productsPerPage,
  );

  const firstVisibleProduct =
    sortedProducts.length === 0 ? 0 : productStartIndex + 1;

  const lastVisibleProduct = Math.min(
    productStartIndex + productsPerPage,
    sortedProducts.length,
  );

  const stockCounts = {
    All: products.length,
    InStock: products.filter((product) => product.stock > 0).length,
    LowStock: products.filter(
      (product) => product.stock > 0 && product.stock <= 3,
    ).length,
    OutOfStock: products.filter((product) => product.stock === 0).length,
  };

  const activeCounts = {
    All: products.length,
    Active: products.filter((product) => product.is_active).length,
    Inactive: products.filter((product) => !product.is_active).length,
  };

  return (
    <div className="admin-products">
      <span className="admin-eyebrow">{t("MEDUSO / ΔΙΑΧΕΙΡΙΣΗ")}</span><h1>{t("Προϊόντα")}</h1><p className="admin-intro">{t("Οργάνωσε τις δημιουργίες και το απόθεμά σου.")}</p>

      <details className="add-product"><summary>{t("+ Προσθήκη προϊόντος")}</summary><form onSubmit={handleSubmit}>
        <fieldset className="product-form-fields">
          <legend>{t("Στοιχεία προϊόντος")}</legend>
          <label>{t("Όνομα προϊόντος")}<input name="name" placeholder={t("Όνομα προϊόντος")} value={form.name} onChange={handleChange} required />
          </label>
          <label>{t("Κατηγορία")}<select
              name="category"
              className={form.category ? "product-category" : "product-category product-category-empty"}
              value={form.category}
              onChange={handleChange}
            >
              <option value="">{t("Χωρίς κατηγορία")}</option>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </label>
          <label>{t("Τιμή (€)")}<input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} required />
          </label>
          <label>{t("Απόθεμα")}<input name="stock" type="number" min="0" step="1" value={form.stock} onChange={handleChange} required />
          </label>
          <label className="product-form-field-wide">{t("Περιγραφή")}<textarea name="description" placeholder={t("Περιγραφή")} value={form.description} onChange={handleChange} />
          </label>
        </fieldset>

        <GreekProductFields values={form} onChange={handleChange} />
        <ProductPhotoFields image={form.image} onImageChange={handleChange} />

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? t("Προσθήκη...") : t("Προσθήκη προϊόντος")}
        </button>
      </form></details>

      {message && <p>{t(message)}</p>}
      {error && <p>{t(error)}</p>}

      <div className="admin-product-list-heading">
        <h2>{t("Όλα τα προϊόντα")} ({products.length})</h2>
        <button type="button" onClick={exportProducts} disabled={exportingProducts}>
          {exportingProducts
            ? t("Preparing CSV…", "Προετοιμασία CSV…")
            : t("Export all products (CSV)", "Εξαγωγή όλων των προϊόντων (CSV)")}
        </button>
      </div>
      {exportError && <p role="alert">{t("Could not export products. Try again.", "Η εξαγωγή προϊόντων απέτυχε. Δοκίμασε ξανά.")}</p>}

      <input
        className="product-search"
        type="text"
        placeholder={t("Αναζήτηση με όνομα, κωδικό ή κατηγορία…")} aria-label={t("Αναζήτηση προϊόντων")}
        value={productSearch}
        onChange={(event) => {
          setProductSearch(event.target.value);
          setCurrentProductPage(1);
        }}
      />

      <div className="admin-product-filters">
        <div className="admin-product-filter">
          <label htmlFor="stock-filter">
            <strong>{t("Απόθεμα:")}{" "}</strong>
          </label>

          <select
            id="stock-filter"
            value={stockFilter}
            onChange={(event) => {
              setStockFilter(event.target.value);
              setCurrentProductPage(1);
            }}
          >
            <option value="All">{t("Όλα")} ({stockCounts.All})</option>
            <option value="InStock">{t("Διαθέσιμα")} ({stockCounts.InStock})</option>
            <option value="LowStock">{t("Χαμηλό απόθεμα")} ({stockCounts.LowStock})</option>
            <option value="OutOfStock">{t("Εξαντλημένα")} ({stockCounts.OutOfStock})
            </option>
          </select>
        </div>
        <div className="admin-product-filter">
          <label htmlFor="active-filter">
            <strong>{t("Διαθεσιμότητα:")}{" "}</strong>
          </label>

          <select
            id="active-filter"
            value={activeFilter}
            onChange={(event) => {
              setActiveFilter(event.target.value);
              setCurrentProductPage(1);
            }}
          >
            <option value="All">{t("Όλα")} ({activeCounts.All})</option>
            <option value="Active">{t("Ενεργά")} ({activeCounts.Active})</option>
            <option value="Inactive">{t("Ανενεργά")} ({activeCounts.Inactive})</option>
          </select>
        </div>

        <div className="admin-product-filter">
          <label htmlFor="product-sort">
            <strong>{t("Ταξινόμηση:")}{" "}</strong>
          </label>

          <select
            id="product-sort"
            value={productSort}
            onChange={(event) => {
              setProductSort(event.target.value);
              setCurrentProductPage(1);
            }}
          >
            <option value="name-asc">{t("Όνομα Α–Ω")}</option>
            <option value="price-asc">{t("Τιμή: αύξουσα")}</option>
            <option value="price-desc">{t("Τιμή: φθίνουσα")}</option>
            <option value="stock-asc">{t("Απόθεμα: αύξον")}</option>
            <option value="stock-desc">{t("Απόθεμα: φθίνον")}</option>
          </select>
        </div>
        <div className="admin-product-filter">
          <label htmlFor="admin-category-filter"><strong>{t("Κατηγορία:")}</strong></label>
          <select
            id="admin-category-filter"
            value={categoryFilter}
            onChange={(event) => {
              setCategoryFilter(event.target.value);
              setCurrentProductPage(1);
            }}
          >
            <option value="">{t("Όλες οι κατηγορίες")}</option>
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </div>
      </div>

      {(productSearch ||
        stockFilter !== "All" ||
        activeFilter !== "All" ||
        categoryFilter ||
        productSort !== "name-asc") && (
        <button
          className="clear-product-filters"
          type="button"
          onClick={() => {
            setProductSearch("");
            setStockFilter("All");
            setActiveFilter("All");
            setCategoryFilter("");
            setProductSort("name-asc");
            setCurrentProductPage(1);
          }}
        >{t("Καθαρισμός φίλτρων")}</button>
      )}

      {filteredProducts.length === 0 && (
        <p>{t("Δεν βρέθηκαν προϊόντα για τα επιλεγμένα φίλτρα.")}</p>
      )}

      <div className="admin-product-grid">
        {paginatedProducts.map((product) => (
          <article className={editingId === product.id ? "admin-product-item admin-product-editing" : "admin-product-item"} key={product.id}>
            {editingId === product.id ? (
              <div className="edit-product-form">
                <input
                  name="name"
                  placeholder={t("Όνομα προϊόντος")} aria-label={t("Όνομα προϊόντος")}
                  value={editForm.name}
                  onChange={handleEditChange}
                />

                <textarea
                  name="description"
                  placeholder={t("Περιγραφή")} aria-label={t("Περιγραφή")}
                  value={editForm.description}
                  onChange={handleEditChange}
                />

                <input
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder={t("Τιμή (€)")} aria-label={t("Τιμή σε ευρώ")}
                  value={editForm.price}
                  onChange={handleEditChange}
                />

                <select
                  name="category"
                  aria-label={t("Κατηγορία")}
                  value={editForm.category}
                  onChange={handleEditChange}
                >
                  <option value="">{t("Χωρίς κατηγορία")}</option>
                  {editForm.category && !categories.includes(editForm.category) && (
                    <option value={editForm.category}>{editForm.category} {t("(ανενεργή)")}</option>
                  )}
                  {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>

                <ProductPhotoFields
                  image={editForm.image}
                  onImageChange={handleEditChange}
                  onPhotoChange={(event) => setEditPhoto(event.target.files[0] ?? null)}
                />

                <input
                  name="stock"
                  type="number"
                  min="0"
                  step="1"
                  placeholder={t("Απόθεμα")} aria-label={t("Απόθεμα")}
                  value={editForm.stock}
                  onChange={handleEditChange}
                />

                <GreekProductFields values={editForm} onChange={handleEditChange} />
                <div className="edit-actions">
                  <button type="button" onClick={() => saveProduct(product.id)} disabled={isSavingEdit}>{t("Αποθήκευση")}</button>

                  <button type="button" onClick={cancelEditing} disabled={isSavingEdit}>{t("Ακύρωση")}</button>
                </div>
              </div>
            ) : (
              <>
                <img
                  key={product.image}
                  className="admin-product-thumbnail"
                  src={productImage(product.image)}
                  alt=""
                  loading="lazy"
                  onError={(event) => {
                    const image = event.currentTarget;
                    if (image.getAttribute("src") !== "/product-placeholder.svg") {
                      image.src = "/product-placeholder.svg";
                    }
                  }}
                />
                <div className="admin-product-card-body">
                  <span className={`admin-product-status ${product.is_active ? "product-active" : "product-inactive"}`}>
                    {product.is_active ? t("Ενεργό") : t("Ανενεργό")}
                  </span>
                  <h3>{product.name}</h3>
                  {product.category && <p className="admin-product-category">{product.category}</p>}
                  <dl className="admin-product-facts">
                    <div><dt>{t("Τιμή")}</dt><dd>€{product.price.toFixed(2)}</dd></div>
                    <div>
                      <dt>{t("Απόθεμα")}</dt>
                      <dd>{product.stock}</dd>
                    </div>
                  </dl>
                  {product.stock === 0 && <p className="stock-out">{t("Εξαντλημένο")}</p>}
                  {product.stock > 0 && product.stock <= 3 && (
                    <p className="stock-low">{t("Χαμηλό απόθεμα")}</p>
                  )}
                </div>

                <div className="product-actions">
                  <button type="button" onClick={() => startEditing(product)}>{t("Επεξεργασία")}</button>

                  <button
                    type="button"
                    className={
                      product.is_active ? "deactivate-button" : "activate-button"
                    }
                    onClick={() => confirmProductStatusChange(product)}
                  >
                    {product.is_active ? t("Απενεργοποίηση") : t("Ενεργοποίηση")}
                  </button>
                  <button
                    type="button"
                    className="delete-product-button"
                    aria-label={t(`Permanently delete ${product.name}`, `Οριστική διαγραφή: ${product.name}`)}
                    onClick={() => {
                      setDeleteError("");
                      setProductToDelete(product);
                    }}
                  >{t("Οριστική διαγραφή")}</button>
                </div>
              </>
            )}
          </article>
        ))}
      </div>
      {sortedProducts.length > 0 && (
        <p className="products-range">{t("Εμφάνιση")}{" "}{firstVisibleProduct}–{lastVisibleProduct} από{" "}
          {sortedProducts.length} {sortedProducts.length === 1 ? t("προϊόν") : t("προϊόντα")}
        </p>
      )}
      {totalProductPages > 1 && (
        <div className="product-pagination">
          <button
            type="button"
            onClick={() => setCurrentProductPage((page) => page - 1)}
            disabled={currentProductPage === 1}
          >{t("Προηγούμενη")}</button>

          <span>{t("Σελίδα")} {currentProductPage} {t("από")} {totalProductPages}
          </span>

          <button
            type="button"
            onClick={() => setCurrentProductPage((page) => page + 1)}
            disabled={currentProductPage === totalProductPages}
          >{t("Επόμενη")}</button>
        </div>
      )}
      {productToDeactivate && (
        <AdminDialog title={t("Απενεργοποίηση προϊόντος")} onCancel={() => setProductToDeactivate(null)}>
          <p>{t(`“${productToDeactivate.name}” will be removed from the store.`, `Το «${productToDeactivate.name}» θα αφαιρεθεί από το κατάστημα.`)}</p>
          <div className="admin-dialog-actions">
            <button type="button" className="admin-dialog-danger" onClick={() => {
              toggleProductActive(productToDeactivate);
              setProductToDeactivate(null);
            }}>{t("Απενεργοποίηση")}</button>
            <button type="button" autoFocus onClick={() => setProductToDeactivate(null)}>{t("Ακύρωση")}</button>
          </div>
        </AdminDialog>
      )}
      {productToDelete && (
        <AdminDialog title={t("Οριστική διαγραφή προϊόντος")} onCancel={() => {
          if (!deletingProduct) setProductToDelete(null);
        }}>
          <p>{t(`“${productToDelete.name}” will be permanently deleted. Existing orders will retain its details.`, `Το «${productToDelete.name}» θα διαγραφεί οριστικά. Οι υπάρχουσες παραγγελίες θα κρατήσουν τα στοιχεία του.`)}</p>
          <div className="admin-dialog-actions">
            <button type="button" className="admin-dialog-danger" disabled={deletingProduct} onClick={deleteProduct}>
              {deletingProduct ? t("Διαγραφή…") : t("Οριστική διαγραφή")}
            </button>
            <button type="button" autoFocus disabled={deletingProduct} onClick={() => setProductToDelete(null)}>{t("Ακύρωση")}</button>
          </div>
          {deleteError && <p role="alert">{t(deleteError)}</p>}
        </AdminDialog>
      )}
    </div>
  );
}

export default AdminProducts;
