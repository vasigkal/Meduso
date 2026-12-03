import { useLayoutEffect, useRef } from "react";
import "./AdminDialog.css";

function AdminDialog({ title, children, onCancel }) {
  const dialog = useRef(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="admin-dialog"
      aria-labelledby="admin-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
    >
      <h2 id="admin-dialog-title">{title}</h2>
      {children}
    </dialog>
  );
}

export default AdminDialog;
