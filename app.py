from flask import Flask, request, jsonify, make_response
from flask_cors import CORS
import sqlite3, time, uuid, threading

app = Flask(__name__)
CORS(app, supports_credentials=True, origins=["http://localhost:5173", "http://localhost:3000"])

DB   = "database.db"
MODE = {"security": "vulnerable"}

# ═══════════════════════════════════════════════════════════
#  CONNEXION UNIQUE — thread-safe
#  SQLite ne supporte qu'un seul writer à la fois.
#  On utilise une connexion partagée + un verrou threading
#  pour sérialiser toutes les écritures.
# ═══════════════════════════════════════════════════════════

_conn = sqlite3.connect(DB, check_same_thread=False)
_conn.execute("PRAGMA journal_mode=WAL")   # WAL = lectures non bloquées par les écritures
_conn.execute("PRAGMA synchronous=NORMAL")
_conn.row_factory = sqlite3.Row
_lock = threading.Lock()                   # un seul thread écrit à la fois


def db_execute(query, params=(), fetch=None):
    """
    Exécute une requête sur la connexion partagée.
    fetch=None  → INSERT/UPDATE/DELETE  (retourne lastrowid)
    fetch='one' → SELECT … LIMIT 1     (retourne un Row ou None)
    fetch='all' → SELECT               (retourne une liste de Row)
    """
    with _lock:
        cur = _conn.cursor()
        cur.execute(query, params)
        if fetch == "one":
            return cur.fetchone()
        if fetch == "all":
            return cur.fetchall()
        _conn.commit()
        return cur.lastrowid


def db_execute_unsafe(query):
    """
    Exécute une requête RAW sans paramètres (pour les démos SQLi vulnérables).
    Retourne (rows, error_message).
    """
    with _lock:
        try:
            cur = _conn.cursor()
            cur.execute(query)
            rows = cur.fetchall()
            _conn.commit()
            return rows, None
        except Exception as e:
            return None, str(e)


