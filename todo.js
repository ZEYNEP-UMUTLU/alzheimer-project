const TODO_KEY = 'alz_todos_v1';
function loadTodos() {
  const stored = localStorage.getItem(TODO_KEY);
  return stored ? JSON.parse(stored) : [];
}
function saveTodos(list) {
  localStorage.setItem(TODO_KEY, JSON.stringify(list));
}

function renderTodos() {
  const list = loadTodos();
  const el = document.getElementById('todo-list');
  if(!el) return;
  el.innerHTML = '';
  list.forEach((t, i) => {
    const li = document.createElement('li');
    li.className = 'list-group-item d-flex justify-content-between align-items-center';
    li.innerHTML = `<span>${t}</span>
      <div>
        <button class="btn btn-sm btn-outline-danger me-1" data-i="${i}">Sil</button>
      </div>`;
    el.appendChild(li);
  });
  el.querySelectorAll('button[data-i]').forEach(b=>{
    b.onclick = () => {
      const i = parseInt(b.dataset.i);
      const arr = loadTodos();
      arr.splice(i,1);
      saveTodos(arr);
      renderTodos();
    };
  });
}

window.addEventListener('DOMContentLoaded', () => {
  renderTodos();
  const add = document.getElementById('todo-add');
  const input = document.getElementById('todo-input');
  if(add && input){
    add.onclick = () => {
      const v = input.value.trim();
      if(!v) return;
      const arr = loadTodos();
      arr.push(v);
      saveTodos(arr);
      input.value = '';
      renderTodos();
    };
  }
});
