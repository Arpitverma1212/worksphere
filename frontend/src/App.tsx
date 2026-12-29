import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import "./App.css";

type Organization = {
  id: number;
  name: string;
  planType: "FREE" | "PRO" | "ENTERPRISE";
};

type Project = {
  id: number;
  name: string;
};

type TaskFilter = "ALL" | "PENDING" | "COMPLETED" | "OVERDUE";

type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

type Task = {
  id: number;
  title: string;
  completed: boolean;
  priority: TaskPriority;
  dueDate: string | null;
};

type DashboardStats = {
  totalProjects: number;
  totalTasks: number;
  completedTasks: number;
};

function isOverdue(task: Task): boolean {
  if (!task.dueDate || task.completed) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const deadline = new Date(`${task.dueDate}T00:00:00`);

  return deadline < today;
}

function App() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [orgId, setOrgId] = useState<number | null>(null);

  const [projects, setProjects] = useState<Project[]>([]);
  const [selected, setSelected] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);

  const [dashboard, setDashboard] = useState<{
    orgId: number;
    stats: DashboardStats;
  } | null>(null);

  const [orgName, setOrgName] = useState("");
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const [taskFilter, setTaskFilter] = useState<TaskFilter>("ALL");
  const [taskSearch, setTaskSearch] = useState("");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingTaskId, setDeletingTaskId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState("");

  const [error, setError] = useState("");
  const [projectError, setProjectError] = useState("");
  const [upgrading, setUpgrading] = useState(false);

  const currentOrganization = organizations.find(
    (org) => org.id === orgId
  );

  const projectLimit =
    currentOrganization?.planType === "FREE"
      ? 3
      : currentOrganization?.planType === "PRO"
        ? 20
        : null;

  const projectUsage =
    dashboard && dashboard.orgId === orgId
      ? dashboard.stats.totalProjects
      : null;

  const completedCount = tasks.filter(
    (task) => task.completed
  ).length;

  const filteredTasks = tasks.filter((task) => {
    if (!task.title.toLowerCase().includes(taskSearch.trim().toLowerCase())) {
      return false;
    }

    switch (taskFilter) {
      case "PENDING":
        return !task.completed;
      case "COMPLETED":
        return task.completed;
      case "OVERDUE":
        return isOverdue(task);
      default:
        return true;
    }
  });

  // Load organizations
  useEffect(() => {
    fetch("/api/organizations")
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data: Organization[]) => {
        setOrganizations(data);

        if (data.length > 0) {
          setOrgId(data[0].id);
        }
      })
      .catch(() => setError("Could not load organizations."));
  }, []);

  // Load projects
  useEffect(() => {
    if (orgId === null) return;

    let active = true;
    setProjects([]);

    fetch(`/api/organizations/${orgId}/projects`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data: Project[]) => {
        if (active) setProjects(data);
      })
      .catch(() => {
        if (active) setError("Could not load projects.");
      });

    return () => {
      active = false;
    };
  }, [orgId]);

  // Load tasks
  useEffect(() => {
    if (!selected) return;

    let active = true;
    setTasks([]);

    fetch(`/api/projects/${selected.id}/tasks`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data: Task[]) => {
        if (active) setTasks(data);
      })
      .catch(() => {
        if (active) setError("Could not load tasks.");
      });

    return () => {
      active = false;
    };
  }, [selected]);

  // Load dashboard statistics
  useEffect(() => {
    if (orgId === null) return;

    let active = true;

    fetch(`/api/organizations/${orgId}/dashboard`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((stats: DashboardStats) => {
        if (active) setDashboard({ orgId, stats });
      })
      .catch(() => {
        if (active) setDashboard(null);
      });

    return () => {
      active = false;
    };
  }, [orgId, projects, tasks]);

  function switchOrganization(id: number) {
    setOrgId(id);
    setProjects([]);
    setSelected(null);
    setTasks([]);
    setDashboard(null);
    setName("");
    setTitle("");
    setPriority("MEDIUM");
    setDueDate("");
    setTaskFilter("ALL");
    setTaskSearch("");
    setEditingTask(null);
    setEditError("");
    setDeleteError("");
    setError("");
    setProjectError("");
  }

  async function createOrganization(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    if (!orgName.trim()) return;

    try {
      const res = await fetch("/api/organizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: orgName.trim() }),
      });

      if (!res.ok) throw new Error();

      const org: Organization = await res.json();

      setOrganizations((previous) => [...previous, org]);
      setOrgName("");
      switchOrganization(org.id);
    } catch {
      setError("Could not create organization.");
    }
  }

  async function upgradeToPro() {
    if (orgId === null || upgrading) return;

    const confirmed = window.confirm(
      "Upgrade this company to Pro? This allows up to 20 projects."
    );

    if (!confirmed) return;

    setUpgrading(true);
    setError("");

    try {
      const res = await fetch(
        `/api/organizations/${orgId}/plan`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ planType: "PRO" }),
        }
      );

      if (!res.ok) throw new Error();

      const updated: Organization = await res.json();

      setOrganizations((previous) =>
        previous.map((org) =>
          org.id === updated.id ? updated : org
        )
      );

      setProjectError("");
    } catch {
      setError("Could not upgrade the company plan.");
    } finally {
      setUpgrading(false);
    }
  }

  async function createProject(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (orgId === null || !name.trim()) return;

    setProjectError("");

    try {
      const res = await fetch(
        `/api/organizations/${orgId}/projects`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name.trim() }),
        }
      );

      if (res.status === 409) {
        setProjectError("Project limit reached for your current plan.");
        return;
      }

      if (!res.ok) throw new Error();

      const project: Project = await res.json();

      setProjects((previous) => [...previous, project]);
      setName("");
      setError("");
    } catch {
      setProjectError("Could not create project.");
    }
  }

  // Create task with priority and due date
  async function createTask(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!selected || !title.trim()) return;

    try {
      const res = await fetch(
        `/api/projects/${selected.id}/tasks`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim(),
            priority,
            dueDate: dueDate || null,
          }),
        }
      );

      if (!res.ok) throw new Error();

      const task: Task = await res.json();

      setTasks((previous) => [...previous, task]);
      setTitle("");
      setPriority("MEDIUM");
      setDueDate("");
      setError("");
    } catch {
      setError("Could not create task.");
    }
  }

  function updateEdit(fields: Partial<Pick<Task, "title" | "priority" | "dueDate">>) {
    setEditingTask((draft) => draft ? { ...draft, ...fields } : draft);
  }

  async function saveTaskEdit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selected || !editingTask || !editingTask.title.trim() || savingEdit) return;

    setSavingEdit(true);
    setEditError("");

    try {
      const res = await fetch(`/api/projects/${selected.id}/tasks/${editingTask.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editingTask.title.trim(),
          priority: editingTask.priority,
          dueDate: editingTask.dueDate || null,
        }),
      });

      if (!res.ok) throw new Error();
      const updated: Task = await res.json();
      setTasks((previous) => previous.map((task) =>
        task.id === updated.id ? updated : task
      ));
      setEditingTask(null);
    } catch {
      setEditError("Could not save the task. Please try again.");
    } finally {
      setSavingEdit(false);
    }
  }

  async function deleteTask(task: Task) {
    if (!selected || deletingTaskId !== null) return;
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;

    setDeletingTaskId(task.id);
    setDeleteError("");
    try {
      const res = await fetch(`/api/projects/${selected.id}/tasks/${task.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      setTasks((previous) => previous.filter((item) => item.id !== task.id));
      setEditingTask(null);
    } catch {
      setDeleteError("Could not delete the task. Please try again.");
    } finally {
      setDeletingTaskId(null);
    }
  }

  async function completeTask(taskId: number) {
    if (!selected) return;

    try {
      const res = await fetch(
        `/api/projects/${selected.id}/tasks/${taskId}/complete`,
        { method: "PATCH" }
      );

      if (!res.ok) throw new Error();

      const updated: Task = await res.json();

      setTasks((previous) =>
        previous.map((task) =>
          task.id === updated.id ? updated : task
        )
      );

      setError("");
    } catch {
      setError("Could not complete task.");
    }
  }

  return (
    <main className="dashboard">
      <header>
        <p className="eyebrow">WORKSPHERE</p>
        <h1>Company Dashboard</h1>
        <p>Multi-tenant workspace</p>
      </header>

      <section className="summary">
        <h2>Organization workspace</h2>

        <label htmlFor="organization">Select company</label>

        <select
          id="organization"
          value={orgId ?? ""}
          onChange={(e) =>
            switchOrganization(Number(e.target.value))
          }
        >
          {orgId === null && (
            <option value="">Select a company</option>
          )}

          {organizations.map((org) => (
            <option key={org.id} value={org.id}>
              {org.name}
            </option>
          ))}
        </select>

        {currentOrganization && (
          <div className="plan-details">
            <h3>Subscription Details</h3>

            <p>
              Current plan{" "}
              <strong>{currentOrganization.planType}</strong>
            </p>

            <p>
              Projects used{" "}
              <strong>
                {projectUsage ?? "Loading..."}
                {" / "}
                {projectLimit ?? "Unlimited"}
              </strong>
            </p>

            {projectLimit !== null && projectUsage !== null && (
              <progress
                value={Math.min(projectUsage, projectLimit)}
                max={projectLimit}
                aria-label="Project usage"
              />
            )}

            <p>
              Plan status: <strong>Active</strong>
            </p>

            {currentOrganization.planType === "FREE" && (
              <button
                type="button"
                disabled={upgrading}
                onClick={() => void upgradeToPro()}
              >
                {upgrading ? "Upgrading..." : "Upgrade to Pro"}
              </button>
            )}
          </div>
        )}

        <form onSubmit={createOrganization}>
          <input
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            placeholder="New company name"
            required
          />

          <button disabled={!orgName.trim()}>
            Add company
          </button>
        </form>
      </section>

      {error && (
        <p role="alert" style={{ color: "crimson" }}>
          {error}
        </p>
      )}

      {orgId !== null && (
        <>
          {dashboard && dashboard.orgId === orgId && (
            <>
              <div className="stats-grid">
                <section className="summary">
                  <span>Total projects</span>
                  <strong>{dashboard.stats.totalProjects}</strong>
                </section>

                <section className="summary">
                  <span>Total tasks</span>
                  <strong>{dashboard.stats.totalTasks}</strong>
                </section>

                <section className="summary">
                  <span>Completed tasks</span>
                  <strong>{dashboard.stats.completedTasks}</strong>
                </section>
              </div>

              <section className="summary">
                <h2>Overall Progress</h2>

                <p>
                  {dashboard.stats.totalTasks === 0
                    ? 0
                    : Math.round(
                        (dashboard.stats.completedTasks /
                          dashboard.stats.totalTasks) * 100
                      )}
                  % completed
                </p>

                <progress
                  value={dashboard.stats.completedTasks}
                  max={dashboard.stats.totalTasks || 1}
                  aria-label="Company task completion"
                />

                <p>
                  {dashboard.stats.completedTasks} of{" "}
                  {dashboard.stats.totalTasks} tasks completed
                </p>
              </section>
            </>
          )}

          <section>
            <h2>Your projects</h2>

            <form onSubmit={createProject}>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter project name"
                required
              />

              <button disabled={!name.trim()}>
                Create project
              </button>
            </form>

            {projectError && (
              <p role="alert" style={{ color: "crimson" }}>
                {projectError}
              </p>
            )}

            <div className="project-list">
              {projects.map((project) => (
                <article className="project-card" key={project.id}>
                  <small>PROJECT #{project.id}</small>
                  <h3>{project.name}</h3>

                  <button
                    type="button"
                    onClick={() => {
                      setSelected(project);
                      setTitle("");
                      setPriority("MEDIUM");
                      setDueDate("");
                      setTaskFilter("ALL");
                      setTaskSearch("");
                      setEditingTask(null);
                      setEditError("");
                      setError("");
                    }}
                  >
                    View tasks
                  </button>
                </article>
              ))}
            </div>
          </section>
        </>
      )}

      {selected && (
        <section className="summary">
          <h2>{selected.name} — Tasks</h2>

          <p>
            Completed: {completedCount} / {tasks.length}
          </p>

          <progress
            value={completedCount}
            max={tasks.length || 1}
            aria-label="Project task completion"
          />

          <form onSubmit={createTask}>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title"
              required
            />

            <select
              aria-label="Task priority"
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as TaskPriority)
              }
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>

            <label htmlFor="task-due-date">Due date</label>

            <input
              id="task-due-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />

            <button disabled={!title.trim()}>
              Add task
            </button>
          </form>

          <div className="task-filter">
            <label htmlFor="task-search">Search tasks</label>
            <input
              id="task-search"
              type="search"
              placeholder="Search by task title"
              value={taskSearch}
              onChange={(e) => setTaskSearch(e.target.value)}
            />
            <label htmlFor="task-filter">Filter tasks</label>
            <select
              id="task-filter"
              value={taskFilter}
              onChange={(e) => setTaskFilter(e.target.value as TaskFilter)}
            >
              <option value="ALL">All tasks</option>
              <option value="PENDING">Pending</option>
              <option value="COMPLETED">Completed</option>
              <option value="OVERDUE">Overdue</option>
            </select>
            <p>Showing {filteredTasks.length} of {tasks.length} tasks</p>
          </div>

          {filteredTasks.length === 0 && (
            <p>{tasks.length === 0 ? "No tasks yet." : "No tasks match your search and filter."}</p>
          )}

          {deleteError && <p role="alert">{deleteError}</p>}

          {filteredTasks.map((task) => (
            <article className="task-row" key={task.id}>
              {editingTask?.id === task.id ? (
                <form className="task-edit-form" onSubmit={saveTaskEdit}>
                  <label>
                    Task title
                    <input
                      value={editingTask.title}
                      onChange={(e) => updateEdit({ title: e.target.value })}
                      required
                    />
                  </label>
                  <label>
                    Priority
                    <select
                      value={editingTask.priority ?? "MEDIUM"}
                      onChange={(e) => updateEdit({ priority: e.target.value as TaskPriority })}
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                    </select>
                  </label>
                  <label>
                    Due date
                    <input
                      type="date"
                      value={editingTask.dueDate ?? ""}
                      onChange={(e) => updateEdit({ dueDate: e.target.value || null })}
                    />
                  </label>
                  <button disabled={savingEdit || !editingTask.title.trim()}>
                    {savingEdit ? "Saving..." : "Save changes"}
                  </button>
                  <button
                    type="button"
                    disabled={savingEdit}
                    onClick={() => { setEditingTask(null); setEditError(""); }}
                  >
                    Cancel
                  </button>
                  {editError && <p role="alert">{editError}</p>}
                </form>
              ) : (
                <>
              <span>{task.title}</span>

              <span
                className={`priority-badge priority-${(
                  task.priority ?? "MEDIUM"
                ).toLowerCase()}`}
              >
                {task.priority ?? "MEDIUM"}
              </span>

              {task.dueDate && (
                <span>Due: {task.dueDate}</span>
              )}

              {isOverdue(task) && (
                <span className="overdue-badge">
                  OVERDUE
                </span>
              )}

              {task.completed ? (
                <strong>Completed</strong>
              ) : (
                <button
                  type="button"
                  onClick={() => void completeTask(task.id)}
                >
                  Complete
                </button>
              )}
              <button
                type="button"
                disabled={savingEdit}
                onClick={() => { setEditingTask({ ...task }); setEditError(""); }}
              >
                Edit
              </button>
              <button
                type="button"
                disabled={deletingTaskId !== null}
                onClick={() => void deleteTask(task)}
              >
                {deletingTaskId === task.id ? "Deleting..." : "Delete"}
              </button>
                </>
              )}
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default App;
