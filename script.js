/* Ver. 1.4 */
/* ---------------------------
   TASK TRACKER APP
---------------------------- */

const STORAGE_KEY = "taskTrackerTasks";
let editingId = null;

const DEFAULT_TASKS = [
  {
    task: "Design homepage layout",
    in_progress: false,
    completed: false,
    dev: "",
    tags: ["Design"]
  },
  {
    task: "Write CSS styles",
    in_progress: true,
    completed: false,
    dev: "Alice",
    tags: ["Dev"]
  },
  {
    task: "Deploy to server",
    in_progress: true,
    completed: true,
    dev: "Bob",
    tags: ["Dev", "Ops"]
  }
];

/* ---------------------------
   INITIALIZATION
---------------------------- */

tasks = loadTasks();
renderTasks();
initCsvPanel();

/* ---------------------------
   STORAGE
---------------------------- */

function loadTasks() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        return parsed.map(ensureTaskShape);
      }
    }
  } catch (err) {
    console.error("Failed to load tasks from localStorage", err);
  }
  return DEFAULT_TASKS.map(ensureTaskShape);
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.error("Failed to save tasks to localStorage", err);
  }
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function ensureTaskShape(task) {
  return {
    id: task.id || generateId(),
    task: task.task || "",
    in_progress: !!task.in_progress,
    completed: !!task.completed,
    dev: task.dev || "",
    tags: Array.isArray(task.tags)
      ? task.tags.filter(t => t)
      : parseTagsInput(task.tags)
  };
}

/* ---------------------------
   RENDERING
---------------------------- */

function renderTasks() {
  const todoList = document.getElementById("todo-list");
  const inprogressList = document.getElementById("inprogress-list");
  const completedList = document.getElementById("completed-list");

  todoList.innerHTML = "";
  inprogressList.innerHTML = "";
  completedList.innerHTML = "";

  let todoCount = 0;
  let inprogressCount = 0;
  let completedCount = 0;

  tasks.forEach(task => {
    const el = createTaskElement(task);

    if (!task.in_progress && !task.completed) {
      todoList.appendChild(el);
      todoCount++;
    } else if (task.in_progress && !task.completed) {
      inprogressList.appendChild(el);
      inprogressCount++;
    } else {
      completedList.appendChild(el);
      completedCount++;
    }
  });

  document.getElementById("todo-count").textContent = todoCount;
  document.getElementById("inprogress-count").textContent = inprogressCount;
  document.getElementById("completed-count").textContent = completedCount;
}

