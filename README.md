# Todo App

A [task manager] (https://tatzzelwurm.github.io/Todo-App/) built while working through [The Odin Project](https://www.theodinproject.com/) curriculum. Organize tasks into projects, mark what matters, and pick up right where you left off — everything is saved locally in the browser.

## Features

- **Tasks** — create, edit, and delete tasks with a title, description, and due date
- **Projects** — group tasks into custom projects, each with its own icon and color
- **Inbox** — tasks not assigned to any project land here by default
- **Important** — mark any task as important; it's automatically collected into a dedicated view
- **Move tasks** — reassign a task to a different project, or send it back to Inbox
- **Filters** — view tasks by All / Active / Completed
- **Light & dark theme** — toggle and persists across sessions
- **Collapsible sidebar** — hide the projects list when you don't need it
- **Persistent storage** — all data is saved to `localStorage`, so nothing is lost on refresh

## Tech stack

- Vanilla JavaScript (ES modules)
- Webpack (separate dev/prod configs)
- HTML & CSS — no frameworks or libraries

## Getting started

```bash
npm install
npm run server   # local dev server
npm run build    # production build
```
