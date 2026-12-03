<script>
    import { onMount } from 'svelte';
    import { interval } from 'rxjs';

    import StudentTable from '../components/StudentTable.svelte';
    import StudentFilters from '../components/StudentFilters.svelte';
    import Pagination from '../components/Pagination.svelte';
    import LoadingSpinner from '../components/LoadingSpinner.svelte';

    import { getStudents, deleteStudent } from '../services/studentsApi.js';
    import { createStudentSearch } from '../rxjs/studentSearch.js';

    // Роль пользователя передаёт App.svelte
    export let isAdmin = false;

    // Функция перехода на другую страницу
    export let navigate = () => {};

    // Данные студентов
    let students = [];

    // Состояние страницы
    let loading = true;
    let deleting = false;
    let error = '';

    // Настройки пагинации
    let page = 1;
    let size = 10;

    // Фильтры и сортировка
    let filters = {
        search: '',
        group: '',
        dormNumber: '',
        sortBy: 'id',
        sortOrder: 'asc'
    };

    // Экземпляр реактивного поиска
    let studentSearch;

    // Observable, периодически генерирующий значения
    const POLLING_INTERVAL = 5000;

    // Формируем параметры запроса
    function getParams() {
        return {
            ...filters,
            page,
            size
        };
    }

    // Инициирует загрузку списка студентов через реактивный поток RxJS
    function loadStudents(showLoading = true) {
        if (showLoading) {
            loading = true;
        }

        error = ''; //очистка предыдущей ошибки

        studentSearch.search(getParams());
    }

    // Обработка результата поиска
    function handleResult(result) {
        loading = false;

        if (result.error) {
            error = result.error.message || 'Не удалось загрузить студентов';
            students = [];
            return;
        }

        if (!Array.isArray(result.students)) {
            error = 'Сервер вернул некорректный список студентов';
            students = [];
            return;
        }

        if (result.students.length === 0 && page > 1) {
            page -= 1;
            loadStudents();
            return;
        }

        students = result.students;
    }

    // Изменение фильтров
    function changeFilters(newFilters) {
        filters = newFilters;

        // При изменении фильтров возвращаемся на первую страницу
        page = 1;
        loadStudents();
    }

    // Сброс фильтров
    function resetFilters() {
        filters = {
            search: '',
            group: '',
            dormNumber: '',
            sortBy: 'id',
            sortOrder: 'asc'
        };

        page = 1;
        loadStudents();
    }

    // Переход на другую страницу
    function changePage(newPage) {
        page = newPage;
        loadStudents();
    }

    // Изменение количества записей на странице
    function changeSize(newSize) {
        size = newSize;
        page = 1;
        loadStudents();
    }

    // Просмотр информации о студенте
    function viewStudent(id) {
        navigate(`/students/${id}`);
    }

    // Редактирование студента
    function editStudent(id) {
        if (isAdmin) {
            navigate(`/students/${id}/edit`);
        }
    }

    // Добавление студента
    function addStudent() {
        if (isAdmin) {
            navigate('/students/new');
        }
    }

    // Удаление студента
    async function removeStudent(id) {
        if (!isAdmin || deleting) return;

        deleting = true;
        error = '';

        try {
            await deleteStudent(id);

            // После удаления обновляем список
            loadStudents();

        } catch (err) {
            error = err.message || 'Не удалось удалить студента';

        } finally {
            deleting = false;
        }
    }
<!-- POLLING -->
    // При открытии страницы подключаем RxJS
    onMount(() => {
        studentSearch = createStudentSearch(handleResult);

        // Первая загрузка студентов
        loadStudents();

        // Подписка на поток
        const pollingSubscription = interval(POLLING_INTERVAL)
            .subscribe(() => {
                // Не обновляем список во время удаления
                if (!deleting) {
                    // Фоновое обновление без индикатора загрузки
                    loadStudents(false);
                }
            });

        // При закрытии страницы удаляем подписку
        return () => {
            pollingSubscription.unsubscribe();
            studentSearch.destroy();
        };
    });
</script>

<!-- Заголовок страницы -->
<div class="view__header">
    <h1>📋 Список студентов</h1>

    {#if isAdmin}
        <button
            type="button"
            class="btn btn--primary"
            on:click={addStudent}
        >
            ➕ Добавить студента
        </button>
    {/if}
</div>

<!-- Фильтры и поиск -->
<StudentFilters
    {filters}
    onChange={changeFilters}
    onReset={resetFilters}
/>

<!-- Ошибки сервера -->
{#if error}
    <div class="error-message" role="alert">
        {error}
    </div>
{/if}

<!-- Загрузка -->
{#if loading || deleting}
    <LoadingSpinner
        message={deleting ? 'Удаление студента...' : 'Загрузка студентов...'}
    />
{/if}

<!-- Результаты -->
{#if !loading}
    {#if students.length > 0}
        <div class="filters__summary">
            Показано студентов: {students.length}
        </div>

        <StudentTable
            {students}
            {isAdmin}
            onView={viewStudent}
            onEdit={editStudent}
            onDelete={removeStudent}
        />

    {:else if !error}
        <div class="empty-state">
            <p>😺 Студенты не найдены</p>
        </div>
    {/if}

    <!-- Пагинация -->
    {#if !error}
        <Pagination
            {page}
            {size}
            count={students.length}
            loading={loading || deleting}
            onPageChange={changePage}
            onSizeChange={changeSize}
        />
    {/if}
{/if}

