# Team Availability Tracker

A responsive full-stack dashboard for managing team members' availability. Built with Python Flask, SQLite, HTML, CSS and JavaScript Fetch API.

## Features
- View team members and their current availability
- Toggle Available / Unavailable with instant visual feedback
- Persist each change in SQLite
- Dashboard statistics and availability percentage
- Search members and filter by availability
- Roll back the visual change if the database update fails

## Requirements
- Python 3.9+
- pip

## Run locally (Windows)
1. Extract the ZIP and open the project folder in Terminal.
2. Create a virtual environment:
   `python -m venv venv`
3. Activate it:
   `venv\\Scripts\\activate`
4. Install dependencies:
   `pip install -r requirements.txt`
5. Start the application:
   `python app.py`
6. Open `http://127.0.0.1:5000` in your browser.

The `team.db` SQLite database is created automatically the first time the application runs. Sample team members are inserted only when the database is empty.

## API
- `GET /api/users` – returns all team members.
- `PATCH /api/users/<id>/availability` – accepts JSON such as `{"available": true}`.
- `GET /api/stats` – returns total, available and unavailable counts.

## Database
The `users` table stores `id`, `name`, `email`, `role`, `available` (0 or 1), and `last_updated`.

## Project structure
```
Team_Availability_Tracker/
├── app.py
├── requirements.txt
├── README.md
├── .gitignore
├── templates/
│   └── index.html
└── static/
    ├── style.css
    └── script.js
```
