<script>
    import { onMount } from 'svelte';

    import {
        getStudentById,
        createStudent,
        updateStudent
    } from '../services/studentsApi.js';

    import { validateStudent } from '../utils/validation.js';
    import LoadingSpinner from './LoadingSpinner.svelte';
    import FormField from './FormField.svelte';

    // ID есть при редактировании, при создании он null
    export let studentId = null;

    // Переход между страницами
    export let navigate = () => {};

    // Доступ к изменению студентов есть только у ADMIN
    export let isAdmin = false;

    let loading = false;
    let saving = false;
    let error = '';
    let errors = {};

    // Начальные значения формы
    function emptyStudent() {
        return {
            fullName: '',
            group: '',
            isuId: '',
            dormNumber: '',
            roomNumber: '',
            settlementDate: '',
            isForeigner: false,
            notes: ''
        };
    }

    let student = emptyStudent();

    // Загрузка данных при редактировании
    async function loadStudent() {
        loading = true;
        error = '';

        try {
            const result = await getStudentById(studentId);

            if (!result) {
                error = 'Студент не найден';
                return;
            }

            student = {
                fullName: result.fullName ?? '',
                group: result.group ?? '',
                isuId: result.isuId ?? '',
                dormNumber: result.dormNumber ?? '',
                roomNumber: result.roomNumber ?? '',
                settlementDate: result.settlementDate ?? '',
                isForeigner: result.isForeigner ?? false,
                notes: result.notes ?? ''
            };

        } catch (err) {
            error = err.message || 'Не удалось загрузить студента';

        } finally {
            loading = false;
        }
    }

    // Обработка ошибок, которые вернул backend
    function showServerErrors(err) {
        errors = {};

        if (err.details && typeof err.details === 'object') {
            errors = { ...err.details };
        }

        if (err.status === 409) {
            errors = {
                ...errors,
                isuId: err.message || 'Номер ИСУ уже занят'
            };
        }

        error = err.message || 'Не удалось сохранить студента';
    }

    // Сохранение формы
    async function saveStudent() {
        if (!isAdmin || saving || loading) return;

        error = '';
        errors = validateStudent(student);

        // Если есть ошибки, запрос не отправляем
        if (Object.keys(errors).length > 0) {
            return;
        }

        saving = true;

        // Приводим данные к форматам backend
        const studentData = {
            fullName: student.fullName.trim(),
            group: student.group.trim().toUpperCase(),
            isuId: Number(student.isuId),
            dormNumber: Number(student.dormNumber),
            roomNumber: Number(student.roomNumber),
            settlementDate: student.settlementDate,
            isForeigner: student.isForeigner,
            notes: student.notes.trim()
        };

        try {
            if (studentId === null) {
                // Добавление через POST
                await createStudent(studentData);
            } else {
                // Редактирование через PUT
                await updateStudent(studentId, studentData);
            }

            // Возвращаемся к списку без перезагрузки страницы
            navigate('/students');

        } catch (err) {
            showServerErrors(err);

        } finally {
            saving = false;
        }
    }

    // Изменение значения одного поля
    function setField(name, value) {
        student = { ...student, [name]: value };

        // После попытки сохранения обновляем ошибку изменённого поля
        if (Object.hasOwn(errors, name)) {
            const currentError = validateStudent(student)[name];
            const updatedErrors = { ...errors };

            if (currentError) {
                updatedErrors[name] = currentError;
            } else {
                delete updatedErrors[name];
            }

            errors = updatedErrors;
        }
    }

    // Очистка формы
    function resetForm() {
        student = emptyStudent();
        errors = {};
        error = '';
    }

    onMount(() => {
        if (studentId !== null && isAdmin) {
            loadStudent();
        }
    });
</script>

<div class="view__header">
    <h1>
        {studentId === null
            ? '✏️ Добавление студента'
            : '✏️ Редактирование студента'}
    </h1>

    <button
        type="button"
        class="btn btn--secondary"
        on:click={() => navigate('/students')}
    >
        ← Назад к списку
    </button>
