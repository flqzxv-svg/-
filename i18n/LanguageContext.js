import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'aartyk_preferred_language';
const LanguageContext = createContext({ language: 'ru', setLanguage: async () => {} });

const dictionary = {
  en: {
    'Личный кабинет':'Personal account','ВАШ ПРОФИЛЬ':'YOUR PROFILE','Аккаунт Firebase':'Firebase account',
    'Редактирование профиля':'Edit profile','Ваше имя':'Your name','Введите имя':'Enter your name','Сохранить':'Save','Отмена':'Cancel',
    'Пользователь Аартык':'Aartyk user','Email не указан':'Email not provided','Электронная почта подтверждена':'Email verified',
    'Ожидает подтверждения почты':'Email verification pending','Редактировать профиль':'Edit profile','Аартык Плюс':'Aartyk Plus',
    'Подписка активна':'Subscription active','Офлайн-путеводитель и дополнительные возможности':'Offline guide and extra features',
    'Мои разделы':'My sections','Избранное':'Favorites','Музеи и билеты':'Museums and tickets','Отели и гостиницы':'Hotels and accommodation',
    'Офлайн-материалы':'Offline materials','Мои заказы':'My orders','Голосовой помощник':'Voice assistant',
    'Язык приложения':'App language','Выберите предпочтительный язык':'Choose your preferred language',
    'Перевод интерфейса находится в разработке.':'The interface translation is being expanded.',
    'Выйти из аккаунта':'Sign out','Выход из аккаунта':'Sign out','Вы действительно хотите выйти?':'Are you sure you want to sign out?',
    'Выйти':'Sign out','Отмена':'Cancel','Ошибка':'Error','Не удалось выйти из аккаунта.':'Could not sign out.',
    'Введите имя.':'Enter your name.','Необходимо войти в аккаунт.':'Please sign in.','Имя профиля обновлено.':'Profile name updated.',
    'Не удалось обновить профиль. Проверьте подключение.':'Could not update profile. Check your connection.',
    'Не удалось сохранить язык на устройстве.':'Could not save language on this device.',
    'История и культура':'History and culture','Офлайн-путеводитель':'Offline guide','Энциклопедия':'Encyclopedia','Услуги':'Services',
    'Якутия':'Yakutia','Исследовать':'Explore','Карта':'Map','Читать':'Discover','Слушать':'Listen','Профиль':'Profile',
    'Открой Якутию':'Discover Yakutia','Найти место или улус':'Search places or districts','Улусы и районы':'Districts and regions',
    'Категории':'Categories','Найдено объектов:':'Places found:','Ничего не найдено':'Nothing found',
    'Описание':'Description','Голосовой гид':'Audio guide','Прослушать экскурсию':'Listen to the tour','Остановить аудио':'Stop audio',
    'Показать на карте':'Show on map','Подробнее':'Learn more','Музеи':'Museums','Отели':'Hotels','Туры':'Tours',
    'Музеи и билеты':'Museums and tickets','Отели Якутии':'Hotels in Yakutia','Найдите место для проживания':'Find accommodation',
    'Количество ночей':'Number of nights','Количество гостей':'Number of guests','Забронировать':'Book','Предварительный расчёт':'Price estimate',
    'Итого:':'Total:','Ночей:':'Nights:','Гостей:':'Guests:','Демо-заказ оформлен':'Demo order created',
    'Мои заказы':'My orders','История путешествий по Якутии':'Travel history in Yakutia','Пока нет заказов':'No orders yet',
    'Здесь появятся ваши билеты и бронирования':'Your tickets and bookings will appear here','Все':'All','Билеты':'Tickets',
    'Демо-заказ':'Demo order','Отменить заказ':'Cancel order','Отменён':'Cancelled','Номер:':'Number:','Дата оформления:':'Created:',
    'Аудиоэкскурсии по Якутии':'Audio tours of Yakutia','Прослушать':'Listen','Остановить':'Stop',
    'Электронная почта':'Email','Пароль':'Password','Войти':'Sign in','Зарегистрироваться':'Create account',
    'С возвращением!':'Welcome back!','Создать аккаунт':'Create account','Забыли пароль?':'Forgot password?',
    'Нет аккаунта? Зарегистрироваться':'No account? Sign up','Уже есть аккаунт? Войти':'Already have an account? Sign in',
    'ААРТЫК':'AARTYK','Твой путь по Якутии':'Your journey through Yakutia','Сохранить профиль':'Save profile',
    'ИССЛЕДУЙТЕ РЕСПУБЛИКУ':'EXPLORE THE REPUBLIC','КУЛЬТУРА И НАСЛЕДИЕ':'CULTURE AND HERITAGE',
    'ПЛАНИРУЙТЕ ПОЕЗДКУ':'PLAN YOUR TRIP','ПРОЖИВАНИЕ В ЯКУТИИ':'STAY IN YAKUTIA','ПУТЕШЕСТВУЙТЕ СО ЗВУКОМ':'TRAVEL WITH AUDIO',
    'ПРИРОДА · КУЛЬТУРА · ИСТОРИЯ':'NATURE · CULTURE · HISTORY','РЕКОМЕНДУЕМЫЙ МУЗЕЙ':'FEATURED MUSEUM',
    'РЕКОМЕНДУЕМАЯ СТАТЬЯ':'FEATURED ARTICLE','РЕКОМЕНДУЕМЫЙ ТУР':'FEATURED TOUR',
    'Откройте для себя этот регион и спланируйте поездку':'Discover the region and plan your trip',
    'Откройте историю и культуру Якутии':'Discover the history and culture of Yakutia',
    'Узнайте больше о родном крае':'Learn more about your home region','Слушайте истории, знакомьтесь с культурой и природой Якутии.':'Listen to stories and discover Yakutia’s culture and nature.',
    'История Якутии':'History of Yakutia','Карта Якутии':'Map of Yakutia','Все места':'All places','Все музеи':'All museums',
    'Все районы':'All districts','Все статьи':'All articles','Все темы':'All topics','Все услуги':'All services',
    'Найти место':'Find a place','Найти музей':'Find a museum','Найди музеи':'Find museums','Найди гостиницы':'Find hotels',
    'Музеи не найдены':'No museums found','Найдено гостиниц:':'Hotels found:','Попробуйте изменить запрос':'Try changing your search',
    'Попробуйте изменить параметры поиска':'Try changing your search filters','Сбросить поиск':'Clear search','Сбросить фильтры':'Reset filters',
    'Категории':'Categories','Город':'City','Город или гостиница':'City or hotel','Гостиницы':'Hotels',
    'Стоимость за ночь':'Price per night','За ночь':'Per night','Стоимость одного билета':'Price per ticket','Количество билетов':'Number of tickets',
    'Выберите даты':'Choose dates','Дата заезда':'Check-in date','Дата выезда':'Check-out date','Даты проживания':'Stay dates',
    'Дата посещения':'Visit date','Дата заезда не может быть в прошлом':'Check-in date cannot be in the past',
    'Дата выезда должна быть позже даты заезда':'Check-out must be after check-in','Максимальный срок проживания — 30 ночей':'Maximum stay is 30 nights',
    'Имя гостя':'Guest name','Данные гостя':'Guest details','Контактные данные':'Contact details','Способ оплаты':'Payment method',
    'О гостинице':'About the hotel','О музее':'About the museum','Об этом месте':'About this place','На карте':'On the map',
    'Добавить в избранное':'Add to favorites','Удалить из избранного':'Remove from favorites','Сохранить в избранное':'Save to favorites',
    'Пока нет любимых мест':'No favorite places yet','Добавляйте интересные места в избранное':'Add interesting places to your favorites',
    'Все аудиогиды':'All audio guides','Аудиотуры':'Audio tours','Аудиоэкскурсии':'Audio tours','Начать экскурсию':'Start tour',
    'Язык озвучивания':'Narration language','Воспроизводится аудиогид':'Audio guide is playing','Готово к воспроизведению':'Ready to play',
    'Микрофон недоступен. Используйте текстовый ввод.':'Microphone unavailable. Use text input.',
    'Разрешите доступ к микрофону.':'Allow microphone access.','Нажмите, чтобы говорить':'Tap to speak','Введите вопрос...':'Enter a question...',
    'Чем могу помочь?':'How can I help?','Спросите меня о Якутии':'Ask me about Yakutia','Слушаю...':'Listening...',
    'Мои билеты и бронирования':'My tickets and bookings','Здесь будут отображаться ваши билеты и бронирования.':'Your tickets and bookings will appear here.',
    'Билеты и бронирования по Якутии':'Tickets and bookings across Yakutia','Демонстрационный билет':'Demo ticket',
    'Демонстрационное оформление':'Demo checkout','Билет оформлен':'Ticket created','Бронирование оформлено':'Booking created',
    'Демонстрационный билет сохранён':'Demo ticket saved','Заказ сохранён в личном кабинете':'Order saved to your account',
    'Заказ успешно отменён':'Order cancelled successfully','Заказ отменён':'Order cancelled','Заказ отменён?':'Cancel order?',
    'Заказ останется в истории, но будет отмечен как отменённый.':'The order will remain in history but be marked as cancelled.',
    'Недействителен для посещения музея. Оплата не производилась.':'Not valid for museum entry. No payment was made.',
    'Не является реальной бронью.':'This is not a real booking.','Реальные деньги не списываются':'No real money is charged',
    'Реальные деньги не списываются.':'No real money is charged.','Демонстрационный режим':'Demo mode',
    'Выберите подписку':'Choose a subscription','Активировать демо-подписку':'Activate demo subscription',
    'Отключить демо-подписку':'Deactivate demo subscription','Подключить Premium':'Activate Premium',
    'Дополнительные аудиоэкскурсии и офлайн-путеводители':'Extra audio tours and offline guide',
    'Расширенный путеводитель':'Extended guide','Расширенные офлайн-карты':'Extended offline maps',
    'Бесплатные материалы':'Free materials','Дополнительные материалы':'Additional materials',
    'Офлайн-карты Якутии':'Offline maps of Yakutia','Путешествия без интернета':'Travel without internet',
    'Вернуться в каталог':'Back to catalog','Вернуться к музеям':'Back to museums','Вернуться назад':'Go back',
    'Открыть раздел':'Open section','Открой карту':'Open map','Посмотреть музеи':'View museums','Посмотреть гостиницы':'View hotels',
    'Входной билет':'Admission ticket','Количество:':'Quantity:','Стоимость':'Price','Общая стоимость':'Total price',
    'Стоимость проживания':'Accommodation cost','Сумма':'Amount','Итого':'Total','Номер заказа':'Order number',
    'Дата оформления':'Order date','Дата отмены':'Cancellation date','Действует до:':'Valid until:',
    'Электронная почта':'Email','Почта':'Email','Введите правильную электронную почту':'Enter a valid email address',
    'Укажите корректный адрес электронной почты.':'Enter a valid email address.','Заполните email и пароль.':'Enter your email and password.',
    'Пароль должен содержать минимум 6 символов.':'Password must contain at least 6 characters.',
    'Неверный email или пароль.':'Incorrect email or password.','Неправильный формат email.':'Invalid email format.',
    'Этот email уже зарегистрирован.':'This email is already registered.','Проверьте интернет.':'Check your internet connection.',
    'Пока нет заказов':'No orders yet','Заказов:':'Orders:','Остановить аудио':'Stop audio','Прослушать экскурсию':'Listen to the tour',
  },
  sah: {
    'Личный кабинет':'Киһи кабинетa','ВАШ ПРОФИЛЬ':'ЭҺИГИ ПРОФИЛЬ','Аккаунт Firebase':'Firebase аккаунт',
    'Ваше имя':'Эһиги аатыгыт','Сохранить':'Бигэргэт','Отмена':'Төннөр',
    'Электронная почта подтверждена':'Электроннай почта бигэргэтиллибит','Мои разделы':'Мин разделларым',
    'Избранное':'Талбыттарым','Музеи и билеты':'Музейдар уонна билеттэр','Отели и гостиницы':'Отеллар',
    'Офлайн-материалы':'Офлайн материаллар','Мои заказы':'Мин заказтарым','Голосовой помощник':'Саҥарар көмөһө',
    'История и культура':'История уонна культура','Офлайн-путеводитель':'Офлайн путеводитель','Энциклопедия':'Энциклопедия','Услуги':'Услугалар',
    'Язык приложения':'Программа тыла','Выберите предпочтительный язык':'Тылы талын',
    'Выйти из аккаунта':'Аккаунттан тахсыы','Якутия':'Саха сирэ','Карта':'Карта','Профиль':'Профиль',
    'Музеи':'Музейдар','Отели':'Отеллар','Все':'Барыта','Описание':'Сүрүннээһин','Прослушать':'Иһит',
    'Остановить':'Тохтот','Войти':'Кир','Зарегистрироваться':'Регистрация',
  },
};

export function translate(value, language) {
  if (typeof value !== 'string') return value;
  return dictionary[language]?.[value] || value;
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState('ru');
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(saved => {
      if (saved && ['ru', 'en', 'sah'].includes(saved)) setLanguageState(saved);
    }).catch(() => {});
  }, []);
  const setLanguage = useCallback(async value => {
    if (!['ru', 'en', 'sah'].includes(value)) return;
    setLanguageState(value);
    try { await AsyncStorage.setItem(STORAGE_KEY, value); } catch (error) { console.warn('Language save failed', error); }
  }, []);
  const contextValue = useMemo(() => ({ language, setLanguage }), [language, setLanguage]);
  return <LanguageContext.Provider value={contextValue}>{children}</LanguageContext.Provider>;
}

export function useAppLanguage() { return useContext(LanguageContext); }
