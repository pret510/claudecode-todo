'use strict';

// --- 状態管理 ---
let todos = [];
let currentFilter = 'all';

const STORAGE_KEY = 'claudecode-todos';

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    todos = raw ? JSON.parse(raw) : [];
  } catch {
    todos = [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// --- CRUD ---
function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return false;
  todos.unshift({ id: Date.now(), text: trimmed, completed: false });
  saveTodos();
  return true;
}

function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
  }
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  saveTodos();
}

function clearCompleted() {
  todos = todos.filter(t => !t.completed);
  saveTodos();
}

// --- フィルタ ---
function getFilteredTodos() {
  switch (currentFilter) {
    case 'active':    return todos.filter(t => !t.completed);
    case 'completed': return todos.filter(t => t.completed);
    default:          return todos;
  }
}

// --- DOM ---
const todoInput  = document.getElementById('todoInput');
const addBtn     = document.getElementById('addBtn');
const todoList   = document.getElementById('todoList');
const itemCount  = document.getElementById('itemCount');
const clearBtn   = document.getElementById('clearCompleted');
const filterBtns = document.querySelectorAll('.filter-btn');
const dateEl     = document.getElementById('currentDate');

function renderTodos() {
  const filtered = getFilteredTodos();
  todoList.innerHTML = '';

  if (filtered.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    const messages = {
      all:       { icon: '📋', text: 'タスクがありません' },
      active:    { icon: '✅', text: '未完了のタスクはありません' },
      completed: { icon: '🎉', text: '完了済みのタスクはありません' },
    };
    const { icon, text } = messages[currentFilter];
    empty.innerHTML = `<span class="icon">${icon}</span>${text}`;
    todoList.appendChild(empty);
  } else {
    filtered.forEach(todo => {
      const li = document.createElement('li');
      li.className = 'todo-item' + (todo.completed ? ' completed' : '');
      li.dataset.id = todo.id;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = todo.completed;
      checkbox.setAttribute('aria-label', `完了: ${todo.text}`);

      const span = document.createElement('span');
      span.className = 'todo-text';
      span.textContent = todo.text;

      const delBtn = document.createElement('button');
      delBtn.className = 'delete-btn';
      delBtn.textContent = '×';
      delBtn.setAttribute('aria-label', `削除: ${todo.text}`);

      li.appendChild(checkbox);
      li.appendChild(span);
      li.appendChild(delBtn);
      todoList.appendChild(li);
    });
  }

  updateFooter();
}

function updateFooter() {
  const active = todos.filter(t => !t.completed).length;
  itemCount.textContent = `${active}件の未完了タスク`;
  clearBtn.style.visibility = todos.some(t => t.completed) ? 'visible' : 'hidden';
}

// --- イベント ---
function handleAdd() {
  if (addTodo(todoInput.value)) {
    todoInput.value = '';
    currentFilter = 'all';
    updateFilterButtons();
    renderTodos();
    todoInput.focus();
  }
}

todoInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') handleAdd();
});

addBtn.addEventListener('click', handleAdd);

todoList.addEventListener('change', e => {
  if (e.target.type === 'checkbox') {
    const id = Number(e.target.closest('.todo-item').dataset.id);
    toggleTodo(id);
    renderTodos();
  }
});

todoList.addEventListener('click', e => {
  if (e.target.classList.contains('delete-btn')) {
    const id = Number(e.target.closest('.todo-item').dataset.id);
    deleteTodo(id);
    renderTodos();
  }
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    updateFilterButtons();
    renderTodos();
  });
});

function updateFilterButtons() {
  filterBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === currentFilter);
  });
}

clearBtn.addEventListener('click', () => {
  clearCompleted();
  renderTodos();
});

// --- 日付表示 ---
function renderDate() {
  const now = new Date();
  const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
  dateEl.textContent = now.toLocaleDateString('ja-JP', options);
}

// --- 初期化 ---
loadTodos();
renderDate();
renderTodos();
