<script>
    import { onMount } from 'svelte';
    import { auth, clearSession } from './auth/auth.svelte.js';
    import Login from './pages/Login.svelte';
    import Register from './pages/Register.svelte';
    import Profile from './pages/Profile.svelte';
    import Students from './pages/Students.svelte';
    import StudentDetails from './pages/StudentDetails.svelte';
    import StudentForm from './components/StudentForm.svelte';

    // Главный компонент приложения

    // Текущий адрес страницы
    let currentPath = $state(window.location.pathname);

    // Определение ID студента из адреса страницы
    let studentMatch = $derived(currentPath.match(/^\/students\/([1-9]\d*)$/));
    let newStudentRoute = $derived(currentPath === '/students/new');
    let editStudentMatch = $derived(currentPath.match(/^\/students\/([1-9]\d*)\/edit$/));
    let studentsRoute = $derived(currentPath === '/' || currentPath === '/students' ||
        newStudentRoute || !!studentMatch || !!editStudentMatch);

    // Программный переход между страницами
    function goTo(path) {
        window.history.pushState({}, '', path);
        currentPath = path;
    }

    // Переход между страницами без перезагрузки
    function navigate(event, path) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
                event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        goTo(path);
    }

    // Защита маршрутов от неавторизованных пользователей
    $effect(() => {
        if (!auth.accessToken && (studentsRoute || currentPath === '/profile')) {
            window.history.replaceState({}, '', '/login');
            currentPath = '/login';
        } else if (auth.accessToken && auth.role !== 'ADMIN' &&
                (newStudentRoute || editStudentMatch)) {
            window.history.replaceState({}, '', '/students');
            currentPath = '/students';
        }
    });

    // Выход из системы
    function logout() {
        clearSession();
        goTo('/login');
    }

    // Обработка кнопок Назад и Вперёд в браузере
    onMount(() => {
        const handler = () => { currentPath = window.location.pathname; };
        window.addEventListener('popstate', handler);
        return () => window.removeEventListener('popstate', handler);
    });
</script>

<nav class="navbar">
    <span class="navbar__brand">Управление студентами</span>
    <div class="navbar__menu">
        {#if auth.accessToken}
            <a class="navbar__link" class:active={studentsRoute}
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
</nav>

<main class="container">
    {#if (currentPath === '/' || currentPath === '/students') && auth.accessToken}
        <Students isAdmin={auth.role === 'ADMIN'} navigate={goTo}/>
    {:else if newStudentRoute && auth.accessToken && auth.role === 'ADMIN'}
        <StudentForm studentId={null} isAdmin={true} navigate={goTo}/>
    {:else if editStudentMatch && auth.accessToken && auth.role === 'ADMIN'}
        {#key editStudentMatch[1]}
            <StudentForm studentId={editStudentMatch[1]} isAdmin={true} navigate={goTo}/>
        {/key}
    {:else if studentMatch && auth.accessToken}
        {#key studentMatch[1]}
            <StudentDetails studentId={studentMatch[1]} isAdmin={auth.role === 'ADMIN'} navigate={goTo}/>
        {/key}
    {:else if currentPath === '/login'}
        <Login onNavigate={goTo}/>
    {:else if currentPath === '/register'}
        <Register onNavigate={goTo}/>
    {:else if currentPath === '/profile' && auth.accessToken}
        <Profile/>
    {:else if !auth.accessToken && (currentPath === '/' || currentPath === '/students' || currentPath === '/profile' || studentsRoute)}
        <Login onNavigate={goTo}/>
    {:else}
        <h1>404 — Страница не найдена</h1>
    {/if}
</main>
