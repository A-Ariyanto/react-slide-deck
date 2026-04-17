import { useState } from "react";
import type { SyntheticEvent } from "react";
import { ROUTES } from "../constants/routes";
import { setAuthToken } from "../lib/authToken";
import { navigateTo } from "../lib/navigation";
import { loginAdmin } from "../services/auth";
import { useError } from "../contexts/ErrorContext";

/**
 * The login page for Presto. Allows users to enter their email and password to log in.
 */
const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showError, dismissError } = useError();

  /**
   * Handles the form submission for logging in
   */
  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    dismissError();

    try {
      const token = await loginAdmin({ email, password });
      setAuthToken(token);
      navigateTo(ROUTES.dashboard);
    } catch (submitError) {
      if (submitError instanceof Error) {
        showError(submitError.message);
      } else {
        showError("Login failed. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <section className="mx-auto flex min-h-screen w-full max-w-xl items-center px-6 py-10">
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-bold tracking-tight">Login</h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign in to access your dashboard.
          </p>
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <label className="block text-sm font-medium text-slate-700">
              Email
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              />
            </label>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Logging in..." : "Login"}
            </button>
          </form>

          <button
            type="button"
            onClick={() => navigateTo(ROUTES.landing)}
            className="mt-4 inline-block text-sm text-slate-600 underline"
          >
            Back
          </button>
        </div>
      </section>
    </main>
  );
};

export default LoginPage;
