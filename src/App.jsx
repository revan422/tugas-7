import { useState, useEffect, useTransition, useDeferredValue } from "react";

/* ✅ Custom Hook untuk LocalStorage */
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error("Gagal simpan ke localStorage", e);
    }
  }, [key, value]);

  return [value, setValue];
}

/* ✅ Custom Hook untuk Fetch API */
function useFetch(url, options) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      const res = await fetch(url, options);
      if (!res.ok) throw new Error("Fetch gagal");
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err);
    }
  };

  return { data, error, fetchData };
}

/* ✅ Komponen utama */
function App() {
  const [notes, setNotes] = useLocalStorage("notes", []);
  const [text, setText] = useState("");
  const deferredText = useDeferredValue(text); // optimasi input
  const [isPending, startTransition] = useTransition();

  const { fetchData } = useFetch("https://jsonplaceholder.typicode.com/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });

  /* Tambah catatan */
  const addNote = () => {
    if (!text.trim()) return;
    startTransition(() => {
      const newNote = { id: Date.now(), text };
      setNotes([...notes, newNote]);
      fetchData(); // sync ke API
      setText("");
    });
  };

  /* Edit catatan */
  const editNote = (id, newText) => {
    setNotes(notes.map((n) => (n.id === id ? { ...n, text: newText } : n)));
  };

  /* Hapus catatan */
  const deleteNote = (id) => {
    setNotes(notes.filter((n) => n.id !== id));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-6">
      <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-6">
        <h1 className="text-2xl font-bold mb-4">📝 Catatan Online</h1>

        {/* Input */}
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Tulis catatan..."
            className="flex-1 border rounded-lg px-3 py-2"
          />
          <button
            onClick={addNote}
            disabled={isPending}
            className={`px-4 py-2 rounded-lg text-white ${
              isPending
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-500 hover:bg-blue-600"
            }`}
          >
            {isPending ? "Loading..." : "Tambah"}
          </button>
        </div>

        {/* List Catatan */}
        {notes.length === 0 ? (
          <p className="text-gray-500">Belum ada catatan.</p>
        ) : (
          <ul className="space-y-2">
            {notes.map((note) => (
              <NoteItem
                key={note.id}
                note={note}
                onEdit={editNote}
                onDelete={deleteNote}
              />
            ))}
          </ul>
        )}

        {/* Preview input dengan useDeferredValue */}
        {deferredText && (
          <p className="text-sm text-gray-400 mt-4">
            Preview cepat: {deferredText}
          </p>
        )}
      </div>
    </div>
  );
}

/* ✅ Komponen NoteItem */
function NoteItem({ note, onEdit, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [newText, setNewText] = useState(note.text);

  const handleSave = () => {
    if (newText.trim()) {
      onEdit(note.id, newText);
      setIsEditing(false);
    }
  };

  return (
    <li className="flex items-center justify-between bg-gray-50 p-2 rounded-lg border">
      {isEditing ? (
        <input
          type="text"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          className="flex-1 border rounded-lg px-2 py-1 mr-2"
        />
      ) : (
        <span className="flex-1">{note.text}</span>
      )}

      <div className="flex gap-2">
        {isEditing ? (
          <button
            onClick={handleSave}
            className="bg-green-500 text-white px-2 py-1 rounded-lg hover:bg-green-600"
          >
            Simpan
          </button>
        ) : (
          <button
            onClick={() => setIsEditing(true)}
            className="bg-yellow-500 text-white px-2 py-1 rounded-lg hover:bg-yellow-600"
          >
            Edit
          </button>
        )}
        <button
          onClick={() => onDelete(note.id)}
          className="bg-red-500 text-white px-2 py-1 rounded-lg hover:bg-red-600"
        >
          Hapus
        </button>
      </div>
    </li>
  );
}

export default App;