def init_db():
    with _lock:
        cur = _conn.cursor()
        cur.executescript("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                password TEXT NOT NULL,
                role     TEXT NOT NULL DEFAULT 'user'
            );
            CREATE TABLE IF NOT EXISTS students (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                name       TEXT    NOT NULL,
                department TEXT    NOT NULL,
                year       INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS professors (
                id      INTEGER PRIMARY KEY AUTOINCREMENT,
                name    TEXT NOT NULL,
                subject TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS grades (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id INTEGER NOT NULL,
                course     TEXT    NOT NULL,
                grade      INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS sessions (
                id      INTEGER PRIMARY KEY AUTOINCREMENT,
                token   TEXT    NOT NULL UNIQUE,
                user_id INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS logs (
                id            INTEGER PRIMARY KEY AUTOINCREMENT,
                source        TEXT NOT NULL,
                type          TEXT NOT NULL,
                status        TEXT NOT NULL,
                response_time REAL NOT NULL
            );
        """)
        cur.execute("INSERT OR IGNORE INTO users VALUES (1,'admin','admin123','admin')")
        cur.execute("INSERT OR IGNORE INTO students VALUES (1,'Ahmed Benali','CS',3)")
        cur.execute("INSERT OR IGNORE INTO students VALUES (2,'Sara Hamdi','Math',2)")
        cur.execute("INSERT OR IGNORE INTO students VALUES (3,'Karim Messaoud','Physics',1)")
        cur.execute("INSERT OR IGNORE INTO students VALUES (4,'Lina Chérif','CS',4)")
        cur.execute("INSERT OR IGNORE INTO students VALUES (5,'Youcef Amrani','Math',3)")
        cur.execute("INSERT OR IGNORE INTO professors VALUES (1,'Dr. Ali Meziane','Physics')")
        cur.execute("INSERT OR IGNORE INTO professors VALUES (2,'Dr. Lina Saïdi','Mathematics')")
        cur.execute("INSERT OR IGNORE INTO professors VALUES (3,'Dr. Sofiane Ould','Computer Science')")
        cur.execute("INSERT OR IGNORE INTO grades VALUES (1,1,'Algorithms',17)")
        cur.execute("INSERT OR IGNORE INTO grades VALUES (2,1,'Databases',15)")
        cur.execute("INSERT OR IGNORE INTO grades VALUES (3,2,'Analysis',18)")
        cur.execute("INSERT OR IGNORE INTO grades VALUES (4,3,'Mechanics',12)")
        cur.execute("INSERT OR IGNORE INTO grades VALUES (5,4,'AI',19)")
        _conn.commit()

init_db()

# ═══════════════════════════════════════════════════════════
#  UTILS
# ═══════════════════════════════════════════════════════════

def log_attack(source, type_, status, response_time):
    db_execute(
        "INSERT INTO logs(source,type,status,response_time) VALUES (?,?,?,?)",
        (source, type_, status, response_time)
    )

# ═══════════════════════════════════════════════════════════
#  MODE SWITCH
# ═══════════════════════════════════════════════════════════

@app.route("/mode", methods=["GET", "POST"])
def mode():
    if request.method == "POST":
        new_mode = request.json.get("mode")
        if new_mode in ("vulnerable", "secure"):
            MODE["security"] = new_mode
    return jsonify(MODE)

# ═══════════════════════════════════════════════════════════
#  LOGIN
# ═══════════════════════════════════════════════════════════

@app.route("/login", methods=["POST"])
def login():
    start    = time.time()
    data     = request.json or {}
    username = data.get("username", "")
    password = data.get("password", "")

    if MODE["security"] == "vulnerable":
        query = f"SELECT * FROM users WHERE username='{username}' AND password='{password}'"
        rows, err = db_execute_unsafe(query)
        if err:
            elapsed = time.time() - start
            log_attack("Login", "Basic SQLi", "SQL Error", elapsed)
            return jsonify({"success": False, "message": f"SQL Error: {err}"}), 400
        user = rows[0] if rows else None
    else:
        user = db_execute(
            "SELECT * FROM users WHERE username=? AND password=?",
            (username, password), fetch="one"
        )

    elapsed = time.time() - start

    if user:
        token = str(uuid.uuid4())
        db_execute("INSERT INTO sessions(token,user_id) VALUES (?,?)", (token, user[0]))
        resp = make_response(jsonify({"success": True, "role": user[3]}))
        resp.set_cookie("session_token", token, httponly=True, samesite="Lax")
        log_attack("Login", "Basic SQLi", "Success", elapsed)
        return resp

    log_attack("Login", "Basic SQLi", "Failed", elapsed)
    return jsonify({"success": False, "message": "Invalid credentials."}), 401

# ═══════════════════════════════════════════════════════════
#  LOGOUT
# ═══════════════════════════════════════════════════════════

@app.route("/logout", methods=["POST"])
def logout():
    token = request.cookies.get("session_token")
    if token:
        db_execute("DELETE FROM sessions WHERE token=?", (token,))
    resp = make_response(jsonify({"success": True}))
    resp.delete_cookie("session_token")
    return resp

# ═══════════════════════════════════════════════════════════
#  /me
# ═══════════════════════════════════════════════════════════

@app.route("/me", methods=["GET"])
def me():
    token = request.cookies.get("session_token")
    if not token:
        return jsonify({"authenticated": False}), 401
    row = db_execute(
        "SELECT users.username, users.role FROM sessions "
        "JOIN users ON sessions.user_id = users.id WHERE sessions.token=?",
        (token,), fetch="one"
    )
    if row:
        return jsonify({"authenticated": True, "username": row[0], "role": row[1]})
    return jsonify({"authenticated": False}), 401

# ═══════════════════════════════════════════════════════════
#  SEARCH STUDENT — Boolean Blind SQLi
# ═══════════════════════════════════════════════════════════

@app.route("/search_student", methods=["POST"])
def search_student():
    start      = time.time()
    student_id = (request.json or {}).get("id", "")

    if MODE["security"] == "vulnerable":
        # ❌ Boolean Blind SQLi — intentionnellement vulnérable (demo)
        query = f"SELECT * FROM students WHERE id={student_id}"
        rows, err = db_execute_unsafe(query)
        if err:
            elapsed = time.time() - start
            log_attack("Search", "Blind Boolean", "SQL Error", elapsed)
            return jsonify({"result": "Error", "detail": err}), 400
        result = rows[0] if rows else None
    else:
        result = db_execute(
            "SELECT * FROM students WHERE id=?",
            (student_id,), fetch="one"
        )

    elapsed = time.time() - start
    status  = "Found" if result else "Not Found"
    log_attack("Search", "Blind Boolean", status, elapsed)
    return jsonify({"result": status})

# ═══════════════════════════════════════════════════════════
#  SESSION CHECK — Time-Based Blind SQLi
# ═══════════════════════════════════════════════════════════

@app.route("/session_check", methods=["GET"])
def session_check():
    start = time.time()
    token = request.cookies.get("session_token")

    if MODE["security"] == "vulnerable":
        # ❌ Time-Based Blind SQLi via cookie (demo)
        query = f"SELECT * FROM sessions WHERE token='{token}'"
        rows, err = db_execute_unsafe(query)
        result = (rows[0] if rows else None) if not err else None
    else:
        result = db_execute(
            "SELECT * FROM sessions WHERE token=?",
            (token,), fetch="one"
        )

    elapsed = time.time() - start
    log_attack("Cookie", "Time-Based Blind", "Checked", elapsed)
    return jsonify({"time": round(elapsed, 3), "valid": result is not None})

# ═══════════════════════════════════════════════════════════
#  DATA ENDPOINTS
# ═══════════════════════════════════════════════════════════

@app.route("/students")
def students():
    rows = db_execute("SELECT * FROM students", fetch="all")
    return jsonify([list(r) for r in rows])

@app.route("/professors")
def professors():
    rows = db_execute("SELECT * FROM professors", fetch="all")
    return jsonify([list(r) for r in rows])

@app.route("/grades")
def grades():
    rows = db_execute("SELECT * FROM grades", fetch="all")
    return jsonify([list(r) for r in rows])

# ═══════════════════════════════════════════════════════════
#  LOGS
# ═══════════════════════════════════════════════════════════

@app.route("/logs")
def logs():
    rows = db_execute("SELECT * FROM logs ORDER BY id DESC LIMIT 200", fetch="all")
    return jsonify([list(r) for r in rows])

@app.route("/logs/clear", methods=["DELETE"])
def clear_logs():
    db_execute("DELETE FROM logs")
    return jsonify({"success": True})

# ═══════════════════════════════════════════════════════════
#  MAIN
# ═══════════════════════════════════════════════════════════

if __name__ == "__main__":
    app.run(debug=True, port=5000)