function createTaskElement(task) {
  const el = document.createElement("div");
  el.className = "task";
  el.draggable = true;
  el.id = "task-" + task.id;
  el.setAttribute("data-id", task.id);

  el.ondragstart = drag;
  el.ondragend = dragEnd;

  const tagsHtml = (task.tags || [])
    .map(tag => `<span class="tag">${escapeHtml(tag)}</span>`)
    .join("");

  el.innerHTML = `
    <div class="task-header">
      <strong>${escapeHtml(task.task)}</strong>
      <div class="task-actions">
        <button class="btn edit-btn" onclick="openModal('${task.id}')">Edit</button>
        <button class="btn delete-btn" onclick="deleteTask('${task.id}')">Delete</button>
      </div>
    </div>
    <select class="dev-select" onchange="assignDev('${task.id}', this.value)">
      <option value="">Unassigned</option>
      <option value="Alan" ${task.dev === "Alan" ? "selected" : ""}>Alan</option>
      <option value="Austin" ${task.dev === "Austin" ? "selected" : ""}>Austin</option>
      <option value="Bobby" ${task.dev === "Bobby" ? "selected" : ""}>Bobby</option>
    </select>
    ${tagsHtml ? `<div class="tag-list">${tagsHtml}</div>` : ""}
  `;

  return el;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

/* ---------------------------
   TASK ACTIONS
---------------------------- */

function assignDev(id, devName) {
  const task = findTask(id);
  if (!task) return;
  task.dev = devName;
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  const task = findTask(id);
  if (!task) return;
  if (!confirm(`Delete task "${task.task}"?`)) return;
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}

function findTask(id) {
  return tasks.find(t => t.id === id) || null;
}

/* ---------------------------
   MODAL EDITOR
---------------------------- */

function openModal(id) {
  const task = findTask(id);
  if (!task) return;
  editingId = id;
  document.getElementById("modal-text").value = task.task;
  document.getElementById("modal-tags").value = (task.tags || []).join(", ");
  document.getElementById("modal-bg").style.display = "flex";
}

function saveModal() {
  if (!editingId) return;
  const task = findTask(editingId);
  if (!task) return;

  const newText = document.getElementById("modal-text").value.trim();
  if (newText.length > 0) {
    task.task = newText;
    task.tags = parseTagsInput(document.getElementById("modal-tags").value);
    saveTasks();
  }

  closeModal();
  renderTasks();
}

function closeModal() {
  editingId = null;
  document.getElementById("modal-bg").style.display = "none";
}

function openNewTaskModal() {
  document.getElementById("newtask-text").value = "";
  document.getElementById("newtask-tags").value = "";
  document.getElementById("newtask-bg").style.display = "flex";
}

function closeNewTaskModal() {
  document.getElementById("newtask-bg").style.display = "none";
}

function saveNewTask() {
  const text = document.getElementById("newtask-text").value.trim();
  if (text.length === 0) {
    closeNewTaskModal();
    return;
  }

  tasks.push({
    id: generateId(),
    task: text,
    in_progress: false,
    completed: false,
    dev: "",
    tags: parseTagsInput(document.getElementById("newtask-tags").value)
  });

  closeNewTaskModal();
  saveTasks();
  renderTasks();
}

function parseTagsInput(input) {
  if (!input || typeof input !== "string") return [];
  return input
    .split(",")
    .map(t => t.trim())
    .filter(t => t);
}

/* ---------------------------
   DRAG & DROP
---------------------------- */

function allowDrop(ev) {
  ev.preventDefault();
  ev.currentTarget.classList.add("drop-hover");
}

function dragLeave(ev) {
  ev.currentTarget.classList.remove("drop-hover");
}

function drag(ev) {
  ev.dataTransfer.setData("text/plain", ev.target.id);
  ev.target.classList.add("dragging");
}

function dragEnd(ev) {
  ev.target.classList.remove("dragging");
  document
    .querySelectorAll(".column")
    .forEach(col => col.classList.remove("drop-hover"));
}

function drop(ev) {
  ev.preventDefault();
  const id = ev.dataTransfer.getData("text/plain");
  const taskId = id.replace("task-", "");
  const task = findTask(taskId);
  if (!task) return;

  const column = ev.currentTarget.id;
  ev.currentTarget.classList.remove("drop-hover");

  if (column === "todo") {
    task.in_progress = false;
    task.completed = false;
  } else if (column === "inprogress") {
    task.in_progress = true;
    task.completed = false;
  } else if (column === "completed") {
    task.in_progress = true;
    task.completed = true;
  }

  saveTasks();
  renderTasks();
}

/* ---------------------------
   CSV PANEL + FILE UPLOAD
---------------------------- */

let selectedCSVFile = null;
let pendingMergeImported = null;

function initCsvPanel() {
  const toggle = document.getElementById("csv-toggle");
  const body = document.getElementById("csv-body");
  const dropZone = document.getElementById("csv-drop-zone");
  const fileInput = document.getElementById("csv-file-input");

  if (toggle && body) {
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      body.hidden = expanded;
    });
  }

  if (dropZone && fileInput) {
    dropZone.addEventListener("click", () => fileInput.click());
    dropZone.addEventListener("keydown", ev => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        fileInput.click();
      }
    });

    dropZone.addEventListener("dragover", ev => {
      ev.preventDefault();
      dropZone.classList.add("drag-over");
    });

    dropZone.addEventListener("dragleave", () => {
      dropZone.classList.remove("drag-over");
    });

    dropZone.addEventListener("drop", ev => {
      ev.preventDefault();
      dropZone.classList.remove("drag-over");
      const files = ev.dataTransfer.files;
      if (files.length > 0) {
        selectCSVFile(files[0]);
      }
    });

    fileInput.addEventListener("change", ev => {
      if (ev.target.files.length > 0) {
        selectCSVFile(ev.target.files[0]);
      }
    });
  }
}

function selectCSVFile(file) {
  if (file.type !== "text/csv" && !file.name.toLowerCase().endsWith(".csv")) {
    alert("Please select a CSV file.");
    clearFileSelection();
    return;
  }

  selectedCSVFile = file;

  const fileNameEl = document.getElementById("csv-file-name");
  const loadNewBtn = document.getElementById("csv-load-new");
  const mergeBtn = document.getElementById("csv-merge");

  if (fileNameEl) fileNameEl.textContent = file.name;
  if (loadNewBtn) loadNewBtn.disabled = false;
  if (mergeBtn) mergeBtn.disabled = false;
}

function clearFileSelection() {
  selectedCSVFile = null;

  const fileInput = document.getElementById("csv-file-input");
  const fileNameEl = document.getElementById("csv-file-name");
  const loadNewBtn = document.getElementById("csv-load-new");
  const mergeBtn = document.getElementById("csv-merge");

  if (fileInput) fileInput.value = "";
  if (fileNameEl) fileNameEl.textContent = "No file selected";
  if (loadNewBtn) loadNewBtn.disabled = true;
  if (mergeBtn) mergeBtn.disabled = true;
}

