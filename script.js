/* ════════════════════════════════════
   TOPIC: DOM Manipulation + setTimeout
   FILE:  01_toast.js
   DESC:  Toast notification system
════════════════════════════════════ */

/**
 * Shows a temporary toast notification at the bottom-right of the screen.
 * Concepts: DOM createElement, appendChild, setTimeout, style transitions
 * @param {string} msg - Message to display
 */
function toast(msg) {
  const toastContainer = document.getElementById('toastContainer');
  const t = document.createElement('div');  // DOM: create element dynamically
  t.className = 'toast';
  t.textContent = msg;
  toastContainer.appendChild(t);            // DOM: append to container

  // Auto-remove after 3 seconds using setTimeout
  setTimeout(() => {
    t.style.opacity = '0';
    t.style.transform = 'translateX(20px)';
    t.style.transition = 'all 0.3s ease';
    setTimeout(() => t.remove(), 300);      // Nested setTimeout for fade-out delay
  }, 3000);
}
/* ════════════════════════════════════
   TOPIC: Date Object + String Methods
   FILE:  02_greeting.js
   DESC:  Time-based greeting using Date
════════════════════════════════════ */

/**
 * Sets a greeting message based on the current hour of the day.
 * Concepts: new Date(), getHours(), string manipulation, classList, CSS animation reset
 * @param {string} firstName - First name to greet
 */
function setGreeting(firstName) {
  const hour = new Date().getHours();  // Date object: get current hour (0-23)

  // Conditional greeting based on time of day
  let phrase = 'Good morning';
  if (hour >= 12 && hour < 17)       phrase = 'Good afternoon';
  else if (hour >= 17 && hour < 21)  phrase = 'Good evening';
  else if (hour >= 21 || hour < 5)   phrase = 'Burning midnight oil';

  const gl = document.getElementById('greetingLine');
  gl.textContent = `${phrase}, ${firstName}!`;  // Template literal

  // CSS animation restart trick: remove class → force reflow → re-add
  gl.classList.remove('show');
  void gl.offsetWidth;   // Forces browser reflow (trick to restart CSS animation)
  gl.classList.add('show');
}
/* ════════════════════════════════════
   TOPIC: localStorage + Linear Search + Array Methods
   FILE:  03_auth.js
   DESC:  User registration, login, logout
════════════════════════════════════ */

// ── State ──────────────────────────────────────────────────────────────────
// localStorage.getItem returns a string (or null); JSON.parse converts it back to array
let users = JSON.parse(localStorage.getItem('users')) || [];  // Nullish fallback
let currentUser = null;

// ── Linear Search ──────────────────────────────────────────────────────────
/**
 * Searches for a user by username + password using linear search (O(n)).
 * Concepts: for loop, object property comparison, early return
 * @param {string} username
 * @param {string} password
 * @returns {Object|null} matched user object or null
 */
function linearSearchUser(username, password) {
  for (let i = 0; i < users.length; i++) {
    if (users[i].username === username && users[i].password === password) {
      return users[i];  // Found — return immediately
    }
  }
  return null;  // Not found
}

// ── Landing Page Transitions ───────────────────────────────────────────────
/**
 * Animates the landing page out then shows the login page.
 * Concepts: classList, setTimeout for animation timing
 */
function goToLogin() {
  const lp = document.getElementById('landingPage');
  lp.classList.add('exit');
  setTimeout(() => {
    lp.classList.add('hidden');
    document.getElementById('loginPage').classList.remove('hidden');
  }, 450);
}

function goToRegister() {
  const lp = document.getElementById('landingPage');
  lp.classList.add('exit');
  setTimeout(() => {
    lp.classList.add('hidden');
    document.getElementById('registerPage').classList.remove('hidden');
  }, 450);
}

// ── Page Switching Helpers ─────────────────────────────────────────────────
function showRegister() {
  document.getElementById('loginPage').classList.add('hidden');
  const rp = document.getElementById('registerPage');
  rp.classList.remove('hidden');
  // Restart CSS animation
  rp.style.animation = 'none';
  requestAnimationFrame(() => { rp.style.animation = ''; });
}

function backToLogin() {
  document.getElementById('registerPage').classList.add('hidden');
  const lp = document.getElementById('loginPage');
  lp.classList.remove('hidden');
  lp.style.animation = 'none';
  requestAnimationFrame(() => { lp.style.animation = ''; });
}

// ── Register ───────────────────────────────────────────────────────────────
/**
 * Validates inputs, checks for duplicate usernames, and saves a new user.
 * Concepts: Array.find(), localStorage.setItem(), JSON.stringify()
 */
function register() {
  const name     = document.getElementById('regName').value;
  const username = document.getElementById('regUsername').value;
  const password = document.getElementById('regPassword').value;

  if (!name || !username || !password) {
    toast('Fill all fields first!');
    return;
  }

  // Array.find() — returns the first match or undefined
  if (users.find(u => u.username === username)) {
    toast('Username taken — try another.');
    return;
  }

  // Push new user object into the array
  users.push({ name, username, password });

  // Persist to localStorage (must stringify — localStorage only stores strings)
  localStorage.setItem('users', JSON.stringify(users));
  toast('Account created! Now sign in.');
  backToLogin();
}

// ── Login ──────────────────────────────────────────────────────────────────
/**
 * Authenticates a user using linear search and shows the app.
 * Concepts: DOM display toggle, classList, String.split()
 */
function login() {
  const username = document.getElementById('loginUsername').value;
  const password = document.getElementById('loginPassword').value;
  const user = linearSearchUser(username, password);

  if (!user) {
    toast('Wrong credentials. Try again.');
    return;
  }

  currentUser = user;
  document.getElementById('loginPage').classList.add('hidden');

  const appEl = document.getElementById('app');
  appEl.style.display = '';
  appEl.classList.add('visible');

  // String.split() to get first name only
  setGreeting(user.name.split(' ')[0]);
  toast(`Welcome back, ${user.name.split(' ')[0]}!`);
}

