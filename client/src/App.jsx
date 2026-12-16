import { useEffect, useState } from "react";
import "./App.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

async function request(path, { method = "GET", body, token } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong");
  return data;
}

function AuthForm({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await request(`/auth/${mode}`, { method: "POST", body: form });
      onAuth({ token: data.token, user: data.user });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <h2>{mode === "login" ? "Log in" : "Create account"}</h2>
      <form onSubmit={submit}>
        {mode === "register" && (
          <label>
            Name
            <input name="name" value={form.name} onChange={change} required />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={change} required />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            minLength={6}
            value={form.password}
            onChange={change}
            required
          />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy}>
          {busy ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}
        </button>
      </form>
      <p className="switch">
        {mode === "login" ? "New here?" : "Already have an account?"}{" "}
        <button
          className="link"
          onClick={() => {
            setError("");
            setMode(mode === "login" ? "register" : "login");
          }}
        >
          {mode === "login" ? "Create an account" : "Log in"}
        </button>
      </p>
    </section>
  );
}

function Tasks({ session, onLogout }) {
  const { token, user } = session;
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    request("/tasks", { token })
      .then(setTasks)
      .catch((err) => {
        if (/token|login/i.test(err.message)) onLogout();
        else setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [token]);

  async function add(e) {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const task = await request("/tasks", { method: "POST", body: { title }, token });
      setTasks([task, ...tasks]);
      setTitle("");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggle(task) {
    try {
      const updated = await request(`/tasks/${task._id}`, {
        method: "PUT",
        body: { done: !task.done },
        token,
      });
      setTasks(tasks.map((t) => (t._id === task._id ? updated : t)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(task) {
    try {
      await request(`/tasks/${task._id}`, { method: "DELETE", token });
      setTasks(tasks.filter((t) => t._id !== task._id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="card">
      <div className="head">
        <h2>Hello, {user.name}</h2>
        <button className="link" onClick={onLogout}>Log out</button>
      </div>
      <form className="add" onSubmit={add}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a new task"
          aria-label="New task"
        />
        <button className="primary">Add</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      {loading ? (
        <p>Loading...</p>
      ) : tasks.length === 0 ? (
        <p className="empty">No tasks yet. Add your first one above.</p>
      ) : (
        <ul className="tasks">
          {tasks.map((t) => (
            <li key={t._id} className={t.done ? "done" : ""}>
              <label>
                <input type="checkbox" checked={t.done} onChange={() => toggle(t)} />
                <span>{t.title}</span>
              </label>
              <button className="link danger" onClick={() => remove(t)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function App() {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("session"));
    } catch {
      return null;
    }
  });

  function save(s) {
    setSession(s);
    try {
      if (s) localStorage.setItem("session", JSON.stringify(s));
      else localStorage.removeItem("session");
    } catch {}
  }

  return (
    <main className="app">
      <h1>Task Tracker</h1>
      {session ? (
        <Tasks session={session} onLogout={() => save(null)} />
      ) : (
        <AuthForm onAuth={save} />
      )}
    </main>
  );
}
