import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiDeleteApi, apiGetApi, apiPutApi } from "../lib/api";

type Note = {
  id: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};

type NotePayload = {
  title: string;
  content: string;
};

export default function NoteDetail() {
  const params = useParams();
  const navigate = useNavigate();
  const [note, setNote] = useState<Note | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!params.id) {
      setError("Invalid note.");
      setIsLoading(false);
      return;
    }

    apiGetApi<Note>(`notes/${params.id}/`)
      .then((data) => {
        setNote(data);
        setTitle(data.title);
        setContent(data.content);
        setError(null);
      })
      .catch(() => setError("Could not load the note."))
      .finally(() => setIsLoading(false));
  }, [params.id]);

  function startEditing() {
    if (!note) {
      return;
    }
    setTitle(note.title);
    setContent(note.content);
    setMessage(null);
    setError(null);
    setIsEditing(true);
  }

  function cancelEditing() {
    if (!note) {
      return;
    }
    setTitle(note.title);
    setContent(note.content);
    setIsEditing(false);
    setError(null);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!params.id) {
      return;
    }

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Title is required.");
      return;
    }

    setIsSaving(true);
    setMessage(null);
    setError(null);

    try {
      const updatedNote = await apiPutApi<Note, NotePayload>(`notes/${params.id}/`, {
        title: trimmedTitle,
        content
      });
      setNote(updatedNote);
      setTitle(updatedNote.title);
      setContent(updatedNote.content);
      setIsEditing(false);
      setMessage("Note saved.");
    } catch {
      setError("Could not save the note.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!params.id || isDeleting) {
      return;
    }

    const confirmed = window.confirm("Delete this note?");
    if (!confirmed) {
      return;
    }

    setIsDeleting(true);
    setMessage(null);
    setError(null);

    try {
      await apiDeleteApi(`notes/${params.id}/`);
      navigate("/");
    } catch {
      setError("Could not delete the note.");
      setIsDeleting(false);
    }
  }

  return (
    <div className="screen">
      <header className="topbar topbar-row">
        <Link className="back-link" to="/">
          ←
        </Link>
        <h1 className="title">{note?.title ?? "Note"}</h1>
      </header>
      <main className="content">
        {isLoading && <p className="muted">Loading note...</p>}
        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}

        {!isLoading && note && !isEditing && (
          <article className="card note-detail">
            <h2>{note.title}</h2>
            <p>{note.content || "No content."}</p>
            <div className="actions-row detail-actions">
              <button className="button" type="button" onClick={startEditing}>
                Edit
              </button>
              <button
                className="button danger-button"
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </article>
        )}

        {!isLoading && note && isEditing && (
          <form className="card" onSubmit={handleSave}>
            <label className="field">
              <span className="label">Title</span>
              <input
                className="input"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={200}
              />
            </label>
            <label className="field">
              <span className="label">Content</span>
              <textarea
                className="textarea"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                rows={10}
              />
            </label>
            <div className="actions-row">
              <button className="button" type="submit" disabled={isSaving || isDeleting}>
                {isSaving ? "Saving..." : "Save"}
              </button>
              <button
                className="button secondary-button"
                type="button"
                onClick={cancelEditing}
                disabled={isSaving || isDeleting}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
