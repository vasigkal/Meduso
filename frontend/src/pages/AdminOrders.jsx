import { useLanguage } from "../language";
import "./AdminOrders.css";

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

function AdminOrders({ adminToken, onAuthError }) {
  const { t, language } = useLanguage();
  const [params] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState(["Pending", "Processing", "Shipped", "Completed", "Cancelled"].includes(params.get("status")) ? params.get("status") : "All");
  const [searchTerm, setSearchTerm] = useState(params.get("order") || "");
  const [sortOrder, setSortOrder] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 5;

  useEffect(() => {
    async function fetchOrders() {
      try {
        const response = await fetch("/api/orders", {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        });

        if (response.status === 401) {
          onAuthError();
          throw new Error("Your admin session has expired.");
        }

        if (!response.ok) {
          throw new Error("Could not load orders.");
        }

        const data = await response.json();
        setOrders(data);
      } catch (error) {
        setError(error.message);
      }
    }

    fetchOrders();
  }, []);

  async function updateStatus(orderId, newStatus) {
    try {
      const response = await fetch(
        `/api/orders/${orderId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        },
      );

      const data = await response.json();

      if (response.status === 401) {
        onAuthError();
        throw new Error("Your admin session has expired.");
      }

      if (!response.ok) {
        throw new Error(data.error || "Could not update status.");
      }

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === orderId ? { ...order, status: data.status } : order,
        ),
      );
      setCurrentPage(1);
      setError("");
    } catch (error) {
      setError(error.message);
    }
  }

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredOrders = orders.filter((order) => {
    const matchesStatus =
      statusFilter === "All" || order.status === statusFilter;

    const matchesSearch =
      String(order.id).includes(normalizedSearch) ||
      order.name.toLowerCase().includes(normalizedSearch) ||
      order.email.toLowerCase().includes(normalizedSearch);

    return matchesStatus && matchesSearch;
  });

  const sortedOrders = [...filteredOrders].sort((firstOrder, secondOrder) => {
    const firstDate = new Date(firstOrder.created_at);
    const secondDate = new Date(secondOrder.created_at);

    return sortOrder === "newest"
      ? secondDate - firstDate
      : firstDate - secondDate;
  });

  const totalPages = Math.ceil(sortedOrders.length / ordersPerPage);

  const startIndex = (currentPage - 1) * ordersPerPage;

  const paginatedOrders = sortedOrders.slice(
    startIndex,
    startIndex + ordersPerPage,
  );

  const firstVisibleOrder = sortedOrders.length === 0 ? 0 : startIndex + 1;

  const lastVisibleOrder = Math.min(
    startIndex + ordersPerPage,
    sortedOrders.length,
  );

  const statusCounts = {
    All: orders.length,
    Pending: orders.filter((order) => order.status === "Pending").length,
    Processing: orders.filter((order) => order.status === "Processing").length,
    Shipped: orders.filter((order) => order.status === "Shipped").length,
    Completed: orders.filter((order) => order.status === "Completed").length,
    Cancelled: orders.filter((order) => order.status === "Cancelled").length,
  };

  return (
    <div className="admin-orders">
      <span className="admin-eyebrow">{t("MEDUSO / ΔΙΑΧΕΙΡΙΣΗ")}</span><h1>{t("Παραγγελίες")}</h1><p className="admin-intro">{t("Βρες και διαχειρίσου τις παραγγελίες σου.")}</p>
      <input
        className="order-search"
        type="text"
        placeholder={t("Αναζήτηση με αριθμό, πελάτη ή email…")} aria-label={t("Αναζήτηση παραγγελιών")}
        value={searchTerm}
        onChange={(event) => {
          setSearchTerm(event.target.value);
          setCurrentPage(1);
        }}
      />
      {searchTerm && (
        <button
          className="clear-search-button"
          type="button"
          onClick={() => setSearchTerm("")}
        >{t("Καθαρισμός αναζήτησης")}</button>
      )}
      <div className="order-filter">
        <label htmlFor="status-filter">
          <strong>{t("Κατάσταση:")}{" "}</strong>
        </label>

        <select
          id="status-filter"
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="All">{t("Όλες")} ({statusCounts.All})</option>
          <option value="Pending">{t("Νέες")} ({statusCounts.Pending})</option>
          <option value="Processing">{t("Σε προετοιμασία")} ({statusCounts.Processing})
          </option>
          <option value="Shipped">{t("Απεσταλμένες")} ({statusCounts.Shipped})</option>
          <option value="Completed">{t("Ολοκληρωμένες")} ({statusCounts.Completed})
          </option>
          <option value="Cancelled">{t("Ακυρωμένες")} ({statusCounts.Cancelled})
          </option>
        </select>
      </div>
      <div className="order-sort">
        <label htmlFor="order-sort">
          <strong>{t("Ταξινόμηση:")}{" "}</strong>
        </label>

        <select
          id="order-sort"
          value={sortOrder}
          onChange={(event) => {
            setSortOrder(event.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="newest">{t("Πιο πρόσφατες πρώτα")}</option>
          <option value="oldest">{t("Παλαιότερες πρώτα")}</option>
        </select>
      </div>
      {error && <p>{t(error)}</p>}

      {orders.length === 0 && !error ? (
        <p>{t("Δεν υπάρχουν παραγγελίες.")}</p>
      ) : filteredOrders.length === 0 ? (
        <p>
          {normalizedSearch
            ? `No orders found for “${searchTerm.trim()}”.`
            : `No orders with status “${statusFilter}”.`}
        </p>
      ) : (
        paginatedOrders.map((order) => (
          <div className="order-card" key={order.id}>
            <h2>{t("Παραγγελία #")}{order.id}</h2>
            <label>
              <strong>{t("Κατάσταση:")}{" "}</strong>

              <select
                className={`status-select status-${order.status.toLowerCase()}`}
                value={order.status}
                onChange={(event) => updateStatus(order.id, event.target.value)}
                disabled={order.status === "Cancelled"}
              >
                <option value="Pending">{t("Νέα")}</option>
                <option value="Processing">{t("Σε προετοιμασία")}</option>
                <option value="Shipped">{t("Απεστάλη")}</option>
                <option value="Completed">{t("Ολοκληρώθηκε")}</option>
                <option value="Cancelled">{t("Ακυρώθηκε")}</option>
              </select>
            </label>
            <p>
              <strong>{t("Πελάτης:")}</strong> {order.name}
            </p>
            <p>
              <strong>Email:</strong> {order.email}
            </p>
            <p>
              <strong>{t("Τηλέφωνο:")}</strong> {order.phone}
            </p>
            <p>
              <strong>{order.checkout_details?.delivery_method === "pickup" ? t("Παραλαβή:") : t("Διεύθυνση:")}</strong>{" "}
              {order.checkout_details?.pickup_location && `${order.checkout_details.pickup_location} · `}
              {order.address}, {order.city},{" "}
              {order.postal_code}
            </p>
            {order.checkout_details?.billing_address && (
              <p>
                <strong>{t("Διεύθυνση χρέωσης:")}</strong>{" "}
                {order.checkout_details.billing_address.address},{" "}
                {order.checkout_details.billing_address.city},{" "}
                {order.checkout_details.billing_address.postal_code}
              </p>
            )}
            <p>
              <strong>{t("Ημερομηνία:")}</strong>{" "}
              {new Date(order.created_at).toLocaleString(language)}
            </p>

            <h3>{t("Προϊόντα")}</h3>

            {order.items.map((item) => (
              <p key={item.id}>
                {item.product_name} × {item.quantity} — €
                {(item.price * item.quantity).toFixed(2)}
              </p>
            ))}

            <h3>{t("Σύνολο: €")}{order.total.toFixed(2)}</h3>
          </div>
        ))
      )}
      {sortedOrders.length > 0 && (
        <p className="orders-range">
          Showing {firstVisibleOrder}–{lastVisibleOrder} of{" "}
          {sortedOrders.length} orders
        </p>
      )}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            type="button"
            onClick={() => setCurrentPage((page) => page - 1)}
            disabled={currentPage === 1}
          >{t("Προηγούμενη")}</button>

          <span>{t("Σελίδα")} {currentPage} {t("από")} {totalPages}
          </span>

          <button
            type="button"
            onClick={() => setCurrentPage((page) => page + 1)}
            disabled={currentPage === totalPages}
          >{t("Επόμενη")}</button>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
