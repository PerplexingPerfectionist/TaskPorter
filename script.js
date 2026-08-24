/* Ver. 2.2 */

/* ---------------------------
   TASK TRACKER APP
---------------------------- */

const STORAGE_KEY = "taskTrackerTasks";
const SIDEBAR_STATE_KEY = "taskPorterSidebarCollapsed";
const ASSIGNEES_KEY = "taskPorterAssignees";
const LIST_NAME_KEY = "taskPorterListName";
let editingId = null;
let activeTagFilter = "";
let activeAssigneeFilter = "";

const DEFAULT_TASKS = [
  {
    task: "Design homepage layout",
    in_progress: false,
    completed: false,
    assignee: "",
    tags: ["Design"],
    priority: 2,
  },
  {
    task: "Write CSS styles",
    in_progress: true,
    completed: false,
    assignee: "Alice",
    tags: ["Dev"],
    priority: 4,
  },
  {
    task: "Deploy to server",
    in_progress: true,
    completed: true,
    assignee: "Bob",
    tags: ["Dev", "Ops"],
    priority: 5,
  },
];

const DEFAULT_ASSIGNEES = ["Alice", "Bob"];
const DEFAULT_LIST_NAME = "Task List";

/* ---------------------------
   INITIALIZATION
---------------------------- */

let assignees = loadAssignees();
let listName = loadListName();
tasks = loadTasks();
renderTasks();
renderListNameHeading();
initCsvPanel();
initSidebar();
initModals();

function initModals() {
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      closeModalBg("modal-bg");
      closeModalBg("newtask-bg");
      closeModalBg("merge-review-bg");
      closeModalBg("assignees-bg");
      closeModalBg("settings-bg");
      closeModalBg("new-list-bg");
    }
  });

  [
    "modal-bg",
    "newtask-bg",
    "merge-review-bg",
    "assignees-bg",
    "settings-bg",
    "new-list-bg",
  ].forEach((id) => {
    const bg = document.getElementById(id);
    if (!bg) return;
    bg.addEventListener("click", (ev) => {
      if (ev.target === bg) closeModalBg(id);
    });
  });
}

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

function loadAssignees() {
  try {
    const stored = localStorage.getItem(ASSIGNEES_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        return parsed.filter((a) => typeof a === "string");
      }
    }
  } catch (err) {
    console.error("Failed to load assignees from localStorage", err);
  }
  return [...DEFAULT_ASSIGNEES];
}

function saveAssignees(list) {
  const cleaned = (list || [])
    .map((a) => String(a).trim())
    .filter((a) => a !== "");
  try {
    localStorage.setItem(ASSIGNEES_KEY, JSON.stringify(cleaned));
  } catch (err) {
    console.error("Failed to save assignees to localStorage", err);
  }
  assignees = cleaned;
  return cleaned;
}

function loadListName() {
  try {
    const stored = localStorage.getItem(LIST_NAME_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (typeof parsed === "string" && parsed.trim() !== "") {
        return parsed.trim();
      }
    }
  } catch (err) {
    console.error("Failed to load list name from localStorage", err);
  }
  return DEFAULT_LIST_NAME;
}

function saveListName(name) {
  const cleaned = String(name || "").trim();
  const value = cleaned !== "" ? cleaned : DEFAULT_LIST_NAME;
  try {
    localStorage.setItem(LIST_NAME_KEY, JSON.stringify(value));
  } catch (err) {
    console.error("Failed to save list name to localStorage", err);
  }
  listName = value;
  renderListNameHeading();
  return value;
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
    assignee: task.assignee || task.dev || "",
    tags: Array.isArray(task.tags)
      ? task.tags.filter((t) => t)
      : parseTagsInput(task.tags),
    priority: normalizePriority(task.priority),
  };
}

