import { ROUTES } from "../constants/routes";
import { navigateTo } from "../lib/navigation";

const ACTIONS = [
  {
    path: ROUTES.login,
    label: "Login",
    className:
      "rounded-md bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700",
  },
  {
    path: ROUTES.register,
    label: "Register",
    className:
      "rounded-md border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-100",
  },
] as const;

/**
 * Renders action buttons for authentication entry points (login and register). Each button navigates to the respective route when clicked.
 */
const AuthEntryActions = () => {
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      {ACTIONS.map((action) => (
        <button
          key={action.path}
          type="button"
          onClick={() => navigateTo(action.path)}
          className={action.className}
        >
          {action.label}
        </button>
      ))}
    </div>
  );
};

export default AuthEntryActions;
