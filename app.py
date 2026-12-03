from flask import Flask, render_template, jsonify, request
import sqlite3
from pathlib import Path
from datetime import datetime

app = Flask(__name__)
DB_PATH = Path(__file__).with_name("team.db")

SEED_USERS = [
    ("Alice Johnson", "alice@example.com", "Frontend Developer", 1),
    ("Brian Smith", "brian@example.com", "Backend Developer", 1),
    ("Carol Davis", "carol@example.com", "UI/UX Designer", 0),
    ("Daniel Wilson", "daniel@example.com", "Project Manager", 1),
    ("Emily Brown", "emily@example.com", "QA Engineer", 0),
    ("Frank Thomas", "frank@example.com", "Full Stack Developer", 1),
]

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                role TEXT NOT NULL,
                available INTEGER NOT NULL DEFAULT 1,
                last_updated TEXT
            )
        """)
        count = conn.execute("SELECT COUNT(*) FROM users").fetchone()[0]
        if count == 0:
            conn.executemany(
                "INSERT INTO users (name, email, role, available, last_updated) VALUES (?, ?, ?, ?, ?)",
                [(n, e, r, a, datetime.now().isoformat(timespec="seconds")) for n, e, r, a in SEED_USERS]
            )

@app.route("/")
def home():
    return render_template("index.html")

@app.get("/api/users")
def get_users():
    with get_db() as conn:
        users = conn.execute("SELECT * FROM users ORDER BY name").fetchall()
    return jsonify([dict(user) for user in users])

@app.patch("/api/users/<int:user_id>/availability")
def update_availability(user_id):
    data = request.get_json(silent=True) or {}
    available = data.get("available")
    if not isinstance(available, bool):
        return jsonify({"error": "'available' must be true or false"}), 400

    with get_db() as conn:
        cursor = conn.execute(
            "UPDATE users SET available = ?, last_updated = ? WHERE id = ?",
            (int(available), datetime.now().isoformat(timespec="seconds"), user_id)
        )
        if cursor.rowcount == 0:
            return jsonify({"error": "User not found"}), 404
        user = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    return jsonify(dict(user))

@app.get("/api/stats")
def get_stats():
    with get_db() as conn:
        total, available = conn.execute(
            "SELECT COUNT(*), COALESCE(SUM(available), 0) FROM users"
        ).fetchone()
    return jsonify({"total": total, "available": available, "unavailable": total - available})

if __name__ == "__main__":
    init_db()
    app.run(debug=True)
