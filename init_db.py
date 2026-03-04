"""
init_db.py — Initialise et peuple la base de données UniSecure
Exécuter UNE FOIS avant de lancer app.py :
    python init_db.py
"""

import sqlite3
import os

DB = "database.db"

# ── Supprime l'ancienne base si elle existe ── #
if os.path.exists(DB):
    os.remove(DB)
    print(f"[✓] Ancienne base supprimée : {DB}")

conn = sqlite3.connect(DB)
c = conn.cursor()

# ════════════════════════════════════════════
#  SCHÉMA
# ════════════════════════════════════════════

c.executescript("""
    CREATE TABLE users (
        id       INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT    NOT NULL UNIQUE,
        password TEXT    NOT NULL,
        role     TEXT    NOT NULL DEFAULT 'user'
    );

    CREATE TABLE students (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        name       TEXT    NOT NULL,
        department TEXT    NOT NULL,
        year       INTEGER NOT NULL
    );

    CREATE TABLE professors (
        id      INTEGER PRIMARY KEY AUTOINCREMENT,
        name    TEXT NOT NULL,
        subject TEXT NOT NULL
    );

    CREATE TABLE grades (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL,
        course     TEXT    NOT NULL,
        grade      INTEGER NOT NULL,
        FOREIGN KEY (student_id) REFERENCES students(id)
    );

    CREATE TABLE sessions (
        id      INTEGER PRIMARY KEY AUTOINCREMENT,
        token   TEXT NOT NULL UNIQUE,
        user_id INTEGER NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE logs (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        source        TEXT  NOT NULL,
        type          TEXT  NOT NULL,
        status        TEXT  NOT NULL,
        response_time REAL  NOT NULL
    );
""")

print("[✓] Tables créées")

# ════════════════════════════════════════════
#  USERS  (admin + comptes de démo)
# ════════════════════════════════════════════

users = [
    # id  username       password       role
    (1,  "admin",       "admin123",    "admin"),
    (2,  "prof_ali",    "pass1234",    "professor"),
    (3,  "prof_lina",   "pass5678",    "professor"),
    (4,  "student_ah",  "ahmed2024",   "student"),
    (5,  "student_sa",  "sara2024",    "student"),
]

c.executemany(
    "INSERT INTO users(id,username,password,role) VALUES (?,?,?,?)",
    users
)
print(f"[✓] {len(users)} utilisateurs insérés")

# ════════════════════════════════════════════
#  STUDENTS
# ════════════════════════════════════════════

students = [
    # id  name              department   year
    (1,  "Ahmed Benali",   "CS",        3),
    (2,  "Sara Hamdi",     "Math",      2),
    (3,  "Karim Messaoud", "Physics",   1),
    (4,  "Lina Chérif",    "CS",        4),
    (5,  "Youcef Amrani",  "Math",      3),
    (6,  "Nadia Bouzid",   "Biology",   2),
    (7,  "Omar Ferhat",    "CS",        1),
    (8,  "Rania Kaci",     "Physics",   4),
    (9,  "Bilal Mansouri", "Math",      2),
    (10, "Amira Oussaid",  "Biology",   3),
]

c.executemany(
    "INSERT INTO students(id,name,department,year) VALUES (?,?,?,?)",
    students
)
print(f"[✓] {len(students)} étudiants insérés")

# ════════════════════════════════════════════
#  PROFESSORS
# ════════════════════════════════════════════

professors = [
    # id  name              subject
    (1,  "Dr. Ali Meziane",  "Physics"),
    (2,  "Dr. Lina Saïdi",   "Mathematics"),
    (3,  "Dr. Sofiane Ould", "Computer Science"),
    (4,  "Dr. Maya Hadj",    "Biology"),
]

c.executemany(
    "INSERT INTO professors(id,name,subject) VALUES (?,?,?)",
    professors
)
print(f"[✓] {len(professors)} professeurs insérés")

# ════════════════════════════════════════════
#  GRADES
# ════════════════════════════════════════════

grades = [
    # id  student_id  course            grade
    (1,   1,          "Algorithms",     17),
    (2,   1,          "Databases",      15),
    (3,   1,          "Networks",       14),
    (4,   2,          "Analysis",       18),
    (5,   2,          "Algebra",        16),
    (6,   3,          "Mechanics",      12),
    (7,   3,          "Thermodynamics", 13),
    (8,   4,          "AI",             19),
    (9,   4,          "Algorithms",     18),
    (10,  5,          "Statistics",     15),
    (11,  6,          "Cell Biology",   14),
    (12,  7,          "Databases",      11),
    (13,  8,          "Optics",         16),
    (14,  9,          "Algebra",        13),
    (15,  10,         "Genetics",       17),
]

c.executemany(
    "INSERT INTO grades(id,student_id,course,grade) VALUES (?,?,?,?)",
    grades
)
print(f"[✓] {len(grades)} notes insérées")

# ════════════════════════════════════════════
#  LOGS  (historique de démo)
# ════════════════════════════════════════════

logs = [
    # source    type               status    response_time
    ("Login",   "Basic SQLi",      "Failed",  0.003),
    ("Login",   "Basic SQLi",      "Failed",  0.002),
    ("Login",   "Basic SQLi",      "Success", 0.004),
    ("Search",  "Blind Boolean",   "Found",   0.005),
    ("Search",  "Blind Boolean",   "Found",   0.003),
    ("Search",  "Blind Boolean",   "Not Found", 0.002),
    ("Cookie",  "Time-Based Blind","Checked", 0.006),
    ("Cookie",  "Time-Based Blind","Checked", 0.004),
    ("Login",   "Basic SQLi",      "Success", 0.003),
    ("Search",  "Blind Boolean",   "Not Found", 0.002),
]

c.executemany(
    "INSERT INTO logs(source,type,status,response_time) VALUES (?,?,?,?)",
    logs
)
print(f"[✓] {len(logs)} logs insérés")

# ════════════════════════════════════════════
#  COMMIT & RÉSUMÉ
# ════════════════════════════════════════════

conn.commit()
conn.close()

print()
print("═" * 45)
print("  Base de données initialisée avec succès !")
print(f"  Fichier : {os.path.abspath(DB)}")
print("═" * 45)
print()
print("  Comptes disponibles :")
print("  ┌─────────────────┬────────────┬───────────┐")
print("  │ Username        │ Password   │ Role      │")
print("  ├─────────────────┼────────────┼───────────┤")
for u in users:
    print(f"  │ {u[1]:<15}  │ {u[2]:<10} │ {u[3]:<9} │")
print("  └─────────────────┴────────────┴───────────┘")
print()
print("  ⚠  SQLi demo — admin' -- ou ' OR '1'='1' --")
print()