function loadNewFromCSVFile() {
  if (!selectedCSVFile) {
    alert("Please select a CSV file first.");
    return;
  }

  parseCSVFile(selectedCSVFile, imported => {
    if (imported.length === 0) {
      alert("No valid tasks found in the selected CSV.");
      return;
    }

    if (
      tasks.length > 0 &&
      confirm(
        "Loading this file will replace your current tasks. Do you want to export the current tasks first?"
      )
    ) {
      exportToCSV();
    }

    tasks = imported.map(row => ({
      id: row.id || generateId(),
      task: row.task,
      in_progress: row.in_progress,
      completed: row.completed,
      dev: row.dev,
      tags: row.tags
    }));

    saveTasks();
    renderTasks();
    clearFileSelection();
  });
}

function mergeCSVFile() {
  if (!selectedCSVFile) {
    alert("Please select a CSV file first.");
    return;
  }

  parseCSVFile(selectedCSVFile, imported => {
    if (imported.length === 0) {
      alert("No valid tasks found in the selected CSV.");
      return;
    }

    const incomingIds = new Set(imported.map(row => row.id).filter(Boolean));
    const removedTasks = tasks.filter(task => !incomingIds.has(task.id));

    if (removedTasks.length > 0) {
      pendingMergeImported = imported;
      openMergeReviewModal(removedTasks);
      return;
    }

    applyMerge(imported);
  });
}

function applyMerge(imported) {
  imported.forEach(row => {
    const existing = row.id ? tasks.find(t => t.id === row.id) : null;
    if (existing) {
      existing.task = row.task;
      existing.in_progress = row.in_progress;
      existing.completed = row.completed;
      existing.dev = row.dev;
      existing.tags = row.tags;
    } else {
      tasks.push({
        id: row.id || generateId(),
        task: row.task,
        in_progress: row.in_progress,
        completed: row.completed,
        dev: row.dev,
        tags: row.tags
      });
    }
  });

  saveTasks();
  renderTasks();
  clearFileSelection();
  pendingMergeImported = null;
}

function openMergeReviewModal(removedTasks) {
  const bg = document.getElementById("merge-review-bg");
  const list = document.getElementById("merge-review-list");
  if (!bg || !list) return;

  list.innerHTML = "";

  if (removedTasks.length === 0) {
    list.innerHTML = '<p class="merge-review-empty">No tasks to review.</p>';
  } else {
    removedTasks.forEach(task => {
      const item = document.createElement("div");
      item.className = "merge-review-item";
      item.setAttribute("data-id", task.id);
      item.innerHTML = `
        <span>${escapeHtml(task.task)}</span>
        <button class="btn delete-btn" onclick="deleteMergeReviewItem('${task.id}')">Delete</button>
      `;
      list.appendChild(item);
    });
  }

  bg.style.display = "flex";
}

function closeMergeReviewModal() {
  const bg = document.getElementById("merge-review-bg");
  if (bg) bg.style.display = "none";
}

function deleteMergeReviewItem(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();

  const item = document.querySelector(`.merge-review-item[data-id="${id}"]`);
  if (item) item.remove();

  const list = document.getElementById("merge-review-list");
  if (list && list.children.length === 0) {
    list.innerHTML = '<p class="merge-review-empty">No tasks to review.</p>';
  }
}

function deleteAllMergeReviewItems() {
  const items = document.querySelectorAll(".merge-review-item");
  items.forEach(item => {
    const id = item.getAttribute("data-id");
    tasks = tasks.filter(t => t.id !== id);
  });

  saveTasks();
  renderTasks();

  const list = document.getElementById("merge-review-list");
  if (list) list.innerHTML = '<p class="merge-review-empty">No tasks to review.</p>';
}

function proceedWithMerge() {
  closeMergeReviewModal();
  if (pendingMergeImported) {
    applyMerge(pendingMergeImported);
  }
}

function parseCSVFile(file, callback) {
  const reader = new FileReader();
  reader.onload = () => callback(parseCSV(reader.result));
  reader.onerror = () => {
    alert("Failed to read the file. Please try again.");
    clearFileSelection();
  };
  reader.readAsText(file);
}

/* ---------------------------
   CSV IMPORT / EXPORT
---------------------------- */

function importFromCSV() {
  const input = document.getElementById("csv-input");
  const text = input.value.trim();

  if (!text) {
    alert("Please paste CSV data first.");
    return;
  }

  const imported = parseCSV(text);
  if (imported.length === 0) {
    alert("No valid tasks found in CSV.");
    return;
  }

  if (
    !confirm(
      `Import ${imported.length} task(s)? This will add them to the board.`
    )
  ) {
    return;
  }

  imported.forEach(row => {
    tasks.push({
      id: generateId(),
      task: row.task,
      in_progress: row.in_progress,
      completed: row.completed,
      dev: row.dev,
      tags: row.tags
    });
  });

  saveTasks();
  renderTasks();
  input.value = "";
}

function exportToCSV() {
  const csv = tasksToCSV(tasks);
  const date = new Date().toISOString().slice(0, 10);
  downloadCSV(csv, `tasks-${date}.csv`);
}

function clearCSVInput() {
  document.getElementById("csv-input").value = "";
}