function normalizePriority(value) {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (Number.isNaN(num)) return null;
  if (num < 1 || num > 5) return null;
  return num;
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

  tasks.forEach((task) => {
    if (activeTagFilter && !taskMatchesTagFilter(task)) return;
    if (activeAssigneeFilter && !taskMatchesAssigneeFilter(task)) return;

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

  renderTagFilterOptions();
  renderAssigneeFilterOptions();
}

function taskMatchesTagFilter(task) {
  const tags = task.tags || [];
  return tags.some((tag) => tag === activeTagFilter);
}

function getAllTags() {
  const unique = new Set();
  tasks.forEach((task) => {
    (task.tags || []).forEach((tag) => {
      if (tag) unique.add(tag);
    });
  });
  return [...unique].sort((a, b) => a.localeCompare(b));
}

function renderTagFilterOptions() {
  const select = document.getElementById("tag-filter");
  if (!select) return;

  const currentValue = select.value;
  const tags = getAllTags();

  select.innerHTML = '<option value="">All tags</option>';
  tags.forEach((tag) => {
    const option = document.createElement("option");
    option.value = tag;
    option.textContent = tag;
    select.appendChild(option);
  });

  select.value = tags.includes(activeTagFilter) ? activeTagFilter : "";
}

function applyTagFilter() {
  const select = document.getElementById("tag-filter");
  activeTagFilter = select ? select.value : "";
  renderTasks();
}

function clearTagFilter() {
  activeTagFilter = "";
  const select = document.getElementById("tag-filter");
  if (select) select.value = "";
  renderTasks();
}

function getAllAssigneeNames() {
  const unique = new Set();
  tasks.forEach((task) => {
    const name = (task.assignee || "").trim();
    if (name) unique.add(name);
  });
  (assignees || []).forEach((name) => {
    const trimmed = String(name).trim();
    if (trimmed) unique.add(trimmed);
  });
  return [...unique].sort((a, b) => a.localeCompare(b));
}

function hasUnassignedTasks() {
  return tasks.some((task) => !(task.assignee || "").trim());
}

function taskMatchesAssigneeFilter(task) {
  if (activeAssigneeFilter === "__UNASSIGNED__") {
    return !(task.assignee || "").trim();
  }
  return (task.assignee || "") === activeAssigneeFilter;
}

function renderAssigneeFilterOptions() {
  const select = document.getElementById("assignee-filter");
  if (!select) return;

  const currentValue = select.value;
  const names = getAllAssigneeNames();
  const hasUnassigned = hasUnassignedTasks();

  select.innerHTML = '<option value="">All assignees</option>';

  if (hasUnassigned || activeAssigneeFilter === "__UNASSIGNED__") {
    const option = document.createElement("option");
    option.value = "__UNASSIGNED__";
    option.textContent = "Unassigned";
    select.appendChild(option);
  }

  names.forEach((name) => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    select.appendChild(option);
  });

  const validValues = Array.from(select.options).map((opt) => opt.value);
  if (validValues.includes(activeAssigneeFilter)) {
    select.value = activeAssigneeFilter;
  } else if (validValues.includes(currentValue)) {
    select.value = currentValue;
    activeAssigneeFilter = currentValue;
  } else {
    select.value = "";
    activeAssigneeFilter = "";
  }
}

function applyAssigneeFilter() {
  const select = document.getElementById("assignee-filter");
  activeAssigneeFilter = select ? select.value : "";
  renderTasks();
}

function clearAssigneeFilter() {
  activeAssigneeFilter = "";
  const select = document.getElementById("assignee-filter");
  if (select) select.value = "";
  renderTasks();
}

function resetFilters() {
  activeTagFilter = "";
  activeAssigneeFilter = "";
  const tagSelect = document.getElementById("tag-filter");
  if (tagSelect) tagSelect.value = "";
  const assigneeSelect = document.getElementById("assignee-filter");
  if (assigneeSelect) assigneeSelect.value = "";
}

function toggleFilters() {
  const filters = document.getElementById("filters");
  const toggle = document.getElementById("filters-toggle");
  if (!filters || !toggle) return;
  const collapsed = filters.classList.toggle("collapsed");
  toggle.setAttribute("aria-expanded", String(!collapsed));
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
    .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
    .join("");

  const priorityHtml = renderPriorityBadge(task.priority);

  const optionsHtml = buildAssigneeOptionsHtml(task.assignee || "");

  el.innerHTML = `
    <div class="task-header">
      <div class="task-title">
        ${priorityHtml}
        <strong>${escapeHtml(task.task)}</strong>
      </div>
      <div class="task-actions">
        <button class="btn edit-btn" onclick="openModal('${task.id}')">Edit</button>
        <button class="btn delete-btn" onclick="deleteTask('${task.id}')">Delete</button>
      </div>
    </div>
    <select class="assignee-select" onchange="assignAssignee('${task.id}', this.value)">
      ${optionsHtml}
    </select>
    ${tagsHtml ? `<div class="tag-list">${tagsHtml}</div>` : ""}
  `;

  return el;
}

function renderPriorityBadge(priority) {
  const level = normalizePriority(priority);
  if (level === null) return "";
  const labels = ["", "Lowest", "Low", "Medium", "High", "Highest"];
  const label = labels[level];
  return `<div class="priority-badge priority-badge--${level}" aria-label="Priority ${level} — ${label}" title="Priority ${level} — ${label}">P${level}</div>`;
}

function buildAssigneeOptionsHtml(selected) {
  const list = Array.isArray(assignees) ? assignees : [];
  const options = [
    `<option value="" ${selected === "" ? "selected" : ""}>Unassigned</option>`,
    ...list.map(
      (name) =>
        `<option value="${escapeHtml(name)}" ${
          name === selected ? "selected" : ""
        }>${escapeHtml(name)}</option>`,
    ),
  ];
  return options.join("");
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function renderListNameHeading() {
  const heading = document.getElementById("list-name-heading");
  if (!heading) return;
  const display =
    typeof listName === "string" && listName.trim() !== ""
      ? listName
      : DEFAULT_LIST_NAME;
  heading.textContent = display;
}

/* ---------------------------
   TASK ACTIONS
---------------------------- */

function assignAssignee(id, assigneeName) {
  const task = findTask(id);
  if (!task) return;
  task.assignee = assigneeName;
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  const task = findTask(id);
  if (!task) return;
  if (!confirm(`Delete task "${task.task}"?`)) return;
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderTasks();
}

function findTask(id) {
  return tasks.find((t) => t.id === id) || null;
}

function sortTasksByPriority() {
  tasks.sort((a, b) => {
    const pa = a.priority !== null && a.priority !== undefined ? a.priority : 0;
    const pb = b.priority !== null && b.priority !== undefined ? b.priority : 0;
    return pb - pa;
  });
  saveTasks();
  renderTasks();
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
  document.getElementById("modal-priority").value =
    task.priority !== null && task.priority !== undefined
      ? String(task.priority)
      : "";
  openModalBg("modal-bg");
}

function saveModal() {
  if (!editingId) return;
  const task = findTask(editingId);
  if (!task) return;

  const newText = document.getElementById("modal-text").value.trim();
  if (newText.length > 0) {
    task.task = newText;
    task.tags = parseTagsInput(document.getElementById("modal-tags").value);
    task.priority = normalizePriority(
      document.getElementById("modal-priority").value,
    );
    saveTasks();
  }

  closeModal();
  renderTasks();
}

function closeModal() {
  editingId = null;
  closeModalBg("modal-bg");
}

function openNewTaskModal() {
  document.getElementById("newtask-text").value = "";
  document.getElementById("newtask-tags").value = "";
  document.getElementById("newtask-priority").value = "";
  openModalBg("newtask-bg");
}

function closeNewTaskModal() {
  closeModalBg("newtask-bg");
}

function openModalBg(id) {
  const bg = document.getElementById(id);
  if (!bg) return;
  bg.style.display = "flex";
  requestAnimationFrame(() => bg.classList.add("open"));
}

function closeModalBg(id) {
  const bg = document.getElementById(id);
  if (!bg) return;
  if (!bg.classList.contains("open")) {
    bg.style.display = "none";
    return;
  }
  bg.classList.remove("open");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    bg.style.display = "none";
    return;
  }
  const onEnd = (ev) => {
    if (ev.target === bg) {
      bg.style.display = "none";
      bg.removeEventListener("transitionend", onEnd);
    }
  };
  bg.addEventListener("transitionend", onEnd);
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
    assignee: "",
    tags: parseTagsInput(document.getElementById("newtask-tags").value),
    priority: normalizePriority(
      document.getElementById("newtask-priority").value,
    ),
  });

  closeNewTaskModal();
  saveTasks();
  renderTasks();
}

