const express = require("express");
const db = require("./db");

const router = express.Router();

router.use(express.json());

// Проверка полей из тела запроса, возвращает текст ошибки или null
function validate({ title, description, completed }) {
    if (typeof title !== "string" || title.trim() === "") {
        return "Title is required";
    }
    if (description !== null && typeof description !== "string") {
        return "Invalid description";
    }
    if (![true, false, 0, 1].includes(completed)) {
        return "Invalid completed";
    }
    return null;
}

// Поиск задачи по :id, неверный ID даёт 404
router.param("id", (req, res, next, id) => {
    const task = /^\d+$/.test(id) && Number.isSafeInteger(Number(id)) ? db.getTask(Number(id)) : null;
    if (!task) {
        return res.status(404).json({ error: "Task not found" });
    }
    req.task = task;
    next();
});

router.get("/", (req, res) => {
    res.json(db.getTasks());
});

router.post("/", (req, res) => {
    const { title, description = null, completed = false } = req.body || {};
    const data = { title, description, completed };
    const error = validate(data);
    if (error) {
        return res.status(400).json({ error });
    }
    res.status(201).json(db.createTask(data));
});

router.put("/:id", (req, res) => {
    const body = req.body || {};
    // Поля, которых нет в запросе, остаются прежними
    const { title, description, completed } = { ...req.task, ...body };
    const data = { title, description, completed };
    const error = validate(data);
    if (error) {
        return res.status(400).json({ error });
    }
    res.json(db.updateTask(req.task.id, data));
});

router.delete("/:id", (req, res) => {
    db.deleteTask(req.task.id);
    res.json(req.task);
});

module.exports = router;
