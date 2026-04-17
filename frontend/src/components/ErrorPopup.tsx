type ErrorPopupProps = {
  message: string;
  onClose: () => void;
};

/**
 * A reusable component for displaying error messages in a popup style. It accepts an error message and a
 * callback to close the popup. The component is designed to be accessible, with appropriate ARIA attributes for screen readers.
 */
const ErrorPopup = ({ message, onClose }: ErrorPopupProps) => {
  return (
    <div
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      className="mb-4 flex items-center justify-between gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-red-800"
    >
      <p className="text-sm font-medium">{message}</p>
      <button
        type="button"
        onClick={onClose}
        className="rounded px-2 py-1 text-sm font-semibold text-red-700 hover:bg-red-100"
        aria-label="Close error message"
      >
        x
      </button>
    </div>
  );
};

export default ErrorPopup;
