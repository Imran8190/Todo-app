import { useEffect, useState } from "react";
import "./Todo.css";
import EditIcon from "../components/EditIcon";
import DeleteIcon from "../components/DeleteIcon";

/* ================= TOAST COMPONENT ================= */
function Toast({ show, message, type = "success", duration = 2000, onClose }) {
  useEffect(() => {
    if (!show) return;

    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [show, duration, onClose]);

  if (!show) return null;

  return (
    <div className={`toast-container ${type}`}>
      {message}
    </div>
  );
}
/* ================================================== */

export default function Todo() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editIndex, setEditIndex] = useState(null);
  const [editText, setEditText] = useState("");
  const [dragIndex, setDragIndex] = useState(null);

  /* toast state (react-toastify style) */
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  /* ---------- localStorage load ---------- */
  useEffect(() => {
    const saved = localStorage.getItem("smart-todo");
    if (saved) setTasks(JSON.parse(saved));
  }, []);

  /* ---------- localStorage save ---------- */
  useEffect(() => {
    localStorage.setItem("smart-todo", JSON.stringify(tasks));
  }, [tasks]);

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  const addTask = () => {
    if (!task.trim()) {
      showToast("Task empty ❌", "error");
      return;
    }
    setTasks([...tasks, { text: task, done: false }]);
    setTask("");
    showToast("Task added ✅", "success");
  };

  const deleteTask = (i) => {
    setTasks(tasks.filter((_, index) => index !== i));
    showToast("Task deleted 🗑️", "error");
  };

  const clearAll = () => {
    if (window.confirm("Clear all tasks?")) {
      setTasks([]);
      showToast("All tasks cleared ❌", "error");
    }
  };

  const toggleTask = (i) => {
    const copy = [...tasks];
    copy[i].done = !copy[i].done;
    setTasks(copy);
  };

  const startEdit = (i, text) => {
    setEditIndex(i);
    setEditText(text);
  };

  const saveEdit = (i) => {
    const copy = [...tasks];
    copy[i].text = editText;
    setTasks(copy);
    setEditIndex(null);
    showToast("Task updated ✏️", "info");
  };

  const handleDrop = (dropIndex) => {
    const updated = [...tasks];
    const dragged = updated[dragIndex];
    updated.splice(dragIndex, 1);
    updated.splice(dropIndex, 0, dragged);
    setTasks(updated);
  };

  const visibleTasks = tasks
    .filter((t) => {
      if (filter === "todo") return !t.done;
      if (filter === "completed") return t.done;
      return true;
    })
    .filter((t) =>
      t.text.toLowerCase().includes(search.toLowerCase())
    );

  const completed = tasks.filter((t) => t.done).length;
  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  return (
    <div className="page">
      {/* 🔥 REACT-TOASTIFY STYLE TOAST */}
      <Toast
        show={toast.show}
        message={toast.message}
        type={toast.type}
        duration={2000}
        onClose={() => setToast({ ...toast, show: false })}
      />

      <div className="todo-box">
        <h1>Work Smart</h1>

        <div className="progress">
          <div style={{ width: `${progress}%` }}></div>
        </div>

        <input
          className="search"
          placeholder="Search task..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="input-row">
          <input
            placeholder="Add new task..."
            value={task}
            onChange={(e) => setTask(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTask()}
          />
          <button onClick={addTask}>＋</button>
        </div>

        <div className="filters">
          {["all", "todo", "completed"].map((f) => (
            <button
              key={f}
              className={filter === f ? "active" : ""}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        <ul className="task-list">
          {visibleTasks.map((item, i) => (
            <li
              key={i}
              draggable
              onDragStart={() => setDragIndex(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(i)}
              className={item.done ? "done" : ""}
            >
              <input
                type="checkbox"
                checked={item.done}
                onChange={() => toggleTask(i)}
              />

              {editIndex === i ? (
                <input
                  className="edit"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onBlur={() => saveEdit(i)}
                  onKeyDown={(e) =>
                    e.key === "Enter" && saveEdit(i)
                  }
                  autoFocus
                />
              ) : (
                <span>{item.text}</span>
              )}

              <button
                className="edit-btn"
                onClick={() => startEdit(i, item.text)}
              >
                <EditIcon/>
              </button>

              <button
                className="del-btn"
                onClick={() => deleteTask(i)}
              >
                <DeleteIcon/>
              </button>
            </li>
          ))}
        </ul>

        {tasks.length > 0 && (
          <button className="clear-all" onClick={clearAll}>
            Clear All Tasks
          </button>
        )}

        {tasks.length === 0 && (
          <p className="empty">No tasks yet ✨</p>
        )}
      </div>
    </div>
  );
}
