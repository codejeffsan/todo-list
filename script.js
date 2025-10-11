function loadTasks() {
  const raw = JSON.parse(localStorage.getItem("tasks")) || [];
  // Support old format (array of strings) and new format (array of {text,done})
  const items = raw.map(item => {
    if (typeof item === 'string') return { text: item, done: false };
    if (item && typeof item === 'object' && 'text' in item) return { text: item.text, done: !!item.done };
    return null;
  }).filter(Boolean);

  items.forEach(({text, done}) => {
    createTaskElement(text, done);
  });
}

function createTaskElement(taskText, done = false) {
  const li = document.createElement("li");
  // Create a checkbox for completion state (better UX/accessibility)
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = done;

  const span = document.createElement("span");
  span.textContent = taskText;
  // Use a class to represent completion state for easier saving
  if (done) span.classList.add('done');
  // ensure visual state is correct when creating from saved data
  span.style.textDecoration = span.classList.contains('done') ? 'line-through' : 'none';

  // Toggle done state when checkbox is changed
  checkbox.onchange = function () {
    const isDone = checkbox.checked;
    span.classList.toggle('done', isDone);
    span.style.textDecoration = isDone ? 'line-through' : 'none';
    saveTasks();
  };

  // Allow clicking the text to toggle the checkbox (improves hit area)
  span.onclick = function () {
    checkbox.checked = !checkbox.checked;
    checkbox.onchange();
  };

  const removeBtn = document.createElement("button");
  removeBtn.textContent = "🗑️";
  removeBtn.style.marginLeft = "10px";
  removeBtn.onclick = function () {
    li.remove();
    saveTasks();
  };

  li.appendChild(checkbox);
  li.appendChild(span);
  li.appendChild(removeBtn);
  document.getElementById("taskList").appendChild(li);
  // Update clear button state whenever tasks change
  updateClearButtonState();
}

function addTask() {
  const input = document.getElementById("taskInput");
  const taskText = input.value.trim();

  if (taskText === "") return;

  createTaskElement(taskText, false);
  saveTasks();
  input.value = "";

}

// Initialize page: load tasks and attach button listeners so they work
// even when there are no tasks yet.
window.onload = function () {
  loadTasks();
  // ensure clear button reflects loaded tasks
  updateClearButtonState();

  const toggleBtn = document.getElementById("toggleMode");
  if (toggleBtn) {
    toggleBtn.onclick = function () {
      document.body.classList.toggle("dark-mode");
    };
  }

  const clearBtn = document.getElementById("clearTasks");
  if (clearBtn) {
    clearBtn.onclick = function () {
      if (!confirm('Tem certeza que deseja remover todas as tarefas? Essa ação não pode ser desfeita.')) return;
      document.getElementById("taskList").innerHTML = "";
      localStorage.removeItem("tasks");
      updateClearButtonState();
    };
  }
};

function saveTasks() {
  const tasks = [];
  document.querySelectorAll("#taskList li").forEach(li => {
    // Each li contains a <span> (task text) and a remove button.
    // Save only the text inside the span to avoid saving the remove emoji.
    const span = li.querySelector('span');
    if (span) tasks.push(span.textContent);
  });
  // New format: save objects with text and done state
  const objects = tasks.map((text, i) => {
    // Find corresponding li to check done state
    const li = document.querySelectorAll('#taskList li')[i];
    const span = li ? li.querySelector('span') : null;
    const done = span ? span.classList.contains('done') : false;
    return { text, done };
  });
  localStorage.setItem("tasks", JSON.stringify(objects));
  // keep clear button state in sync after saving
  updateClearButtonState();
}

function updateClearButtonState() {
  const clearBtn = document.getElementById("clearTasks");
  if (!clearBtn) return;
  const hasTasks = document.querySelectorAll('#taskList li').length > 0;
  clearBtn.disabled = !hasTasks;
}