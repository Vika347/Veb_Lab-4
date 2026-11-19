<!-- Отвечает за интерфейс входа и действия пользователя -->
<script>
    import { loginUser } from '../api/authApi.js';
    import { saveSession } from '../auth/auth.svelte.js';

    let { onNavigate } = $props();
    let username = $state('');
    let password = $state('');
    let loading = $state(false);
    let error = $state('');

    // Авторизация пользователя
    async function handleSubmit(event) {
        event.preventDefault();
        if (loading) return;
        error = '';
        if (!username.trim() || !password) {
            error = 'Заполните логин и пароль';
            return;
        }

        loading = true;
        try {
            const data = await loginUser(username.trim(), password);
            saveSession(data);
            onNavigate('/profile');
        } catch (err) {
            error = err.message || 'Не удалось войти';
        } finally {
            loading = false;
        }
    }
</script>

<section class="auth-card">
    <h1>Вход</h1>
    <form onsubmit={handleSubmit} novalidate>
        <div class="form-group">
            <label for="login-username">Логин</label>
            <input id="login-username" bind:value={username} autocomplete="username"/>
        </div>
        <div class="form-group">
            <label for="login-password">Пароль</label>
            <input id="login-password" type="password" bind:value={password} autocomplete="current-password"/>
        </div>
        {#if error}<p class="form-error" role="alert">{error}</p>{/if}
        <div class="form-actions">
            <button class="btn btn--primary" type="submit" disabled={loading}>
                {loading ? 'Вход...' : 'Войти'}
            </button>
        </div>
    </form>
    <p>Нет аккаунта? <a href="/register" onclick={(e) => { e.preventDefault(); onNavigate('/register'); }}>Зарегистрироваться</a></p>
</section>
