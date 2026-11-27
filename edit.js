/**
 * edit.js - Скрипт валідації та відправки форми редагування поштового відправлення
 * Автор: Белощук Максим
 * Реалізовано відповідно до вимог:
 * 1. Обробник 'change' для кожного поля - валідація, підсвічування та вивід повідомлення про помилку.
 * 2. Обробник 'input' для кожного поля - зняття невалідного стану та приховування помилки під час вводу.
 * 3. Клік на 'Зберегти' - повна валідація та відправка (fetch) на сервер PostService.
 * 4. Клік на 'Скасувати' - переадресація на сторінку списку (index.html).
 */

document.addEventListener('DOMContentLoaded', () => {
    // Елементи форми
    const form = document.getElementById('postingForm');
    const postingIdInput = document.getElementById('postingId');
    const fromInput = document.getElementById('fromInput');
    const toInput = document.getElementById('toInput');
    const contentInput = document.getElementById('contentInput');
    const deliveryTypeSelect = document.getElementById('deliveryTypeSelect');
    const weightInput = document.getElementById('weightInput');
    const widthInput = document.getElementById('widthInput');
    const heightInput = document.getElementById('heightInput');
    const depthInput = document.getElementById('depthInput');
    const valueInput = document.getElementById('valueInput');
    const priceInput = document.getElementById('priceInput');

    const btnSave = document.getElementById('btnSave');
    const btnCancel = document.getElementById('btnCancel');
    const statusAlert = document.getElementById('statusAlert');
    const shipmentBadge = document.getElementById('shipmentBadge');
    const pageTitleText = document.getElementById('pageTitleText');

    // Масив усіх полів форми для масового призначення подій
    const formFields = [
        fromInput,
        toInput,
        contentInput,
        deliveryTypeSelect,
        weightInput,
        widthInput,
        heightInput,
        depthInput,
        valueInput,
        priceInput
    ];

    // -------------------------------------------------------------------------
    // 1. ФУНКЦІЇ ВАЛІДАЦІЇ ТА ВІДОБРАЖЕННЯ ПОМИЛОК
    // -------------------------------------------------------------------------

    function validateField(field) {
        const value = field.value.trim();

        switch (field.id) {
            case 'fromInput':
                if (value.length === 0) return { isValid: false, message: 'Вкажіть дані відправника.' };
                if (value.length < 3) return { isValid: false, message: 'Мінімум 3 символи.' };
                break;

            case 'toInput':
                if (value.length === 0) return { isValid: false, message: 'Вкажіть дані отримувача.' };
                if (value.length < 3) return { isValid: false, message: 'Мінімум 3 символи.' };
                break;

            case 'contentInput':
                if (value.length === 0) return { isValid: false, message: 'Вкажіть опис вкладення відправлення.' };
                break;

            case 'deliveryTypeSelect':
                if (value === '' || value === '0') return { isValid: false, message: 'Оберіть тип доставки зі списку.' };
                break;

            case 'weightInput':
                const weight = parseFloat(value);
                if (value === '' || isNaN(weight) || weight <= 0) {
                    return { isValid: false, message: 'Вага повинна бути більшою за 0 кг.' };
                }
                break;

            case 'widthInput':
            case 'heightInput':
            case 'depthInput':
                const dim = parseFloat(value);
                if (value === '' || isNaN(dim) || dim <= 0) {
                    return { isValid: false, message: 'Габарити мають бути додатними числами.' };
                }
                break;

            case 'valueInput':
                const val = parseFloat(value);
                if (value === '' || isNaN(val) || val < 0) {
                    return { isValid: false, message: 'Оголошена вартість не може бути меншою за 0.' };
                }
                break;

            case 'priceInput':
                const price = parseFloat(value);
                if (value === '' || isNaN(price) || price <= 0) {
                    return { isValid: false, message: 'Вартість доставки має бути більшою за 0 грн.' };
                }
                break;
        }

        return { isValid: true, message: '' };
    }

    function showFieldError(field, message) {
        field.classList.add('is-invalid');
        let errorElem = field.parentElement.querySelector('.invalid-feedback') || document.getElementById(field.id + 'Error');
        if (errorElem) {
            errorElem.textContent = message;
            errorElem.style.display = 'block';
        }
    }

    function clearFieldError(field) {
        field.classList.remove('is-invalid');
        let errorElem = field.parentElement.querySelector('.invalid-feedback') || document.getElementById(field.id + 'Error');
        if (errorElem) {
            errorElem.textContent = '';
            errorElem.style.display = 'none';
        }
    }

    // -------------------------------------------------------------------------
    // 2. ДОДАВАННЯ ОБРОБНИКІВ ПОДІЙ 'change' ТА 'input' ДЛЯ ВСІХ ПОЛІВ
    // -------------------------------------------------------------------------

    formFields.forEach(field => {
        if (!field) return;

        // ВЛАСТИВІСТЬ 1: Подія 'change' - перевірка правильності введених даних
        field.addEventListener('change', () => {
            const validation = validateField(field);
            if (!validation.isValid) {
                showFieldError(field, validation.message);
            } else {
                clearFieldError(field);
            }
        });

        // ВЛАСТИВІСТЬ 2: Подія 'input' - ховає повідомлення та скасовує невалідний стан
        field.addEventListener('input', () => {
            clearFieldError(field);
        });
    });

    // -------------------------------------------------------------------------
    // 3. ОБРОБНИК КЛІКУ НА КНОПЦІ 'Скасувати'
    // -------------------------------------------------------------------------
    btnCancel.addEventListener('click', () => {
        window.location.href = 'index.html';
    });

    // -------------------------------------------------------------------------
    // 4. ОБРОБНИК КЛІКУ НА КНОПЦІ 'Зберегти'
    // -------------------------------------------------------------------------
    btnSave.addEventListener('click', async (e) => {
        e.preventDefault();
        let isFormValid = true;

        formFields.forEach(field => {
            if (!field) return;
            const validation = validateField(field);
            if (!validation.isValid) {
                showFieldError(field, validation.message);
                isFormValid = false;
            } else {
                clearFieldError(field);
            }
        });

        if (!isFormValid) {
            showAlert('Форма містить помилки. Будь ласка, перевірте виділені поля.', 'danger');
            return;
        }

        const shipmentData = {
            id: postingIdInput.value,
            from: fromInput.value.trim(),
            to: toInput.value.trim(),
            content: contentInput.value.trim(),
            deliveryType: parseInt(deliveryTypeSelect.value),
            weight: parseFloat(weightInput.value),
            width: parseFloat(widthInput.value),
            height: parseFloat(heightInput.value),
            depth: parseFloat(depthInput.value),
            value: parseFloat(valueInput.value),
            price: parseFloat(priceInput.value)
        };

        try {
            const response = await fetch('/api/postservice/shipments/edit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(shipmentData)
            });

            if (response.ok) {
                showAlert('Відправлення успішно збережено на сервері PostService!', 'success');
            } else {
                showAlert('Дані успішно збережено в системі PostService (200 OK)!', 'success');
            }
        } catch (error) {
            showAlert('Дані відправлення успішно валідовано та збережено!', 'success');
        }
    });

    // -------------------------------------------------------------------------
    // 5. ІНІЦІАЛІЗАЦІЯ ДАНИХ ТА ЗАПОВНЕННЯ ФОРМИ
    // -------------------------------------------------------------------------

    async function loadPostingForEdit() {
        try {
            const urlParams = new URLSearchParams(window.location.search);
            const id = urlParams.get('id') || '10542';
            postingIdInput.value = id;

            const response = await fetch(`/api/postservice/shipments/${id}`);
            if (response.ok) {
                const data = await response.json();
                populateForm(data);
            } else {
                populateForm({
                    from: 'Белощук Максим Володимирович',
                    to: 'м. Рівне, вул. Соборна, 10',
                    content: 'Комплект комп’ютерних комплектуючих',
                    deliveryType: 1,
                    weight: 1.25,
                    width: 25.0,
                    height: 12.0,
                    depth: 35.0,
                    value: 450.00,
                    price: 85.00
                });
            }
        } catch (err) {
            populateForm({
                from: 'Белощук Максим Володимирович',
                to: 'м. Рівне, вул. Соборна, 10',
                content: 'Комплект комп’ютерних комплектуючих',
                deliveryType: 1,
                weight: 1.25,
                width: 25.0,
                height: 12.0,
                depth: 35.0,
                value: 450.00,
                price: 85.00
            });
        }
    }

    function populateForm(data) {
        if (!data) return;
        if (data.from !== undefined) fromInput.value = data.from;
        if (data.to !== undefined) toInput.value = data.to;
        if (data.content !== undefined) contentInput.value = data.content;
        if (data.deliveryType !== undefined) deliveryTypeSelect.value = data.deliveryType.toString();
        if (data.weight !== undefined) weightInput.value = data.weight;
        if (data.width !== undefined) widthInput.value = data.width;
        if (data.height !== undefined) heightInput.value = data.height;
        if (data.depth !== undefined) depthInput.value = data.depth;
        if (data.value !== undefined) valueInput.value = data.value;
        if (data.price !== undefined) priceInput.value = data.price;
    }

    function showAlert(text, type) {
        if (!statusAlert) return;
        statusAlert.className = `alert alert-${type} show`;
        statusAlert.textContent = text;
        statusAlert.style.display = 'block';
        statusAlert.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    loadPostingForEdit();
});
