import { useEffect, useState } from "react";
import { ROUTES, buildPresentationRoute } from "../constants/routes";
import { clearAuthToken, getAuthToken } from "../lib/authToken";
import { navigateTo } from "../lib/navigation";
import { logoutAdmin } from "../services/auth";
import { useError } from "../contexts/ErrorContext";
import { getStore, putStore, type Presentation } from "../services/store";
import DashboardCreatePresentationModal from "../components/DashboardCreatePresentationModal";
import DashboardPresentationCard from "../components/DashboardPresentationCard";

type DashboardHeaderActionsProps = {
  isLoggingOut: boolean;
  onCreate: () => void;
  onLogout: () => void;
};

type DashboardPresentationListProps = {
  isLoading: boolean;
  presentations: Presentation[];
  onOpen: (_presentationId: string) => void;
};

/**
 * Normalizes the store payload into a safe presentation array.
 */
const toSafePresentations = (presentations: unknown): Presentation[] => {
  return Array.isArray(presentations) ? (presentations as Presentation[]) : [];
};

/**
 * Returns a user-friendly message from an unknown error value.
 */
const toErrorMessage = (error: unknown, fallback: string): string => {
  return error instanceof Error ? error.message : fallback;
};

/**
 * Builds a new presentation object from create-form values.
 */
const createPresentationDraft = (params: {
  name: string;
  description: string;
  thumbnail: string;
}): Presentation => {
  return {
    id: crypto.randomUUID(),
    name: params.name.trim(),
    description: params.description.trim(),
    thumbnail: params.thumbnail.trim(),
    createdAt: Date.now(),
    slides: [{ id: crypto.randomUUID() }],
  };
};

/**
 * Gets the auth token or redirects to the provided route.
 */
const getTokenOrRedirect = (route: string): string | null => {
  const token = getAuthToken();
  if (!token) {
    navigateTo(route);
    return null;
  }
  return token;
};

/**
 * Clears auth state and navigates to the landing page.
 */
const clearAuthAndGoLanding = (): void => {
  clearAuthToken();
  navigateTo(ROUTES.landing);
};

/**
 * Renders dashboard action buttons for creating and logging out.
 */
const DashboardHeaderActions = ({
  isLoggingOut,
  onCreate,
  onLogout,
}: DashboardHeaderActionsProps) => {
  return (
    <div className="flex gap-2 max-[550px]:w-full max-[550px]:justify-center">
      <button
        type="button"
        onClick={onCreate}
        aria-label="Add New Presentation"
        className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
      >
        <span className="max-[550px]:hidden">Add New Presentation</span>
        <span className="hidden max-[550px]:inline">Add</span>
      </button>
      <button
        type="button"
        onClick={onLogout}
        disabled={isLoggingOut}
        className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isLoggingOut ? "Logging out..." : "Logout"}
      </button>
    </div>
  );
};

/**
 * Renders loading, empty, or presentation-card states for the dashboard.
 */
const DashboardPresentationList = ({
  isLoading,
  presentations,
  onOpen,
}: DashboardPresentationListProps) => {
  if (isLoading) {
    return <p className="text-sm text-slate-600">Loading presentations...</p>;
  }

  if (presentations.length === 0) {
    return (
      <p className="text-sm text-slate-600">
        No presentations yet. Create your first one.
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
      {presentations.map((presentation) => (
        <DashboardPresentationCard
          key={presentation.id}
          presentation={presentation}
          onOpen={onOpen}
        />
      ))}
    </ul>
  );
};

/**
 * Dashboard page for listing, creating, and opening presentations.
 */
const DashboardPage = () => {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnail, setThumbnail] = useState("");

  const { showError, dismissError } = useError();

  useEffect(() => {
    const token = getTokenOrRedirect(ROUTES.login);
    if (!token) {
      return;
    }

    let isMounted = true;
    setIsLoading(true);

    getStore(token)
      .then((store) => {
        if (!isMounted) return;
        setPresentations(toSafePresentations(store.presentations));
      })
      .catch((error: unknown) => {
        if (!isMounted) return;
        showError(toErrorMessage(error, "Failed to load presentations."));
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [showError]);

  /**
   * Resets create-presentation form fields to defaults.
   */
  const resetCreateForm = () => {
    setName("");
    setDescription("");
    setThumbnail("");
  };

  /**
   * Creates a presentation and persists it to the store.
   */
  const handleCreatePresentation = async () => {
    const token = getTokenOrRedirect(ROUTES.login);
    if (!token) {
      return;
    }

    if (!name.trim()) {
      showError("Presentation name is required.");
      return;
    }

    setIsCreating(true);
    try {
      const nextPresentation = createPresentationDraft({
        name,
        description,
        thumbnail,
      });

      const nextList = [nextPresentation, ...presentations];
      await putStore(token, { presentations: nextList });

      setPresentations(nextList);
      setIsCreateOpen(false);
      resetCreateForm();
    } catch (error: unknown) {
      showError(toErrorMessage(error, "Failed to create presentation."));
    } finally {
      setIsCreating(false);
    }
  };

  /**
   * Logs out the current user and returns to the landing page.
   */
  const handleLogout = async () => {
    const token = getAuthToken();

    if (!token) {
      clearAuthAndGoLanding();
      return;
    }

    dismissError();
    setIsLoggingOut(true);

    try {
      await logoutAdmin(token);
      clearAuthAndGoLanding();
    } catch (logoutError) {
      showError(
        toErrorMessage(logoutError, "Logout failed. Please try again."),
      );
      clearAuthAndGoLanding();
    } finally {
      setIsLoggingOut(false);
    }
  };

  /**
   * Opens the create-presentation modal.
   */
  const handleOpenCreateModal = () => {
    setIsCreateOpen(true);
  };

  /**
   * Closes the create-presentation modal.
   */
  const handleCloseCreateModal = () => {
    setIsCreateOpen(false);
  };

  /**
   * Navigates to the selected presentation editor.
   */
  const handleOpenPresentation = (presentationId: string) => {
    navigateTo(buildPresentationRoute(presentationId));
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <section className="mx-auto w-full max-w-5xl px-6 py-10">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 max-[550px]:justify-center">
            <h1 className="text-3xl font-bold tracking-tight max-[550px]:w-full max-[550px]:text-center">
              Dashboard
            </h1>
            <DashboardHeaderActions
              isLoggingOut={isLoggingOut}
              onCreate={handleOpenCreateModal}
              onLogout={handleLogout}
            />
          </div>

          <div className="mt-6">
            <DashboardPresentationList
              isLoading={isLoading}
              presentations={presentations}
              onOpen={handleOpenPresentation}
            />
          </div>
        </div>
      </section>

      <DashboardCreatePresentationModal
        isOpen={isCreateOpen}
        isCreating={isCreating}
        name={name}
        description={description}
        thumbnail={thumbnail}
        onNameChange={setName}
        onDescriptionChange={setDescription}
        onThumbnailChange={setThumbnail}
        onClose={handleCloseCreateModal}
        onCreate={handleCreatePresentation}
      />
    </main>
  );
};

export default DashboardPage;
