import { Browser } from './Browser.js';
import { Auth } from './Auth.js';
import { config } from './config.js';
import { Delay } from './utils/delay.js';
import { FileReader } from './utils/FileReader.js';


export class App {
  constructor() {
    this.browserManager = new Browser();
    this.delay = new Delay();
    this.authManager = null;

  }

  async startRec() {
    try {
      const coverLetterText = await FileReader.readTextFile('./cover-letter.txt');

      const page = await this.browserManager.launch();
      this.authManager = new Auth(page);

      const isSessionLoaded = await this.authManager.loadCookies();
      
      if (!isSessionLoaded) {
        await this.browserManager.goTo(config.urls.loginPage);
        await this.browserManager.waitForConfirmation();
        await this.authManager.saveCookies();
      } else {
         await this.browserManager.goTo(config.urls.myVacancies, { waitUntil: 'load', timeout: 0 });
      }

      await this.browserManager.respondToAllVacanciesRec(coverLetterText);
      console.log('Логика приложения завершена.');
      
      await this.authManager.saveCookies();
    } catch (error) {
      console.error('Произошла осечка в приложении:', error);
    } finally {
        await this.delay.delay(10000)
    }
  }

  async startFiltr() {
     try {
      const coverLetterText = await FileReader.readTextFile('./cover-letter.txt');

      const page = await this.browserManager.launch();
      this.authManager = new Auth(page);

      const isSessionLoaded = await this.authManager.loadCookies();
      
      if (!isSessionLoaded) {
        await this.browserManager.goTo(config.urls.loginPage);
        await this.browserManager.waitForConfirmation();
        await this.authManager.saveCookies();
      } 
      
      await this.browserManager.goTo(config.urls.headHunter);
      await this.browserManager.respondToAllVacanciesFilt(coverLetterText);


      console.log('Логика приложения завершена.');
      
      await this.authManager.saveCookies();
    } catch (error) {
      console.error('Произошла осечка в приложении:', error);
    } finally {
        await this.delay.delay(10000)
    }
  }
}

