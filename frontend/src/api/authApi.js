import { apiRequest } from './apiClient.js';

// Регистрация нового пользователя
export function registerUser(username, email, password) {
    return apiRequest('/auth/register', {
        method: 'POST', body: { username, email, password }
    }, false);
}

//Вход
export function loginUser(username, password) {
    return apiRequest('/auth/login', {
        method: 'POST', body: { username, password }
    }, false);
}

// Обновление сессии
export function refreshSession() {
    return apiRequest('/auth/refresh', {
        method: 'POST'
    }, false);
}

// Выход из системы
export function logoutUser() {
    return apiRequest('/auth/logout', {
        method: 'POST'
    }, false);
}