</div>

{#if !isAdmin}
    <div class="error-message" role="alert">
        Недостаточно прав для изменения студентов
    </div>

{:else if loading}
    <LoadingSpinner message="Загрузка данных студента..." />

{:else}
    {#if error}
        <div class="error-message" role="alert">
            {error}
        </div>
    {/if}

    <form
        id="student-form"
        novalidate
        autocomplete="off"
        on:submit|preventDefault={saveStudent}
    >
        <div class="form-grid">

            <!-- ФИО -->
            <FormField
                name="form-fullname"
                label="ФИО студента"
                required
                fullWidth
                placeholder="Иванов Иван Иванович"
                minLength={2}
                maxLength={100}
                value={student.fullName}
                error={errors.fullName || ''}
                disabled={saving}
                onChange={(value) => setField('fullName', value)}
            />

            <!-- Группа -->
            <FormField
                name="form-group"
                label="Группа"
                required
                placeholder="P3224"
                maxLength={5}
                value={student.group}
                error={errors.group || ''}
                disabled={saving}
                onChange={(value) => setField('group', value)}
            />

            <!-- ИСУ -->
            <FormField
                name="form-isuid"
                label="ИСУ ID"
                required
                placeholder="123456"
                maxLength={6}
                inputMode="numeric"
                pattern="[0-9]{6}"
                digitsOnly
                value={student.isuId}
                error={errors.isuId || ''}
                disabled={saving}
                onChange={(value) => setField('isuId', value)}
            />

            <!-- Общежитие -->
            <FormField
                name="form-dorm"
                label="Общежитие"
                required
                placeholder="3"
                maxLength={2}
                inputMode="numeric"
                pattern="([1-9]|10)"
                digitsOnly
                value={student.dormNumber}
                error={errors.dormNumber || ''}
                disabled={saving}
                onChange={(value) => setField('dormNumber', value)}
            />

            <!-- Комната -->
            <FormField
                name="form-room"
                label="Комната"
                required
                placeholder="101"
                maxLength={3}
                inputMode="numeric"
                pattern="[0-9]{3}"
                digitsOnly
                value={student.roomNumber}
                error={errors.roomNumber || ''}
                disabled={saving}
                onChange={(value) => setField('roomNumber', value)}
            />

            <!-- Дата заселения -->
            <FormField
                name="form-movein"
                label="Срок заселения"
                type="date"
                required
                min="2018-01-01"
                max="2035-12-31"
                value={student.settlementDate}
                error={errors.settlementDate || ''}
                disabled={saving}
                onChange={(value) => setField('settlementDate', value)}
            />

            <!-- Иностранный студент -->
            <div class="form-group form-group--checkbox">
                <label for="form-foreigner">
                    Иностранец
                </label>

                <input
                    id="form-foreigner"
                    type="checkbox"
                    bind:checked={student.isForeigner}
                    disabled={saving}
                />
            </div>

            <!-- Заметки -->
            <div class="form-group form-group--full">
                <label for="form-notes">
                    Заметки
                </label>

                <textarea
                    id="form-notes"
                    rows="3"
                    maxlength="500"
                    placeholder="Дополнительная информация..."
                    bind:value={student.notes}
                    disabled={saving}
                ></textarea>

                <span class="form-error">
                    {errors.notes || ''}
                </span>
            </div>

        </div>

        <!-- Кнопки формы -->
        <div class="form-actions">
            <button
                type="submit"
                class="btn btn--success"
                disabled={saving}
            >
                {saving ? '⏳ Сохранение...' : '💾 Сохранить'}
            </button>

            <button
                type="button"
                class="btn btn--secondary"
                disabled={saving}
                on:click={resetForm}
            >
                ↺ Очистить
            </button>
        </div>
    </form>
{/if}
