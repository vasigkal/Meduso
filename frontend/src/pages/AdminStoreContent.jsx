import { useLanguage } from "../language";
import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import AdminDialog from "../components/AdminDialog";
import { storeContentApi, StoreContentContext } from "../storeContent";
import "./AdminDashboard.css";
import "./AdminStoreContent.css";

function AdminStoreContent({ adminToken, onAuthError, onUpdate, status }) {
  const { t } = useLanguage();
  const { categories, categoryTranslations, sewing, sewingEl } = useContext(StoreContentContext);
  const [categoryFeedback, setCategoryFeedback] = useState("");
  const [sewingFeedback, setSewingFeedback] = useState("");
  const [savingCategory, setSavingCategory] = useState(false);
  const [savingSewing, setSavingSewing] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [categoryToTranslate, setCategoryToTranslate] = useState("");

  async function saveContent(event, path, method, setSaving, setFeedback, success) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    if (await updateContent(path, method, fields, setSaving, setFeedback, success) && method === "POST") {
      form.reset();
    }
  }

  async function updateContent(path, method, fields, setSaving, setFeedback, success) {
    setSaving(true);
    setFeedback("");

    try {
      const response = await fetch(`${storeContentApi}/admin/${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${adminToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(fields),
      });
      if (response.status === 401) {
        onAuthError();
        return;
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      onUpdate(data);
      setFeedback(success);
      return true;
    } catch (error) {
      setFeedback(error instanceof TypeError || error instanceof SyntaxError
        ? "Δεν ήταν δυνατή η επικοινωνία με το κατάστημα. Δοκίμασε ξανά."
        : error.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteCategory(removeProducts) {
    const deleted = await updateContent(
      "categories", "DELETE", { name: categoryToDelete, remove_products: removeProducts },
      setSavingCategory, setCategoryFeedback,
      removeProducts ? "Η κατηγορία διαγράφηκε και τα προϊόντα της απενεργοποιήθηκαν." : "Η κατηγορία διαγράφηκε.",
    );
    if (deleted) setCategoryToDelete(null);
  }

  return (
    <main className="admin-dashboard admin-store-content">
      <Link to="/admin">{t("← Dashboard")}</Link>
      <h1>{t("Περιεχόμενο καταστήματος")}</h1>
      {status === "loading" && <p>{t("Φόρτωση περιεχομένου…")}</p>}
      {status === "error" && <p role="alert">{t("Δεν φορτώθηκε το περιεχόμενο. Κάνε ανανέωση για να δοκιμάσεις ξανά.")}</p>}
      {status === "ready" && (
        <div className="admin-content-layout">
          <section className="dashboard-card">
            <h2>{t("Κατηγορίες")}</h2>
            <ul className="admin-category-list">
              {categories.map((category) => (
                <li key={category}>
                  <span>{category}</span>
                  <button
                    type="button"
                    className="admin-category-delete"
                    disabled={savingCategory}
                    aria-label={t(`Delete category ${category}`, `Διαγραφή κατηγορίας ${category}`)}
                    onClick={() => {
                      setCategoryFeedback("");
                      setCategoryToDelete(category);
                    }}
                  >{t("Διαγραφή")}</button>
                </li>
              ))}
            </ul>
            <form onSubmit={(event) => saveContent(event, "categories", "POST", setSavingCategory, setCategoryFeedback, "Η κατηγορία προστέθηκε.")}>
              <label>{t("Νέα κατηγορία")}<input name="name" maxLength={50} required />
              </label>
              <button disabled={savingCategory}>{t("Προσθήκη κατηγορίας")}</button>
            </form>
            <form onSubmit={(event) => saveContent(event, "categories", "PUT", setSavingCategory, setCategoryFeedback, "Η μετάφραση αποθηκεύτηκε.")}>
              <label>
                {t("Category to translate", "Κατηγορία προς μετάφραση")}
                <select name="name" value={categoryToTranslate} onChange={(event) => setCategoryToTranslate(event.target.value)} required>
                  <option value="">{t("Select a category", "Επίλεξε κατηγορία")}</option>
                  {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>
              </label>
              <label>
                {t("Category name in Greek", "Όνομα κατηγορίας στα ελληνικά")}
                <input key={categoryToTranslate} name="name_el" defaultValue={categoryTranslations[categoryToTranslate] ?? ""} maxLength={50} />
              </label>
              <button disabled={savingCategory}>{t("Save translation", "Αποθήκευση μετάφρασης")}</button>
            </form>
            {!categoryToDelete && categoryFeedback && <div className="admin-category-feedback" role="status">{t(categoryFeedback)}</div>}
          </section>

          <section className="dashboard-card">
            <h2>{t("Κείμενο αρχικής")}</h2>
            {[["el", "Ελληνικά", sewingEl], ["en", "English", sewing]].map(([language, label, content]) => (
              <form key={language} onSubmit={(event) => saveContent(event, "sewing", "PUT", setSavingSewing, setSewingFeedback, "Το κείμενο αποθηκεύτηκε.")}>
                <h3 lang={language}>{label}</h3>
                <input type="hidden" name="language" value={language} />
                <label>
                  {t("Τίτλος")}
                  <input name="title" lang={language} defaultValue={content.title} maxLength={100} required />
                </label>
                <label>
                  {t("Κείμενο")}
                  <textarea name="body" lang={language} defaultValue={content.body} rows={8} maxLength={1200} required />
                </label>
                <label>
                  {t("Κείμενο κουμπιού")}
                  <input name="buttonLabel" lang={language} defaultValue={content.buttonLabel} maxLength={50} required />
                </label>
                <button disabled={savingSewing}>{t("Αποθήκευση κειμένου")}</button>
              </form>
            ))}
            {sewingFeedback && <div role="status">{t(sewingFeedback)}</div>}
          </section>
        </div>
      )}
      {categoryToDelete && (
        <AdminDialog title={t(`Delete category “${categoryToDelete}”`, `Διαγραφή κατηγορίας «${categoryToDelete}»`)} onCancel={() => {
          if (!savingCategory) setCategoryToDelete(null);
        }}>
          <p>{t("Θέλεις να αφαιρεθούν από το κατάστημα και όλα τα προϊόντα της κατηγορίας;")}</p>
          <p>{t("Με «Ναι» τα προϊόντα απενεργοποιούνται και το ιστορικό παραγγελιών διατηρείται.")}</p>
          <div className="admin-dialog-actions">
            <button type="button" className="admin-dialog-danger" disabled={savingCategory} onClick={() => deleteCategory(true)}>{t("Ναι, και τα προϊόντα")}</button>
            <button type="button" disabled={savingCategory} onClick={() => deleteCategory(false)}>{t("Όχι, μόνο την κατηγορία")}</button>
            <button type="button" autoFocus disabled={savingCategory} onClick={() => setCategoryToDelete(null)}>{t("Ακύρωση")}</button>
          </div>
          {categoryFeedback && <p role="status">{t(categoryFeedback)}</p>}
        </AdminDialog>
      )}
    </main>
  );
}

export default AdminStoreContent;
