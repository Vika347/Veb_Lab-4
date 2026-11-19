// Реактивный поиск студентов с помощью RxJS

import { Subject, from, of } from 'rxjs';
import { debounceTime, switchMap, catchError, map } from 'rxjs/operators';

import { getStudents } from '../services/studentsApi.js';

// Создаём реактивный поиск
export function createStudentSearch(onResult) {

    // Subject получает новые значения фильтров
    const filters$ = new Subject();

    const subscription = filters$.pipe(

        // Ждём 400 мс после последнего изменения
        debounceTime(400),

        // Используем только результат последнего поиска
        switchMap(filters =>
            from(getStudents(filters)).pipe(

                // Успешный ответ сервера
                map(students => ({
                    students,
                    error: null
                })),

                // Ошибка при запросе
                catchError(error => of({
                    students: [],
                    error
                }))
            )
        )

    ).subscribe(onResult);

    return {
        // Передаём новые фильтры в поток
        search(filters) {
            filters$.next({ ...filters });
        },

        // Удаляем подписку при закрытии страницы
        destroy() {
            subscription.unsubscribe();
            filters$.complete();
        }
    };
}