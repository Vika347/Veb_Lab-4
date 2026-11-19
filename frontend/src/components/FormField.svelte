<script>
    let {
        name, label, value, error = '',
        type = 'text', placeholder = '', min, max, minLength, maxLength, inputMode,
        pattern, required = false, disabled = false, fullWidth = false,
        digitsOnly = false, onChange, onBlur
    } = $props();

    function handleInput(event) {
        let nextValue = event.currentTarget.value;

        // Для ИСУ, общежития и комнаты разрешаем вводить только цифры
        if (digitsOnly) {
            nextValue = nextValue.replace(/\D/g, '');
            if (maxLength != null) nextValue = nextValue.slice(0, maxLength);
            event.currentTarget.value = nextValue;
        }

        onChange?.(nextValue);
    }
</script>

<div class={fullWidth ? "form-group form-group--full" : "form-group"}>
    <label for={name}>
        {label}{#if required} <span class="required">*</span>{/if}
    </label>
    <input
        id={name}
        {type}
        {placeholder}
        {min}
        {max}
        minlength={minLength}
        maxlength={maxLength}
        inputmode={inputMode}
        {pattern}
        {required}
        {disabled}
        value={value ?? ''}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        oninput={handleInput}
        onblur={onBlur}
    />
    <span class="form-error" id={`${name}-error`} role={error ? 'alert' : undefined}>{error}</span>
</div>
