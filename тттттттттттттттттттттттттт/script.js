// Мобильное меню
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.querySelector('.nav-menu');

if (menuToggle) {
    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        menuToggle.innerHTML = navMenu.classList.contains('active') 
            ? '<i class="fas fa-times"></i>' 
            : '<i class="fas fa-bars"></i>';
    });
}

// Закрытие меню при клике на ссылку
document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
    });
});

// Фильтрация материалов по предметам
const filterButtons = document.querySelectorAll('.filter-btn');
const subjectCards = document.querySelectorAll('.subject-card');

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Удаляем активный класс у всех кнопок
        filterButtons.forEach(btn => btn.classList.remove('active'));
        // Добавляем активный класс нажатой кнопке
        button.classList.add('active');
        
        const filterValue = button.getAttribute('data-filter');
        
        // Показываем/скрываем карточки в зависимости от фильтра
        subjectCards.forEach(card => {
            if (filterValue === 'all' || card.getAttribute('data-subject') === filterValue) {
                card.style.display = 'block';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, 10);
            } else {
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 300);
            }
        });
    });
});

// Калькулятор баллов ЕГЭ (первичные -> тестовые)
const calculateBtn = document.getElementById('calculateBtn');
const resetBtn = document.getElementById('resetBtn');
const scoreInputs = document.querySelectorAll('.score-input');
const primaryTotalElement = document.getElementById('primaryTotal');
const testTotalElement = document.getElementById('testTotal');
const resultMessageElement = document.getElementById('resultMessage');
const breakdownListElement = document.getElementById('breakdownList');

// Шкала перевода первичных баллов в тестовые (примерная, основана на данных ФИПИ)
const conversionScales = {
    'russian': [
        {primary: 0, test: 0}, {primary: 10, test: 24}, {primary: 16, test: 36},
        {primary: 22, test: 48}, {primary: 28, test: 60}, {primary: 34, test: 72},
        {primary: 40, test: 84}, {primary: 46, test: 96}, {primary: 58, test: 100}
    ],
    'math': [
        {primary: 0, test: 0}, {primary: 6, test: 27}, {primary: 11, test: 50},
        {primary: 16, test: 68}, {primary: 21, test: 84}, {primary: 26, test: 96},
        {primary: 31, test: 100}
    ],
    'physics': [
        {primary: 0, test: 0}, {primary: 10, test: 36}, {primary: 20, test: 52},
        {primary: 30, test: 68}, {primary: 40, test: 84}, {primary: 53, test: 100}
    ],
    'informatics': [
        {primary: 0, test: 0}, {primary: 7, test: 40}, {primary: 14, test: 60},
        {primary: 21, test: 76}, {primary: 28, test: 92}, {primary: 35, test: 100}
    ],
    'social': [
        {primary: 0, test: 0}, {primary: 9, test: 32}, {primary: 18, test: 48},
        {primary: 27, test: 64}, {primary: 36, test: 80}, {primary: 45, test: 96},
        {primary: 57, test: 100}
    ]
};

// Названия предметов для отображения
const subjectNames = {
    'subject1': 'Русский язык',
    'subject2': 'Математика',
    'subject3': 'Физика',
    'subject4': 'Информатика',
    'subject5': 'Обществознание'
};

// Функция перевода первичных баллов в тестовые
function convertPrimaryToTest(primaryScore, subjectKey) {
    const scales = {
        'subject1': conversionScales.russian,
        'subject2': conversionScales.math,
        'subject3': conversionScales.physics,
        'subject4': conversionScales.informatics,
        'subject5': conversionScales.social
    };
    
    const scale = scales[subjectKey];
    
    if (primaryScore <= 0) return 0;
    if (primaryScore >= scale[scale.length - 1].primary) return scale[scale.length - 1].test;
    
    for (let i = 0; i < scale.length - 1; i++) {
        if (primaryScore >= scale[i].primary && primaryScore <= scale[i + 1].primary) {
            // Линейная интерполяция между точками шкалы
            const prev = scale[i];
            const next = scale[i + 1];
            
            const ratio = (primaryScore - prev.primary) / (next.primary - prev.primary);
            return Math.round(prev.test + ratio * (next.test - prev.test));
        }
    }
    
    return 0;
}

