// Auth.js
import fs from 'fs-extra';

export class Auth {
  constructor(page) {
    this.page = page;
    this.cookiesPath = './cookies.json';
  }

  async loadCookies() {
    const cookiesExist = await fs.pathExists(this.cookiesPath);
    if (cookiesExist) {
      const cookies = await fs.readJson(this.cookiesPath);
      await this.page.setCookie(...cookies);
      console.log('Куки загружены.');
      return true;
    }
    console.log('Куки не найдены.');
    return false;
  }

  async saveCookies() {
    const cookies = await this.page.cookies();
    await fs.writeJson(this.cookiesPath, cookies, { spaces: 2 });
    console.log('Куки сохранены.');
  }
}