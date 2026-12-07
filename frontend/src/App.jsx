import { useCallback, useEffect, useMemo, useState } from 'react';
import { FiPlus, FiSearch, FiCheckCircle, FiClock, FiList, FiAlertCircle, FiEdit2, FiTrash2, FiX, FiCalendar, FiRefreshCw } from 'react-icons/fi';
import { createTask, deleteTask, getSummary, getTasks, updateTask } from './api';

const initialForm = { title: '', description: '', status: 'Pending', priority: 'Medium', due_date: '' };
const statuses = ['Pending', 'In Progress', 'Completed'];
const priorities = ['Low', 'Medium', 'High'];

function formatDate(value) {
  if (!value) return 'No due date';
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
function errorText(error) {
  const data = error?.response?.data;
  if (data && typeof data === 'object') return Object.values(data).flat().join(' ');
  return error?.message || 'Something went wrong. Please try again.';
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState({ total: 0, pending: 0, in_progress: 0, completed: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const loadData = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [taskResponse, summaryResponse] = await Promise.all([
        getTasks({ search, status: statusFilter, priority: priorityFilter }),
        getSummary(),
      ]);
      setTasks(taskResponse.data);
      setSummary(summaryResponse.data);
    } catch (err) {
      setError(errorText(err));
    } finally { setLoading(false); }
  }, [search, statusFilter, priorityFilter]);

  useEffect(() => { loadData(); }, [loadData]);

  const openCreate = () => { setEditingId(null); setForm(initialForm); setModalOpen(true); setError(''); };
  const openEdit = (task) => {
    setEditingId(task.id);
    setForm({ title: task.title, description: task.description || '', status: task.status, priority: task.priority, due_date: task.due_date || '' });
    setModalOpen(true); setError('');
  };
  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) { setError('Please enter a task title.'); return; }
    setSaving(true); setError('');
    try {
      const payload = { ...form, title: form.title.trim(), due_date: form.due_date || null };
      if (editingId) await updateTask(editingId, payload);
      else await createTask(payload);
      setModalOpen(false); setNotice(editingId ? 'Task updated successfully.' : 'Task created successfully.');
      await loadData();
      setTimeout(() => setNotice(''), 3000);
    } catch (err) { setError(errorText(err)); }
    finally { setSaving(false); }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"? This action cannot be undone.`)) return;
    try {
      await deleteTask(task.id); setNotice('Task deleted successfully.'); await loadData();
      setTimeout(() => setNotice(''), 3000);
    } catch (err) { setError(errorText(err)); }
  };

  const completion = summary.total ? Math.round((summary.completed / summary.total) * 100) : 0;
  const visibleTasks = useMemo(() => tasks, [tasks]);

  return (
    <div className="app-shell">
      <nav className="topbar">
        <div className="container topbar-inner">
          <a className="brand" href="#"><span className="brand-mark"><FiCheckCircle /></span> TaskFlow</a>
          <span className="topbar-caption">Plan clearly. Get things done.</span>
        </div>
      </nav>
      <main className="container main-content">
        <section className="hero-row">
          <div><p className="eyebrow">YOUR PERSONAL WORKSPACE</p><h1>Good work starts with<br/><span>one clear task.</span></h1><p className="hero-sub">Organize your day, prioritize what matters, and keep moving forward.</p></div>
          <button className="btn btn-primary add-btn" onClick={openCreate}><FiPlus /> Add new task</button>
        </section>

        <section className="stats-grid">
          <StatCard icon={<FiList />} label="All tasks" value={summary.total} color="purple"/>
          <StatCard icon={<FiClock />} label="Pending" value={summary.pending} color="amber"/>
          <StatCard icon={<FiRefreshCw />} label="In progress" value={summary.in_progress} color="blue"/>
          <StatCard icon={<FiCheckCircle />} label="Completed" value={summary.completed} color="green"/>
        </section>

        <section className="progress-panel">
          <div className="progress-copy"><div><strong>Completion progress</strong><span>{completion}% complete</span></div><p>Keep going — every finished task counts.</p></div>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${completion}%` }} /></div>
        </section>

        <section className="tasks-section">
          <div className="section-head"><div><h2>Your tasks</h2><p>Keep track of everything on your plate.</p></div><span className="task-count">{tasks.length} shown</span></div>
          <div className="filter-bar">
            <div className="search-wrap"><FiSearch/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by task title..." aria-label="Search tasks"/></div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status"><option value="">All statuses</option>{statuses.map(s => <option key={s}>{s}</option>)}</select>
            <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} aria-label="Filter by priority"><option value="">All priorities</option>{priorities.map(p => <option key={p}>{p}</option>)}</select>
            <button className="btn btn-light refresh-btn" onClick={loadData} title="Refresh"><FiRefreshCw/></button>
          </div>
          {notice && <div className="alert alert-success notice">{notice}</div>}
          {error && !modalOpen && <div className="alert alert-danger"><FiAlertCircle/> {error}</div>}
          {loading ? <div className="loading-state"><div className="spinner-border text-primary" role="status"/><p>Loading your tasks...</p></div> :
            visibleTasks.length === 0 ? <div className="empty-state"><div className="empty-icon"><FiList/></div><h3>No tasks found</h3><p>{search || statusFilter || priorityFilter ? 'Try changing your search or filters.' : 'Create your first task and start organizing your day.'}</p><button className="btn btn-primary" onClick={openCreate}><FiPlus/> Create a task</button></div> :
            <div className="task-list">{visibleTasks.map(task => <TaskCard key={task.id} task={task} onEdit={openEdit} onDelete={handleDelete}/>)}</div>
          }
        </section>
        <footer>TaskFlow <span>•</span> Full-Stack Developer Assignment</footer>
      </main>

      {modalOpen && <div className="modal-backdrop-custom" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}>
        <div className="task-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="modal-heading"><div><p className="eyebrow">{editingId ? 'UPDATE DETAILS' : 'MAKE IT HAPPEN'}</p><h2 id="modal-title">{editingId ? 'Edit task' : 'Create a task'}</h2></div><button className="icon-btn" onClick={() => setModalOpen(false)} aria-label="Close"><FiX/></button></div>
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={handleSubmit}>
            <label className="form-label">Task title <span className="required">*</span></label><input className="form-control" name="title" maxLength="150" value={form.title} onChange={handleChange} placeholder="e.g. Finish project report" required/>
            <label className="form-label mt-3">Description</label><textarea className="form-control" name="description" rows="3" value={form.description} onChange={handleChange} placeholder="Add a few details (optional)"/>
            <div className="form-row mt-3"><div><label className="form-label">Status</label><select className="form-select" name="status" value={form.status} onChange={handleChange}>{statuses.map(s => <option key={s}>{s}</option>)}</select></div><div><label className="form-label">Priority</label><select className="form-select" name="priority" value={form.priority} onChange={handleChange}>{priorities.map(p => <option key={p}>{p}</option>)}</select></div></div>
            <label className="form-label mt-3">Due date</label><input className="form-control" type="date" name="due_date" value={form.due_date} onChange={handleChange}/>
            <div className="modal-actions"><button type="button" className="btn btn-light" onClick={() => setModalOpen(false)}>Cancel</button><button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editingId ? 'Save changes' : 'Create task'}</button></div>
          </form>
        </div>
      </div>}
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  return <div className="stat-card"><div className={`stat-icon ${color}`}>{icon}</div><div><p>{label}</p><strong>{value}</strong></div></div>;
}
function TaskCard({ task, onEdit, onDelete }) {
  const overdue = task.due_date && task.status !== 'Completed' && new Date(`${task.due_date}T23:59:59`) < new Date();
  return <article className={`task-card ${task.status === 'Completed' ? 'task-complete' : ''}`}>
    <div className="task-main"><div className="task-title-row"><h3>{task.title}</h3><span className={`priority-pill priority-${task.priority.toLowerCase()}`}>{task.priority} priority</span></div>
      {task.description && <p className="task-description">{task.description}</p>}
      <div className="task-meta"><span className={`status-pill status-${task.status.toLowerCase().replace(' ', '-')}`}>{task.status}</span><span className={overdue ? 'due-date overdue' : 'due-date'}><FiCalendar/> {overdue ? 'Overdue · ' : ''}{formatDate(task.due_date)}</span></div>
    </div>
    <div className="task-actions"><button className="icon-btn edit" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`} title="Edit"><FiEdit2/></button><button className="icon-btn delete" onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`} title="Delete"><FiTrash2/></button></div>
  </article>;
}
