<!-- Отвечает за регистрацию нового пользователя через форму-->
<script>
    import { registerUser } from '../api/authApi.js';

    let { onNavigate } = $props();
    let username = $state('');
    let email = $state('');
    let password = $state('');
    let loading = $state(false);
    let error = $state('');

    // Регистрация пользователя
    async function handleSubmit(event) {
        event.preventDefault();
        if (loading) return;
        error = '';

        //Проверка логина
        if (username.trim().length < 3 || username.trim().length > 50) {
            error = 'Логин должен содержать от 3 до 50 символов';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            error = 'Укажите корректный email';
        } else if (password.length < 8) {
            error = 'Пароль должен содержать минимум 8 символов';
        }
        if (error) return;

        //Отправка регистрации
        loading = true;
        try {
            await registerUser(username.trim(), email.trim(), password);
            onNavigate('/login');
        } catch (err) {
            error = err.message || 'Не удалось зарегистрироваться';
        } finally {
            loading = false;
        }
    }
</script>

<section class="auth-card">
    <h1>Регистрация</h1>
    <form onsubmit={handleSubmit} novalidate>
        <div class="form-group">
            <label for="reg-username">Логин</label>
            <input id="reg-username" bind:value={username} autocomplete="username"/>
        </div>
        <div class="form-group">
            <label for="reg-email">Email</label>
            <input id="reg-email" type="email" bind:value={email} autocomplete="email"/>
        </div>
        <div class="form-group">
            <label for="reg-password">Пароль</label>
            <input id="reg-password" type="password" bind:value={password} autocomplete="new-password"/>
        </div>
        {#if error}<p class="form-error" role="alert">{error}</p>{/if}
        <div class="form-actions">
            <button class="btn btn--primary" type="submit" disabled={loading}>
                {loading ? 'Регистрация...' : 'Зарегистрироваться'}
            </button>
        </div>
    </form>
</section>
