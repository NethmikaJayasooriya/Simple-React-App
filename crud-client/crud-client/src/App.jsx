import axios from "axios";
import { useEffect, useState } from "react";

const API = "http://localhost:5000"; // Node backend

export default function App() {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState({
    title: "",
    author: "",
    price: "",
    published_year: "",
  });
  const [editingId, setEditingId] = useState(null);

  // Load books
  useEffect(() => {
    fetchBooks();
  }, []);

  async function fetchBooks() {
    try {
      const res = await axios.get(`${API}/books`);
      setBooks(res.data);
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Cannot fetch books. Is the backend running?");
    }
  }

  // Create or Update
  async function submitForm(e) {
    e.preventDefault();
    const payload = {
      title: form.title,
      author: form.author,
      price: form.price === "" ? null : parseFloat(form.price),
      published_year:
        form.published_year === "" ? null : parseInt(form.published_year, 10),
    };

    try {
      if (editingId) {
        const res = await axios.put(`${API}/books/${editingId}`, payload);
        setBooks((prev) =>
          prev.map((b) => (b.id === editingId ? res.data : b))
        );
        setEditingId(null);
      } else {
        const res = await axios.post(`${API}/books`, payload);
        setBooks((prev) => [res.data, ...prev]);
      }
      setForm({ title: "", author: "", price: "", published_year: "" });
    } catch (err) {
      console.error("Save error:", err);
      alert("Save failed. Check server console.");
    }
  }

  // Start editing
  function startEdit(book) {
    setEditingId(book.id);
    setForm({
      title: book.title || "",
      author: book.author || "",
      price: book.price ?? "",
      published_year: book.published_year ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Delete
  async function deleteBook(id) {
    if (!confirm("Delete this book?")) return;
    try {
      await axios.delete(`${API}/books/${id}`);
      setBooks((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      console.error("Delete error:", err);
      alert("Delete failed.");
    }
  }

  return (
    <div style={{ maxWidth: 900, margin: "20px auto", fontFamily: "system-ui, Arial" }}>
      <h1>Books CRUD (Vite + React)</h1>
      
      <form
        onSubmit={submitForm}
        style={{ display: "grid", gap: 8, marginBottom: 16 }}
      >
        <input
          placeholder="Title (required)"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
        <input
          placeholder="Author"
          value={form.author}
          onChange={(e) => setForm({ ...form, author: e.target.value })}
        />
        <div style={{ display: "flex", gap: 8 }}>
          <input
            placeholder="Price"
            type="number"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
          />
          <input
            placeholder="Year"
            type="number"
            value={form.published_year}
            onChange={(e) => setForm({ ...form, published_year: e.target.value })}
          />
        </div>
        <div>
          <button type="submit">
            {editingId ? "Update Book" : "Add Book"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({ title: "", author: "", price: "", published_year: "" });
              }}
              style={{ marginLeft: 8 }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
      
      <hr />
      
      <h2>Books ({books.length})</h2>
      {books.length === 0 && <p>No books found.</p>}
      
      <div style={{ display: "grid", gap: 10 }}>
        {books.map((book) => (
          <div
            key={book.id}
            style={{ border: "1px solid #ddd", padding: 10, borderRadius: 6 }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
              }}
            >
              <div>
                <strong>{book.title}</strong> <small>by {book.author || "—"}</small>
                <div style={{ fontSize: 13, color: "#555" }}>
                  Price: {book.price ?? "N/A"} • Year: {book.published_year ?? "N/A"}
                </div>
              </div>
              <div>
                <button onClick={() => startEdit(book)}>Edit</button>
                <button
                  onClick={() => deleteBook(book.id)}
                  style={{ marginLeft: 8, backgroundColor: "#ffcccc" }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}