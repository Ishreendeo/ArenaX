// ===========================
//  GlowDesk — script.js
// ===========================

// -------- DATA (stored in localStorage) --------
let clients   = JSON.parse(localStorage.getItem('gd_clients'))   || [];
let deadlines = JSON.parse(localStorage.getItem('gd_deadlines')) || [];
let todos     = JSON.parse(localStorage.getItem('gd_todos'))     || [];

// -------- SAVE HELPERS --------
function saveClients()   { localStorage.setItem('gd_clients',   JSON.stringify(clients));   }
function saveDeadlines() { localStorage.setItem('gd_deadlines', JSON.stringify(deadlines)); }
function saveTodos()     { localStorage.setItem('gd_todos',     JSON.stringify(todos));     }

// -------- DARK MODE --------
function toggleDark() {
  document.body.classList.toggle('dark');
  const btn = document.getElementById('modeBtn');
  btn.textContent = document.body.classList.contains('dark') ? '☀️ Light Mode' : '🌙 Dark Mode';
}

// -------- DASHBOARD STATS --------
function updateDashboard() {
  const totalEarnings = clients.reduce((sum, c) => sum + Number(c.payment), 0);
  const activeProjects = clients.filter(c => c.status === 'Active').length;
  const pendingTasks = todos.filter(t => !t.done).length;

  document.getElementById('totalEarnings').textContent  = '₹' + totalEarnings.toLocaleString();
  document.getElementById('activeProjects').textContent = activeProjects;
  document.getElementById('pendingTasks').textContent   = pendingTasks;
  document.getElementById('totalClients').textContent   = clients.length;
}

// -------- CLIENT MANAGER --------
function addClient() {
  const name     = document.getElementById('clientName').value.trim();
  const project  = document.getElementById('projectType').value.trim();
  const payment  = document.getElementById('paymentAmount').value;
  const deadline = document.getElementById('clientDeadline').value;
  const status   = document.getElementById('clientStatus').value;

  if (!name || !project || !payment) {
    alert('Please fill in Client Name, Project, and Payment!');
    return;
  }

  clients.push({ id: Date.now(), name, project, payment, deadline, status });
  saveClients();
  renderClients();
  updateDashboard();
  updateChart();

  // Clear inputs
  ['clientName','projectType','paymentAmount','clientDeadline'].forEach(id => {
    document.getElementById(id).value = '';
  });
}

function deleteClient(id) {
  clients = clients.filter(c => c.id !== id);
  saveClients();
  renderClients();
  updateDashboard();
  updateChart();
}

function renderClients() {
  const container = document.getElementById('clientList');
  if (clients.length === 0) {
    container.innerHTML = '<p style="opacity:0.5; text-align:center;">No clients yet. Add one above!</p>';
    return;
  }

  container.innerHTML = clients.map(c => `
    <div class="list-item">
      <div class="item-info">
        <strong>${c.name}</strong>
        <small>📁 ${c.project} &nbsp;|&nbsp; 💰 ₹${Number(c.payment).toLocaleString()} &nbsp;|&nbsp; 📅 ${c.deadline || 'No deadline'}</small>
      </div>
      <div style="display:flex; align-items:center; gap:8px;">
        <span class="badge badge-${c.status.toLowerCase()}">${c.status}</span>
        <button class="delete-btn" onclick="deleteClient(${c.id})">🗑️</button>
      </div>
    </div>
  `).join('');
}

// -------- EARNINGS CHART --------
let earningsChart = null;

function updateChart() {
  const labels = clients.map(c => c.name);
  const data   = clients.map(c => Number(c.payment));
  const colors = ['#c084fc','#f9a8d4','#86efac','#fcd34d','#93c5fd','#fb7185'];

  if (earningsChart) earningsChart.destroy();

  earningsChart = new Chart(document.getElementById('earningsChart'), {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: colors.slice(0, data.length),
        borderWidth: 0,
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom', labels: { padding: 20, font: { family: 'DM Sans' } } }
      }
    }
  });
}

// -------- DEADLINE REMINDER --------
function addDeadline() {
  const task = document.getElementById('taskName').value.trim();
  const due  = document.getElementById('taskDue').value;

  if (!task || !due) { alert('Please enter a task and due date!'); return; }

  deadlines.push({ id: Date.now(), task, due });
  saveDeadlines();
  renderDeadlines();

  document.getElementById('taskName').value = '';
  document.getElementById('taskDue').value  = '';
}

function deleteDeadline(id) {
  deadlines = deadlines.filter(d => d.id !== id);
  saveDeadlines();
  renderDeadlines();
}

function getDaysLeft(dueDate) {
  const today = new Date(); today.setHours(0,0,0,0);
  const due   = new Date(dueDate);
  return Math.ceil((due - today) / (1000 * 60 * 60 * 24));
}

function renderDeadlines() {
  const container = document.getElementById('deadlineList');
  if (deadlines.length === 0) {
    container.innerHTML = '<p style="opacity:0.5; text-align:center;">No deadlines added yet!</p>';
    return;
  }

  container.innerHTML = deadlines.map(d => {
    const days = getDaysLeft(d.due);
    let badgeClass, label;
    if      (days < 0)  { badgeClass = 'badge-overdue'; label = 'Overdue!'; }
    else if (days <= 2) { badgeClass = 'badge-soon';    label = days + ' day(s) left'; }
    else                { badgeClass = 'badge-ok';      label = days + ' days left'; }

    return `
      <div class="list-item">
        <div class="item-info">
          <strong>${d.task}</strong>
          <small>📅 Due: ${d.due}</small>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <span class="badge ${badgeClass}">${label}</span>
          <button class="delete-btn" onclick="deleteDeadline(${d.id})">🗑️</button>
        </div>
      </div>`;
  }).join('');
}

// -------- TO-DO LIST --------
function addTodo() {
  const text = document.getElementById('todoInput').value.trim();
  if (!text) { alert('Please enter a task!'); return; }

  todos.push({ id: Date.now(), text, done: false });
  saveTodos();
  renderTodos();
  updateDashboard();

  document.getElementById('todoInput').value = '';
}

function toggleTodo(id) {
  todos = todos.map(t => t.id === id ? { ...t, done: !t.done } : t);
  saveTodos();
  renderTodos();
  updateDashboard();
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  saveTodos();
  renderTodos();
  updateDashboard();
}

function renderTodos() {
  const container = document.getElementById('todoList');
  if (todos.length === 0) {
    container.innerHTML = '<p style="opacity:0.5; text-align:center;">No tasks yet. Add one above!</p>';
    updateProgress(0);
    return;
  }

  container.innerHTML = todos.map(t => `
    <div class="list-item">
      <div class="todo-item">
        <input type="checkbox" id="todo-${t.id}" ${t.done ? 'checked' : ''} onchange="toggleTodo(${t.id})"/>
        <label for="todo-${t.id}" class="${t.done ? 'done' : ''}">${t.text}</label>
      </div>
      <button class="delete-btn" onclick="deleteTodo(${t.id})">🗑️</button>
    </div>
  `).join('');

  const done = todos.filter(t => t.done).length;
  updateProgress(Math.round((done / todos.length) * 100));
}

function updateProgress(pct) {
  document.getElementById('progressFill').style.width  = pct + '%';
  document.getElementById('progressText').textContent  = pct + '%';
}

// -------- INIT (runs when page loads) --------
renderClients();
renderDeadlines();
renderTodos();
updateDashboard();
updateChart();