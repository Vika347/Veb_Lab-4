<script>
    // Текущая страница и количество записей
    export let page = 1;
    export let size = 10;

    // Количество студентов на загруженной странице
    export let count = 0;

    // Идёт ли загрузка
    export let loading = false;

    // Функции изменения страницы и размера
    export let onPageChange = () => {};
    export let onSizeChange = () => {};

    // Переход к предыдущей странице
    function previousPage() {
        if (page > 1 && !loading) {
            onPageChange(page - 1);
        }
    }

    // Переход к следующей странице
    function nextPage() {
        if (count === size && !loading) {
            onPageChange(page + 1);
        }
    }

    // Изменение количества студентов на странице
    function changeSize(event) {
        const newSize = Number(event.currentTarget.value);
        onSizeChange(newSize);
    }
</script>

<div class="pagination">

    <div class="pagination__info">
        Страница {page}
    </div>

    <div class="pagination__buttons">
        <button
            type="button"
            class="btn btn--secondary btn--small"
            disabled={page <= 1 || loading}
            on:click={previousPage}
        >
            ← Назад
        </button>

        <button
            type="button"
            class="btn btn--secondary btn--small"
            disabled={count < size || loading}
            on:click={nextPage}
        >
            Вперёд →
        </button>
    </div>

    <div class="pagination__size">
        <label for="page-size">Показывать:</label>

        <select
            id="page-size"
            value={size}
            disabled={loading}
            on:change={changeSize}
        >
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
        </select>
    </div>

</div>

<style>
    /* Оформление в цветах старой ЛР3 */
    .pagination {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 1rem;
        margin-top: 1.2rem;
        color: #596e79;
    }

    .pagination__info {
        font-size: 0.9rem;
        font-weight: 600;
    }

    .pagination__buttons {
        display: flex;
        gap: 0.6rem;
    }

    .pagination__size {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.9rem;
    }

    .pagination__size select {
        padding: 0.4rem 0.7rem;
        border: 1px solid #c7b198;
        border-radius: 10px;
        background: #f0ece2;
        color: #596e79;
        font-family: inherit;
    }
</style>
