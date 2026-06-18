import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiDeleteApi, apiGetApi, apiPostApi, apiPutApi } from "../lib/api";

type NoteShare = {
  id: number;
  username: string;
  can_edit: boolean;
  created_at: string;
  updated_at: string;
};

type Note = {
  id: number;
  owner_username: string;
  is_owner: boolean;
  can_edit: boolean;
  shares: NoteShare[];
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};

type NotePayload = {
  title: string;
  content: string;
};

type SharePayload = {
  username: string;
  can_edit?: boolean;
};

export default function NoteDetail() {
  const params = useParams();
  const navigate = useNavigate();
  const [note, setNote] = useState<Note | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [shareUsername, setShareUsername] = useState("");
  const [shareCanEdit, setShareCanEdit] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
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
    if (!note || !note.can_edit) {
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
    if (!params.id || isDeleting || !note?.is_owner) {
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

  async function handleShare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!params.id || !note?.is_owner) {
      return;
    }

    const username = shareUsername.trim();
    if (!username) {
      setError("Username is required.");
      return;
    }

    setIsSharing(true);
    setMessage(null);
    setError(null);

    try {
      const updatedNote = await apiPostApi<Note, SharePayload>(`notes/${params.id}/share/`, {
        username,
        can_edit: shareCanEdit
      });
      setNote(updatedNote);
      setShareUsername("");
      setShareCanEdit(false);
      setMessage("Note shared.");
    } catch {
      setError("Could not share the note.");
    } finally {
      setIsSharing(false);
    }
  }

  async function handleUnshare(username: string) {
    if (!params.id || !note?.is_owner || isSharing) {
      return;
    }

    setIsSharing(true);
    setMessage(null);
    setError(null);

    try {
      const updatedNote = await apiPostApi<Note, { username: string }>(
        `notes/${params.id}/unshare/`,
        { username }
      );
      setNote(updatedNote);
      setMessage("Access removed.");
    } catch {
      setError("Could not remove access.");
    } finally {
      setIsSharing(false);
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
            <p className="label">Owner: {note.owner_username}</p>
            <h2>{note.title}</h2>
            <p>{note.content || "No content."}</p>
            <div className="actions-row detail-actions">
              {note.can_edit && (
                <button className="button" type="button" onClick={startEditing}>
                  Edit
                </button>
              )}
              {note.is_owner && (
                <button
                  className="button danger-button"
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? "Deleting..." : "Delete"}
                </button>
              )}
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

        {!isLoading && note?.is_owner && (
          <section className="card share-card">
            <h2 className="h2">Share note</h2>
            <form onSubmit={handleShare}>
              <label className="field">
                <span className="label">Username</span>
                <input
                  className="input"
                  value={shareUsername}
                  onChange={(event) => setShareUsername(event.target.value)}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck="false"
                  placeholder="username"
                />
              </label>
              <label className="checkbox-field">
                <input
                  type="checkbox"
                  checked={shareCanEdit}
                  onChange={(event) => setShareCanEdit(event.target.checked)}
                />
                <span>Allow editing</span>
              </label>
              <button className="button" type="submit" disabled={isSharing}>
                {isSharing ? "Sharing..." : "Share"}
              </button>
            </form>

            <div className="share-list">
              <h3>Shared with</h3>
              {note.shares.length === 0 && <p className="muted">This note is not shared.</p>}
              {note.shares.map((share) => (
                <div className="share-item" key={share.id}>
                  <div>
                    <strong>{share.username}</strong>
                    <span>{share.can_edit ? "Can edit" : "Read only"}</span>
                  </div>
                  <button
                    className="ghost-button"
                    type="button"
                    onClick={() => handleUnshare(share.username)}
                    disabled={isSharing}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
