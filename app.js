"use strict";

// --- ЕЛЕМЕНТИ DOM ---
const loginScreen = document.getElementById('login-screen');
const dashboardScreen = document.getElementById('dashboard-screen');
const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username-input');
const greetingMsg = document.getElementById('greeting');
const logoutBtn = document.getElementById('logout-btn');

const weatherContent = document.getElementById('weather-content');
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');

// Стан додатку (Масив завдань)
let tasks = [];

// --- ІНІЦІАЛІЗАЦІЯ ДОДАТКУ ---
function init() {
    // Перевіряємо, чи є ім'я в LocalStorage
    const savedName = localStorage.getItem('smart_dashboard_user');
    
    if (savedName) {
        showDashboard(savedName);
    } else {
        showLogin();
    }
}

// --- НАВІГАЦІЯ ---
function showLogin() {
    loginScreen.classList.remove('hidden');
    dashboardScreen.classList.add('hidden');
}

function showDashboard(name) {
    loginScreen.classList.add('hidden');
    dashboardScreen.classList.remove('hidden');
    greetingMsg.textContent = `Привіт, ${name}!`;
    
    // Завантажуємо дані при вході
    fetchWeather();
    loadTasks();
}

// --- ОБРОБНИКИ ПОДІЙ ---
loginForm.addEventListener('submit', function(e) {
    e.preventDefault(); // Запобігаємо перезавантаженню сторінки
    const name = usernameInput.value.trim();
    if (name) {
        localStorage.setItem('smart_dashboard_user', name);
        showDashboard(name);
    }
});

logoutBtn.addEventListener('click', function() {
    localStorage.removeItem('smart_dashboard_user');
    usernameInput.value = '';
    showLogin();
});

// --- ВІДЖЕТ ПОГОДИ (РОБОТА З API) ---
async function fetchWeather() {
    try {
        // Запит до Open-Meteo API (Координати Львова)
        const response = await fetch('https://api.open-meteo.com/v1/forecast?latitude=49.8383&longitude=24.0232&current_weather=true');
        
        if (!response.ok) throw new Error("Помилка мережі");
        
        const data = await response.json();
        const weather = data.current_weather;

        weatherContent.innerHTML = `
            <div style="font-size: 36px; font-weight: bold; color: #4CAF50;">
                ${weather.temperature}°C
            </div>
            <p>Швидкість вітру: ${weather.windspeed} км/год</p>
            <p style="font-size: 12px; color: #777; margin-top: 10px;">Дані оновлено успішно (REST API)</p>
        `;
    } catch (error) {
        weatherContent.innerHTML = `<p style="color: red;">Не вдалося завантажити погоду: ${error.message}</p>`;
    }
}

// --- ВІДЖЕТ ЗАВДАНЬ (РОБОТА З МАСИВАМИ ТА LOCALSTORAGE) ---
function loadTasks() {
    const savedTasks = localStorage.getItem('smart_dashboard_tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    } else {
        tasks = [];
    }
    renderTasks();
}

function saveTasks() {
    localStorage.setItem('smart_dashboard_tasks', JSON.stringify(tasks));
}

function renderTasks() {
    todoList.innerHTML = '';
    
    if (tasks.length === 0) {
        todoList.innerHTML = '<li style="justify-content: center; color: #777;">Немає завдань. Додайте перше!</li>';
        return;
    }

    // Використовуємо метод масивів forEach для рендеру
    tasks.forEach(function(task, index) {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${task}</span>
            <button class="delete-btn" onclick="deleteTask(${index})">Видалити</button>
        `;
        todoList.appendChild(li);
    });
}

todoForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const newTask = todoInput.value.trim();
    if (newTask) {
        tasks.push(newTask); // Додаємо в масив
        saveTasks();         // Зберігаємо в LocalStorage
        renderTasks();       // Оновлюємо інтерфейс
        todoInput.value = '';
    }
});

// Функція видалення (має бути глобальною, щоб спрацював onclick)
window.deleteTask = function(index) {
    tasks.splice(index, 1); // Видаляємо 1 елемент за індексом
    saveTasks();
    renderTasks();
};

// Запускаємо додаток
init();