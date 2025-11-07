import { Menu } from "./Menu.js";

async function main() {
  try {
    const menu = new Menu();
    await menu.showMainMenu();
  } catch (error) {
    console.error('Критическая ошибка при запуске:', error);
    console.log('Нажмите Enter для выхода...');
    process.stdin.once('data', () => process.exit(1));
  }
}

// Обработка необработанных исключений
process.on('uncaughtException', (error) => {
  console.error('Необработанное исключение:', error);
  console.log('Нажмите Enter для выхода...');
  process.stdin.once('data', () => process.exit(1));
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Необработанный промис:', reason);
  console.log('Нажмите Enter для выхода...');
  process.stdin.once('data', () => process.exit(1));
});

main();
process.stdin.resume();