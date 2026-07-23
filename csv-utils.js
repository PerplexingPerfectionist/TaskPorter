/* Ver. 2.2 */

/**
 * CSV Utilities for Task Tracker
 * Vanilla JS only — parse and export task data as CSV.
 */

const CSV_HEADER = "id,task,in_progress,completed,assignee,tags,priority";

/**
 * Parse a CSV string into an array of plain task objects.
 * Expected headers: task, in_progress, completed, assignee, tags
 * Tags may be separated by pipe (|) or comma.
 */
function parseCSV(csvText) {
  if (!csvText || typeof csvText !== "string") return [];

  const lines = csvText
    .trim()
    .split(/\r?\n/)
    .filter((line) => line.trim() !== "");

  if (lines.length === 0) return [];

  const header = parseCSVLine(lines[0]).map((h) => h.trim().toLowerCase());
  const hasHeader = header.includes("task");
  const dataStart = hasHeader ? 1 : 0;

  const rows = [];

  for (let i = dataStart; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length < 2) continue;

    const row = {};
    header.forEach((key, index) => {
      row[key] = values[index] !== undefined ? values[index].trim() : "";
    });

    const taskText = row.task || row["task name"] || row.name || "";
    if (!taskText) continue;

    rows.push({
      id: row.id || "",
      task: taskText,
      in_progress: parseBoolean(row.in_progress),
      completed: parseBoolean(row.completed),
      assignee: row.assignee || row.dev || "",
      tags: parseTags(row.tags),
      priority: parsePriority(row.priority),
    });
  }

  return rows;
}

/**
 * Split a single CSV line into fields, respecting quoted values.
 */
function parseCSVLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const next = line[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i++; // skip escaped quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

function parseBoolean(value) {
  if (typeof value === "boolean") return value;
  if (!value) return false;
  const normalized = String(value).trim().toLowerCase();
  return normalized === "true" || normalized === "1" || normalized === "yes";
}

function parseTags(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter((t) => t);
  return value
    .split(/[|,]/)
    .map((t) => t.trim())
    .filter((t) => t);
}

function parsePriority(value) {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (Number.isNaN(num)) return null;
  if (num < 1 || num > 5) return null;
  return num;
}

/**
 * Convert an array of task objects into a CSV string.
 */
function tasksToCSV(tasks) {
  const rows = tasks.map((task) => {
    const id = quoteCSV(task.id || "");
    const text = quoteCSV(task.task || "");
    const assignee = quoteCSV(task.assignee || "");
    const tags = quoteCSV((task.tags || []).join("|"));
    const priority =
      task.priority !== null && task.priority !== undefined
        ? String(task.priority)
        : "";
    return `${id},${text},${!!task.in_progress},${!!task.completed},${assignee},${tags},${priority}`;
  });

  return [CSV_HEADER, ...rows].join("\n");
}

function quoteCSV(value) {
  if (value === null || value === undefined) return '""';
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Extract a sorted list of unique assignee names from a CSV string.
 */
function extractUniqueAssignees(csvText) {
  const rows = parseCSV(csvText);
  return [...new Set(rows.map((row) => row.assignee).filter(Boolean))].sort();
}

/**
 * Trigger a browser download of a CSV string.
 */
function downloadCSV(csvText, filename = "tasks.csv") {
  const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
