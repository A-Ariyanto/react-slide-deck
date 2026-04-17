import { useState } from "react";
import type { SyntheticEvent } from "react";
import { ROUTES } from "../constants/routes";
import { setAuthToken } from "../lib/authToken";
import { navigateTo } from "../lib/navigation";
import { registerAdmin } from "../services/auth";
import { useError } from "../contexts/ErrorContext";
import AuthFormField from "../components/AuthFormField";

type RegisterFieldValues = {
  email: string;
  name: string;
  password: string;
  confirmPassword: string;
};

type RegisterFieldHandlers = {
  onEmailChange: (_value: string) => void;
  onNameChange: (_value: string) => void;
  onPasswordChange: (_value: string) => void;
  onConfirmPasswordChange: (_value: string) => void;
};

/**
 * Renders the registration form fields with their respective values and change handlers.
 */
const renderRegisterFields = (
  values: RegisterFieldValues,
  handlers: RegisterFieldHandlers,
) => {
  return (
    <>
      <AuthFormField
        id="register-email"
        label="Email"
        type="email"
        value={values.email}
        onChange={handlers.onEmailChange}
        required
      />
      <AuthFormField
        id="register-name"
        label="Name"
        type="text"
        value={values.name}
        onChange={handlers.onNameChange}
        required
      />
      <AuthFormField
        id="register-password"
        label="Password"
        type="password"
        value={values.password}
        onChange={handlers.onPasswordChange}
        required
      />
      <AuthFormField
        id="register-confirm-password"
        label="Confirm Password"
        type="password"
        value={values.confirmPassword}
        onChange={handlers.onConfirmPasswordChange}
        required
      />
    </>
  );
};

/**
 * Renders the registration page with a form for creating a new account. Handles form submission and validation.
 */
const RegisterPage = () => {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showError, dismissError } = useError();

  /**
   * Handles the form submission for registering a new user. Validates input and communicates with the backend API.
   */
  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    setIsSubmitting(true);
    dismissError();

    if (password !== confirmPassword) {
      showError("Passwords do not match.");
      setIsSubmitting(false);
      return;
    }

    try {
      const token = await registerAdmin({ email, password, name });
      setAuthToken(token);
      navigateTo(ROUTES.dashboard);
    } catch (submitError) {
      if (submitError instanceof Error) {
        showError(submitError.message);
      } else {
        showError("Registration failed. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <section className="mx-auto flex min-h-screen w-full max-w-xl items-center px-6 py-10">
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-bold tracking-tight">Register</h1>
          <p className="mt-2 text-sm text-slate-600">
            Create your Presto account.
          </p>
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            {renderRegisterFields(
              {
                email,
                name,
                password,
                confirmPassword,
              },
              {
                onEmailChange: setEmail,
                onNameChange: setName,
                onPasswordChange: setPassword,
                onConfirmPasswordChange: setConfirmPassword,
              },
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Registering..." : "Register"}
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

export default RegisterPage;
