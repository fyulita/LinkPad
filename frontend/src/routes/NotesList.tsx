import { useEffect, useState } from "react";
import { apiGetApi } from "../lib/api";

type Health = { status: string };

export default function NotesList() {
  const [health, setHealth] = useState<string>("(cargando)");

  useEffect(() => {
    apiGetApi<Health>("health/")
      .then((data) => setHealth(data.status))
      .catch(() => setHealth("(error)"));
  }, []);

  return (
    <div className="screen">
      <header className="topbar">
        <h1 className="title">Notas</h1>
      </header>
      <main className="content">
        <div className="card">
          <div className="row">
            <span className="muted">Backend</span>
            <span className="badge">{health}</span>
          </div>
          <p className="muted">
            Próximo: listado real de notas + permisos + compartir.
          </p>
        </div>

        <button className="fab" type="button" aria-label="Crear nota" disabled>
          +
        </button>
      </main>
    </div>
  );
}
