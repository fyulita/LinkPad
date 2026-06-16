export default function Login() {
  return (
    <div className="screen">
      <header className="topbar">
        <h1 className="title">LinkPad</h1>
      </header>
      <main className="content">
        <h2 className="h2">Iniciar sesión</h2>
        <p className="muted">La autenticación la agregamos en la próxima etapa.</p>
        <form className="card">
          <label className="field">
            <span className="label">Usuario</span>
            <input className="input" inputMode="text" autoComplete="username" />
          </label>
          <label className="field">
            <span className="label">Contraseña</span>
            <input
              className="input"
              type="password"
              autoComplete="current-password"
            />
          </label>
          <button className="button" type="button" disabled>
            Entrar
          </button>
        </form>
      </main>
    </div>
  );
}
