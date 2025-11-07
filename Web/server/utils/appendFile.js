import fs from 'fs/promises';

export async function appendFile(path, text) {
    try{

        await fs.appendFile(path, text + "\n")
        console.log("ссылка на вакансию успешно сохранена")
    } catch(e) {
        console.log("ссылка на вакансию не сохранена" + e)
    }
}