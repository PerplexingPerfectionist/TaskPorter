# Task Porter

A lightweight, browser-based task tracker. No build step, no dependencies — just open `Task_Porter.html` and start managing tasks.

## Features

### Simple Task Workflow

Tasks move through three clear columns:

- **To-Do** — work that hasn't started
- **In-Progress** — work that is actively being done
- **Completed** — finished work

Move tasks between columns by dragging and dropping. Click a task to edit its name and tags, or assign it to a team member.

### Human-Readable CSV File Format

All task data is stored in plain CSV so you can view, edit, and version-control it with any text editor or spreadsheet:

```csv
id,task,in_progress,completed,dev,tags
,"Design homepage layout",false,false,"","Design"
,"Write CSS styles",true,false,"Alice","Design|Urgent"
,"Deploy to server",true,true,"Bob","Dev|Ops"
```

- `id` — unique task identifier (leave blank when creating new tasks)
- `task` — the task description
- `in_progress` — `true` or `false`
- `completed` — `true` or `false`
- `dev` — assigned developer or owner
- `tags` — pipe-separated list of tags, e.g. `Design|Urgent`

### CSV Import, Export, and Merge

The CSV panel supports several ways to move data in and out:

- **Paste CSV data** directly into the import box and import it.
- **Upload a CSV file** by selecting or dropping a file.
- **Export the current board** to a dated CSV file.
- **Load New** replaces the current board with the contents of the uploaded CSV.
- **Merge** updates tasks that share the same `id` and adds any new tasks from the CSV.

### Handles Discrepancies Between the Current List and CSV File

When merging a CSV file, Task Porter detects tasks that exist on the board but are missing from the CSV. It shows those tasks in a review dialog so you can choose which ones to delete before the merge is applied. This makes it safe to keep the board and an external CSV file in sync without accidentally losing work.

## Running the Project

1. Clone or download the repository.
2. Open `Task_Porter.html` in any modern web browser.
3. Your tasks are saved automatically to the browser's `localStorage`.

## Project Structure

```
├── Task_Porter.html    # Main application UI
├── script.js           # Task logic, drag-and-drop, CSV panel, storage
├── csv-utils.js        # CSV parsing, formatting, and download helpers
├── styles.css          # Application styles
└── LICENSE             # License
```

## License

See [LICENSE](LICENSE) for details.
