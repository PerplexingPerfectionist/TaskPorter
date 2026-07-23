# Task Porter

A lightweight, browser-based Kanban task board. No build step, no dependencies — just open `Task_Porter.html` and start managing tasks.

## Features at a Glance

- **Three-column Kanban** — To-Do → In-Progress → Completed
- **Drag-and-drop** task movement
- **Modal task editor** — add or edit tasks, tags, and assignment in a focused dialog
- **Assignable owners** — pick from a managed assignee list or manage assignees in the sidebar
- **Priority levels (1–5)** — optional numeric priority on every task, surfaced as P1–P5 badges
- **Tag filtering** — filter the board by any tag; dropdown auto-populates from your actual tasks
- **Collapsible sidebar** — navigate Board, CSV Tools, Assignees, and Settings; sidebar state is remembered
- **CSV as source of truth** — plain, portable, human-readable, and machine-readable
- **Import / Export / Merge** — paste CSV, upload or drop a file, and merge safely with change review
- **Discrepancy detection** — review tasks that would be removed before confirming a merge
- **List naming** — give your board a name that doubles as the export filename prefix
- **Auto-persistence** — tasks, assignees, list name, and sidebar state are saved to `localStorage`

## Why CSV?

Most task tools trap your data in a database you can't see. TaskPorter uses plain CSV as its source of truth — so your tasks are:

- **Human-readable** — open in any text editor, spreadsheet, or Git diff
- **Agent-readable** — structured, predictable, no API keys needed
- **Shareable** — drop the file on a network drive, sync it with Dropbox, commit it to Git, or let an agent poll it from a shared location

A task board that both you and a script can understand, without translation layers.

## The Format

```csv
id,task,in_progress,completed,assignee,tags,priority
,"Design homepage layout",false,false,"","",2
,"Write CSS styles",true,false,"Alice","Design|Urgent",4
,"Deploy to server",true,true,"Bob","Dev|Ops",5
```

| Column | Meaning |
|--------|---------|
| `id` | Unique identifier (blank = new task) |
| `task` | Description |
| `in_progress` | `true` / `false` |
| `completed` | `true` / `false` |
| `assignee` | Assigned owner |
| `tags` | Pipe-separated labels |
| `priority` | Optional: `1` (lowest) to `5` (highest) |

Any agent, script, or spreadsheet can read this directly. No JSON parsing, no auth headers, no rate limits.

## Navigation

The left sidebar provides quick access to the main surfaces:

- **Board** — return to the Kanban view
- **CSV Tools** — expand or collapse the CSV import/export panel
- **Assignees** — open the assignee manager to add, rename, or remove selectable owners
- **Settings** — set the list name used for the board heading and exported filenames

The sidebar can be collapsed with the gear toggle, and its state is restored on reload.

## Tag Filtering

Once your board grows past a dozen tasks, tags are only useful if you can narrow the view. The tag filter sits in the board controls and is populated automatically from every unique tag on the board. Select a tag to show only matching tasks, or hit **Reset** to clear the filter and see everything again. The counts on each column update to reflect the filtered set.

## Priority

TaskPorter supports an optional priority field from 1 (Lowest) to 5 (Highest). Priorities appear as compact **P1–P5** badges on task cards so you can spot urgency at a glance. A **Sort by Priority** button reorders tasks within each column by priority, highest first. Tasks without a priority set are treated as neutral and sort to the bottom.

## CSV Import, Export, and Merge

The CSV panel handles the boundary between the board and the file system:

- **Paste** CSV directly into the import box and click **Import CSV**
- **Upload** a file by selecting or dropping it onto the drop zone
- **Load New** — replace the board with the contents of a CSV file
- **Merge** — update existing tasks by `id` and add new ones
- **Export** — download the current board as a dated CSV snapshot named `{list-name}-{YYYY-MM-DD}.csv`

When merging, TaskPorter detects tasks that exist on the board but are missing from the CSV and shows them in a review dialog before you confirm. This makes it safe to keep the board and an external CSV file in sync without accidentally losing work.

## Shared Workflows

Because the data format is plain CSV, you can:

- Keep `tasks.csv` in a Git repo and track history
- Store it on a network share for a team to pull from
- Let a cron job or agent append new tasks automatically
- Review changes in a standard diff tool
- Export dated snapshots with a meaningful list-name prefix

The board is just a view. The CSV is the contract.

## Running the Project

1. Clone or download the repository.
2. Open `Task_Porter.html` in any modern web browser.
3. Your tasks, assignees, list name, and sidebar state are saved automatically to the browser's `localStorage`.

## Project Structure

```
├── Task_Porter.html    # Main application UI
├── script.js           # Task logic, drag-and-drop, CSV panel, storage, modals
├── csv-utils.js        # CSV parsing, formatting, and download helpers
├── styles.css          # Application styles
└── LICENSE             # License
```

## License

See [LICENSE](LICENSE) for details.