function parseTagsInput(input) {
  if (!input || typeof input !== "string") return [];
  return input
    .split(",")
    .map((t) => t.trim())
    .filter((t) => t);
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
    .forEach((col) => col.classList.remove("drop-hover"));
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
   SIDEBAR + MENU
---------------------------- */

function initSidebar() {
  const shell = document.getElementById("app-shell");
  const toggle = document.getElementById("menu-toggle");
  if (!shell || !toggle) return;

  const apply = (collapsed) => {
    shell.classList.toggle("sidebar-collapsed", collapsed);
    toggle.setAttribute("aria-expanded", String(!collapsed));
    toggle.setAttribute(
      "aria-label",
      collapsed ? "Expand menu" : "Collapse menu",
    );
  };

  let collapsed = false;
  try {
    const saved = localStorage.getItem(SIDEBAR_STATE_KEY);
    if (saved === "true") collapsed = true;
  } catch (_) {}
  apply(collapsed);

  toggle.addEventListener("click", () => {
    collapsed = !collapsed;
    apply(collapsed);
    try {
      localStorage.setItem(SIDEBAR_STATE_KEY, String(collapsed));
    } catch (_) {}
  });

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", (ev) => {
      document
        .querySelectorAll(".nav-link")
        .forEach((l) => l.classList.remove("active"));
      link.classList.add("active");

      const href = link.getAttribute("href");
      if (href === "#csv-panel") {
        ev.preventDefault();
        const csvToggle = document.getElementById("csv-toggle");
        const csvPanel = document.getElementById("csv-panel");
        if (csvPanel) {
          const collapsed = csvPanel.classList.toggle("collapsed");
          if (csvToggle) {
            csvToggle.setAttribute("aria-expanded", String(!collapsed));
          }
          if (!collapsed) {
            const top =
              csvPanel.getBoundingClientRect().top + window.scrollY - 20;
            window.scrollTo({ top, behavior: "smooth" });
          }
        }
      } else if (href === "#assignees") {
        ev.preventDefault();
        openAssigneesModal();
      } else if (href === "#settings") {
        ev.preventDefault();
        openSettingsModal();
      } else if (href === "#new-list") {
        ev.preventDefault();
        openNewListModal();
      } else if (href === "#") {
        ev.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  });
}

