import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";

type ErrorContextValue = {
  errorMessage: string | null;
  showError: (_message: string) => void;
  dismissError: () => void;
};

const ErrorContext = createContext<ErrorContextValue | undefined>(undefined);

/**
 * A context provider that manages global error state for the application. It provides functions to show and dismiss
 * error messages, which can be consumed by any component within the provider's tree.
 */
export const ErrorProvider = ({ children }: { children: ReactNode }) => {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const showError = useCallback((message: string) => {
    setErrorMessage(message);
  }, []);

  const dismissError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  const value = useMemo(
    () => ({
      errorMessage,
      showError,
      dismissError,
    }),
    [errorMessage, showError, dismissError],
  );

  return (
    <ErrorContext.Provider value={value}>{children}</ErrorContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useError = () => {
  const context = useContext(ErrorContext);

  if (!context) {
    throw new Error("useError must be used within an ErrorProvider");
  }

  return context;
};
