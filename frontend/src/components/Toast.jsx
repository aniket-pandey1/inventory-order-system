import { IoClose, IoCheckmarkCircle, IoAlertCircle } from 'react-icons/io5';

export default function ToastContainer({ toasts, onRemove }) {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.type}`}>
          {toast.type === 'success' ? <IoCheckmarkCircle size={20} /> : <IoAlertCircle size={20} />}
          <span>{toast.message}</span>
          <button className="toast-close" onClick={() => onRemove(toast.id)}>
            <IoClose />
          </button>
        </div>
      ))}
    </div>
  );
}
