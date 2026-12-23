const path = require("path");
const { DatabaseSync } = require("node:sqlite");

// Файл базы данных создаётся при первом запуске
const db = new DatabaseSync(path.join(__dirname, "tasks.db"));

db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        completed BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

// В SQLite логические значения хранятся как 0 и 1
function toTask(row) {
    return row && { ...row, completed: Boolean(row.completed) };
}

// Чтение всех задач, новые сверху
function getTasks() {
    return db.prepare("SELECT * FROM tasks ORDER BY created_at DESC, id DESC").all().map(toTask);
}

// Чтение одной задачи
function getTask(id) {
    return toTask(db.prepare("SELECT * FROM tasks WHERE id = ?").get(id));
}

// Создание
function createTask({ title, description, completed }) {
    const result = db
        .prepare("INSERT INTO tasks (title, description, completed) VALUES (?, ?, ?)")
        .run(title, description, completed ? 1 : 0);
    return getTask(result.lastInsertRowid);
}

// Обновление: меняются только title, description и completed
function updateTask(id, { title, description, completed }) {
    db.prepare("UPDATE tasks SET title = ?, description = ?, completed = ? WHERE id = ?")
        .run(title, description, completed ? 1 : 0, id);
    return getTask(id);
}

// Удаление
function deleteTask(id) {
    db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
}

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask };
