<script>
    import { auth } from './auth/auth.svelte.js';
    import Login from './pages/Login.svelte';
    import Register from './pages/Register.svelte';
    import Profile from './pages/Profile.svelte';
    import Students from './pages/Students.svelte';
    import StudentDetails from './pages/StudentDetails.svelte';
    import StudentForm from './components/StudentForm.svelte';

    let { currentPath, goTo, replaceTo } = $props();

    // Определение ID студента из адреса страницы
    let studentMatch = $derived(currentPath.match(/^\/students\/([1-9]\d*)$/));
    let newStudentRoute = $derived(currentPath === '/students/new');
    let editStudentMatch = $derived(currentPath.match(/^\/students\/([1-9]\d*)\/edit$/));
    let studentsRoute = $derived(currentPath === '/' || currentPath === '/students' ||
        newStudentRoute || !!studentMatch || !!editStudentMatch);

    // Защита маршрутов от неавторизованных пользователей
    $effect(() => {
        if (!auth.initialized) return;

        if (!auth.isAuthenticated && (studentsRoute || currentPath === '/profile')) {
            replaceTo('/login');
        } else if (auth.isAuthenticated && auth.role !== 'ADMIN' &&
            (newStudentRoute || editStudentMatch)) {
            replaceTo('/students');
        }
    });
</script>

<main class="container">
    {#if !auth.initialized}
        <p>Проверяем авторизацию...</p>
    {:else if (currentPath === '/' || currentPath === '/students') && auth.isAuthenticated}
        <Students isAdmin={auth.role === 'ADMIN'} navigate={goTo}/>
    {:else if newStudentRoute && auth.isAuthenticated && auth.role === 'ADMIN'}
        <StudentForm studentId={null} isAdmin={true} navigate={goTo}/>
    {:else if editStudentMatch && auth.isAuthenticated && auth.role === 'ADMIN'}
        {#key editStudentMatch[1]}
            <StudentForm studentId={editStudentMatch[1]} isAdmin={true} navigate={goTo}/>
        {/key}
    {:else if studentMatch && auth.isAuthenticated}
        {#key studentMatch[1]}
            <StudentDetails studentId={studentMatch[1]} isAdmin={auth.role === 'ADMIN'} navigate={goTo}/>
        {/key}
    {:else if currentPath === '/login'}
        <Login onNavigate={goTo}/>
    {:else if currentPath === '/register'}
        <Register onNavigate={goTo}/>
    {:else if currentPath === '/profile' && auth.isAuthenticated}
        <Profile/>
    {:else if !auth.isAuthenticated && studentsRoute}
        <Login onNavigate={goTo}/>
    {:else}
        <h1>404 — Страница не найдена</h1>
    {/if}
</main>
