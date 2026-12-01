import "./AdminOrders.css";

import { useEffect, useState } from "react";

function AdminOrders({ adminToken, onAuthError }) {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 5;

  useEffect(() => {
    async function fetchOrders() {
      try {
        const response = await fetch("http://localhost:5000/api/orders", {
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
        `http://localhost:5000/api/orders/${orderId}/status`,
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
      <h1>Orders</h1>
      <input
        className="order-search"
        type="text"
        placeholder="Search by order ID, customer, or email..."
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
        >
          Clear search
        </button>
      )}
      <div className="order-filter">
        <label htmlFor="status-filter">
          <strong>Filter by status: </strong>
        </label>

        <select
          id="status-filter"
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="All">All ({statusCounts.All})</option>
          <option value="Pending">Pending ({statusCounts.Pending})</option>
          <option value="Processing">
            Processing ({statusCounts.Processing})
          </option>
          <option value="Shipped">Shipped ({statusCounts.Shipped})</option>
          <option value="Completed">
            Completed ({statusCounts.Completed})
          </option>
          <option value="Cancelled">
            Cancelled ({statusCounts.Cancelled})
          </option>
        </select>
      </div>
      <div className="order-sort">
        <label htmlFor="order-sort">
          <strong>Sort: </strong>
        </label>

        <select
          id="order-sort"
          value={sortOrder}
          onChange={(event) => {
            setSortOrder(event.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>
      {error && <p>{error}</p>}

      {orders.length === 0 && !error ? (
        <p>No orders found.</p>
      ) : filteredOrders.length === 0 ? (
        <p>
          {normalizedSearch
            ? `No orders found for “${searchTerm.trim()}”.`
            : `No orders with status “${statusFilter}”.`}
        </p>
      ) : (
        paginatedOrders.map((order) => (
          <div className="order-card" key={order.id}>
            <h2>Order #{order.id}</h2>
            <label>
              <strong>Status: </strong>

              <select
                className={`status-select status-${order.status.toLowerCase()}`}
                value={order.status}
                onChange={(event) => updateStatus(order.id, event.target.value)}
                disabled={order.status === "Cancelled"}
              >
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </label>
            <p>
              <strong>Customer:</strong> {order.name}
            </p>
            <p>
              <strong>Email:</strong> {order.email}
            </p>
            <p>
              <strong>Phone:</strong> {order.phone}
            </p>
            <p>
              <strong>Address:</strong> {order.address}, {order.city},{" "}
              {order.postal_code}
            </p>
            <p>
              <strong>Date:</strong>{" "}
              {new Date(order.created_at).toLocaleString()}
            </p>

            <h3>Products</h3>

            {order.items.map((item) => (
              <p key={item.product_id}>
                {item.product_name} × {item.quantity} — €
                {(item.price * item.quantity).toFixed(2)}
              </p>
            ))}

            <h3>Total: €{order.total.toFixed(2)}</h3>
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
          >
            Previous
          </button>

          <span>
            Page {currentPage} of {totalPages}
          </span>

          <button
            type="button"
            onClick={() => setCurrentPage((page) => page + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
