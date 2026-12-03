<script>
    import { onMount } from 'svelte';
    import { auth, saveSession, clearSession } from './auth/auth.svelte.js';
    import { refreshSession, logoutUser } from './api/authApi.js';
    import Router from './Router.svelte';

    // Главный компонент приложения

    // Текущий адрес страницы
    let currentPath = $state(window.location.pathname);
    let logoutError = $state('');

    // Программный переход между страницами
    function goTo(path) {
        window.history.pushState({}, '', path);
        currentPath = path;
    }
    //для защиты маршрутов(заменяет текущую)
    function replaceTo(path) {
        window.history.replaceState({}, '', path);
        currentPath = path;
    }

    // Переход между страницами без перезагрузки
    function navigate(event, path) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
            event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        goTo(path);
    }

    // Выход из системы
    async function logout() {
        logoutError = '';

        try {
            await logoutUser();
            clearSession();
            goTo('/login');
        } catch (error) {
            logoutError = error.message || 'Не удалось выйти';
        }
    }

    // Обработка кнопок Назад и Вперёд в браузере
    onMount(() => {
        const handler = () => { currentPath = window.location.pathname; };
        window.addEventListener('popstate', handler);

        let active = true;

        refreshSession()
            .then((data) => {
                if (active) saveSession(data);
            })
            .catch(() => {
                if (active) clearSession();
            });

        return () => {
            active = false;
            window.removeEventListener('popstate', handler);
        };
    });
</script>

<nav class="navbar">
    <span class="navbar__brand">Управление студентами</span>
    {#if auth.initialized}
        <div class="navbar__menu">
            {#if auth.isAuthenticated}
                <a class="navbar__link" class:active={currentPath === '/' || currentPath.startsWith('/students')}
                   href="/students" onclick={(e) => navigate(e, '/students')}>Студенты</a>
                <a class="navbar__link" class:active={currentPath === '/profile'}
                   href="/profile" onclick={(e) => navigate(e, '/profile')}>Профиль</a>
                <button class="btn btn--secondary" type="button" onclick={logout}>Выйти</button>
            {:else}
                <a class="navbar__link" class:active={currentPath === '/login'}
                   href="/login" onclick={(e) => navigate(e, '/login')}>Вход</a>
                <a class="navbar__link" class:active={currentPath === '/register'}
                   href="/register" onclick={(e) => navigate(e, '/register')}>Регистрация</a>
            {/if}
        </div>
    {/if}
</nav>

{#if logoutError}
    <p class="form-error" role="alert">{logoutError}</p>
{/if}

<Router {currentPath} {goTo} {replaceTo}/>
