import './style.css';

interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

const API_URL = '/api/todos';

const todoList = document.getElementById('todo-list') as HTMLUListElement;
const todoForm = document.getElementById('todo-form') as HTMLFormElement;
const todoInput = document.getElementById('todo-input') as HTMLInputElement;
const loadingEl = document.getElementById('loading') as HTMLDivElement;
const errorEl = document.getElementById('error') as HTMLDivElement;

const fetchTodos = async () => {
  setLoading(true);
  setError(null);
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error('Failed to fetch todos');
    const todos: Todo[] = await res.json();
    renderTodos(todos);
  } catch (err) {
    console.error(err);
    setError('Could not load todos. Is the server running?');
  } finally {
    setLoading(false);
  }
};

const renderTodos = (todos: Todo[]) => {
  todoList.innerHTML = '';
  todos.forEach(todo => {
    const li = document.createElement('li');
    li.className = `flex items-center justify-between p-2 rounded border ${todo.completed ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-200'}`;

    const leftDiv = document.createElement('div');
    leftDiv.className = 'flex items-center gap-2';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.completed;
    checkbox.className = 'w-5 h-5 text-blue-600 rounded focus:ring-blue-500 cursor-pointer';
    checkbox.ariaLabel = `Mark ${todo.text} as ${todo.completed ? 'incomplete' : 'complete'}`;
    checkbox.onchange = () => toggleTodo(todo.id);

    const span = document.createElement('span');
    span.textContent = todo.text;
    span.className = todo.completed ? 'line-through text-gray-500' : 'text-gray-800';

    leftDiv.appendChild(checkbox);
    leftDiv.appendChild(span);

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.className = 'text-red-500 hover:text-red-700 text-sm focus:outline-none focus:underline';
    deleteBtn.onclick = () => deleteTodo(todo.id);
    deleteBtn.ariaLabel = `Delete ${todo.text}`;

    li.appendChild(leftDiv);
    li.appendChild(deleteBtn);
    todoList.appendChild(li);
  });
};

const addTodo = async (text: string) => {
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error('Failed to add todo');
    await fetchTodos();
    todoInput.value = '';
  } catch (err) {
    console.error(err);
    setError('Failed to add todo.');
  }
};

const toggleTodo = async (id: string) => {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PATCH',
    });
    if (!res.ok) throw new Error('Failed to update todo');
    await fetchTodos();
  } catch (err) {
    console.error(err);
    setError('Failed to update todo.');
  }
};

const deleteTodo = async (id: string) => {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete todo');
    await fetchTodos();
  } catch (err) {
    console.error(err);
    setError('Failed to delete todo.');
  }
};

const setLoading = (isLoading: boolean) => {
  if (loadingEl) loadingEl.style.display = isLoading ? 'block' : 'none';
};

const setError = (msg: string | null) => {
  if (errorEl) {
    errorEl.textContent = msg || '';
    errorEl.style.display = msg ? 'block' : 'none';
  }
};

todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (text) {
    addTodo(text);
  }
});

// Initial fetch
fetchTodos();
