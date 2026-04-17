import AuthEntryActions from "../components/AuthEntryActions";

/**
 * The landing page for Presto
 */
const LandingPage = () => {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <section className="mx-auto flex min-h-screen w-full max-w-4xl items-center px-6 py-10">
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
            Made by Abdullah Ariyanto
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight">
            Welcome to Presto!
          </h1>
          <p className="mt-4 max-w-2xl text-slate-700">
            Create and manage your presentations with ease
          </p>

          <AuthEntryActions />

          <p className="mt-6 text-sm text-slate-500">
            New user? Create an account first, then sign in to access your
            dashboard.
          </p>
        </div>
      </section>
    </main>
  );
};

export default LandingPage;
