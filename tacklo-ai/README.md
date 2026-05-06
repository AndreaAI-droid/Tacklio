# Tacklo AI
### by YisoTechnologies

A professional project, team & task manager with an integrated AI assistant powered by OpenRouter.

## Getting Started

1. Open `index.html` in a modern browser (Chrome, Firefox, Edge, Safari).
2. No server required — runs entirely on LocalStorage.
3. A demo account (`demo@tacklo.ai`) is pre-seeded on first load.

## AI Assistant

- Click **API Key** in the sidebar to set your OpenRouter API key.
- Get a free key at [openrouter.ai](https://openrouter.ai).
- Click **AI Help** in any project to open the AI chat.
- The AI can create projects, suggest tasks, and add members via JSON actions.

## Features

- **Authentication**: Register/Login with username + email. Sessions persist.
- **Projects**: Create, delete (owner only). Owners can add co-owners and members.
- **Tasks**: Title, description, due date, assignee, attachments (links/images).
- **Roles**: `owner` → `co-owner` → `member` with scoped permissions.
- **AI Assistant**: Context-aware chat + actionable JSON for automation.
- **Profile Panel**: Manage owned/participated projects, logout.

## Architecture

- MVC pattern with Observer (EventBus) and Repository (StorageService)
- ES6 modules, no build step required
- Fonts: Syne (display) + DM Sans (body)
- Icons: FontAwesome 6

## Tech Stack

- Vanilla JS (ES6 modules)
- CSS custom properties + animations
- LocalStorage persistence
- OpenRouter API (GPT-3.5-turbo)
