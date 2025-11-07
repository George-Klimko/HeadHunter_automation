import {App} from './App.js';
async function main() {
    const app = new App();
    await app.startRec();
}

main();