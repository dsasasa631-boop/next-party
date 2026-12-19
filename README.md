# NEXT — публикация на GitHub Pages

1. Создайте на GitHub новый публичный репозиторий next-party.
2. Загрузите в его корень всё содержимое этой папки, сохраняя папку assets. index.html должен оказаться в корне репозитория. Если используете ZIP, сначала распакуйте его: один ZIP-файл не запустит сайт.
3. Settings → Pages → Source: Deploy from a branch → Branch: main → Folder: /(root) → Save.
4. Дождитесь публикации и откройте ссылку из Settings → Pages. Адрес будет вида https://USERNAME.github.io/next-party/.

После публикации ссылка работает через любой интернет, а ваш компьютер можно выключить. Отдельный домен покупать не требуется.

Важное состояние: сайт готов к публикации, но Google Таблица ещё не подключена. Для отправки имени, фамилии и участия необходимо опубликовать подготовленный Apps Script и вставить его URL /exec в config.js, поле sheetsEndpoint. До подключения ответ сохраняется только в браузере гостя.

Настройки GitHub Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
