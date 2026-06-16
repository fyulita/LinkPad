import { useParams } from "react-router-dom";

export default function NoteDetail() {
  const params = useParams();

  return (
    <div className="screen">
      <header className="topbar">
        <h1 className="title">Nota {params.id}</h1>
      </header>
      <main className="content">
        <div className="card">
          <p className="muted">
            Próximo: editor Markdown mobile (tabs Editar/Vista previa), autosave y
            detección de conflictos.
          </p>
        </div>
      </main>
    </div>
  );
}

