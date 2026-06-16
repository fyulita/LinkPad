import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiGetApi } from "../lib/api";

type Note = {
  id: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};

export default function NoteDetail() {
  const params = useParams();
  const [note, setNote] = useState<Note | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!params.id) {
      setError("Nota inválida.");
      setIsLoading(false);
      return;
    }

    apiGetApi<Note>(`notes/${params.id}/`)
      .then((data) => {
        setNote(data);
        setError(null);
      })
      .catch(() => setError("No se pudo cargar la nota."))
      .finally(() => setIsLoading(false));
  }, [params.id]);

  return (
    <div className="screen">
      <header className="topbar topbar-row">
        <Link className="back-link" to="/">
          ←
        </Link>
        <h1 className="title">{note?.title ?? "Nota"}</h1>
      </header>
      <main className="content">
        {isLoading && <p className="muted">Cargando nota...</p>}
        {error && <p className="error">{error}</p>}
        {note && (
          <article className="card note-detail">
            <h2>{note.title}</h2>
            <p>{note.content || "Sin contenido."}</p>
          </article>
        )}
      </main>
    </div>
  );
}