// Функция обновления отображения тестовых баллов для каждого предмета
function updateConvertedScores() {
    scoreInputs.forEach(input => {
        const primaryScore = parseInt(input.value) || 0;
        const testScore = convertPrimaryToTest(primaryScore, input.id);
        const convertedElement = document.getElementById(`converted${input.id.slice(-1)}`);
        
        if (convertedElement) {
            convertedElement.textContent = `Тестовый балл: ${testScore}`;
            
            // Подсветка если баллы выше минимального порога
            if (testScore >= (input.id === 'subject1' ? 24 : (input.id === 'subject2' ? 27 : 40))) {
                convertedElement.style.backgroundColor = 'rgba(32, 201, 151, 0.1)';
                convertedElement.style.color = '#20c997';
                convertedElement.style.fontWeight = '600';
            } else {
                convertedElement.style.backgroundColor = 'rgba(74, 107, 255, 0.08)';
                convertedElement.style.color = 'var(--primary-color)';
                convertedElement.style.fontWeight = '500';
            }
        }
    });
}

// Функция расчета общих баллов
function calculateTotalScores() {
    let primaryTotal = 0;
    let testTotal = 0;
    let breakdownHTML = '';
    
    scoreInputs.forEach(input => {
        const primaryScore = parseInt(input.value) || 0;
        const testScore = convertPrimaryToTest(primaryScore, input.id);
        
        primaryTotal += primaryScore;
        testTotal += testScore;
        
        // Добавляем предмет в детализацию
        const subjectName = subjectNames[input.id] || `Предмет ${input.id.slice(-1)}`;
        breakdownHTML += `
            <div class="breakdown-item">
                <div class="breakdown-subject">${subjectName}</div>
                <div class="breakdown-scores">
                    <span class="breakdown-primary">${primaryScore} первичных</span>
                    <span class="breakdown-test">→ ${testScore} тестовых</span>
                </div>
            </div>
        `;
    });
    
    // Обновляем общие суммы
    primaryTotalElement.textContent = primaryTotal;
    testTotalElement.textContent = testTotal;
    
    // Обновляем детализацию
    breakdownListElement.innerHTML = breakdownHTML || '<div class="breakdown-item">Нет данных</div>';
    
    // Обновляем итоговое сообщение
    updateResultMessage(testTotal);
}

// Функция обновления итогового сообщения
function updateResultMessage(testTotal) {
    let message = "";
    const subjectCount = Array.from(scoreInputs).filter(input => parseInt(input.value) > 0).length;
    
    if (subjectCount === 0) {
        message = "Введите первичные баллы по предметам для расчета тестовых баллов.";
    } else if (testTotal >= 300) {
        message = "Отличный результат! У вас высокие шансы поступить в топовые вузы на бюджетные места.";
    } else if (testTotal >= 220) {
        message = "Хороший результат! Вы сможете претендовать на бюджетные места во многих вузах.";
    } else if (testTotal >= 150) {
        message = "Средний результат. Рассмотрите возможность подачи документов в региональные вузы или на платные отделения.";
    } else {
        message = "Рекомендуем уделить больше времени подготовке к экзаменам. Обратите внимание на раздел 'Материалы'.";
    }
    
    resultMessageElement.textContent = message;
}

// Функция сброса калькулятора
function resetCalculator() {
    scoreInputs.forEach(input => {
        input.value = 0;
    });
    
    updateConvertedScores();
    calculateTotalScores();
}

// События для калькулятора
calculateBtn.addEventListener('click', calculateTotalScores);

resetBtn.addEventListener('click', resetCalculator);

