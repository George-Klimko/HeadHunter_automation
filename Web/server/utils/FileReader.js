import fs from 'fs/promises';

export class FileReader {
  static async readTextFile(path) {
    try {
      return await fs.readFile(path, 'utf-8');
    } catch (err) {
      console.error('Ошибка чтения файла:', path, err);
      throw err;
    }
  }
}