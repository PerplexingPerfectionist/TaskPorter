# Task Porter

A lightweight, browser-based Kanban task board. No build step, no dependencies — just open `Task_Porter.html` and start managing tasks.

## Features at a Glance

- **Three-column Kanban** — To-Do → In-Progress → Completed
- **Drag-and-drop** task movement
- **Edit in place** — click any task to rename, tag, or reassign
- **CSV as source of truth** — plain, portable, human-readable, and machine-readable
- **Import / Export / Merge** — move data in and out without lock-in
- **Discrepancy detection** — review missing tasks before merging so nothing is lost
- **Auto-persistence** — saved to `localStorage` between sessions

## Why CSV?

Most task tools trap your data in a database you can't see. TaskPorter uses plain CSV as its source of truth — so your tasks are:

- **Human-readable** — open in any text editor, spreadsheet, or Git diff
- **Agent-readable** — structured, predictable, no API keys needed
- **Shareable** — drop the file on a network drive, sync it with Dropbox, commit it to Git, or let an agent poll it from a shared location

A task board that both you and a script can understand, without translation layers.

## The Format

```csv
id,task,in_progress,completed,dev,tags
,"Design homepage layout",false,false,"","Design"
,"Write CSS styles",true,false,"Alice","Design|Urgent"
,"Deploy to server",true,true,"Bob","Dev|Ops"
```

| Column | Meaning |
|--------|---------|
| `id` | Unique identifier (blank = new task) |
| `task` | Description |
| `in_progress` | `true` / `false` |
| `completed` | `true` / `false` |
| `dev` | Assigned owner |
| `tags` | Pipe-separated labels |

Any agent, script, or spreadsheet can read this directly. No JSON parsing, no auth headers, no rate limits.

## CSV Import, Export, and Merge

The CSV panel handles the boundary between the board and the file system:

- **Paste** CSV directly into the import box
- **Upload** a file by selecting or dropping it
- **Export** the current board to a dated CSV snapshot
- **Load New** — replace the board with the contents of a CSV file
- **Merge** — update existing tasks by `id` and add new ones

When merging, TaskPorter detects tasks that exist on the board but are missing from the CSV and shows them in a review dialog before you confirm. This makes it safe to keep the board and an external CSV file in sync without accidentally losing work.

## Shared Workflows

Because the data format is plain CSV, you can:

- Keep `tasks.csv` in a Git repo and track history
- Store it on a network share for a team to pull from
- Let a cron job or agent append new tasks automatically
- Review changes in a standard diff tool

The board is just a view. The CSV is the contract.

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
