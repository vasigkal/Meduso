import { useLanguage } from "../language";
import { useEffect, useState } from "react";

const accountsUrl = "/api/admin/accounts";

export default function AdminAccountForm({ adminToken, onAuthError }) {
  const { t } = useLanguage();
  const [authorizedToken, setAuthorizedToken] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdUsername, setCreatedUsername] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function checkPermission() {
      try {
        const response = await fetch(accountsUrl, {
          headers: { Authorization: `Bearer ${adminToken}` },
          signal: controller.signal,
        });
        if (response.ok && !controller.signal.aborted) {
          setAuthorizedToken(adminToken);
        }
      } catch {
        // The form stays hidden when permission cannot be verified.
      }
    }

    checkPermission();
    return () => controller.abort();
  }, [adminToken]);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setIsSubmitting(true);
    setError("");
    setCreatedUsername("");

    try {
      const response = await fetch(accountsUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${adminToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: fields.get("username"),
          password: fields.get("password"),
        }),
      });

      if (response.status === 401 || response.status === 422) {
        onAuthError();
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Η δημιουργία του λογαριασμού απέτυχε.");
        return;
      }

      form.reset();
      setCreatedUsername(data.username);
    } catch {
      setError("Δεν ήταν δυνατή η επικοινωνία με τον διακομιστή.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (authorizedToken !== adminToken) return null;

  return (
    <details className="dashboard-settings-panel dashboard-admin-accounts">
      <summary>{t("Προσθήκη νέου διαχειριστή")}</summary>
      <form onSubmit={handleSubmit}>
        <p>{t("Ο νέος διαχειριστής θα έχει πλήρη πρόσβαση στη διαχείριση του καταστήματος.")}</p>
        <label>{t("Όνομα χρήστη")}<input name="username" type="text" autoComplete="off" maxLength={100} required />
        </label>
        <label>{t("Κωδικός (τουλάχιστον 12 χαρακτήρες)")}<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required />
        </label>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? t("Δημιουργία…") : t("Δημιουργία λογαριασμού")}
        </button>
        {error && <p role="alert">{t(error)}</p>}
        {createdUsername && <p role="status">{t(`Account “${createdUsername}” was created.`, `Ο λογαριασμός «${createdUsername}» δημιουργήθηκε.`)}</p>}
      </form>
    </details>
  );
}