/* ---------------------------
   CSV PANEL + FILE UPLOAD
---------------------------- */

let selectedCSVFile = null;
let pendingMergeImported = null;
let pendingMergeRawText = null;
let pendingMergeFileName = null;

function initCsvPanel() {
  const header = document.getElementById("csv-header");
  const toggle = document.getElementById("csv-toggle");
  const panel = document.getElementById("csv-panel");
  const dropZone = document.getElementById("csv-drop-zone");
  const fileInput = document.getElementById("csv-file-input");

  if (header && panel && toggle) {
    //panel.classList.remove("collapsed");
    //toggle.setAttribute("aria-expanded", "true");

    header.addEventListener("click", () => {
      const collapsed = panel.classList.toggle("collapsed");
      toggle.setAttribute("aria-expanded", String(!collapsed));
    });
  }

  if (dropZone && fileInput) {
    dropZone.addEventListener("click", () => fileInput.click());
    dropZone.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        fileInput.click();
      }
    });

    dropZone.addEventListener("dragover", (ev) => {
      ev.preventDefault();
      dropZone.classList.add("drag-over");
    });

    dropZone.addEventListener("dragleave", () => {
      dropZone.classList.remove("drag-over");
    });

    dropZone.addEventListener("drop", (ev) => {
      ev.preventDefault();
      dropZone.classList.remove("drag-over");
      const files = ev.dataTransfer.files;
      if (files.length > 0) {
        selectCSVFile(files[0]);
      }
    });

    fileInput.addEventListener("change", (ev) => {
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

  parseCSVFile(selectedCSVFile, (imported, rawText) => {
    if (imported.length === 0) {
      alert("No valid tasks found in the selected CSV.");
      return;
    }

    if (
      tasks.length > 0 &&
      confirm(
        "Loading this file will replace your current tasks. Do you want to export the current tasks first?",
      )
    ) {
      exportToCSV();
    }

    tasks = imported.map((row) => ({
      id: row.id || generateId(),
      task: row.task,
      in_progress: row.in_progress,
      completed: row.completed,
      assignee: row.assignee,
      tags: row.tags,
      priority: normalizePriority(row.priority),
    }));

    const parsedName = parseListNameFromFilename(selectedCSVFile.name);
    if (parsedName) saveListName(parsedName);

    mergeAssigneesFromNames(extractUniqueAssignees(rawText));
    saveTasks();
    resetFilters();
    renderTasks();
    clearFileSelection();
  });
}

function mergeCSVFile() {
  if (!selectedCSVFile) {
    alert("Please select a CSV file first.");
    return;
  }

  parseCSVFile(selectedCSVFile, (imported, rawText) => {
    if (imported.length === 0) {
      alert("No valid tasks found in the selected CSV.");
      return;
    }

    const incomingIds = new Set(imported.map((row) => row.id).filter(Boolean));
    const removedTasks = tasks.filter((task) => !incomingIds.has(task.id));

    pendingMergeRawText = rawText;
    pendingMergeFileName = selectedCSVFile.name;

    if (removedTasks.length > 0) {
      pendingMergeImported = imported;
      openMergeReviewModal(removedTasks);
      return;
    }

    applyMerge(imported);
  });
}

function applyMerge(imported) {
  imported.forEach((row) => {
    const existing = row.id ? tasks.find((t) => t.id === row.id) : null;
    if (existing) {
      existing.task = row.task;
      existing.in_progress = row.in_progress;
      existing.completed = row.completed;
      existing.assignee = row.assignee;
      existing.tags = row.tags;
      existing.priority = normalizePriority(row.priority);
    } else {
      tasks.push({
        id: row.id || generateId(),
        task: row.task,
        in_progress: row.in_progress,
        completed: row.completed,
        assignee: row.assignee,
        tags: row.tags,
        priority: normalizePriority(row.priority),
      });
    }
  });

  if (pendingMergeRawText) {
    mergeAssigneesFromNames(extractUniqueAssignees(pendingMergeRawText));
    pendingMergeRawText = null;
  }

  if (pendingMergeFileName) {
    const parsedName = parseListNameFromFilename(pendingMergeFileName);
    if (parsedName) saveListName(parsedName);
    pendingMergeFileName = null;
  }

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
    removedTasks.forEach((task) => {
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

  openModalBg("merge-review-bg");
}

function closeMergeReviewModal() {
  closeModalBg("merge-review-bg");
}

function deleteMergeReviewItem(id) {
  tasks = tasks.filter((t) => t.id !== id);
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
  items.forEach((item) => {
    const id = item.getAttribute("data-id");
    tasks = tasks.filter((t) => t.id !== id);
  });

  saveTasks();
  renderTasks();

  const list = document.getElementById("merge-review-list");
  if (list)
    list.innerHTML = '<p class="merge-review-empty">No tasks to review.</p>';
}

function proceedWithMerge() {
  closeMergeReviewModal();
  if (pendingMergeImported) {
    applyMerge(pendingMergeImported);
  }
}

/* ---------------------------
   ASSIGNEE CONFIG MODAL
---------------------------- */

function openAssigneesModal() {
  renderAssigneeInputs();
  openModalBg("assignees-bg");
}

function closeAssigneesModal() {
  closeModalBg("assignees-bg");
}

function renderAssigneeInputs(listData) {
  const list = document.getElementById("assignees-list");
  if (!list) return;
  list.innerHTML = "";

  const data =
    listData !== undefined
      ? listData
      : Array.isArray(assignees)
        ? assignees
        : [];
  if (data.length === 0) {
    list.innerHTML =
      '<p class="merge-review-empty">No assignees configured.</p>';
    return;
  }

  data.forEach((name, index) => {
    const row = document.createElement("div");
    row.className = "assignee-input-row";
    row.innerHTML = `
      <input type="text" class="assignee-input" value="${escapeHtml(name)}" placeholder="Assignee name" data-index="${index}">
      <button class="assignee-delete-btn" type="button" onclick="deleteAssigneeInput(${index})" aria-label="Delete assignee">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        </svg>
      </button>
    `;
    list.appendChild(row);
  });
}

function addAssigneeInput() {
  const list = document.getElementById("assignees-list");
  if (!list) return;

  const rows = Array.from(list.querySelectorAll(".assignee-input-row"));
  const currentValues = rows.map((row) =>
    row.querySelector(".assignee-input").value.trim(),
  );

  currentValues.push("");
  renderAssigneeInputs(currentValues);

  const newRow = list.querySelectorAll(".assignee-input-row")[
    currentValues.length - 1
  ];
  if (newRow) {
    const input = newRow.querySelector(".assignee-input");
    if (input) input.focus();
  }
}

function deleteAssigneeInput(index) {
  const list = document.getElementById("assignees-list");
  if (!list) return;

  const rows = Array.from(list.querySelectorAll(".assignee-input-row"));
  const currentValues = rows.map((row) =>
    row.querySelector(".assignee-input").value.trim(),
  );

  currentValues.splice(index, 1);
  renderAssigneeInputs(currentValues);
}

function saveAssigneesFromModal() {
  const list = document.getElementById("assignees-list");
  if (!list) {
    closeAssigneesModal();
    return;
  }

  const rows = Array.from(list.querySelectorAll(".assignee-input-row"));
  const values = rows
    .map((row) => row.querySelector(".assignee-input").value.trim())
    .filter((value) => value !== "");

  saveAssignees(values);
  renderTasks();
  closeAssigneesModal();
}

function mergeAssigneesFromNames(names) {
  if (!Array.isArray(names) || names.length === 0) return;

  const current = Array.isArray(assignees) ? assignees : [];
  const merged = [...current];
  names.forEach((name) => {
    if (!merged.includes(name)) merged.push(name);
  });

  saveAssignees(merged);
}

/* ---------------------------
   SETTINGS MODAL
---------------------------- */

function openSettingsModal() {
  const input = document.getElementById("settings-list-name");
  if (input) input.value = listName || DEFAULT_LIST_NAME;
  openModalBg("settings-bg");
}

function closeSettingsModal() {
  closeModalBg("settings-bg");
}

function saveSettingsFromModal() {
  const input = document.getElementById("settings-list-name");
  const value = input ? input.value : "";
  saveListName(value);
  closeSettingsModal();
}

function openNewListModal() {
  const nameInput = document.getElementById("new-list-name");
  const clearCheckbox = document.getElementById("new-list-clear-assignees");
  if (nameInput) nameInput.value = "";
  if (clearCheckbox) clearCheckbox.checked = false;
  openModalBg("new-list-bg");
}

function closeNewListModal() {
  closeModalBg("new-list-bg");
}

function createNewList() {
  const nameInput = document.getElementById("new-list-name");
  const clearCheckbox = document.getElementById("new-list-clear-assignees");
  const newName = nameInput ? nameInput.value.trim() : "";

  if (newName === "") {
    alert("Please enter a name for the new list.");
    return;
  }

  if (tasks.length > 0) {
    const shouldExport = confirm(
      "Creating a new list will clear the current board. Export the current list first?",
    );
    if (shouldExport) {
      exportToCSV();
    }
  }

  tasks = [];
  saveTasks();
  saveListName(newName);

  if (clearCheckbox && clearCheckbox.checked) {
    saveAssignees([]);
  }

  renderTasks();
  closeNewListModal();
}

function parseListNameFromFilename(filename) {
  if (!filename) return "";
  const base = filename.replace(/\\/g, "/").split("/").pop() || filename;
  const withoutExt = base.replace(/\.csv$/i, "");
  const match = withoutExt.match(/^(.+)-\d{4}-\d{2}-\d{2}$/);
  return match ? match[1].trim() : withoutExt.trim();
}

function parseCSVFile(file, callback) {
  const reader = new FileReader();
  reader.onload = () => callback(parseCSV(reader.result), reader.result);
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
      `Import ${imported.length} task(s)? This will add them to the board.`,
    )
  ) {
    return;
  }

  imported.forEach((row) => {
    tasks.push({
      id: generateId(),
      task: row.task,
      in_progress: row.in_progress,
      completed: row.completed,
      assignee: row.assignee,
      tags: row.tags,
      priority: normalizePriority(row.priority),
    });
  });

  mergeAssigneesFromNames(extractUniqueAssignees(text));
  saveTasks();
  renderTasks();
  input.value = "";
}

function exportToCSV() {
  const csv = tasksToCSV(tasks);
  const date = new Date().toISOString().slice(0, 10);
  const prefix =
    typeof listName === "string" && listName.trim() !== ""
      ? listName.trim().replace(/\s+/g, "-")
      : "tasks";
  downloadCSV(csv, `${prefix}-${date}.csv`);
}

function clearCSVInput() {
  document.getElementById("csv-input").value = "";
}
