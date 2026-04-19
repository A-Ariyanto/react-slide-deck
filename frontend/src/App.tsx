import { useEffect, useState } from "react";
import {
  getPresentationIdFromPath,
  getPreviewPresentationIdFromPath,
  ROUTES,
} from "./constants/routes";
import { getAuthToken } from "./lib/authToken";
import { navigateTo } from "./lib/navigation";
import DashboardPage from "./pages/DashboardPage";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ErrorPopup from "./components/ErrorPopup";
import { useError, ErrorProvider } from "./contexts/ErrorContext";
import PresentationEditPage from "./pages/PresentationEditPage";
import PresentationPreviewPage from "./pages/PresentationPreviewPage";

/**
 * The main App component that handles routing and global state for the application. It listens to
 * changes in the URL path and renders the appropriate page component based on the current route.
 * It also checks for authentication on protected routes and redirects to the landing page if the
 * user is not authenticated. Additionally, it displays error messages using a global error context
 * and an error popup component.
 */
const renderCurrentPage = (currentPath: string) => {
  const previewPresentationId = getPreviewPresentationIdFromPath(currentPath);
  if (previewPresentationId) {
    return <PresentationPreviewPage presentationId={previewPresentationId} />;
  }

  const presentationId = getPresentationIdFromPath(currentPath);
  if (presentationId) {
    return <PresentationEditPage presentationId={presentationId} />;
  }
  switch (currentPath) {
  case ROUTES.login:
    return <LoginPage />;
  case ROUTES.dashboard:
    return <DashboardPage />;
  case ROUTES.register:
    return <RegisterPage />;
  default:
    return <LandingPage />;
  }
};

/**
 * The AppShell component is responsible for managing the current route and rendering the appropriate page component.
 */
const AppShell = () => {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const { errorMessage, dismissError } = useError();

  useEffect(() => {
    const handleRouteChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener("popstate", handleRouteChange);
    return () => window.removeEventListener("popstate", handleRouteChange);
  }, []);

  useEffect(() => {
    const isProtectedRoute =
      currentPath === ROUTES.dashboard ||
      getPreviewPresentationIdFromPath(currentPath) !== null ||
      getPresentationIdFromPath(currentPath) !== null;

    if (isProtectedRoute && !getAuthToken()) {
      navigateTo(ROUTES.landing);
    }
  }, [currentPath]);

  return (
    <>
      {errorMessage ? (
        <div className="fixed right-4 top-4 z-50 w-[calc(100%-2rem)] max-w-md">
          <ErrorPopup message={errorMessage} onClose={dismissError} />
        </div>
      ) : null}
      {renderCurrentPage(currentPath)}
    </>
  );
};

/**
 * The main App component that wraps the AppShell with the ErrorProvider to provide global error handling context to the entire application.
 */
const App = () => {
  return (
    <ErrorProvider>
      <AppShell />
    </ErrorProvider>
  );
};

export default App;