// Автоматический пересчет при изменении значений
scoreInputs.forEach(input => {
    input.addEventListener('input', () => {
        // Ограничиваем значение максимальным первичным баллом
        const maxPrimary = parseInt(input.getAttribute('data-max-primary')) || 100;
        const value = parseInt(input.value) || 0;
        
        if (value > maxPrimary) {
            input.value = maxPrimary;
        } else if (value < 0) {
            input.value = 0;
        }
        
        // Обновляем отображение тестовых баллов и общие суммы
        updateConvertedScores();
        calculateTotalScores();
    });
});

// Плавная прокрутка к разделам при клике на ссылки в меню
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});

// Инициализация калькулятора при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    updateConvertedScores();
    calculateTotalScores();
});

// Дополнительно: создание таблицы соответствия баллов (опционально)
function createScaleTable() {
    // Можно добавить кнопку для просмотра шкалы перевода
    const calculatorForm = document.querySelector('.calculator-form');
    
    const showScaleBtn = document.createElement('button');
    showScaleBtn.type = 'button';
    showScaleBtn.className = 'btn btn-secondary';
    showScaleBtn.innerHTML = '<i class="fas fa-table"></i> Показать шкалу перевода';
    showScaleBtn.style.marginTop = '15px';
    
    showScaleBtn.addEventListener('click', function() {
        // Создаем модальное окно с таблицей
        const modal = document.createElement('div');
        modal.className = 'scale-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Шкала перевода первичных баллов в тестовые</h3>
                    <button class="close-modal"><i class="fas fa-times"></i></button>
                </div>
                <div class="modal-body">
                    <p>Примерная шкала перевода на основе данных ФИПИ прошлых лет</p>
                    <div class="scale-table-container">
                        <table class="scale-table">
                            <thead>
                                <tr>
                                    <th>Предмет</th>
                                    <th>Первичные баллы</th>
                                    <th>Тестовые баллы</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>Русский язык</td>
                                    <td>0-58</td>
                                    <td>0-100</td>
                                </tr>
                                <tr>
                                    <td>Математика (профиль)</td>
                                    <td>0-31</td>
                                    <td>0-100</td>
                                </tr>
                                <tr>
                                    <td>Физика</td>
                                    <td>0-53</td>
                                    <td>0-100</td>
                                </tr>
                                <tr>
                                    <td>Информатика</td>
                                    <td>0-35</td>
                                    <td>0-100</td>
                                </tr>
                                <tr>
                                    <td>Обществознание</td>
                                    <td>0-57</td>
                                    <td>0-100</td>
                                </tr>
                            </tbody>
                        </table>
                        <p class="table-note">* Точная шкала перевода утверждается после проведения экзамена</p>
                    </div>
                </div>
            </div>
        `;
        
        // Добавляем стили для модального окна
        const style = document.createElement('style');
        style.textContent = `
            .scale-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background-color: rgba(0,0,0,0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 1000;
                padding: 20px;
            }
            .modal-content {
                background-color: white;
                border-radius: var(--border-radius);
                max-width: 800px;
                width: 100%;
                max-height: 80vh;
                overflow-y: auto;
                box-shadow: 0 10px 40px rgba(0,0,0,0.2);
            }
            .modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 20px 25px;
                border-bottom: 1px solid var(--gray-light);
            }
            .modal-header h3 {
                margin: 0;
                color: var(--dark-color);
            }
            .close-modal {
                background: none;
                border: none;
                font-size: 20px;
                color: var(--secondary-color);
                cursor: pointer;
                transition: var(--transition);
            }
            .close-modal:hover {
                color: var(--dark-color);
            }
            .modal-body {
                padding: 25px;
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(modal);
        
        // Закрытие модального окна
        modal.querySelector('.close-modal').addEventListener('click', function() {
            document.body.removeChild(modal);
            document.head.removeChild(style);
        });
        
        // Закрытие по клику на фон
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                document.body.removeChild(modal);
                document.head.removeChild(style);
            }
        });
    });
    
    calculatorForm.appendChild(showScaleBtn);
}