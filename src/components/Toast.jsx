import "./Toast.css";


export default function Toast({ message, type, onClose }) {
  if (!message) return null;

  return (
    <div className={`toast toast-${type}`}>
      <span className="toast-icon">
        {type === "success" && "✅"}
        {type === "delete" && "🗑️"}
        {type === "info" && "ℹ️"}
      </span>

      <span className="toast-text">{message}</span>

      <button className="toast-close" onClick={onClose}>
        ✕
      </button>
    </div>
  );
}
