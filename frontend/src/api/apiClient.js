//общий HTTP-клиент frontend, через который выполняются запросы к Java backend.
import { saveSession, clearSession } from '../auth/auth.svelte.js';

const BASE = '/student-management/api';
let refreshPromise = null;

// Чтение ответа сервера и его ошибок
async function readResponse(response) {
    const text = await response.text();
    let data = null;

    if (text) {
        try { data = JSON.parse(text); }
        catch { data = text; }
    }

    if (!response.ok) {
        const messages = {
            400: 'Проверьте введённые данные',
            401: 'Необходимо войти в систему',
            403: 'Недостаточно прав',
            404: 'Данные не найдены',
            409: 'Такая запись уже существует',
            500: 'Внутренняя ошибка сервера'
        };
        const err = new Error(data?.error?.message || data?.message || messages[response.status] || `Ошибка ${response.status}`);
        err.status = response.status;
        err.details = data?.error?.details || data?.details || null;
        throw err;
    }
    return data;
}

// HTTP-запрос: JSON и при необходимости JWT
async function send(path, { method = 'GET', body, signal } = {}) {
    const headers = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    let response;
    try {
        response = await fetch(BASE + path, {
            method, headers, signal,
            credentials: 'same-origin',
            body: body === undefined ? undefined : JSON.stringify(body)
        });
    } catch (error) {
        if (error.name === 'AbortError') throw error;
        throw new Error('Не удалось подключиться к серверу');
    }
    return response;
}

// Получение нового access-токена по refresh-токену
async function renewToken() {
    if (!refreshPromise) {
        refreshPromise = (async () => {
            try {
                const response = await send('/auth/refresh', {
                    method: 'POST'
                });
                const data = await readResponse(response);
                saveSession(data);
                return data;
            } catch (error) {
                if ([400, 401, 403].includes(error.status)) clearSession();
                throw error;
            }
        })().finally(() => { refreshPromise = null; });
    }
    return refreshPromise;
}

// Запрос к API с автоматическим обновлением access-токена
export async function apiRequest(path, options = {}, requireAuth = true) {
    let response = await send(path, options);

    if (requireAuth && response.status === 401) {
        await renewToken();
        response = await send(path, options);

        if (response.status === 401) clearSession();
    }

    return readResponse(response);
}
