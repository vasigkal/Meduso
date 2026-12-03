import { useLanguage } from "../language";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminAccountForm from "../components/AdminAccountForm";
import VivaDemoPayment from "../components/VivaDemoPayment";
import "./AdminDashboard.css";

function DashboardOrdersTable({ orders }) {
  const { t, language } = useLanguage();
  return (
    <div className="recent-orders-table">
      <div className="recent-order recent-order-header">
        <span>{t("Παραγγελία")}</span>
        <span>{t("Πελάτης")}</span>
        <span>{t("Κατάσταση")}</span>
        <span>{t("Σύνολο")}</span>
        <span>{t("Ημερομηνία")}</span>
      </div>
      {orders.map((order) => (
        <Link to={`/admin/orders?order=${order.id}`} className="recent-order" key={order.id}>
          <span>#{order.id}</span>
          <span>{order.name}</span>
          <span
            className={`dashboard-status dashboard-status-${order.status.toLowerCase()}`}
          >
            {{ Pending: t("Νέα"), Processing: t("Σε προετοιμασία"), Completed: t("Ολοκληρωμένη") }[order.status] || order.status}
          </span>
          <span>€{order.total.toFixed(2)}</span>
          <span>
            {new Date(order.created_at).toLocaleDateString(language)}
          </span>
        </Link>
      ))}
    </div>
  );
}

function AdminDashboard({ adminToken, onAuthError }) {
  const { t } = useLanguage();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [ordersResponse, productsResponse] = await Promise.all([
          fetch("/api/orders", {
            headers: {
              Authorization: `Bearer ${adminToken}`,
            },
          }),
          fetch("/api/admin/products", {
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

  const processingOrders = orders.filter((order) => order.status === "Processing").length;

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

  const recentOrders = orders.filter((order) => ["Pending", "Processing"].includes(order.status))
    .sort(
      (firstOrder, secondOrder) =>
        new Date(firstOrder.created_at) - new Date(secondOrder.created_at),
    )
    .slice(0, 5);

  const completedOrders = orders
    .filter((order) => order.status === "Completed")
    .sort(
      (firstOrder, secondOrder) =>
        new Date(secondOrder.created_at) - new Date(firstOrder.created_at),
    );

  return (
    <div className="admin-dashboard">
      <span className="dashboard-eyebrow">{t("MEDUSO / ΔΙΑΧΕΙΡΙΣΗ")}</span><h1>{t("Καλώς ήρθες στο Meduso.")}</h1>
      <p>{t("Όσα χρειάζονται την προσοχή σου, σε μια ματιά.")}</p>
      <AdminAccountForm adminToken={adminToken} onAuthError={onAuthError} />
      <div className="dashboard-settings-panel dashboard-settings-link">
        <Link to="/admin/content">{t("Διαχείριση κατηγοριών και κειμένου αρχικής")}</Link>
      </div>

      {isLoading ? (
        <p>{t("Loading dashboard...")}</p>
      ) : error ? (
        <p>{t(error)}</p>
      ) : (
        <>
          <h2 className="dashboard-section-title">{t("Χρειάζονται ενέργεια")}</h2>
          <div className="dashboard-actions">
            <Link to="/admin/orders?status=Pending"><span>{t("Νέες παραγγελίες")}{" "}<b>↗</b></span><strong>{pendingOrders}</strong><small>{t("Περιμένουν να τις αναλάβεις")}</small></Link>
            <Link to="/admin/orders?status=Processing"><span>{t("Σε προετοιμασία")}{" "}<b>↗</b></span><strong>{processingOrders}</strong><small>{t("Παραγγελίες που ετοιμάζονται")}</small></Link>
            <Link to="/admin/products"><span>{t("Έλεγχος αποθέματος")}{" "}<b>↗</b></span><strong>{lowStockProducts + outOfStockProducts}</strong><small>{lowStockProducts} {t("χαμηλό ·")} {outOfStockProducts} {t("εξαντλημένα")}</small></Link>
          </div>
          <h2 className="dashboard-section-title">{t("Η εικόνα του καταστήματος")}</h2><div className="dashboard-stats">
            <div className="dashboard-card">
              <h2>{t("Παραγγελίες")}</h2>
              <p>{totalOrders}</p>
            </div>

            <div className="dashboard-card">
              <h2>{t("Νέες παραγγελίες")}</h2>
              <p>{pendingOrders}</p>
            </div>

            <div className="dashboard-card">
              <h2>{t("Αξία παραγγελιών")}</h2>
              <p>€{totalRevenue.toFixed(2)}</p>
            </div>

            <div className="dashboard-card">
              <h2>{t("Ενεργά προϊόντα")}</h2>
              <p>{activeProducts}</p>
            </div>

            <div className="dashboard-card dashboard-card-warning">
              <h2>{t("Χαμηλό απόθεμα")}</h2>
              <p>{lowStockProducts}</p>
            </div>

            <div className="dashboard-card dashboard-card-danger">
              <h2>{t("Εξαντλημένα")}</h2>
              <p>{outOfStockProducts}</p>
            </div>
          </div>
          <p className="dashboard-note">{t("Η αξία αφορά μη ακυρωμένες παραγγελίες και μπορεί να περιλαμβάνει ποσά που δεν έχουν εισπραχθεί.")}</p>
          <Link className="manage-stock-link" to="/admin/products">{t("Διαχείριση προϊόντων και αποθέματος ↗")}</Link>
          <section className="recent-orders">
            <span className="dashboard-eyebrow">{t("ΧΡΕΙΑΖΟΝΤΑΙ ΕΝΕΡΓΕΙΑ")}</span><h2>{t("Παραγγελίες σε εξέλιξη")}</h2><p className="dashboard-note">{t("Οι παλιότερες εμφανίζονται πρώτες.")}</p>

            {recentOrders.length === 0 ? (
              <p>{t("Δεν υπάρχουν νέες παραγγελίες ή παραγγελίες σε προετοιμασία.")}</p>
            ) : (
              <DashboardOrdersTable orders={recentOrders} />
            )}
            <Link className="view-all-orders" to="/admin/orders">{t("Όλες οι παραγγελίες ↗")}</Link>
          </section>
          <section className="recent-orders">
            <h2>{t("Ολοκληρωμένες παραγγελίες")}</h2>
            {completedOrders.length === 0 ? (
              <p>{t("Δεν υπάρχουν ολοκληρωμένες παραγγελίες.")}</p>
            ) : (
              <DashboardOrdersTable orders={completedOrders} />
            )}
          </section>
          <VivaDemoPayment adminToken={adminToken} />
        </>
      )}
    </div>
  );
}

export default AdminDashboard;
