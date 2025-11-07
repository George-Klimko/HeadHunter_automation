// Menu.js

import inquirer from 'inquirer';
import chalk from 'chalk';
import { App } from './App.js';
import { config } from './config.js';
import fs from 'fs-extra';
import { Delay } from './utils/delay.js';

export class Menu {
    constructor() {
        this.app = new App();
        this.delay = new Delay();
    }

    async showMainMenu() {
        console.clear();
        console.log(chalk.bold.hex('#FF5733')('========================================'));
        console.log(chalk.bold.hex('#FF5733')('      HH.RU Автоматический отклик'));
        console.log(chalk.bold.hex('#FF5733')('========================================'));

        const questions = [
            {
                type: 'list',
                name: 'action',
                message: chalk.cyan('Выберите действие:'),
                choices: [
                    { name: chalk.green('1. Запустить отклик по рекомендациям'), value: 'startRec' },
                    {name: chalk.green('2. Запустить отклик по выбранным фильтрам'), value: 'startFilt'},
                    { name: chalk.yellow('2. Настройки'), value: 'settings' },
                    { name: chalk.red('3. Выйти'), value: 'exit' },
                ],
            },
        ];

        const { action } = await inquirer.prompt(questions);

        switch (action) {
            case 'startFilt':
                console.log(chalk.green('Запуск авто-отклика...'));
                await this.app.startFiltr()
                break;
            case 'startRec':
                console.log(chalk.green('Запуск авто-отклика...'));
                await this.app.startRec();
                break;
            case 'settings':
                case 'settings':
                await this.showSettingsMenu();
                break;
            
            case 'exit':
                console.log(chalk.yellow('Выход... До свидания!'));
                process.exit(0);
                break;
        }
    }

 async returnToMenu() {
        const questions = [
            {
                type: 'list',
                name: 'returnAction',
                message: chalk.cyan('Выберите действие:'),
                choices: [
                    { name: chalk.green('Вернуться в главное меню'), value: 'main' },
                    { name: chalk.red('Выйти'), value: 'exit' },
                ],
            },
        ];

        const { returnAction } = await inquirer.prompt(questions);

        if (returnAction === 'main') {
            await this.showMainMenu();
        } else {
            console.log(chalk.yellow('Выход... До свидания!'));
            process.exit(0);
        }
    }

    async saveConfig() {
        try {
            await fs.writeJson('./config.json', config, { spaces: 2 });
        } catch (error) {
            console.error('Ошибка сохранения настроек:', error);
        }
    }
    
    async showFiltersMenu() {// открывает настройк и фильтров
        console.clear();
        console.log(chalk.bold.hex('#FF5733')('========================================'));
        console.log(chalk.bold.hex('#FF5733')('           НАСТРОЙКА ФИЛЬТРОВ'));
        console.log(chalk.bold.hex('#FF5733')('========================================'));

        try {
            const configData = await fs.readJson('./config.json');
            Object.assign(config.filters, configData.filters);
        } catch (error) {
            console.log('Не удалось загрузить актуальные настройки фильтров');
        }

        const currentSalary = config.filters?.salary ? `${config.filters.salary} руб` : 'Не задана';
        const currentExperience = config.filters?.experience || 'Любой';
        const currentEmployment = config.filters?.employment || 'Любая';
        const currentWork = config.filters?.work || 'Любая';

        const filterQuestions = [
            {
                type: 'list',
                name: 'filterAction',
                message: chalk.cyan('Выберите фильтр для настройки:'),
                choices: [
                    {name: chalk.gray(`Работа: ${currentWork}`), value: 'work' },
                    { name: chalk.green(`Зарплата: ${currentSalary}`), value: 'salary' },
                    { name: chalk.yellow(`Опыт работы: ${currentExperience}`), value: 'experience' },
                    { name: chalk.blue(`Тип занятости: ${currentEmployment}`), value: 'employment' },
                    new inquirer.Separator(),
                    { name: chalk.red('Назад'), value: 'back' }
                ]
            }
        ];

        const { filterAction } = await inquirer.prompt(filterQuestions);
        
        switch (filterAction) {
            case 'work': 
                await this.setWorkFilter();
                break;

            case 'salary':
                await this.setSalaryFilter();
                break;
            case 'experience':
                await this.setExperienceFilter();
                break;
            case 'employment':
                await this.setEmploymentFilter();
                break;
            case 'back':
                return; // Просто возвращаемся в предыдущее меню
        }
        await this.showFiltersMenu();
    }

    async setWorkFilter() { // ввод работы
        const workQuestions = [
            {
                type: 'input',
                name: 'work',
                message: chalk.cyan('Введите название должности (например: "JavaScript разработчик"):'),
                default: config.filters?.work || '',
                validate: (value) => {
                    if (value.length > 100) return 'Название слишком длинное (макс. 100 символов)';
                    return true;
                }
            }
        ];

        const { work } = await inquirer.prompt(workQuestions);
        config.filters = config.filters || {};
        config.filters.work = work.trim(); // Убираем лишние пробелы
        await this.saveConfig();
        
        console.log(chalk.green(`Должность установлена: ${work || 'Не задана'}`));
        await this.delay.delay(1000);
    }

