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
