<!-- Страница профиля -->
<script>
    import { auth } from '../auth/auth.svelte.js';
</script>

<section>
    <h1>Профиль пользователя</h1>
    <div class="profile-card">
        <p><span class="label">Логин:</span><span class="value">{auth.username}</span></p>
        <p><span class="label">Роль:</span><span class="value">{auth.role}</span></p>
    </div>
</section>
