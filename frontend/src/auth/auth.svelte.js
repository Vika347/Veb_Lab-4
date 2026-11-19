// Глобальное состояние авторизации
export const auth = $state({
    accessToken: sessionStorage.getItem('accessToken'),
    refreshToken: sessionStorage.getItem('refreshToken'),
    username: sessionStorage.getItem('username'),
    role: sessionStorage.getItem('role')
});

// Сохранение данных после входа
export function saveSession(data) {
    if (!data?.accessToken || !data?.refreshToken) {
        throw new Error('Сервер не вернул токены авторизации');
    }

    for (const key of ['accessToken', 'refreshToken', 'username', 'role']) {
        auth[key] = data[key] ?? null;
        if (auth[key]) sessionStorage.setItem(key, auth[key]);
        else sessionStorage.removeItem(key);
    }
}

// Выход из системы
export function clearSession() {
    for (const key of ['accessToken', 'refreshToken', 'username', 'role']) {
        auth[key] = null;
        sessionStorage.removeItem(key);
    }
}
