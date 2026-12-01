
const { useState, useEffect } = React;

function App() {
  const API_URL = "https://week4-fullstack-student-management.onrender.com/students";

  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");

  const [form, setForm] = useState({
    name: "",
    email: "",
    age: "",
    course: ""
  });

  const loadStudents = async () => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Failed to load students");
      setStudents(await response.json());
    } catch (error) {
      setMessage("Unable to connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const resetForm = () => {
    setForm({ name: "", email: "", age: "", course: "" });
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const studentData = {
      ...form,
      age: form.age === "" ? null : Number(form.age)
    };

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(studentData)
        }
      );

      if (!response.ok) throw new Error("Unable to save student");

      setMessage(editingId
        ? "Student updated successfully!"
        : "Student added successfully!");

      resetForm();
      await loadStudents();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleEdit = (student) => {
    setEditingId(student.id);
    setForm({
      name: student.name || "",
      email: student.email || "",
      age: student.age ?? "",
      course: student.course || ""
    });
    setActivePage("Students");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this student?")) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) throw new Error("Unable to delete student");

      setMessage("Student deleted successfully!");
      await loadStudents();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const filteredStudents = students.filter(student =>
    `${student.name} ${student.email} ${student.course}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const courses = new Set(
    students.map(student => student.course).filter(Boolean)
  ).size;

  return (
    <div className="app-layout">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="brand">StudentHub.</h2>

        <p className="menu-label">MENU</p>

        <button
          className={activePage === "Dashboard" ? "nav-item active" : "nav-item"}
          onClick={() => setActivePage("Dashboard")}
        >
          ◈ Dashboard
        </button>

        <button
          className={activePage === "Students" ? "nav-item active" : "nav-item"}
          onClick={() => setActivePage("Students")}
        >
          ♙ Students
        </button>

        <button
          className={activePage === "About" ? "nav-item active" : "nav-item"}
          onClick={() => setActivePage("About")}
        >
          ⓘ About
        </button>

        <div className="sidebar-footer">
          <strong>StudentHub</strong>
          <p>Management Portal</p>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">

        <header className="topbar">
          <div>
            <h1>{activePage}</h1>
            <p>Student Management System</p>
          </div>
          <div className="profile">Admin</div>
        </header>

        {message && (
          <div className="notice">
            {message}
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        {/* Dashboard */}
        {activePage === "Dashboard" && (
          <>
            <section className="welcome">
              <h2>Welcome back, Admin!</h2>
              <p>Here's an overview of your student records.</p>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <span>Total Students</span>
                <h2>{students.length}</h2>
              </div>

              <div className="stat-card">
                <span>Registered Emails</span>
                <h2>{students.filter(s => s.email).length}</h2>
              </div>

              <div className="stat-card">
                <span>Courses Available</span>
                <h2>{courses}</h2>
              </div>
            </section>

            <section className="panel">
              <h2>Recent Student Records</h2>

              {loading ? (
                <p>Loading...</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Course</th>
                    </tr>
                  </thead>

                  <tbody>
                    {students.slice(-5).reverse().map(student => (
                      <tr key={student.id}>
                        <td>{student.name}</td>
                        <td>{student.email}</td>
                        <td>{student.course || "—"}</td>
                      </tr>
                    ))}

                    {students.length === 0 && (
                      <tr><td colSpan="3">No students yet.</td></tr>
                    )}
                  </tbody>
                </table>
              )}
            </section>
          </>
        )}

        {/* Students page */}
        {activePage === "Students" && (
          <>
            <section className="panel">
              <h2>{editingId ? "Edit Student" : "Add New Student"}</h2>

              <form className="student-form" onSubmit={handleSubmit}>
                <input
                  name="name"
                  placeholder="Student Name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />

                <input
                  name="email"
                  type="email"
                  placeholder="Email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />

                <input
                  name="age"
                  type="number"
                  placeholder="Age"
                  value={form.age}
                  onChange={handleChange}
                  min="1"
                  max="120"
                />

                <input
                  name="course"
                  placeholder="Course"
                  value={form.course}
                  onChange={handleChange}
                />

                <button type="submit">
                  {editingId ? "Update Student" : "Add Student"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="secondary"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                )}
              </form>
            </section>

            <section className="panel">
              <div className="table-heading">
                <h2>All Students</h2>
                <input
                  placeholder="Search students..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              {loading ? (
                <p>Loading students...</p>
              ) : (
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Age</th>
                        <th>Course</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredStudents.map(student => (
                        <tr key={student.id}>
                          <td>{student.id}</td>
                          <td>{student.name}</td>
                          <td>{student.email}</td>
                          <td>{student.age ?? "—"}</td>
                          <td>{student.course || "—"}</td>
                          <td>
                            <button
                              className="edit-btn"
                              onClick={() => handleEdit(student)}
                            >
                              Edit
                            </button>

                            <button
                              className="delete-btn"
                              onClick={() => handleDelete(student.id)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}

                      {filteredStudents.length === 0 && (
                        <tr><td colSpan="6">No students found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {/* About page */}
        {activePage === "About" && (
          <section className="panel about">
            <h2>About StudentHub</h2>

            <p>
              StudentHub is a full-stack student management application
              developed to manage student information efficiently.
            </p>

            <h3>Technology Stack</h3>
            <ul>
              <li>React.js – Frontend</li>
              <li>Node.js – Backend runtime</li>
              <li>Express.js – REST API</li>
              <li>Neon PostgreSQL – Database</li>
              <li>JavaScript, HTML and CSS</li>
            </ul>

            <h3>Core Features</h3>
            <ul>
              <li>Create student records</li>
              <li>View and search student records</li>
              <li>Update student information</li>
              <li>Delete student records</li>
              <li>Dashboard statistics</li>
            </ul>
          </section>
        )}

        <footer>
          StudentHub © 2026 | Full Stack Student Management System
        </footer>

      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
