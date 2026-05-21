import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardList,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Upload,
  Users
} from 'lucide-react';
import { api, ApiError, API_ORIGIN } from './api.js';

const roleTabs = {
  admin: ['overview', 'users', 'projects', 'tasks', 'expenses', 'reports', 'notifications'],
  manager: ['overview', 'projects', 'tasks', 'expenses', 'reports', 'notifications'],
  employee: ['overview', 'tasks', 'expenses', 'notifications']
};

const tabMeta = {
  overview: [LayoutDashboard, 'Overview'],
  users: [Users, 'Users'],
  projects: [BriefcaseBusiness, 'Projects'],
  tasks: [ClipboardList, 'Tasks'],
  expenses: [IndianRupee, 'Expenses'],
  reports: [CheckCircle2, 'Reports'],
  notifications: [Bell, 'Notifications']
};

const emptyUser = { name: '', email: '', phone: '', password: '', role: 'employee' };
const emptyProject = { name: '', description: '', status: 'planned', startDate: '', endDate: '', managerId: '' };
const emptyTask = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: '',
  projectId: '',
  assignedToId: ''
};
const emptyExpense = { title: '', amount: '', category: '', note: '', projectId: '', bill: null };

function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    api
      .get('/auth/me')
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch(() => setUser(null))
      .finally(() => setCheckingSession(false));
  }, []);

  useEffect(() => {
    if (user && !roleTabs[user.role].includes(activeTab)) setActiveTab('overview');
  }, [activeTab, user]);

  const logout = async () => {
    await api.post('/auth/logout', {});
    setUser(null);
    setActiveTab('overview');
  };

  if (checkingSession) {
    return <div className="boot">Karmchari</div>;
  }

  if (!user) return <LoginPage onLogin={setUser} />;

  return (
    <div className="portal">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">K</span>
          <div>
            <strong>Karmchari</strong>
            <small>{user.role}</small>
          </div>
        </div>

        <nav>
          {roleTabs[user.role].map((tab) => {
            const [Icon, label] = tabMeta[tab];
            return (
              <button key={tab} className={activeTab === tab ? 'active' : ''} onClick={() => setActiveTab(tab)}>
                <Icon size={18} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <button className="logout" onClick={logout}>
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </aside>

      <main>
        <header className="topbar">
          <div>
            <small>Welcome back</small>
            <h1>{user.name}</h1>
          </div>
          <div className="identity">
            <ShieldCheck size={18} />
            <span>{user.email}</span>
          </div>
        </header>

        {notice && <div className="notice">{notice}</div>}

        <Dashboard tab={activeTab} user={user} setNotice={setNotice} />
      </main>
    </div>
  );
}

function LoginPage({ onLogin }) {
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { user } = await api.post('/auth/login', form);
      onLogin(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">
      <section className="login-panel">
        <div className="login-copy">
          <span className="brand-mark large">K</span>
          <h1>Karmchari</h1>
          <p>Project operations, employee work, approvals, and expenses in one secure portal.</p>
        </div>
        <form className="login-form" onSubmit={submit}>
          <label>
            Email or phone
            <input
              required
              minLength="3"
              maxLength="180"
              value={form.identifier}
              onChange={(event) => setForm({ ...form, identifier: event.target.value })}
              placeholder="admin@karmchari.local"
            />
          </label>
          <label>
            Password
            <input
              required
              type="password"
              minLength="8"
              maxLength="72"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="••••••••"
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="primary" disabled={loading}>
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>
      </section>
    </div>
  );
}

function Dashboard({ tab, user, setNotice }) {
  const [data, setData] = useState({
    users: [],
    projects: [],
    tasks: [],
    expenses: [],
    notifications: [],
    report: null
  });
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const requests = [
      api.get('/projects'),
      api.get('/tasks'),
      api.get('/expenses'),
      api.get('/notifications')
    ];
    if (user.role !== 'employee') requests.push(api.get('/users'));
    if (user.role !== 'employee') requests.push(api.get('/reports/summary'));

    const results = await Promise.all(requests);
    const next = {
      projects: results[0].projects,
      tasks: results[1].tasks,
      expenses: results[2].expenses,
      notifications: results[3].notifications,
      users: user.role !== 'employee' ? results[4].users : [],
      report: user.role !== 'employee' ? results[5] : null
    };
    setData(next);
    setLoading(false);
  };

  useEffect(() => {
    loadData().catch((err) => {
      setNotice(err.message);
      setLoading(false);
    });
  }, [user.role]);

  const action = async (callback, success) => {
    try {
      await callback();
      await loadData();
      setNotice(success);
    } catch (err) {
      const detail = err instanceof ApiError && err.details?.length ? `: ${err.details[0].message}` : '';
      setNotice(`${err.message}${detail}`);
    }
  };

  if (loading) return <section className="panel">Loading...</section>;

  if (tab === 'users') return <UsersPanel data={data} action={action} />;
  if (tab === 'projects') return <ProjectsPanel user={user} data={data} action={action} />;
  if (tab === 'tasks') return <TasksPanel user={user} data={data} action={action} />;
  if (tab === 'expenses') return <ExpensesPanel user={user} data={data} action={action} />;
  if (tab === 'reports') return <ReportsPanel report={data.report} />;
  if (tab === 'notifications') return <NotificationsPanel data={data} action={action} />;
  return <Overview user={user} data={data} />;
}

function Overview({ user, data }) {
  const pending = data.expenses.filter((expense) => expense.status === 'pending').length;
  const openTasks = data.tasks.filter((task) => task.status !== 'completed').length;

  return (
    <section className="grid">
      <Metric label="Projects" value={data.projects.length} tone="blue" />
      <Metric label="Open tasks" value={openTasks} tone="green" />
      <Metric label="Pending expenses" value={pending} tone="orange" />
      <Metric label="Notifications" value={data.notifications.filter((item) => !item.isRead).length} tone="pink" />
      <div className="panel wide">
        <h2>{user.role === 'employee' ? 'My tasks' : 'Recent work'}</h2>
        <TaskList tasks={data.tasks.slice(0, 5)} compact />
      </div>
      <div className="panel">
        <h2>Latest approvals</h2>
        <ExpenseList expenses={data.expenses.slice(0, 5)} compact />
      </div>
    </section>
  );
}

function UsersPanel({ data, action }) {
  const [form, setForm] = useState(emptyUser);

  const create = (event) => {
    event.preventDefault();
    action(async () => {
      await api.post('/users', form);
      setForm(emptyUser);
    }, 'User created');
  };

  return (
    <section className="stack">
      <form className="panel form-grid" onSubmit={create}>
        <h2>Create user</h2>
        <input required minLength="2" maxLength="120" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input required pattern="[0-9+ -]{8,20}" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <input required type="password" minLength="8" maxLength="72" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="employee">Employee</option>
          <option value="manager">Manager</option>
        </select>
        <button className="primary">Add user</button>
      </form>

      <div className="panel">
        <h2>People</h2>
        <div className="table">
          {data.users.map((person) => (
            <div className="row" key={person.id}>
              <div>
                <strong>{person.name}</strong>
                <small>{person.email} · {person.phone}</small>
              </div>
              {person.role === 'admin' ? (
                <span className="pill">admin</span>
              ) : (
                <select
                  className="compact-select"
                  value={person.role}
                  onChange={(e) =>
                    action(() => api.patch(`/users/${person.id}/role`, { role: e.target.value }), 'Role updated')
                  }
                >
                  <option value="employee">Employee</option>
                  <option value="manager">Manager</option>
                </select>
              )}
              <button className="ghost danger" disabled={person.role === 'admin'} onClick={() => action(() => api.delete(`/users/${person.id}`), 'User deactivated')}>
                Deactivate
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectsPanel({ user, data, action }) {
  const [form, setForm] = useState(emptyProject);
  const managers = data.users.filter((person) => ['manager', 'admin'].includes(person.role));

  const create = (event) => {
    event.preventDefault();
    action(async () => {
      await api.post('/projects', { ...form, managerId: form.managerId || undefined });
      setForm(emptyProject);
    }, 'Project saved');
  };

  return (
    <section className="stack">
      <form className="panel form-grid" onSubmit={create}>
        <h2>Create project</h2>
        <input required minLength="2" maxLength="160" placeholder="Project name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
          <option value="planned">Planned</option>
          <option value="active">Active</option>
          <option value="on_hold">On hold</option>
          <option value="completed">Completed</option>
        </select>
        {user.role === 'admin' && (
          <select value={form.managerId} onChange={(e) => setForm({ ...form, managerId: e.target.value })}>
            <option value="">Assign to me</option>
            {managers.map((manager) => (
              <option value={manager.id} key={manager.id}>{manager.name}</option>
            ))}
          </select>
        )}
        <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
        <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
        <textarea placeholder="Description" maxLength="3000" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button className="primary">Create project</button>
      </form>

      <div className="card-grid">
        {data.projects.map((project) => (
          <article className="item-card" key={project.id}>
            <div>
              <h3>{project.name}</h3>
              <p>{project.description || 'No description'}</p>
            </div>
            <div className="card-foot">
              <span className={`pill ${project.status}`}>{project.status.replace('_', ' ')}</span>
              <small>{project.manager?.name || 'Unassigned'}</small>
            </div>
            <div className="button-row">
              <button className="ghost" onClick={() => action(() => api.patch(`/projects/${project.id}`, { status: 'active' }), 'Project updated')}>Active</button>
              <button className="ghost danger" onClick={() => action(() => api.delete(`/projects/${project.id}`), 'Project deleted')}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function TasksPanel({ user, data, action }) {
  const [form, setForm] = useState(emptyTask);
  const employees = data.users.filter((person) => person.role === 'employee');

  const create = (event) => {
    event.preventDefault();
    action(async () => {
      await api.post('/tasks', form);
      setForm(emptyTask);
    }, 'Task assigned');
  };

  return (
    <section className="stack">
      {user.role !== 'employee' && (
        <form className="panel form-grid" onSubmit={create}>
          <h2>Assign task</h2>
          <input required minLength="2" maxLength="160" placeholder="Task title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <select required value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
            <option value="">Project</option>
            {data.projects.map((project) => <option value={project.id} key={project.id}>{project.name}</option>)}
          </select>
          <select required value={form.assignedToId} onChange={(e) => setForm({ ...form, assignedToId: e.target.value })}>
            <option value="">Employee</option>
            {employees.map((employee) => <option value={employee.id} key={employee.id}>{employee.name}</option>)}
          </select>
          <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          <textarea placeholder="Description" maxLength="3000" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <button className="primary">Assign</button>
        </form>
      )}
      <div className="panel">
        <h2>Tasks</h2>
        <TaskList tasks={data.tasks} action={action} editable />
      </div>
    </section>
  );
}

function TaskList({ tasks, action, editable = false, compact = false }) {
  if (!tasks.length) return <p className="muted">No tasks yet.</p>;
  return (
    <div className={compact ? 'mini-list' : 'table'}>
      {tasks.map((task) => (
        <div className="row" key={task.id}>
          <div>
            <strong>{task.title}</strong>
            <small>{task.project?.name || 'No project'} · {task.assignedTo?.name || 'Unassigned'}</small>
          </div>
          <span className={`pill ${task.priority}`}>{task.priority}</span>
          {editable ? (
            <select
              className="compact-select"
              value={task.status}
              onChange={(e) => action(() => api.patch(`/tasks/${task.id}/status`, { status: e.target.value }), 'Task updated')}
            >
              <option value="todo">Todo</option>
              <option value="in_progress">In progress</option>
              <option value="blocked">Blocked</option>
              <option value="completed">Completed</option>
            </select>
          ) : (
            <span className={`pill ${task.status}`}>{task.status.replace('_', ' ')}</span>
          )}
        </div>
      ))}
    </div>
  );
}

function ExpensesPanel({ user, data, action }) {
  const [form, setForm] = useState(emptyExpense);
  const canApprove = user.role !== 'employee';

  const create = (event) => {
    event.preventDefault();
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value) body.append(key, value);
    });
    action(async () => {
      await api.post('/expenses', body, true);
      setForm(emptyExpense);
      event.target.reset();
    }, 'Expense submitted');
  };

  return (
    <section className="stack">
      <form className="panel form-grid" onSubmit={create}>
        <h2>Add expense</h2>
        <input required minLength="2" maxLength="160" placeholder="Expense title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input required type="number" min="1" step="0.01" placeholder="Amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
        <input required minLength="2" maxLength="80" placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
        <select value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
          <option value="">No project</option>
          {data.projects.map((project) => <option value={project.id} key={project.id}>{project.name}</option>)}
        </select>
        <label className="file-input">
          <Upload size={18} />
          Bill
          <input type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" onChange={(e) => setForm({ ...form, bill: e.target.files?.[0] || null })} />
        </label>
        <textarea maxLength="3000" placeholder="Note" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
        <button className="primary">Submit expense</button>
      </form>
      <div className="panel">
        <h2>Expenses</h2>
        <ExpenseList expenses={data.expenses} canApprove={canApprove} action={action} />
      </div>
    </section>
  );
}

function ExpenseList({ expenses, compact = false, canApprove = false, action }) {
  if (!expenses.length) return <p className="muted">No expenses yet.</p>;
  return (
    <div className={compact ? 'mini-list' : 'table'}>
      {expenses.map((expense) => (
        <div className="row" key={expense.id}>
          <div>
            <strong>{expense.title}</strong>
            <small>{expense.employee?.name || 'Me'} · ₹{Number(expense.amount).toLocaleString('en-IN')} · {expense.category}</small>
          </div>
          <span className={`pill ${expense.status}`}>{expense.status}</span>
          {expense.billPath && <a className="ghost link" href={`${API_ORIGIN}${expense.billPath}`} target="_blank" rel="noreferrer">Bill</a>}
          {canApprove && expense.status === 'pending' && (
            <div className="button-row">
              <button className="ghost success" onClick={() => action(() => api.patch(`/expenses/${expense.id}/decision`, { status: 'approved' }), 'Expense approved')}>Approve</button>
              <button className="ghost danger" onClick={() => action(() => api.patch(`/expenses/${expense.id}/decision`, { status: 'rejected' }), 'Expense rejected')}>Reject</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function ReportsPanel({ report }) {
  const taskRows = report?.taskStatus || [];
  const expenseRows = report?.expenseStatus || [];

  return (
    <section className="grid">
      <Metric label="Users" value={report?.totals.users || 0} tone="blue" />
      <Metric label="Projects" value={report?.totals.projects || 0} tone="green" />
      <Metric label="Tasks" value={report?.totals.tasks || 0} tone="orange" />
      <Metric label="Expenses" value={report?.totals.expenses || 0} tone="pink" />
      <div className="panel">
        <h2>Task status</h2>
        {taskRows.map((row) => <ProgressLine key={row.status} label={row.status.replace('_', ' ')} value={row.get?.('count') || row.count} />)}
      </div>
      <div className="panel">
        <h2>Expense status</h2>
        {expenseRows.map((row) => (
          <ProgressLine key={row.status} label={row.status} value={`₹${Number(row.get?.('total') || row.total || 0).toLocaleString('en-IN')}`} />
        ))}
      </div>
    </section>
  );
}

function NotificationsPanel({ data, action }) {
  return (
    <section className="panel">
      <h2>Notifications</h2>
      <div className="table">
        {data.notifications.map((item) => (
          <div className={`row ${item.isRead ? '' : 'unread'}`} key={item.id}>
            <div>
              <strong>{item.title}</strong>
              <small>{item.message}</small>
            </div>
            {!item.isRead && <button className="ghost" onClick={() => action(() => api.patch(`/notifications/${item.id}/read`, {}), 'Notification marked read')}>Mark read</button>}
          </div>
        ))}
        {!data.notifications.length && <p className="muted">No notifications.</p>}
      </div>
    </section>
  );
}

function Metric({ label, value, tone }) {
  return (
    <article className={`metric ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function ProgressLine({ label, value }) {
  return (
    <div className="progress-line">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default App;
