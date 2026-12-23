const path = require("path");
const express = require("express");
const tasksRouter = require("./tasks");

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");

// /about и /about/ считаются разными адресами
app.set("strict routing", true);

// Логирование каждого запроса
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
    next();
});

// Главная страница и страница «О себе»
app.get(["/", "/about"], (req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

// Статические файлы из папки public
app.use(express.static(PUBLIC_DIR));

app.get("/api/status", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Пустое имя
app.get(["/api/greet", "/api/greet/"], (req, res) => {
    res.status(400).json({ error: "Invalid name" });
});

// Приветствие: параметр маршрута :name и query-параметр lang
app.get("/api/greet/:name", (req, res) => {
    const { name } = req.params;

    // только буквы и цифры
    if (!/^[\p{L}\p{N}]+$/u.test(name)) {
        return res.status(400).json({ error: "Invalid name" });
    }

    const lang = req.query.lang === "ru" ? "ru" : "en";
    const message = lang === "ru" ? `Привет, ${name}!` : `Hello, ${name}!`;

    res.json({ message, timestamp: new Date().toISOString(), lang });
});

// CRUD-операции с задачами
app.use("/api/tasks", tasksRouter);

// Маршрут не найден
app.use((req, res) => {
    res.status(404).json({ error: "Not found" });
});

// Ошибки, например неверная кодировка в адресе
app.use((err, req, res, next) => {
    console.error(err.message);
    if (err instanceof URIError && req.path.startsWith("/api/greet/")) {
        return res.status(400).json({ error: "Invalid name" });
    }
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ error: "Invalid JSON" });
    }
    res.status(err.status || 500).json({ error: "Server error" });
});

app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
});
