import { apiRequest } from '../api/apiClient.js';
import { notifyStudentsChanged } from './studentsSync.js';

const STUDENTS_URL = '/students';

// Убираем пустые значения из фильтров
function cleanParams(params) {
    const result = {};

    for (const key in params) {
        const value = params[key];

        if (value !== '' && value !== null && value !== undefined) {
            result[key] = value;
        }
    }

    return result;
}

// Получение списка студентов
// До двух фильтров используем GET, больше двух - QUERY
export function getStudents(filters = {}, signal) {
    const params = cleanParams(filters);

    // Эти параметры не считаем фильтрами
    const controlFields = ['sortBy', 'sortOrder', 'page', 'size'];

    const filterCount = Object.keys(params)
        .filter(key => !controlFields.includes(key)).length;

    if (filterCount <= 2) {
        const query = new URLSearchParams(params).toString();
        const url = query ? `${STUDENTS_URL}?${query}` : STUDENTS_URL;

        return apiRequest(url, { signal });
    }

    // При большом количестве фильтров отправляем JSON
    return apiRequest(STUDENTS_URL, {
        method: 'QUERY',
        body: params,
        signal
    });
}

// Получение одного студента по ID
export function getStudentById(id) {
    return apiRequest(`${STUDENTS_URL}/${encodeURIComponent(id)}`);
}

// Добавление нового студента
export async function createStudent(student) {
    const result = await apiRequest(STUDENTS_URL, {
        method: 'POST',
        body: student
    });
    notifyStudentsChanged();
    return result;
}

// Полное редактирование студента через PUT
export async function updateStudent(id, student) {
    const result = await apiRequest(`${STUDENTS_URL}/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: student
    });
    notifyStudentsChanged();
    return result;
}

// Удаление студента
export async function deleteStudent(id) {
    const result = await apiRequest(`${STUDENTS_URL}/${encodeURIComponent(id)}`, {
        method: 'DELETE'
    });
    notifyStudentsChanged();
    return result;
}
// Частичное редактирование студента через PATCH
export async function patchStudent(id, changes) {
    const result = await apiRequest(`${STUDENTS_URL}/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: changes
    });
    notifyStudentsChanged();
    return result;
}
