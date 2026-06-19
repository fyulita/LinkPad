const hiddenEnvironments = new Set(["", "prod", "production"]);

export default function EnvironmentBanner() {
  const environment = (import.meta.env.VITE_APP_ENV ?? "").trim();
  const banner = (import.meta.env.VITE_ENV_BANNER ?? "").trim();
  const normalizedEnvironment = environment.toLowerCase();

  if (!banner && hiddenEnvironments.has(normalizedEnvironment)) {
    return null;
  }

  const label = banner || environment;

  return (
    <div className="environment-banner" role="status" aria-label={`Environment: ${label}`}>
      {label}
    </div>
  );
}