// ── Logout ─────────────────────────────────────────────────────────────────
/**
 * Clears session, resets UI back to the landing page.
 * Concepts: querySelectorAll, forEach, toggle, classList
 */
function logout() {
  currentUser = null;

  const appEl = document.getElementById('app');
  appEl.classList.remove('visible');

  // Reset input fields
  document.getElementById('loginUsername').value = '';
  document.getElementById('loginPassword').value = '';

  // Reset nav buttons and views to first tab
  document.querySelectorAll('.nav-btn').forEach((b, i) => b.classList.toggle('active', i === 0));
  document.querySelectorAll('.view').forEach((v, i) => v.classList.toggle('active', i === 0));

  // Show landing page with animation restart
  const lp = document.getElementById('landingPage');
  lp.classList.remove('hidden', 'exit');
  lp.style.animation = 'none';
  requestAnimationFrame(() => { lp.style.animation = ''; });

  toast('Logged out successfully.');
}
/* ════════════════════════════════════
   TOPIC: DOM Traversal + Event-Driven View Switching
   FILE:  04_navigation.js
   DESC:  Single-page view routing
════════════════════════════════════ */

/**
 * Switches the active view panel and nav button.
 * Concepts: querySelectorAll, forEach, classList, conditional function calls
 * @param {string} name - View name ('tasks' | 'analytics' | 'monthly' | 'profile')
 * @param {HTMLElement} btn - The nav button that was clicked
 */
function showView(name, btn) {
  // Deactivate all views and buttons first (reset state)
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  // Activate selected view and button
  document.getElementById('view-' + name).classList.add('active');
  if (btn) btn.classList.add('active');

  // Lazy-load each view's data only when navigated to
  if (name === 'analytics') updateAnalytics();
  if (name === 'profile')   updateProfile();
  if (name === 'monthly')   updateMonthly();
}
/* ════════════════════════════════════
   TOPIC: DSA — Stack, Queue, Sorting, LocalStorage
   FILE:  05_dsa_tasks.js
   DESC:  Core task data structures and operations
════════════════════════════════════ */

// ── Data Structures ────────────────────────────────────────────────────────

/**
 * ARRAY (main task store) — persisted to localStorage
 * All tasks are stored here with: { text, due, priority }
 */
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

/**
 * STACK — used for undo (Last In, First Out)
 * When a task is completed, its card + task object is PUSHED onto this stack.
 * Undo POPS the last completed item and moves it back to active.
 */
let completedStack = [];

/**
 * QUEUE — records tasks in the order they were added (First In, First Out)
 * Could be used for batch processing or ordered export.
 */
let taskQueue = [];

// Edit modal state
let editingTaskIndex = null;
let editingCard      = null;

// ── Sorting ────────────────────────────────────────────────────────────────
/**
 * Sorts the tasks array by due date ascending (earliest first).
 * Concepts: Array.sort(), comparison function, Date timestamps
 */
function sortTasksByDueDate() {
  tasks.sort((a, b) => a.due - b.due);  // Subtracting timestamps = numeric sort
}

// ── Persistence ────────────────────────────────────────────────────────────
/** Saves the tasks array to localStorage */
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// ── Stats & Progress Bar ───────────────────────────────────────────────────
/**
 * Counts cards in each column and updates the topbar counters.
 * Concepts: querySelectorAll.length, textContent, function calls
 */
function updateStats() {
  const a = document.querySelectorAll('#activeTasks .task-card').length;
  const c = document.querySelectorAll('#completedTasks .task-card').length;
  const o = document.querySelectorAll('#overdueTasks .task-card').length;

  document.getElementById('aCount').textContent = a;
  document.getElementById('aTag').textContent   = a;
  document.getElementById('cCount').textContent = c;
  document.getElementById('cTag').textContent   = c;
  document.getElementById('oCount').textContent = o;
  document.getElementById('oTag').textContent   = o;

  updateProgressBar(a, c, o);
}

/**
 * Updates the progress bar width and percentage label.
 * Concepts: Arithmetic, ternary operator, style.width, template literals
 */
function updateProgressBar(a, c, o) {
  const total = a + c + o;
  const pct = total === 0 ? 0 : Math.round((c / total) * 100);
  document.getElementById('progressFill').style.width = pct + '%';
  document.getElementById('progressPct').textContent  = pct + '%';
}

// ── Filter & Search ────────────────────────────────────────────────────────
let currentFilter = 'all';

/**
 * Sets the active priority filter chip.
 * Concepts: querySelectorAll + forEach, classList toggle
 */
function setFilter(filter, btn) {
  currentFilter = filter;
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  applyFilters();
}

/**
 * Filters visible task cards by search text AND priority.
 * Concepts: dataset, String.includes(), toLowerCase(), style.display
 */
function applyFilters() {
  const query = document.getElementById('searchInput').value.toLowerCase().trim();
  document.querySelectorAll('#activeTasks .task-card').forEach(card => {
    const name     = card.querySelector('.task-name').textContent.toLowerCase();
    const priority = card.dataset.priority;  // data-priority attribute
    const matchSearch = name.includes(query);
    const matchFilter = currentFilter === 'all' || priority === currentFilter;
    card.style.display = matchSearch && matchFilter ? '' : 'none';
  });
}

// ── Daily Activity Logging ─────────────────────────────────────────────────
/**
 * Increments the count for 'completed' or 'overdue' events for today's date.
 * Concepts: new Date(), nested localStorage objects, dynamic keys
 * @param {'completed'|'overdue'} type
 */
function logDailyActivity(type) {
  const now    = new Date();
  const key    = `${now.getFullYear()}-${now.getMonth()}`;  // e.g. "2025-5"
  const day    = now.getDate();
  const stored = JSON.parse(localStorage.getItem('monthlyActivity')) || {};

  // Initialize nested objects if they don't exist
  if (!stored[key])      stored[key]      = {};
  if (!stored[key][day]) stored[key][day] = { completed: 0, overdue: 0 };

  stored[key][day][type]++;  // Increment the right counter
  localStorage.setItem('monthlyActivity', JSON.stringify(stored));
}

