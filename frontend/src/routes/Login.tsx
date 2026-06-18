import { FormEvent, useState } from "react";
import { useAuth } from "../lib/auth";
import { ApiError } from "../lib/api";

export default function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSubmitting(true);
    setError(null);

    try {
      await login(username.trim(), password);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setError("Usuario o contraseña inválidos.");
      } else {
        setError("No se pudo iniciar sesión.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="screen">
      <header className="topbar">
        <h1 className="title">LinkPad</h1>
      </header>
      <main className="content login-content">
        <section>
          <h2 className="h2">Iniciar sesión</h2>
          <p className="muted">Usá el usuario creado desde el admin de Django.</p>
        </section>

        {error && <p className="error">{error}</p>}

        <form className="card" onSubmit={handleSubmit}>
          <label className="field">
            <span className="label">Usuario</span>
            <input
              className="input"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              inputMode="text"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck="false"
              autoComplete="username"
              required
            />
          </label>
          <label className="field">
            <span className="label">Contraseña</span>
            <input
              className="input"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button className="button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </main>
    </div>
  );
}
