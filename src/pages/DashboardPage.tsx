import React, { useEffect, useState } from "react";
import { api } from "../api/axios";
import { useAuth } from "../context/AuthContext";

interface Dataset {
  id: string;
  title: string;
  description?: string;
  owner?: { email: string; role: string };
}

export const DashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [adminDatasets, setAdminDatasets] = useState<Dataset[]>([]);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchMyDatasets = async () => {
    await api.get("/auth/me");
    const res = await api.get("/datasets");
    setDatasets(res.data);
  };

  const fetchAdminDatasets = async () => {
    const res = await api.get("/datasets/admin/all");
    setAdminDatasets(res.data);
  };

  useEffect(() => {
    fetchMyDatasets();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await api.patch(`/datasets/${editingId}`, { title, description });
      setEditingId(null);
    } else {
      await api.post("/datasets", { title, description });
    }
    setTitle("");
    setDescription("");
    fetchMyDatasets();
    if (showAdminPanel && user?.role === "admin") fetchAdminDatasets();
  };

  const handleEdit = (item: Dataset) => {
    setEditingId(item.id);
    setTitle(item.title);
    setDescription(item.description || "");
  };

  const handleDelete = async (id: string) => {
    await api.delete(`/datasets/${id}`);
    fetchMyDatasets();
    if (showAdminPanel && user?.role === "admin") fetchAdminDatasets();
  };

  const toggleAdminPanel = async () => {
    const nextState = !showAdminPanel;
    setShowAdminPanel(nextState);
    if (nextState) {
      await fetchAdminDatasets();
    }
  };

  return (
    <div
      style={{ maxWidth: 800, margin: "2rem auto", fontFamily: "sans-serif" }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid #ddd",
          paddingBottom: "1rem",
        }}
      >
        <div>
          <strong>Login sebagai:</strong> {user?.email} (
          <code>{user?.role}</code>)
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {user?.role === "admin" && (
            <button onClick={toggleAdminPanel}>
              {showAdminPanel
                ? "Tutup Panel Admin"
                : "Panel Admin (Semua Data)"}
            </button>
          )}
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      <section style={{ marginTop: "1.5rem" }}>
        <h3>{editingId ? "Edit Dataset" : "Tambah Dataset Baru"}</h3>
        <form onSubmit={handleSave} style={{ display: "flex", gap: "0.5rem" }}>
          <input
            type="text"
            placeholder="Judul Dataset"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            type="text"
            placeholder="Deskripsi (opsional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button type="submit">{editingId ? "Update" : "Simpan"}</button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setTitle("");
                setDescription("");
              }}
            >
              Batal
            </button>
          )}
        </form>
      </section>

      <section style={{ marginTop: "2rem" }}>
        <h3>Dataset Milik Saya</h3>
        {datasets.length === 0 ? (
          <p>Belum ada dataset.</p>
        ) : (
          <ul>
            {datasets.map((d) => (
              <li key={d.id} style={{ marginBottom: "0.5rem" }}>
                <strong>{d.title}</strong> — {d.description || "-"}{" "}
                <small>(ID: {d.id})</small>{" "}
                <button onClick={() => handleEdit(d)}>Edit</button>{" "}
                <button onClick={() => handleDelete(d.id)}>Hapus</button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {user?.role === "admin" && showAdminPanel && (
        <section
          style={{
            marginTop: "2rem",
            padding: "1rem",
            backgroundColor: "#f3f4f6",
            borderRadius: 8,
          }}
        >
          <h3>Panel Admin: Semua Dataset Pengguna</h3>
          <ul>
            {adminDatasets.map((d) => (
              <li key={d.id}>
                <strong>{d.title}</strong> — Pemilik:{" "}
                <code>{d.owner?.email}</code> ({d.owner?.role})
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};
