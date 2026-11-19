// Глобальное состояние авторизации
export const auth = $state({
    isAuthenticated: false,
    initialized: false,
    username: null,
    role: null
});

// Сохранение данных после входа
export function saveSession(data) {
    if (!data?.username || !data?.role) {
        throw new Error('Сервер не вернул данные пользователя');
    }

    auth.isAuthenticated = true;
    auth.initialized = true;
    auth.username = data.username;
    auth.role = data.role;
}

// Выход из системы
export function clearSession() {
    auth.isAuthenticated = false;
    auth.initialized = true;
    auth.username = null;
    auth.role = null;
}