    async setSalaryFilter() { // ввод зарплаты 
    const salaryQuestions = [
        {
            type: 'input',
            name: 'salary',
            message: chalk.cyan('Введите минимальную зарплату (руб):'),
            default: config.filters?.salary || '',
            validate: (value) => {
                if (value === '') return true; // Пустое значение - ок
                if (!/^\d+$/.test(value)) return 'Введите число';
                return true;
            }
        }
    ];

    const { salary } = await inquirer.prompt(salaryQuestions);
    config.filters = config.filters || {};
    config.filters.salary = salary;
    await this.saveConfig();
    
    console.log(chalk.green(`Минимальная зарплата установлена: ${salary || 'Не задана'}`));
    
    }

    async setExperienceFilter() { // опыт работы
        const experienceOptions = [
            { name: 'Любой', value: 'any' },
            { name: 'Нет опыта', value: 'noExperience' },
            { name: 'От 1 года', value: '1-3' },
            { name: 'От 3 лет', value: '3-6' },
            { name: 'Более 6 лет', value: '6+' }
        ];

        const experienceQuestions = [
            {
                type: 'list',
                name: 'experience',
                message: chalk.cyan('Выберите опыт работы:'),
                choices: experienceOptions,
                default: experienceOptions.findIndex(opt => opt.value === (config.filters?.experience || 'any'))
            }
        ];

        const { experience } = await inquirer.prompt(experienceQuestions);
        config.filters = config.filters || {};
        config.filters.experience = experience;
        await this.saveConfig();
        
        const selectedName = experienceOptions.find(opt => opt.value === experience)?.name || 'Любой';
        console.log(chalk.green(`Опыт работы установлен: ${selectedName}`));
        
    }

    async setEmploymentFilter() { // тип занятости
        const employmentOptions = [
            { name: chalk.yellow('Любая'), value: 'any' },
            { name: chalk.yellow('Полная занятость'), value: 'full' },
            { name: chalk.yellow('Частичная занятость'), value: 'part' },
            { name: chalk.yellow('Проектная работа'), value: 'project' },
            { name: chalk.yellow('Стажировка'), value: 'internship' }
        ];

        const employmentQuestions = [
            {
                type: 'list',
                name: 'employment',
                message: chalk.cyan('Выберите тип занятости:'),
                choices: employmentOptions,
                default: employmentOptions.findIndex(opt => opt.value === (config.filters?.employment || 'any'))
            }
        ];

        const { employment } = await inquirer.prompt(employmentQuestions);
        config.filters = config.filters || {};
        config.filters.employment = employment;
        await this.saveConfig();
        
        const selectedName = employmentOptions.find(opt => opt.value === employment)?.name || 'Любая';
        console.log(chalk.green(`Тип занятости установлен: ${selectedName}`));
    
    }

    async showSettingsMenu() { // настройки
        let shouldExit = false;

        while (!shouldExit) {
            console.clear();
            console.log(chalk.bold.hex('#FF5733')('========================================'));
            console.log(chalk.bold.hex('#FF5733')('              НАСТРОЙКИ'));
            console.log(chalk.bold.hex('#FF5733')('========================================'));

            // Всегда получаем актуальное значение из config
            const headlessStatus = config.browser.headless ? 'Скрытый' : 'Видимый';
            const newHeadlessStatus = config.browser.headless ? 'Показать' : 'Скрыть';

            const questions = [
                {
                    type: 'list',
                    name: 'settingAction',
                    message: chalk.cyan('Текущие настройки:'),
                    choices: [
                        { 
                            name: chalk.yellow(`Видимость браузера: ${headlessStatus} (${newHeadlessStatus})`), 
                            value: 'toggleHeadless' 
                        }, { 
                            name: chalk.blue('Настройка фильтров'), 
                            value: 'filters' 
                        },

                        new inquirer.Separator(),
                        { name: chalk.red('Назад'), value: 'back' }
                    ]
                }
            ];

            const { settingAction } = await inquirer.prompt(questions);

            switch (settingAction) {
                case 'toggleHeadless':
                    // Инвертируем текущее значение
                    config.browser.headless = !config.browser.headless;
                    
                    // Сохраняем изменения в файл
                    await this.saveConfig();
                    
                    console.log(chalk.green(
                        `\nВидимость браузера изменена на: ${config.browser.headless ? 'Скрытый' : 'Видимый'}`
                    ));
                    
                    // Вместо pressAnyKey используем обычный вопрос для продолжения
                    const continueQuestion = [
                        {
                            type: 'confirm',
                            name: 'continue',
                            message: chalk.cyan('Продолжить настройки?'),
                            default: true
                        }
                    ];
                    
                    const { continue: continueSettings } = await inquirer.prompt(continueQuestion);
                    
                    if (!continueSettings) {
                        shouldExit = true;
                    }
                    break;

                case 'back':
                    shouldExit = true;
                    break;
                
                case 'filters':
                    await this.showFiltersMenu();
                    break;
            }
        }

        // Возвращаемся в главное меню
        await this.showMainMenu();
    }

    async waitForConfirmation() {// вход в аккаунт
        const questions = [
            {
                type: 'input',
                name: 'confirm',
                message: 'Пожалуйста, войдите в аккаунт и введите "y" для продолжения:',
                validate: (input) => {
                    if (input.toLowerCase() === 'y') {
                        return true;
                    }
                    return 'Пожалуйста, введите "y" для продолжения';
                }
            }
        ];

        await inquirer.prompt(questions);
    }

}