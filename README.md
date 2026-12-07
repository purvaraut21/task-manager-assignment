# Task Manager — Full-Stack Developer Technical Assignment

A responsive task-management application with React + Vite frontend, Django REST Framework API, and MySQL database support. It covers the Assignment 1 requirements in the supplied technical assignment.

## Features
- Create, list, retrieve, edit, and delete tasks
- Task fields: title, description, status, priority, due date
- Filter by status and priority
- Search by title
- Confirm before deleting
- Responsive interface with loading, empty, success, and error feedback
- Server-side validation and 404 handling
- Persistent database storage
- Sample data seed command

## Stack
- Frontend: React, Vite, Axios, Bootstrap
- Backend: Python, Django, Django REST Framework, django-cors-headers
- Database: MySQL (recommended) or SQLite for a quick local demo

## Prerequisites
- Node.js 20+ and npm
- Python 3.10+
- MySQL 8+ (optional if using SQLite demo mode)

## 1. Backend setup
Open a terminal in `backend`:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Copy `.env.example` to `.env`. For MySQL, update the database name/user/password and create the database:

```sql
CREATE DATABASE taskmanager_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

For a quick run without MySQL, set `DB_ENGINE=sqlite` in `.env`.

Then:

```powershell
python manage.py migrate
python manage.py seed_tasks
python manage.py runserver
```

API base URL: `http://127.0.0.1:8000/api/`

## 2. Frontend setup
Open a second terminal in `frontend`:

```powershell
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## API endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks/` | List tasks; supports `?search=`, `?status=`, `?priority=` |
| POST | `/api/tasks/` | Create task |
| GET | `/api/tasks/{id}/` | Retrieve one task |
| PUT/PATCH | `/api/tasks/{id}/` | Update task |
| DELETE | `/api/tasks/{id}/` | Delete task |
| GET | `/api/summary/` | Dashboard counts |

## Validation
- Title is required (max 150 characters)
- Status must be `Pending`, `In Progress`, or `Completed`
- Priority must be `Low`, `Medium`, or `High`
- Invalid dates/fields return validation errors
- Unknown task IDs return 404

## Repository submission
1. Add screenshots of the app to a `screenshots/` folder.
2. Check `.gitignore` and ensure `.env` is not committed.
3. Initialize and push:

```powershell
git init
git add .
git commit -m "Build full-stack Task Manager assignment"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/task-manager-assignment.git
git push -u origin main
```

Replace the remote URL with your own GitHub repository URL. Never commit passwords or API keys.
