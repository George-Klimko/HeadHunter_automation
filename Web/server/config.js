// config.js
export const config = {
  browser: {
    headless: false,
    args: [
      '--window-size=1400,900' // Можно увеличить под твои нужды
    ]
  },

  filters: {
        salary: '', // минимальная зарплата
        experience: 'any', // опыт работы
        employment: 'any', // тип занятости
        work: 'any',
    },
  
  viewport: {
    width: 1400,
    height: 900
  },

  urls: {
    headHunter: 'https://hh.ru',
    loginPage: 'https://hh.ru/account/login',
    myVacancies: 'https://chelyabinsk.hh.ru/search/vacancy?resume=ba358ea7ff0ea1f20a0039ed1f4b5570317a6d&hhtmFromLabel=rec_vacancy_show_all&hhtmFrom=main',
  },
};