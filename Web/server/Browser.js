// browser.js
import puppeteer from 'puppeteer';
import { config } from './config.js';
import { ScrollClickButton } from './utils/ScrollClickButton.js';
import { Delay } from './utils/delay.js';
import { appendFile } from './utils/appendFile.js';
import inquirer from 'inquirer';
import { readFile } from 'fs/promises';


export class Browser {
  constructor() {
    this.browser = null;
    this.page  = null;
    this.scrollClick = new ScrollClickButton();
    this.delay = new Delay();
  }

  async launch() {
      this.browser = await puppeteer.launch(config.browser);
      this.page = await this.browser.newPage();
      await this.page.setViewport(config.viewport);
      console.log("БРАУЗЕР СТАРТ S.W.A.G.A");
      return this.page;
  }

  async close() {
      if(this.browser){
        await this.browser.close();
        console.log("Браузер закрыт")
      }
  }

  async goTo(url, options = { waitUntil: 'load', timeout: 90000 }) {
  try {
    await this.page.goto(url, options);
    console.log(`Переход на страницу: ${url}`);
  } catch (e) {
    console.log('Ошибка перехода на страницу:', url, e.message);

    // Сохраняем скриншот для анализа
    await this.page.screenshot({ path: 'goto_error.png', fullPage: true });

    // Предлагаем решить капчу вручную, если она есть
    const captchaPresent = await this.page.$('input[type="checkbox"][name="captcha"]');
    if (captchaPresent) {
      console.log('Обнаружена капча! Решите её в браузере и нажмите Enter...');
      await new Promise(resolve => process.stdin.once('data', resolve));
      // Можно попробовать повторить попытку после капчи
      await this.goTo(url, options);
    } else {
      throw e;
    }
  }
  }

  async clickFirstRespondButton() {// метод для отладки
  try {
    // Пауза 3 секунды (кросс-версионно)
    await new Promise(resolve => setTimeout(resolve, 3000));
    await this.page.evaluate(() => window.scrollBy(0, 500));

    // Дождаться появления хотя бы одной кнопки
    await this.page.waitForFunction(
      () => document.querySelectorAll('[data-qa="vacancy-serp__vacancy_response"]').length > 0,
      { timeout: 20000 }
    );

    const allButtons = await this.page.$$('[data-qa="vacancy-serp__vacancy_response"]');

    if (allButtons.length > 0) {
      await allButtons[0].evaluate(b => b.scrollIntoView({ behavior: 'smooth', block: 'center' }));
      await allButtons[0].click();
      console.log('Отклик отправлен на одну вакансию!');
    } else {
      console.log('Кнопка "Откликнуться" не найдена.');
    }
  } catch (e) {
    console.log('Кнопка "Откликнуться" не появилась или не кликабельна.', e);
  }
  }

