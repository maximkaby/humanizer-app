// Russian is the reference locale: its shape defines the type for the other locales.
const ru = {
  app: {
    // Temporary name until we have our own brand (HUM-2)
    name: 'Humanizer',
  },
  common: {
    back: 'Назад',
    paste: 'Вставить',
    upload: 'Загрузить',
    copy: 'Копировать',
    copied: 'Скопировано',
    clear: 'Очистить',
    soon: 'Скоро',
    soonMessage: 'Эта функция появится в следующих версиях.',
    words: 'Слов: {{count}} / {{max}}',
    outputLanguage: 'Язык вывода (опционально)',
    result: 'Результат',
    error: 'Что-то пошло не так. Попробуйте ещё раз.',
  },
  time: {
    justNow: 'только что',
    minutesAgo: '{{count}} мин назад',
    hoursAgo: '{{count}} ч назад',
    daysAgo: '{{count}} дн назад',
  },
  tabs: {
    text: 'Текст',
    visual: 'Фото',
    audio: 'Аудио',
    humanize: 'Хуманайзер',
    plagiarism: 'Плагиат',
  },
  header: {
    history: 'История',
    settings: 'Настройки',
  },
  tools: {
    humanizer: {
      title: 'Хуманайзер',
      placeholder: 'Введите текст, чтобы сделать его более человечным…',
      action: 'Хуманизировать',
    },
    detector: {
      title: 'Детектор ИИ',
      inputTitle: 'Текст',
      placeholder: 'Вставьте или введите текст для проверки…',
      action: 'Detect AI',
      pdf: 'PDF',
      chars: '{{count}} / {{max}}',
      recentScans: 'Последние проверки',
      scanSource: 'Текст',
      aiScore: '{{score}}% ИИ',
      verdictAi: 'Вероятно, написано ИИ',
      verdictMixed: 'Есть признаки ИИ',
      verdictHuman: 'Вероятно, написано человеком',
    },
    paraphraser: {
      title: 'Перефразирование',
    },
    visual: {
      title: 'Фото и видео',
      description: 'Проверка, создано ли изображение или видео нейросетью.',
    },
    audio: {
      title: 'Музыка и аудио',
      description: 'Проверка, создана ли музыка или голос нейросетью.',
    },
    plagiarism: {
      title: 'Проверка на плагиат',
      description: 'Поиск совпадений текста в интернете и научных источниках.',
    },
  },
  report: {
    title: 'Отчёт',
    notFound: 'Проверка не найдена. Возможно, её удалили.',
  },
  tones: {
    general: 'Обычный',
    casual: 'Неформальный',
    formal: 'Формальный',
    friendly: 'Дружелюбный',
    funny: 'Весёлый',
  },
  languages: {
    auto: 'Автоопределение',
    en: 'Английский',
    ru: 'Русский',
    uk: 'Украинский',
    pl: 'Польский',
    de: 'Немецкий',
    es: 'Испанский',
    fr: 'Французский',
  },
  settings: {
    title: 'Настройки',
    theme: 'Тема',
    themeLight: 'Светлая',
    themeDark: 'Тёмная',
    themeSystem: 'Как в системе',
    language: 'Язык',
    systemLanguage: 'Как в системе',
  },
  history: {
    title: 'История',
    empty: 'Здесь появятся ваши проверки и тексты.',
  },
};

export default ru;
export type Translations = typeof ru;
