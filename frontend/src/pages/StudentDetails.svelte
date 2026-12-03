
<script>
    import { onMount } from 'svelte';
    import { interval } from 'rxjs';

    import { getStudentById } from '../services/studentsApi.js';
    import LoadingSpinner from '../components/LoadingSpinner.svelte';

    // ID студента из адреса страницы
    export let studentId;

    // Роль пользователя и переходы
    export let isAdmin = false;
    export let navigate = () => {};

    let student = null;
    let loading = true;
    let error = '';

    // Интервал автоматического обновления данных
    const POLLING_INTERVAL = 5000;

    // Флаг, предотвращающий одновременные запросы
    let requestInProgress = false;

    // Получаем студента из backend
    async function loadStudent(showLoading = true) {
        if (requestInProgress) return;

        requestInProgress = true;

        if (showLoading) {
            loading = true;
        }

        try {
            const updatedStudent = await getStudentById(studentId);

            student = updatedStudent;
            error = student ? '' : 'Студент не найден';

        } catch (err) {
            if (err.status === 404) {
                student = null;
                error = 'Студент не найден';
            } else if (showLoading || !student) {
                error = err.message || 'Не удалось загрузить студента';
            }

        } finally {
            if (showLoading) {
                loading = false;
            }

            requestInProgress = false;
        }
    }

    // При открытии страницы подключаем polling через RxJS
    onMount(() => {
        // Первая загрузка студента
        loadStudent();

        // Автоматическое обновление данных каждые 5 секунд
        const pollingSubscription = interval(POLLING_INTERVAL)
            .subscribe(() => {
                // Фоновое обновление без индикатора загрузки
                loadStudent(false);
            });

        // При закрытии страницы удаляем подписку
        return () => {
            pollingSubscription.unsubscribe();
        };
    });
</script>

<div class="view__header">
    <h1>📄 Досье студента</h1>

    <button
        type="button"
        class="btn btn--secondary"
        on:click={() => navigate('/students')}
    >
        ← Назад к списку
    </button>
</div>

{#if loading}
    <LoadingSpinner message="Загрузка данных студента..." />

{:else if error}
    <div class="error-message" role="alert">
        {error}
    </div>

{:else if student}
    <div class="profile-card">
        <p>
            <span class="label">ФИО:</span>
            <span class="value">{student.fullName}</span>
        </p>

        <p>
            <span class="label">Группа:</span>
            <span class="value">{student.group}</span>
        </p>

        <p>
            <span class="label">ИСУ ID:</span>
            <span class="value">{student.isuId}</span>
        </p>

        <p>
            <span class="label">Общежитие:</span>
            <span class="value">{student.dormNumber}</span>
        </p>

        <p>
            <span class="label">Комната:</span>
            <span class="value">{student.roomNumber}</span>
        </p>

        <p>
            <span class="label">Дата заселения:</span>
            <span class="value">{student.settlementDate}</span>
        </p>

        <p>
            <span class="label">Иностранец:</span>
            <span class="value">
                {student.isForeigner ? 'Да' : 'Нет'}
            </span>
        </p>

        <p>
            <span class="label">Заметки:</span>
            <span class="value">{student.notes || 'Нет заметок'}</span>
        </p>
    </div>

    {#if isAdmin}
        <div class="form-actions">
            <button
                type="button"
                class="btn btn--primary"
                on:click={() => navigate(`/students/${studentId}/edit`)}
            >
                ✏️ Изменить
            </button>
        </div>
    {/if}
{/if}
