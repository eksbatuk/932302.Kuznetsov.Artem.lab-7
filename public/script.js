// ===== ЛР №5: управление проектами =====

// Уже написанные проекты и их скриншоты
const defaultProjects = [
    {
        icon: "♪",
        title: "Музыкальный сервис",
        description: "Курсовая работа: музыкальный сервис.",
        stack: "PostgreSQL, C#, ASP.NET Core, React",
        details: "Карточки артистов редактируются сообществом, есть функция распознавания по звуку. Проект на стадии проектирования, скриншотов прототипа нет.",
        images: ["img2.jpg", "img3.jpg"]
    },
    {
        icon: "⚔",
        title: "Редактор оружия",
        description: "Учебное задание на паттерн «Декоратор».",
        stack: "C++, Qt Framework",
        details: "Проект был удалён, скриншотов нет.",
        images: ["img4.jpg", "img5.jpg"]
    },
    {
        icon: "▦",
        title: "Игра «Нонограмма»",
        description: "Учебное задание на паттерн «Хранитель».",
        stack: "Python",
        details: "Проект был удалён, скриншотов нет.",
        images: ["img6.jpg", "img7.jpg"]
    }
];

// Чтение и запись localStorage с обработкой ошибок
function load(key) {
    try {
        return JSON.parse(localStorage.getItem(key));
    } catch (error) {
        console.error("Ошибка чтения localStorage:", error);
        return null;
    }
}

function save(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error("Ошибка записи в localStorage:", error);
    }
}

// Создание элемента с текстом и классом
function createElement(tag, text, className) {
    const element = document.createElement(tag);
    if (text) {
        element.textContent = text;
    }
    if (className) {
        element.className = className;
    }
    return element;
}

// Создание карточки проекта
function createCard(project) {
    const card = createElement("article", "", "project");
    const icon = createElement("div", project.icon || "★", "icon");
    icon.setAttribute("aria-hidden", "true");
    const content = createElement("div", "", "project-text");
    content.appendChild(createElement("h3", project.title));
    content.appendChild(createElement("p", project.description));
    if (project.stack) {
        content.appendChild(createElement("p", "Стек: " + project.stack));
    }

    const button = createElement("button", "Подробнее", "more-btn");
    button.type = "button";
    button.setAttribute("aria-expanded", "false");

    const details = createElement("div", "", "details hidden");
    details.appendChild(createElement("p", project.details || "Скриншотов нет."));
    const images = project.images || [];
    for (let i = 0; i < images.length; i++) {
        const image = document.createElement("img");
        image.setAttribute("src", images[i]);
        image.setAttribute("alt", "Скриншот отсутствует");
        details.appendChild(image);
    }

    button.addEventListener("click", function () {
        const isHidden = details.classList.toggle("hidden");
        button.setAttribute("aria-expanded", String(!isHidden));
    });

    content.appendChild(button);
    content.appendChild(details);
    card.appendChild(icon);
    card.appendChild(content);
    return card;
}

const container = document.querySelector(".projects");
const addButton = document.getElementById("add-btn");
const removeButton = document.getElementById("remove-btn");
const toggleButton = document.getElementById("toggle-btn");
const themeButton = document.getElementById("theme-btn");

// Проверка существования элементов
if (container && addButton && removeButton && toggleButton && themeButton) {
    // Восстановление проектов
    const saved = load("projects");
    const projects = Array.isArray(saved) ? saved : defaultProjects.slice();
    for (let i = 0; i < projects.length; i++) {
        container.appendChild(createCard(projects[i]));
    }

    // Восстановление темы
    function setTheme(theme) {
        const isDark = theme === "theme-dark";
        document.body.classList.toggle("theme-dark", isDark);
        document.body.classList.toggle("theme-light", !isDark);
        themeButton.textContent = isDark ? "Светлая тема" : "Тёмная тема";
    }
    setTheme(load("theme"));

    themeButton.addEventListener("click", function () {
        const theme = document.body.classList.contains("theme-dark") ? "theme-light" : "theme-dark";
        setTheme(theme);
        save("theme", theme);
    });

    addButton.addEventListener("click", function () {
        const title = prompt("Введите название проекта:");
        if (!title) {
            return;
        }
        const description = prompt("Введите описание проекта:");
        if (!description) {
            return;
        }
        const project = { title: title, description: description };
        projects.push(project);
        container.appendChild(createCard(project));
        save("projects", projects);
    });

    removeButton.addEventListener("click", function () {
        const cards = container.querySelectorAll(".project");
        if (cards.length > 0) {
            cards[cards.length - 1].remove();
            projects.pop();
            save("projects", projects);
        } else {
            console.log("Нет проектов для удаления");
            alert("Список пуст");
        }
    });

    toggleButton.addEventListener("click", function () {
        container.classList.toggle("hidden");
    });
} else {
    console.error("Ошибка: не найден контейнер проектов или одна из кнопок");
}

// ===== ЛР №6: регистрация service worker =====
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js")
        .then(function () {
            console.log("Service worker зарегистрирован");
        })
        .catch(function (error) {
            console.error("Ошибка регистрации service worker:", error);
        });
}
