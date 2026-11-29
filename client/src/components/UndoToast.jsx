function UndoToast({ toast, onDismiss }) {
  if (!toast) return null;

  return (
    <div className="undo-toast" role="status" aria-live="polite">
      <span className="undo-toast-text">{toast.message}</span>
      {toast.onUndo && (
        <button
          type="button"
          className="undo-toast-btn"
          onClick={() => {
            toast.onUndo();
            onDismiss();
          }}
        >
          Geri Al
        </button>
      )}
    </div>
  );
}

export default UndoToast;
