import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./AdminDashboard.css";

function AdminDashboard({ adminToken, onAuthError }) {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [ordersResponse, productsResponse] = await Promise.all([
          fetch("http://localhost:5000/api/orders", {
            headers: {
              Authorization: `Bearer ${adminToken}`,
            },
          }),
          fetch("http://localhost:5000/api/admin/products", {
            headers: {
              Authorization: `Bearer ${adminToken}`,
            },
          }),
        ]);

        if (ordersResponse.status === 401 || productsResponse.status === 401) {
          onAuthError();
          return;
        }

        if (!ordersResponse.ok || !productsResponse.ok) {
          throw new Error("Could not load dashboard data.");
        }

        const [ordersData, productsData] = await Promise.all([
          ordersResponse.json(),
          productsResponse.json(),
        ]);

        setOrders(ordersData);
        setProducts(productsData);
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    }

    fetchDashboardData();
  }, [adminToken, onAuthError]);
  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.status === "Pending",
  ).length;

  const totalRevenue = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce((sum, order) => sum + order.total, 0);

  const activeProducts = products.filter((product) => product.is_active).length;

  const lowStockProducts = products.filter(
    (product) => product.stock > 0 && product.stock <= 3,
  ).length;

  const outOfStockProducts = products.filter(
    (product) => product.stock === 0,
  ).length;

  const recentOrders = [...orders]
    .sort(
      (firstOrder, secondOrder) =>
        new Date(secondOrder.created_at) - new Date(firstOrder.created_at),
    )
    .slice(0, 5);

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>
      <p>Welcome to the Meduso administration panel.</p>

      {isLoading ? (
        <p>Loading dashboard...</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <>
          <div className="dashboard-stats">
            <div className="dashboard-card">
              <h2>Total Orders</h2>
              <p>{totalOrders}</p>
            </div>

            <div className="dashboard-card">
              <h2>Pending Orders</h2>
              <p>{pendingOrders}</p>
            </div>

            <div className="dashboard-card">
              <h2>Total Revenue</h2>
              <p>€{totalRevenue.toFixed(2)}</p>
            </div>

            <div className="dashboard-card">
              <h2>Active Products</h2>
              <p>{activeProducts}</p>
            </div>

            <div className="dashboard-card dashboard-card-warning">
              <h2>Low Stock</h2>
              <p>{lowStockProducts}</p>
            </div>

            <div className="dashboard-card dashboard-card-danger">
              <h2>Out of Stock</h2>
              <p>{outOfStockProducts}</p>
            </div>
          </div>
          <Link className="manage-stock-link" to="/admin/products">
            Manage Products and Stock
          </Link>
          <section className="recent-orders">
            <h2>Recent Orders</h2>

            {recentOrders.length === 0 ? (
              <p>No orders found.</p>
            ) : (
              <div className="recent-orders-table">
                <div className="recent-order recent-order-header">
                  <span>Order</span>
                  <span>Customer</span>
                  <span>Status</span>
                  <span>Total</span>
                  <span>Date</span>
                </div>

                {recentOrders.map((order) => (
                  <div className="recent-order" key={order.id}>
                    <span>#{order.id}</span>
                    <span>{order.name}</span>
                    <span
                      className={`dashboard-status dashboard-status-${order.status.toLowerCase()}`}
                    >
                      {order.status}
                    </span>
                    <span>€{order.total.toFixed(2)}</span>
                    <span>
                      {new Date(order.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <Link className="view-all-orders" to="/admin/orders">
              View All Orders
            </Link>
          </section>
        </>
      )}
    </div>
  );
}

export default AdminDashboard;
