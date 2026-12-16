# Подключение Firebase Authentication для Аартык

В исходниках настроен Firebase-проект `aartyk-b5a62`. Код может подключиться к проекту, но параметры самого облачного проекта нельзя изменить из ZIP-архива: их нужно проверить в Firebase Console под аккаунтом владельца проекта.

## 1. Включить вход по электронной почте

1. Откройте https://console.firebase.google.com/ и выберите проект `aartyk-b5a62`.
2. Перейдите в **Build → Authentication**.
3. Нажмите **Get started**, если Authentication ещё не запускался.
4. Откройте **Sign-in method**.
5. Включите **Email/Password** и сохраните.

## 2. Разрешить локальный адрес для Web

1. В Authentication откройте **Settings → Authorized domains**.
2. Убедитесь, что присутствует `localhost`.
3. Если приложение запускается по адресу `127.0.0.1`, добавьте и `127.0.0.1`.
4. Для опубликованной Web-версии добавьте её настоящий домен.

`localhost:8081` — это адрес разработки; в список доменов добавляется `localhost` без порта.

## 3. Проверить API key

1. Откройте Google Cloud Console → APIs & Services → Credentials.
2. Найдите API key, соответствующий Web-приложению Firebase.
3. Если для ключа включены ограничения, убедитесь, что разрешён **Identity Toolkit API** и что ограничения сайтов включают локальный адрес разработки.
4. Не отключайте ограничения без необходимости; лучше добавить нужный API и домен.

## 4. Перезапустить проект

В терминале VS Code, из корневой папки проекта:

```bash
npm install
npx expo start --clear
```

Для браузера откройте Web-версию через клавишу `w` или адрес Expo, показанный в терминале.

## 5. Как отличить ошибку Firebase от ошибки сборки

- `auth/unauthorized-domain` — домен не добавлен в Authorized domains.
- `auth/operation-not-allowed` — Email/Password не включён в Sign-in method.
- `auth/invalid-api-key` или `auth/app-not-authorized` — проблема API key или его ограничений.
- `auth/network-request-failed` — браузер/устройство не может связаться с Firebase.
- `Web Bundling failed`, `SyntaxError`, `Identifier ... has already been declared` и HTTP 500 на `index.bundle` — это ошибка сборки Metro/Babel, а не Firebase Authentication. Сначала исправляется ошибка сборки.

## Важно

Firebase Web config (включая `apiKey`) предназначен для клиентского приложения и сам по себе не является секретом. Защита данных должна обеспечиваться правилами Firebase Security Rules и настройками Authentication. Никогда не помещайте в приложение приватный service-account JSON или серверные секреты.