// ── Edit Modal ─────────────────────────────────────────────────────────────
/**
 * Opens the edit modal pre-filled with the task's current values.
 * Concepts: Date formatting, padStart, Array.indexOf()
 */
function showEditModal(taskIdx, card) {
  editingTaskIndex = taskIdx;
  editingCard = card;

  const t = tasks[taskIdx];
  document.getElementById('editTaskName').value = t.text;

  // Convert Unix timestamp to datetime-local string (YYYY-MM-DDTHH:MM)
  const dt  = new Date(t.due);
  const pad = n => String(n).padStart(2, '0');  // Zero-pad: 9 → "09"
  const localStr = `${dt.getFullYear()}-${pad(dt.getMonth()+1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;

  document.getElementById('editTaskDue').value      = localStr;
  document.getElementById('editTaskPriority').value = t.priority;
  document.getElementById('editModal').classList.remove('hidden');
}

/** Closes the edit modal with a fade-out animation */
function hideEditModal() {
  const overlay = document.getElementById('editModal');
  overlay.classList.add('closing');
  setTimeout(() => {
    overlay.classList.add('hidden');
    overlay.classList.remove('closing');
  }, 200);
  editingTaskIndex = null;
  editingCard = null;
}

/**
 * Saves edits back to the tasks array and updates the DOM card in-place.
 * Concepts: DOM in-place update, querySelector on a specific element
 */
function saveEdit() {
  const newName = document.getElementById('editTaskName').value.trim();
  const newDue  = document.getElementById('editTaskDue').value;
  const newPri  = document.getElementById('editTaskPriority').value;

  if (!newName || !newDue) { toast('Please fill in all fields.'); return; }

  // Mutate the task object in the array
  tasks[editingTaskIndex].text     = newName;
  tasks[editingTaskIndex].due      = new Date(newDue).getTime();  // Store as timestamp
  tasks[editingTaskIndex].priority = newPri;
  saveTasks();

  // Update the card DOM node directly (no full re-render)
  const card = editingCard;
  card.className         = `task-card p-${newPri}`;
  card.dataset.priority  = newPri;
  card.querySelector('.task-name').textContent     = newName;
  card.querySelector('.priority-tag').textContent  = newPri.charAt(0).toUpperCase() + newPri.slice(1);

  const dueDate = new Date(tasks[editingTaskIndex].due).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  });
  card.querySelector('.task-due').textContent = dueDate;

  hideEditModal();
  toast(`"${newName}" updated! ✏`);
}

// ── Create Task Card (DOM Builder) ─────────────────────────────────────────
/**
 * Creates and appends a task card to the Active column.
 * Concepts: createElement, innerHTML, dataset, setInterval, closures
 * @param {Object} t - Task object { text, due, priority }
 */
function createCard(t) {
  const card             = document.createElement('div');
  card.className         = `task-card p-${t.priority}`;
  card.dataset.priority  = t.priority;

  const tagText = t.priority.charAt(0).toUpperCase() + t.priority.slice(1);
  const dueDate = new Date(t.due).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  card.innerHTML = `
    <div class="task-top">
      <div class="task-name">${t.text}</div>
      <span class="priority-tag">${tagText}</span>
    </div>
    <div class="task-due">${dueDate}</div>
  `;

  // Build button row
  const btnRow = document.createElement('div');
  btnRow.className = 'card-btns';

  const completeBtn        = document.createElement('button');
  completeBtn.className    = 'complete-btn';
  completeBtn.textContent  = 'Mark complete';

  const editBtn        = document.createElement('button');
  editBtn.className    = 'edit-btn';
  editBtn.textContent  = '✏ Edit';
  editBtn.onclick = () => {
    const idx = tasks.indexOf(t);  // Re-find index in case array shifted
    if (idx !== -1) showEditModal(idx, card);
  };

  btnRow.appendChild(completeBtn);
  btnRow.appendChild(editBtn);
  card.appendChild(btnRow);

  const activeTasks = document.getElementById('activeTasks');
  activeTasks.querySelector('.empty-state')?.remove();  // Optional chaining
  activeTasks.appendChild(card);

  // ── setInterval: Overdue Watcher ──────────────────────────────────────
  // Checks every 30 seconds if the task has passed its due date
  const interval = setInterval(() => {
    if (Date.now() > t.due && card.parentElement === activeTasks) {
      clearInterval(interval);
      btnRow.remove();

      const badge       = document.createElement('div');
      badge.className   = 'overdue-badge';
      badge.textContent = 'Overdue';
      card.appendChild(badge);

      const overdueTasks = document.getElementById('overdueTasks');
      overdueTasks.querySelector('.empty-state')?.remove();
      overdueTasks.appendChild(card);

      logDailyActivity('overdue');
      updateStats();
      toast(`"${t.text}" is overdue!`);
    }
  }, 30000);

  // ── STACK PUSH: Complete button ───────────────────────────────────────
  completeBtn.onclick = () => {
    clearInterval(interval);
    completedStack.push({ card, task: t });  // PUSH onto stack
    btnRow.remove();

    const completedTasks = document.getElementById('completedTasks');
    completedTasks.querySelector('.empty-state')?.remove();
    completedTasks.appendChild(card);

    logDailyActivity('completed');
    updateStats();
    toast('Task completed! 🎉');
  };
}

// ── Add Task ───────────────────────────────────────────────────────────────
/**
 * Reads form inputs, creates a task object, adds it to the array, then re-renders.
 * Concepts: new Date().getTime() (timestamp), Array.push(), forEach re-render
 */
function addTask() {
  const taskInput     = document.getElementById('taskInput');
  const timeInput     = document.getElementById('timeInput');
  const priorityInput = document.getElementById('priorityInput');

  if (!taskInput.value || !timeInput.value) {
    toast('Fill in the task name and due date.');
    return;
  }

  const obj = {
    text:     taskInput.value,
    due:      new Date(timeInput.value).getTime(),  // Convert to Unix timestamp (ms)
    priority: priorityInput.value
  };

  tasks.push(obj);       // Array push
  taskQueue.push(obj);   // Queue enqueue
  sortTasksByDueDate();  // Re-sort after insert
  saveTasks();

  createCard(obj);

  updateStats();
  applyFilters();

  taskInput.value = '';
  timeInput.value = '';
  toast(`"${obj.text}" added!`);
}

// ── Undo Task (Stack POP) ──────────────────────────────────────────────────
/**
 * Pops the last completed task off the stack and moves it back to active.
 * Concepts: Stack POP (Array.pop()), re-attaching DOM nodes
 */
function undoTask() {
  const item = completedStack.pop();  // STACK POP — removes last element
  if (!item) { toast('Nothing to undo!'); return; }

  const activeTasks = document.getElementById('activeTasks');
  activeTasks.querySelector('.empty-state')?.remove();
  item.card.querySelector('.overdue-badge')?.remove();

  // Rebuild button row (was removed when task was completed)
  const btnRow = document.createElement('div');
  btnRow.className = 'card-btns';

  const completeBtn       = document.createElement('button');
  completeBtn.className   = 'complete-btn';
  completeBtn.textContent = 'Mark complete';

  const editBtn       = document.createElement('button');
  editBtn.className   = 'edit-btn';
  editBtn.textContent = '✏ Edit';
  editBtn.onclick = () => {
    const idx = tasks.indexOf(item.task);
    if (idx !== -1) showEditModal(idx, item.card);
  };

  btnRow.appendChild(completeBtn);
  btnRow.appendChild(editBtn);
  item.card.appendChild(btnRow);
  activeTasks.appendChild(item.card);

  // Re-start overdue watcher for restored task
  const interval = setInterval(() => {
    if (Date.now() > item.task.due && item.card.parentElement === activeTasks) {
      clearInterval(interval);
      btnRow.remove();

      const badge       = document.createElement('div');
      badge.className   = 'overdue-badge';
      badge.textContent = 'Overdue';
      item.card.appendChild(badge);

      const overdueTasks = document.getElementById('overdueTasks');
      overdueTasks.querySelector('.empty-state')?.remove();
      overdueTasks.appendChild(item.card);

      logDailyActivity('overdue');
      updateStats();
      toast(`"${item.task.text}" is overdue!`);
    }
  }, 30000);

  completeBtn.onclick = () => {
    clearInterval(interval);
    completedStack.push({ card: item.card, task: item.task });
    btnRow.remove();

    const completedTasks = document.getElementById('completedTasks');
    completedTasks.querySelector('.empty-state')?.remove();
    completedTasks.appendChild(item.card);

    logDailyActivity('completed');
    updateStats();
    toast('Task completed! 🎉');
  };

  updateStats();
  toast('Task moved back to active.');
}

// ── Clear All ──────────────────────────────────────────────────────────────
function showClearModal() { document.getElementById('clearModal').classList.remove('hidden'); }

function hideClearModal() {
  const clearModal = document.getElementById('clearModal');
  clearModal.classList.add('closing');
  setTimeout(() => {
    clearModal.classList.add('hidden');
    clearModal.classList.remove('closing');
  }, 200);
}

/**
 * Wipes all task data from memory and localStorage.
 * Concepts: Resetting arrays, localStorage.removeItem(), innerHTML reset
 */
function clearAll() {
  tasks = [];
  completedStack = [];
  taskQueue = [];
  localStorage.removeItem('tasks');

  document.getElementById('activeTasks').innerHTML    = '<div class="empty-state"><p>No active tasks.<br>Add one above!</p></div>';
  document.getElementById('completedTasks').innerHTML = '<div class="empty-state"><p>Complete tasks<br>to see them here.</p></div>';
  document.getElementById('overdueTasks').innerHTML   = '<div class="empty-state"><p>Nothing overdue.<br>You\'re crushing it.</p></div>';

  updateStats();
  hideClearModal();
  toast('All tasks cleared.');
}
/* ════════════════════════════════════
   TOPIC: Data Aggregation + SVG Ring Chart
   FILE:  06_analytics.js
   DESC:  Analytics view — stats, ring chart, bar breakdown
════════════════════════════════════ */

/**
 * Calculates and renders all analytics: stat cards, ring chart, bar breakdown.
 * Concepts: Math.round(), Math.PI, SVG stroke-dashoffset animation, querySelectorAll.length
 */
function updateAnalytics() {
  // ── Count cards in each DOM column ──────────────────────────────────────
  const a     = document.querySelectorAll('#activeTasks .task-card').length;
  const c     = document.querySelectorAll('#completedTasks .task-card').length;
  const o     = document.querySelectorAll('#overdueTasks .task-card').length;
  const total = a + c + o;

  // Completion percentage — guard against division by zero
  const pct = total === 0 ? 0 : Math.round((c / total) * 100);

  // ── Stat cards ───────────────────────────────────────────────────────────
  document.getElementById('sTotalTasks').textContent = total;
  document.getElementById('sCompleted').textContent  = c;
  document.getElementById('sOverdue').textContent    = o;
  document.getElementById('sActive').textContent     = a;

  // ── SVG Ring Chart ───────────────────────────────────────────────────────
  // The ring is drawn by animating strokeDashoffset on a <circle> element.
  // circumference = 2 * π * r  (full circle length)
  // offset = circumference - (percentage * circumference) → partial fill
  const circumference = 2 * Math.PI * 50;  // r=50 from SVG
  const ringFill = document.getElementById('ringFill');
  ringFill.style.strokeDasharray  = circumference;
  ringFill.style.strokeDashoffset = circumference - (pct / 100) * circumference;
  document.getElementById('ringPct').textContent = pct + '%';

  // ── Bar Breakdown ────────────────────────────────────────────────────────
  // Normalize each bar relative to the largest value (so max bar = 100%)
  const max = Math.max(a, c, o, 1);  // Math.max with fallback of 1 to prevent 0 denominator
  document.getElementById('bdActive').style.width   = (a / max * 100) + '%';
  document.getElementById('bdActiveN').textContent  = a;
  document.getElementById('bdDone').style.width     = (c / max * 100) + '%';
  document.getElementById('bdDoneN').textContent    = c;
  document.getElementById('bdOverdue').style.width  = (o / max * 100) + '%';
  document.getElementById('bdOverdueN').textContent = o;
}
/* ════════════════════════════════════
   TOPIC: Array Filter + String Methods + Dynamic Bars
   FILE:  07_profile.js
   DESC:  Profile view — user info, priority breakdown
════════════════════════════════════ */

/**
 * Populates the profile view with the current user's info and task stats.
 * Concepts: Array.filter(), String.split(), map(), join(), toUpperCase(), slice()
 */
function updateProfile() {
  if (!currentUser) return;

  // ── Avatar initials ──────────────────────────────────────────────────────
  // Split name into words → grab first letter of each → join → uppercase → max 2 chars
  const initials = currentUser.name
    .split(' ')                    // ["John", "Doe"]
    .map(w => w[0])                // ["J", "D"]
    .join('')                      // "JD"
    .toUpperCase()
    .slice(0, 2);

  document.getElementById('profileAvatar').textContent   = initials;
  document.getElementById('profileName').textContent     = currentUser.name;
  document.getElementById('profileUsername').textContent = '@' + currentUser.username;

  // ── Task counts ──────────────────────────────────────────────────────────
  const a = document.querySelectorAll('#activeTasks .task-card').length;
  const c = document.querySelectorAll('#completedTasks .task-card').length;
  const o = document.querySelectorAll('#overdueTasks .task-card').length;

  document.getElementById('pActive').textContent          = a;
  document.getElementById('pDone').textContent            = c;
  document.getElementById('pOverdue').textContent         = o;
  document.getElementById('profileTaskBadge').textContent = (a + c + o) + ' Tasks';

  // ── Priority breakdown bars ──────────────────────────────────────────────
  // Array.filter() to count tasks by priority level
  const high   = tasks.filter(t => t.priority === 'high').length;
  const medium = tasks.filter(t => t.priority === 'medium').length;
  const low    = tasks.filter(t => t.priority === 'low').length;

  // Normalize bars to the largest value (prevents division by zero with fallback 1)
  const maxP = Math.max(high, medium, low, 1);

  document.getElementById('pbHigh').style.width    = (high   / maxP * 100) + '%';
  document.getElementById('pbHighN').textContent   = high;
  document.getElementById('pbMedium').style.width  = (medium / maxP * 100) + '%';
  document.getElementById('pbMediumN').textContent = medium;
  document.getElementById('pbLow').style.width     = (low    / maxP * 100) + '%';
  document.getElementById('pbLowN').textContent    = low;
}
/* ════════════════════════════════════
   TOPIC: SVG Generation + Date Arithmetic + Data Visualization
   FILE:  08_monthly_chart.js
   DESC:  Monthly progress view — line chart, streak dots, productivity score
════════════════════════════════════ */

// ── Ordinal Helper ─────────────────────────────────────────────────────────
/**
 * Converts a number to an ordinal string: 1 → "1st", 2 → "2nd", 3 → "3rd", etc.
 * Concepts: modulo (%), array lookup, short-circuit evaluation
 */
function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

// ── Main Monthly Update ────────────────────────────────────────────────────
/**
 * Calculates all monthly stats and builds the SVG line chart from scratch.
 * Concepts: Date arithmetic, array fill, localStorage, SVG DOM API (createElementNS),
 *           Math functions, requestAnimationFrame, event listeners on SVG elements
 */
function updateMonthly() {
  // ── Date setup ───────────────────────────────────────────────────────────
  const now         = new Date();
  const year        = now.getFullYear();
  const month       = now.getMonth();         // 0-indexed
  const today       = now.getDate();
  const daysInMonth = new Date(year, month + 1, 0).getDate();  // Day 0 of next month = last day of this month
  const monthName   = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });

  document.getElementById('mMonthName').textContent      = now.toLocaleString('en-US', { month: 'long' });
  document.getElementById('chartMonthLabel').textContent = monthName;

  // ── Load stored activity ─────────────────────────────────────────────────
  const stored    = JSON.parse(localStorage.getItem('monthlyActivity')) || {};
  const key       = `${year}-${month}`;
  const monthData = stored[key] || {};

  // Build value arrays indexed 1..daysInMonth (index 0 unused)
  const completed = Array(daysInMonth + 1).fill(0);
  const overdue   = Array(daysInMonth + 1).fill(0);
  for (let d = 1; d <= daysInMonth; d++) {
    completed[d] = (monthData[d] && monthData[d].completed) || 0;
    overdue[d]   = (monthData[d] && monthData[d].overdue)   || 0;
  }

  // ── Aggregate stats ──────────────────────────────────────────────────────
  let totalDone = 0, bestDayCount = 0, bestDayNum = 0, daysActive = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    totalDone += completed[d];
    if (completed[d] > bestDayCount) { bestDayCount = completed[d]; bestDayNum = d; }
    if (completed[d] > 0) daysActive++;
  }
  const avg = daysActive === 0 ? 0 : (totalDone / daysActive).toFixed(1);  // toFixed for decimal

  // Today's live counts from DOM
  const c        = document.querySelectorAll('#completedTasks .task-card').length;
  const a        = document.querySelectorAll('#activeTasks .task-card').length;
  const o        = document.querySelectorAll('#overdueTasks .task-card').length;
  const totalAll = a + c + o;
  const rate     = totalAll === 0 ? 0 : Math.round((c / totalAll) * 100);

  // ── Update insight cards ─────────────────────────────────────────────────
  document.getElementById('mTotal').textContent      = totalAll;
  document.getElementById('mDone').textContent       = c;
  document.getElementById('mBestDay').textContent    = bestDayNum > 0 ? ordinal(bestDayNum) : '—';
  document.getElementById('mBestDaySub').textContent = bestDayNum > 0 ? `${bestDayCount} completed` : 'no data yet';
  document.getElementById('mAvg').textContent        = avg;

  // ══════════════════════════════════════════════════════════════════════════
  // SVG LINE CHART — built entirely via JavaScript SVG DOM API
  // Concepts: createElementNS, setAttribute, coordinate math, gradients, filters
  // ══════════════════════════════════════════════════════════════════════════
  const svg     = document.getElementById('lineChartSvg');
  const tooltip = document.getElementById('lcTooltip');
  const wrap    = document.getElementById('lineChartWrap');
  svg.innerHTML = '';  // Clear previous render

  // Override today's values with live DOM counts
  const doneVals = [], ovrdVals = [];
  for (let d = 1; d <= daysInMonth; d++) {
    doneVals.push(d === today ? c : completed[d]);
    ovrdVals.push(d === today ? o : overdue[d]);
  }

  // ── Chart dimensions ─────────────────────────────────────────────────────
  const ns     = 'http://www.w3.org/2000/svg';  // Required namespace for SVG elements
  const W      = svg.getBoundingClientRect().width || wrap.clientWidth || 600;
  const padL   = 32, padR = 12, padT = 16, padB = 36;
  const chartW = W - padL - padR;
  const chartH = 188;
  svg.setAttribute('viewBox', `0 0 ${W} ${chartH + padT + padB}`);
  svg.setAttribute('height',  chartH + padT + padB);

  const maxVal = Math.max(...doneVals, ...ovrdVals, 1);  // Spread operator for Math.max on array
  const xStep  = chartW / (daysInMonth - 1 || 1);

  // Coordinate helpers — map day/value to pixel position
  function xOf(d) { return padL + (d - 1) * xStep; }
  function yOf(v) { return padT + chartH - (v / maxVal) * chartH; }

  // ── SVG <defs>: Gradients and Glow Filter ────────────────────────────────
  const defs = document.createElementNS(ns, 'defs');

  const gradDone = document.createElementNS(ns, 'linearGradient');
  gradDone.setAttribute('id', 'lcGradDone');
  gradDone.setAttribute('x1', '0'); gradDone.setAttribute('y1', '0');
  gradDone.setAttribute('x2', '0'); gradDone.setAttribute('y2', '1');
  gradDone.innerHTML = `<stop offset="0%" stop-color="#b9ff66" stop-opacity="0.18"/>
                        <stop offset="100%" stop-color="#b9ff66" stop-opacity="0"/>`;
  defs.appendChild(gradDone);

  const gradOvrd = document.createElementNS(ns, 'linearGradient');
  gradOvrd.setAttribute('id', 'lcGradOvrd');
  gradOvrd.setAttribute('x1', '0'); gradOvrd.setAttribute('y1', '0');
  gradOvrd.setAttribute('x2', '0'); gradOvrd.setAttribute('y2', '1');
  gradOvrd.innerHTML = `<stop offset="0%" stop-color="#ff6b6b" stop-opacity="0.14"/>
                        <stop offset="100%" stop-color="#ff6b6b" stop-opacity="0"/>`;
  defs.appendChild(gradOvrd);

  // Glow filter using feGaussianBlur + feMerge
  const filt = document.createElementNS(ns, 'filter');
  filt.setAttribute('id', 'lcGlow');
  filt.setAttribute('x', '-50%'); filt.setAttribute('y', '-50%');
  filt.setAttribute('width', '200%'); filt.setAttribute('height', '200%');
  filt.innerHTML = `<feGaussianBlur stdDeviation="3" result="blur"/>
                    <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>`;
  defs.appendChild(filt);
  svg.appendChild(defs);

  // ── Grid lines and Y-axis labels ─────────────────────────────────────────
  const gridSteps = 4;
  for (let i = 0; i <= gridSteps; i++) {
    const frac = i / gridSteps;
    const y    = padT + chartH - frac * chartH;

    const line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', padL); line.setAttribute('x2', W - padR);
    line.setAttribute('y1', y);    line.setAttribute('y2', y);
    line.setAttribute('stroke', 'rgba(128,128,128,0.15)'); line.setAttribute('stroke-width', '1');
    svg.appendChild(line);

    const lbl = document.createElementNS(ns, 'text');
    lbl.setAttribute('x', padL - 5); lbl.setAttribute('y', y + 4);
    lbl.setAttribute('text-anchor', 'end'); lbl.setAttribute('font-size', '9');
    lbl.setAttribute('fill', 'rgba(128,128,128,0.5)');
    lbl.textContent = Math.round(frac * maxVal);
    svg.appendChild(lbl);
  }

  // ── X-axis day labels ────────────────────────────────────────────────────
  for (let d = 1; d <= daysInMonth; d++) {
    if (d !== 1 && d % 5 !== 0 && d !== today && d !== daysInMonth) continue;  // Only label key days
    const x   = xOf(d);
    const lbl = document.createElementNS(ns, 'text');
    lbl.setAttribute('x', x); lbl.setAttribute('y', padT + chartH + 22);
    lbl.setAttribute('text-anchor', 'middle'); lbl.setAttribute('font-size', '9');
    lbl.setAttribute('fill', d === today ? 'var(--accent)' : 'rgba(128,128,128,0.5)');
    if (d === today) lbl.setAttribute('font-weight', '700');
    lbl.textContent = d;
    svg.appendChild(lbl);
  }

  // ── Axes with arrow tips ─────────────────────────────────────────────────
  const yAxis = document.createElementNS(ns, 'line');
  yAxis.setAttribute('x1', padL); yAxis.setAttribute('x2', padL);
  yAxis.setAttribute('y1', padT - 8); yAxis.setAttribute('y2', padT + chartH + 2);
  yAxis.setAttribute('stroke', 'rgba(128,128,128,0.3)'); yAxis.setAttribute('stroke-width', '1.5');
  svg.appendChild(yAxis);

  const xAxis = document.createElementNS(ns, 'line');
  xAxis.setAttribute('x1', padL - 2); xAxis.setAttribute('x2', W - padR + 8);
  xAxis.setAttribute('y1', padT + chartH); xAxis.setAttribute('y2', padT + chartH);
  xAxis.setAttribute('stroke', 'rgba(128,128,128,0.3)'); xAxis.setAttribute('stroke-width', '1.5');
  svg.appendChild(xAxis);

  const arrowY = document.createElementNS(ns, 'polygon');
  arrowY.setAttribute('points', `${padL-4},${padT-8} ${padL},${padT-16} ${padL+4},${padT-8}`);
  arrowY.setAttribute('fill', 'rgba(128,128,128,0.3)');
  svg.appendChild(arrowY);

  const arrowX = document.createElementNS(ns, 'polygon');
  arrowX.setAttribute('points', `${W-padR+8},${padT+chartH-4} ${W-padR+16},${padT+chartH} ${W-padR+8},${padT+chartH+4}`);
  arrowX.setAttribute('fill', 'rgba(128,128,128,0.3)');
  svg.appendChild(arrowX);

  // ── Path builders ────────────────────────────────────────────────────────
  /**
   * Builds an SVG polyline path string (M x,y L x,y L x,y ...)
   */
  function buildPath(vals) {
    let d = '';
    for (let i = 0; i < daysInMonth; i++) {
      const x = xOf(i + 1), y = yOf(vals[i]);
      d += (i === 0 ? `M ${x},${y}` : ` L ${x},${y}`);
    }
    return d;
  }

  /**
   * Builds an SVG closed area path for gradient fill under the line
   */
  function buildArea(vals) {
    const base = padT + chartH;
    let d = `M ${xOf(1)},${base}`;
    for (let i = 0; i < daysInMonth; i++) d += ` L ${xOf(i+1)},${yOf(vals[i])}`;
    d += ` L ${xOf(daysInMonth)},${base} Z`;
    return d;
  }

  // ── Area fills (behind lines) ────────────────────────────────────────────
  const areaOvrd = document.createElementNS(ns, 'path');
  areaOvrd.setAttribute('d', buildArea(ovrdVals));
  areaOvrd.setAttribute('fill', 'url(#lcGradOvrd)');
  svg.appendChild(areaOvrd);

  // ── Overdue line with draw animation ────────────────────────────────────
  // Technique: set stroke-dasharray = total length, stroke-dashoffset = length → 0
  const lineOvrd = document.createElementNS(ns, 'path');
  lineOvrd.setAttribute('d', buildPath(ovrdVals));
  lineOvrd.setAttribute('fill', 'none');
  lineOvrd.setAttribute('stroke', '#ff6b6b');
  lineOvrd.setAttribute('stroke-width', '2');
  lineOvrd.setAttribute('stroke-linejoin', 'round');
  lineOvrd.setAttribute('stroke-linecap', 'round');
  const lenO = lineOvrd.getTotalLength ? lineOvrd.getTotalLength() : 9999;
  lineOvrd.setAttribute('stroke-dasharray', lenO);
  lineOvrd.setAttribute('stroke-dashoffset', lenO);
  lineOvrd.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(0.16,1,0.3,1) 0.1s';
  svg.appendChild(lineOvrd);

  const areaDone = document.createElementNS(ns, 'path');
  areaDone.setAttribute('d', buildArea(doneVals));
  areaDone.setAttribute('fill', 'url(#lcGradDone)');
  svg.appendChild(areaDone);

  // ── Done line with draw animation ────────────────────────────────────────
  const lineDone = document.createElementNS(ns, 'path');
  lineDone.setAttribute('d', buildPath(doneVals));
  lineDone.setAttribute('fill', 'none');
  lineDone.setAttribute('stroke', 'var(--accent)');
  lineDone.setAttribute('stroke-width', '2.5');
  lineDone.setAttribute('stroke-linejoin', 'round');
  lineDone.setAttribute('stroke-linecap', 'round');
  const lenD = lineDone.getTotalLength ? lineDone.getTotalLength() : 9999;
  lineDone.setAttribute('stroke-dasharray', lenD);
  lineDone.setAttribute('stroke-dashoffset', lenD);
  lineDone.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(0.16,1,0.3,1)';
  svg.appendChild(lineDone);

  // ── Data point dots ──────────────────────────────────────────────────────
  for (let d = 1; d <= daysInMonth; d++) {
    const dv = doneVals[d-1], ov = ovrdVals[d-1];
    const isT = d === today, isFut = d > today;

    if (dv > 0 || isT) {
      const dot = document.createElementNS(ns, 'circle');
      dot.setAttribute('cx', xOf(d)); dot.setAttribute('cy', yOf(dv));
      dot.setAttribute('r',  isT ? 5 : 3.5);
      dot.setAttribute('fill',         isT ? 'var(--accent)' : 'var(--bg)');
      dot.setAttribute('stroke',       'var(--accent)');
      dot.setAttribute('stroke-width', isT ? '2' : '1.8');
      dot.setAttribute('opacity',      isFut ? '0.25' : '1');
      if (isT) dot.setAttribute('filter', 'url(#lcGlow)');
      svg.appendChild(dot);
    }
    if (ov > 0) {
      const dot = document.createElementNS(ns, 'circle');
      dot.setAttribute('cx', xOf(d)); dot.setAttribute('cy', yOf(ov));
      dot.setAttribute('r',  3.5);
      dot.setAttribute('fill',         'var(--bg)');
      dot.setAttribute('stroke',       '#ff6b6b');
      dot.setAttribute('stroke-width', '1.8');
      dot.setAttribute('opacity',      isFut ? '0.25' : '1');
      svg.appendChild(dot);
    }
  }

  // ── Invisible hit areas for tooltip hover ────────────────────────────────
  // Transparent <rect> elements over each day column to capture mouse events
  for (let d = 1; d <= daysInMonth; d++) {
    const dv = doneVals[d-1], ov = ovrdVals[d-1];
    const hit = document.createElementNS(ns, 'rect');
    const hw  = Math.max(xStep, 10);
    hit.setAttribute('x',      xOf(d) - hw/2);
    hit.setAttribute('y',      padT);
    hit.setAttribute('width',  hw);
    hit.setAttribute('height', chartH + padB);
    hit.setAttribute('fill',   'transparent');
    hit.style.cursor = 'crosshair';

    hit.addEventListener('mouseenter', (e) => {
      tooltip.innerHTML = `<strong>${ordinal(d)}</strong><span class="tt-done">✔ ${dv} completed</span><br><span class="tt-overdue">⚠ ${ov} overdue</span>`;
      const evX = e.clientX - wrap.getBoundingClientRect().left;
      tooltip.style.left    = evX + 'px';
      tooltip.style.top     = '4px';
      tooltip.style.opacity = '1';
    });
    hit.addEventListener('mouseleave', () => { tooltip.style.opacity = '0'; });
    svg.appendChild(hit);
  }

  // ── Trigger draw animations via requestAnimationFrame ───────────────────
  // Setting dashoffset in rAF ensures the browser has painted the initial state first
  requestAnimationFrame(() => {
    lineDone.style.strokeDashoffset = '0';
    lineOvrd.style.strokeDashoffset = '0';
  });

  // ══════════════════════════════════════════════════════════════════════════
  // STREAK DOTS — last 14 days
  // ══════════════════════════════════════════════════════════════════════════
  const streakWrap = document.getElementById('streakDots');
  streakWrap.innerHTML = '';
  let streakCount = 0;

  // Count backwards from today until a day with no completions
  for (let d = today; d >= Math.max(1, today - 13); d--) {
    const doneCnt = d === today ? c : (completed[d] || 0);
    if (doneCnt > 0) streakCount++;
    else if (d < today) break;  // Streak broken
  }

  // Render dot for each of the last 14 days
  for (let d = Math.max(1, today - 13); d <= Math.min(daysInMonth, today); d++) {
    const doneCnt = d === today ? c : (completed[d] || 0);
    const dot     = document.createElement('div');
    dot.className = 'streak-dot' + (d === today ? ' today' : doneCnt > 0 ? ' active' : ' missed');
    dot.textContent = d;
    streakWrap.appendChild(dot);
  }
  document.getElementById('streakCount').textContent = streakCount;

  // ══════════════════════════════════════════════════════════════════════════
  // PRODUCTIVITY SCORE — weighted formula
  // Concepts: Math.min, Math.round, SVG circle stroke animation
  // ══════════════════════════════════════════════════════════════════════════
  const consistency = today === 0 ? 0 : Math.min(daysActive / today, 1);  // Clamp to max 1
  const avgScore    = Math.min(avg / 5, 1);
  // Weighted score: 50% completion rate + 30% consistency + 20% avg tasks/day
  const score       = Math.round(rate * 0.5 + consistency * 100 * 0.3 + avgScore * 100 * 0.2);

  const circumference = 2 * Math.PI * 36;  // r=36 from score circle SVG
  const sf = document.getElementById('scoreFill');
  sf.style.strokeDasharray  = circumference;
  sf.style.strokeDashoffset = circumference - (score / 100) * circumference;

  // Color changes based on score: green (good) / yellow (ok) / red (needs work)
  const scoreColor = score >= 70 ? 'var(--accent)' : score >= 40 ? 'var(--accent4)' : 'var(--accent2)';
  sf.style.stroke = scoreColor;

  document.getElementById('scoreNum').style.color = scoreColor;
  document.getElementById('scoreNum').textContent  = score;
  document.getElementById('sdRate').textContent    = rate + '%';
  document.getElementById('sdDays').textContent    = daysActive;
  document.getElementById('sdBest').textContent    = bestDayNum > 0 ? `${ordinal(bestDayNum)} (${bestDayCount})` : '—';
  document.getElementById('sdAvg').textContent     = avg;
}
/* ════════════════════════════════════
   TOPIC: Event Listeners + Theme Toggle + App Init
   FILE:  09_misc_init.js
   DESC:  Keyboard events, theme, modal close, app boot
════════════════════════════════════ */

// ── Theme Toggle ──────────────────────────────────────────────────────────
/**
 * Toggles light/dark mode by adding/removing a class on <body>.
 * Concepts: classList.toggle() — adds if absent, removes if present
 */
function toggleMode() {
  document.body.classList.toggle('light');
}

// ── Keyboard Shortcut ─────────────────────────────────────────────────────
/**
 * Allows pressing Enter in the task input to add a task.
 * Concepts: addEventListener on document, event.key, document.activeElement
 */
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && document.activeElement === document.getElementById('taskInput')) {
    addTask();
  }
});

// ── Modal: Close on Backdrop Click ────────────────────────────────────────
/**
 * Closes each modal when the user clicks the dark overlay (outside the modal box).
 * Concepts: e.target vs e.currentTarget — e.target is the actual clicked element
 */
document.getElementById('editModal').addEventListener('click', function(e) {
  if (e.target === this) hideEditModal();   // Only close if the overlay itself was clicked
});

document.getElementById('clearModal').addEventListener('click', function(e) {
  if (e.target === this) hideClearModal();
});

// ── App Initialisation ────────────────────────────────────────────────────
/**
 * Runs on page load: sorts persisted tasks, renders all cards, updates stats.
 * Concepts: Array.sort(), Array.forEach(), calling multiple setup functions
 *
 * Execution order matters:
 *   1. sortTasksByDueDate() — orders the array
 *   2. tasks.forEach(createCard) — renders each task into the DOM
 *   3. updateStats() — refreshes the counters and progress bar
 */
sortTasksByDueDate();
tasks.forEach(createCard);
updateStats();