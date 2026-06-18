import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiPostApi } from "../lib/api";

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

export default function AddNote() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Title is required.");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const createdNote = await apiPostApi<Note, NotePayload>("notes/", {
        title: trimmedTitle,
        content
      });
      navigate(`/note/${createdNote.id}`);
    } catch {
      setError("Could not create the note.");
      setIsSaving(false);
    }
  }

  return (
    <div className="screen">
      <header className="topbar topbar-row">
        <Link className="back-link" to="/">
          ←
        </Link>
        <h1 className="title">New note</h1>
      </header>
      <main className="content">
        {error && <p className="error">{error}</p>}
        <form className="card" onSubmit={handleSubmit}>
          <label className="field">
            <span className="label">Title</span>
            <input
              className="input"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={200}
              placeholder="New note"
            />
          </label>
          <label className="field">
            <span className="label">Content</span>
            <textarea
              className="textarea"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              rows={10}
              placeholder="Write a simple note..."
            />
          </label>
          <button className="button" type="submit" disabled={isSaving}>
            {isSaving ? "Saving..." : "Create note"}
          </button>
        </form>
      </main>
    </div>
  );
}