  async clickAddCoverLetterButton() {// клик по кнопке добавить сопроводительное
      try {
        await this.page.waitForSelector('button[data-qa="add-cover-letter"]', { timeout: 5000 });
        await this.page.click('button[data-qa="add-cover-letter"]');
        console.log('Кликнул "Добавить сопроводительное"');
        // Пауза 10 секунд после клика
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (e) {
        console.log('Кнопка "Добавить сопроводительное" не найдена или не кликабельна.', e);
      }
  }
  async fillCoverLetter(text) {// ввод сопроводительного письма 
  try {
    
    
    await this.page.waitForSelector('textarea[data-qa="vacancy-response-popup-form-letter-input"]', { timeout: 5000 });
    // Вставляем текст в textarea
    await this.page.type('textarea[data-qa="vacancy-response-popup-form-letter-input"]', text, { delay: 2 });

    console.log('Сопроводительное письмо вставлено!');
    // Пауза 10 секунд для просмотра (можешь убрать если не нужно)
  } catch (e) {
    console.log('Поле для сопроводительного письма не найдено или не удалось вставить текст.', e);
  }
  }
  async submitCoverLetter() { // отправка отклика 
  try {
    
    await this.page.click('button[data-qa="vacancy-response-submit-popup"]');
    console.log('Кликнул на кнопку "Откликнуться" (отправка сопроводительного).');
    // Пауза для просмотра результата (можно убрать или уменьшить)
  } catch (e) {
    console.log('Кнопка "Откликнуться" не найдена или не кликабельна.', e);
  }
  }
  async handleVacancyResponse(boolen = false, options) { // чекает появилось ли модальное окно с выбором региона, в будущем прокид параметров для выбора региона 
    const hasPopup = await this.page.$('[data-qa="additional-data-collector__popup-title"]');
    
    if(hasPopup) {
      console.log("появилось модальное окно для выбора региона")
    }
  }
  async respondToAllVacanciesRec(coverLetterText) {// МАСОВЫЙ ОТКЛИК ПО РЕКАМ
    try {
        // Пауза для прогрузки страницы
        await this.delay.delay(3000)
        
        
        await this.page.waitForFunction(
            () => document.querySelectorAll('[data-qa="vacancy-serp__vacancy_response"]').length > 0,
            { timeout: 20000 }
        );
        
        let vacancyCount = 0;
        const initialUrl = this.page.url();
        while (true) {
          this.delay.delay(3000);
          const allButtons = await this.page.$$('a[data-qa="vacancy-serp__vacancy_response"]');
            if (allButtons.length === 0) {
                console.log('Больше нет кнопок для отклика.');
                break;
            }

            const button = allButtons[vacancyCount];
            if (!button) {
                console.log(`Кнопка для вакансии не найдена.`);
                continue;
            }

            try {
                await this.handleVacancyResponse()
                await this.scrollClick.scrollClick(button);
                
                console.log(`Клик на кнопку отклика для вакансии №${vacancyCount}`);
                await this.delay.delay(3000);

                const currentUrl = this.page.url();
                if (currentUrl !== initialUrl) {
                  await appendFile("./link.txt", currentUrl);
                  console.log('Вакансия требует заполнения анкеты на другой странице. Пропускаем отклик.');
                  await this.goTo("https://chelyabinsk.hh.ru/search/vacancy?resume=ba358ea7ff0ea1f20a0039ed1f4b5570317a6d&hhtmFromLabel=rec_vacancy_show_all&hhtmFrom=main")
                  await this.delay.delay(3000)
                  vacancyCount++;
                  continue;
                }
                

                await this.clickAddCoverLetterButton()
  
                console.log('Появилась стандартная форма для сопроводительного письма.');
                
                await this.fillCoverLetter(coverLetterText);
                await this.submitCoverLetter();
                await this.delay.delay(3000);
                await this.handleVacancyResponse()
                vacancyCount++;
            } catch (e) {
                console.log('Стандартная форма отклика не найдена. Возможно, это вакансия с упрощенным откликом.' + e);
                vacancyCount++;
                console.log('Переходим к следующей вакансии.');
            }
        }
    } catch (e) {
        console.log('Произошла ошибка при массовом отклике на вакансии:', e);
    }
  }
 async respondToAllVacanciesFilt(coverLetterText) {
    try {
        await this.delay.delay(1000);

        // Получаем актуальный конфиг
        const configJson = await this.getConfig();
        const workValue = configJson.filters.work || '';

        // Ждём появления поля поиска
        await this.page.waitForSelector('input[data-qa="search-input"]', { visible: true, timeout: 10000 });

        // Очищаем поле и вводим значение
        await this.page.evaluate(() => {
            const input = document.querySelector('input[data-qa="search-input"]');
            if (input) input.value = '';
        });
        await this.delay.delay(500);

        await this.page.type('input[data-qa="search-input"]', workValue, { delay: 50 });
        await this.delay.delay(500);

        // Кликаем по кнопке поиска и ждём перехода
        const searchBtnSelector = 'button[data-qa="search-button"]';
        await this.page.waitForSelector(searchBtnSelector, { visible: true, timeout: 10000 });
        await Promise.all([
            this.page.click(searchBtnSelector),
            this.page.waitForNavigation({ waitUntil: 'networkidle0' })
        ]);

        console.log('Поиск выполнен по работе:', workValue);
    } catch (e) {
        console.log(e);
    }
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

  async getConfig() {
    const data = await readFile('./config.json', 'utf-8');
    return JSON.parse(data);
}

}