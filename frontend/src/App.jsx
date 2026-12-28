
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:5000";

const emptyForm = {
  name: "",
  email: "",
  designation: "",
  department: "",
  salary: ""
};

function App() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch employees from Flask API
  const fetchEmployees = async () => {
    try {
      setError("");
      const response = await fetch(`${API_URL}/employees`);

      if (!response.ok) {
        throw new Error("Failed to fetch employees");
      }

      const data = await response.json();
      setEmployees(data);
    } catch (err) {
      setError("Unable to connect to backend. Check Flask server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Add or update employee
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing
          ? `${API_URL}/employees/${editingId}`
          : `${API_URL}/employees`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            ...form,
            salary: form.salary === "" ? null : Number(form.salary)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save employee");
      }

      setSuccess(
        isEditing
          ? "Employee updated successfully!"
          : "Employee added successfully!"
      );

      setForm(emptyForm);
      setEditingId(null);

      await fetchEmployees();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Load employee details into form
  const handleEdit = (employee) => {
    setEditingId(employee.id);

    setForm({
      name: employee.name || "",
      email: employee.email || "",
      designation: employee.designation || "",
      department: employee.department || "",
      salary: employee.salary ?? ""
    });

    setSuccess("");
    setError("");
  };

  // Delete employee
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this employee?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const response = await fetch(`${API_URL}/employees/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete employee");
      }

      setSuccess("Employee deleted successfully!");

      if (editingId === id) {
        setEditingId(null);
        setForm(emptyForm);
      }

      await fetchEmployees();
    } catch (err) {
      setError(err.message);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
  };

  const totalEmployees = employees.length;
  const departments = new Set(
    employees.map((employee) => employee.department).filter(Boolean)
  ).size;

  const totalSalary = employees.reduce(
    (total, employee) => total + Number(employee.salary || 0),
    0
  );

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">T</div>
          <h2>TeamDesk</h2>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <div className="nav-item active">
          <span>▦</span> Dashboard
        </div>

        <div className="nav-item">
          <span>♙</span> Employees
        </div>

        <div className="sidebar-bottom">
          <div className="profile-avatar">T</div>
          <div>
            <strong>TeamDesk Admin</strong>
            <p>Administrator</p>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back! Manage your team from here.</p>
          </div>

          <button
            className="refresh-btn"
            onClick={fetchEmployees}
            type="button"
          >
            ↻ Refresh
          </button>
        </header>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">♙</div>
            <p>Total Employees</p>
            <h2>{totalEmployees}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">▦</div>
            <p>Departments</p>
            <h2>{departments}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">₹</div>
            <p>Total Monthly Salary</p>
            <h2>₹{totalSalary.toLocaleString("en-IN")}</h2>
          </div>
        </section>

        {error && <div className="alert error">{error}</div>}
        {success && <div className="alert success">{success}</div>}

        <section className="content-grid">
          <div className="panel employee-panel">
            <div className="panel-heading">
              <div>
                <h2>Employee Directory</h2>
                <p>Manage all your employees</p>
              </div>
            </div>

            {loading ? (
              <p className="empty-state">Loading employees...</p>
            ) : employees.length === 0 ? (
              <p className="empty-state">
                No employees found. Add your first employee!
              </p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Designation</th>
                      <th>Department</th>
                      <th>Salary</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {employees.map((employee) => (
                      <tr key={employee.id}>
                        <td>
                          <div className="employee-info">
                            <div className="employee-avatar">
                              {employee.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <strong>{employee.name}</strong>
                              <small>{employee.email}</small>
                            </div>
                          </div>
                        </td>

                        <td>{employee.designation || "—"}</td>
                        <td>
                          <span className="department-tag">
                            {employee.department || "—"}
                          </span>
                        </td>
                        <td>
                          ₹{Number(employee.salary || 0).toLocaleString("en-IN")}
                        </td>

                        <td>
                          <div className="action-buttons">
                            <button
                              className="edit-btn"
                              onClick={() => handleEdit(employee)}
                              type="button"
                            >
                              Edit
                            </button>

                            <button
                              className="delete-btn"
                              onClick={() => handleDelete(employee.id)}
                              type="button"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="panel form-panel">
            <div className="panel-heading">
              <div>
                <h2>
                  {editingId ? "Edit Employee" : "Add Employee"}
                </h2>
                <p>
                  {editingId
                    ? "Update employee information"
                    : "Enter employee details"}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Full Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter full name"
                required
              />

              <label>Email Address *</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter email address"
                required
              />

              <label>Designation</label>
              <input
                name="designation"
                value={form.designation}
                onChange={handleChange}
                placeholder="e.g. Software Engineer"
              />

              <label>Department</label>
              <input
                name="department"
                value={form.department}
                onChange={handleChange}
                placeholder="e.g. Engineering"
              />

              <label>Monthly Salary (₹)</label>
              <input
                name="salary"
                type="number"
                min="0"
                step="0.01"
                value={form.salary}
                onChange={handleChange}
                placeholder="Enter salary"
              />

              <button className="submit-btn" type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Employee"
                    : "Add Employee"}
              </button>

              {editingId && (
                <button
                  className="cancel-btn"
                  type="button"
                  onClick={cancelEdit}
                >
                  Cancel Edit
                </button>
              )}
            </form>
          </div>
        </section>

        <footer>
          TeamDesk Employee Management System · Built with React, Flask & MySQL
        </footer>
      </main>
    </div>
  );
}

export default App;
