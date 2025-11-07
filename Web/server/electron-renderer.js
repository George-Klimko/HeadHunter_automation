// electron-renderer.js
let isRunning = false;

// Функции управления интерфейсом
function switchTab(tabName) {
    // Скрыть все вкладки
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Убрать активность со всех кнопок
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Показать выбранную вкладку
    document.getElementById(`${tabName}-tab`).classList.add('active');
    
    // Активировать кнопку
    event.target.classList.add('active');
}

async function startRec() {
    if (isRunning) {
        updateStatus('Уже выполняется операция...', 'warning');
        return;
    }

    const coverLetter = document.getElementById('coverLetter').value;
    if (!coverLetter.trim()) {
        updateStatus('Введите текст сопроводительного письма!', 'error');
        return;
    }

    isRunning = true;
    updateStatus('Запуск отклика по рекомендациям...', 'info');
    addLog('🚀 Запуск отклика по рекомендациям...');

    try {
        const result = await window.electronAPI.startRec(coverLetter);
        if (result.success) {
            updateStatus('Отклик по рекомендациям завершен!', 'success');
            addLog('✅ Отклик по рекомендациям завершен успешно');
        } else {
            updateStatus(result.message, 'error');
            addLog(`❌ Ошибка: ${result.message}`);
        }
    } catch (error) {
        updateStatus(`Ошибка: ${error.message}`, 'error');
        addLog(`❌ Критическая ошибка: ${error.message}`);
    } finally {
        isRunning = false;
    }
}

async function startFiltr() {
    if (isRunning) {
        updateStatus('Уже выполняется операция...', 'warning');
        return;
    }

    const coverLetter = document.getElementById('coverLetter').value;
    if (!coverLetter.trim()) {
        updateStatus('Введите текст сопроводительного письма!', 'error');
        return;
    }

    isRunning = true;
    updateStatus('Запуск отклика по фильтрам...', 'info');
    addLog('🔍 Запуск отклика по фильтрам...');

    try {
        const result = await window.electronAPI.startFiltr(coverLetter);
        if (result.success) {
            updateStatus('Отклик по фильтрам завершен!', 'success');
            addLog('✅ Отклик по фильтрам завершен успешно');
        } else {
            updateStatus(result.message, 'error');
            addLog(`❌ Ошибка: ${result.message}`);
        }
    } catch (error) {
        updateStatus(`Ошибка: ${error.message}`, 'error');
        addLog(`❌ Критическая ошибка: ${error.message}`);
    } finally {
        isRunning = false;
    }
}

function stopApp() {
    // Здесь можно добавить логику остановки
    updateStatus('Остановка...', 'warning');
    addLog('⏹️ Принудительная остановка');
    isRunning = false;
}

async function loadCoverLetter() {
    try {
        const result = await window.electronAPI.selectFile();
        if (!result.canceled && result.filePaths.length > 0) {
            // Здесь можно добавить чтение файла
            updateStatus('Файл выбран: ' + result.filePaths[0], 'info');
            addLog(`📁 Выбран файл: ${result.filePaths[0]}`);
        }
    } catch (error) {
        updateStatus(`Ошибка выбора файла: ${error.message}`, 'error');
    }
}

async function loadSettings() {
    try {
        const config = await window.electronAPI.getConfig();
        if (config) {
            document.getElementById('headlessMode').value = config.browser?.headless || 'false';
            document.getElementById('workFilter').value = config.filters?.work || '';
            document.getElementById('salaryFilter').value = config.filters?.salary || '';
            document.getElementById('experienceFilter').value = config.filters?.experience || 'any';
            document.getElementById('employmentFilter').value = config.filters?.employment || 'any';
        }
    } catch (error) {
        console.error('Error loading settings:', error);
    }
}

async function saveSettings() {
    const newConfig = {
        browser: {
            headless: document.getElementById('headlessMode').value === 'true',
            args: ["--window-size=1400,900"]
        },
        filters: {
            work: document.getElementById('workFilter').value,
            salary: document.getElementById('salaryFilter').value,
            experience: document.getElementById('experienceFilter').value,
            employment: document.getElementById('employmentFilter').value
        },
        viewport: {
            width: 1400,
            height: 900
        },
        urls: {
            headHunter: "https://hh.ru",
            loginPage: "https://hh.ru/account/login",
            myVacancies: "https://chelyabinsk.hh.ru/search/vacancy?resume=ba358ea7ff0ea1f20a0039ed1f4b5570317a6d&hhtmFromLabel=rec_vacancy_show_all&hhtmFrom=main"
        }
    };

    try {
        const result = await window.electronAPI.saveConfig(newConfig);
        if (result.success) {
            updateStatus('Настройки сохранены!', 'success');
            addLog('💾 Настройки успешно сохранены');
        } else {
            updateStatus(`Ошибка сохранения: ${result.error}`, 'error');
        }
    } catch (error) {
        updateStatus(`Ошибка: ${error.message}`, 'error');
    }
}

function updateStatus(message, type = 'info') {
    const statusElement = document.getElementById('status');
    statusElement.textContent = message;
    
    // Можно добавить цветовое кодирование по типу
    statusElement.style.borderLeftColor = 
        type === 'error' ? '#ff4757' : 
        type === 'warning' ? '#ffa502' : 
        type === 'success' ? '#2ed573' : '#3742fa';
}

function addLog(message) {
    const logElement = document.getElementById('logOutput');
    const timestamp = new Date().toLocaleTimeString();
    logElement.innerHTML += `[${timestamp}] ${message}\n`;
    logElement.scrollTop = logElement.scrollHeight;
}

function clearLogs() {
    document.getElementById('logOutput').innerHTML = 'Логи очищены...\n';
}

// Загружаем настройки при старте
document.addEventListener('DOMContentLoaded', () => {
    loadSettings();
    
    // Загружаем сопроводительное письмо из файла (если есть)
    // Можно добавить загрузку из cover-letter.txt
});

// Слушаем события от главного процесса
window.electronAPI.onSettingsOpen(() => {
    switchTab('settings');
});