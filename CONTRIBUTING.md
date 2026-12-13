<div align="center">
  <a href="https://nbu-rate.info/"><img src="nbu-rate-extension/icon128.png" width="80" height="80" alt="NBU Rate"></a>
  <h1><img src="https://raw.githubusercontent.com/He-Trogati-Mne/NBU-Rate-icons/main/svg/code.svg" width="26" alt=""> Як долучитися до NBU Rate</h1>
  <p><strong>Дякуємо за інтерес до розвитку проєкту!</strong></p>
  <a href="https://github.com/He-Trogati-Mne/NBU-Rate/issues"><img src="https://img.shields.io/github/issues/He-Trogati-Mne/NBU-Rate?style=flat-square&color=1a73e8" alt="Issues"></a>
  <a href="https://github.com/He-Trogati-Mne/NBU-Rate/pulls"><img src="https://img.shields.io/github/issues-pr/He-Trogati-Mne/NBU-Rate?style=flat-square&color=1a73e8" alt="Pull requests"></a>
  <p><a href="https://nbu-rate.info/">Вебсайт</a> · <a href="https://github.com/He-Trogati-Mne/NBU-Rate/discussions">Discussions</a> · <a href="#english-version">English</a></p>
</div>

---

<h2 align="center"><img src="https://raw.githubusercontent.com/He-Trogati-Mne/NBU-Rate-icons/main/svg/tools.svg" width="22" alt=""> З чого почати</h2>

| Компонент | Куди звертатися |
| :--- | :--- |
| Вебсайт, PWA, калькулятори та браузерні розширення | [NBU-Rate](https://github.com/He-Trogati-Mne/NBU-Rate) |
| Парсери, джерела курсів, API та JSON | [nbu-rate-data](https://github.com/He-Trogati-Mne/nbu-rate-data) |
| SVG-іконки | [NBU-Rate-icons](https://github.com/He-Trogati-Mne/NBU-Rate-icons) |
| Telegram-бот | [NBURateInfoBot](https://t.me/NBURateInfoBot); пропозиції через Discussions |

Можна допомогти кодом, перекладами, документацією, тестуванням, покращенням доступності та пропозиціями офіційних джерел даних.

<h2 align="center"><img src="https://raw.githubusercontent.com/He-Trogati-Mne/NBU-Rate-icons/main/svg/info.svg" width="22" alt=""> Повідомити про помилку або запропонувати ідею</h2>

Перед створенням [Issue](https://github.com/He-Trogati-Mne/NBU-Rate/issues/new/choose) перевірте наявні повідомлення. Для помилки вкажіть компонент, версію, браузер і ОС, URL або сторінку, кроки відтворення, очікуваний та фактичний результат. За можливості додайте знеособлений скріншот або лог консолі.

Для нової функції опишіть проблему, бажану поведінку та користь для користувачів. Загальні запитання й обговорення ідей — у [Discussions](https://github.com/He-Trogati-Mne/NBU-Rate/discussions). Вразливості повідомляйте приватно згідно з [SECURITY.md](SECURITY.md).

<h2 align="center"><img src="https://raw.githubusercontent.com/He-Trogati-Mne/NBU-Rate-icons/main/svg/github.svg" width="22" alt=""> Внести зміни</h2>

1. Створіть [форк](https://github.com/He-Trogati-Mne/NBU-Rate/fork) репозиторію.
2. Клонуйте власний форк, замінивши `YOUR_USERNAME` на свій логін:

```bash
git clone https://github.com/YOUR_USERNAME/NBU-Rate.git
cd NBU-Rate
git switch -c feature/short-description
```

3. Внесіть зміни та перевірте їх локально. Не використовуйте робочі секрети або виробничі дані для тестів.
4. Перегляньте зміни (`git diff`) та додайте лише потрібні файли:

```bash
git add path/to/changed-file
git commit -m "Fix: describe the change"
git push -u origin feature/short-description
```

5. Відкрийте [Pull Request](https://github.com/He-Trogati-Mne/NBU-Rate/compare) з гілки форку до `main` (або іншої цільової гілки, якщо розробник про це попросив).
6. Опишіть, що змінилося, як перевіряли та з яким Issue пов'язана зміна. Дочекайтеся перевірки розробником.

### Локальний запуск

**Вебсайт:** із кореня репозиторію запустіть локальний сервер Python 3:

```bash
python -m http.server 8080 --directory docs
```

Відкрийте `http://localhost:8080/`. Частина функцій може залежати від мережевих API, PWA або налаштувань хостингу.

**Chrome / Edge:** відкрийте `chrome://extensions/` або `edge://extensions/`, увімкніть режим розробника та завантажте папку `nbu-rate-extension/` як розпаковане розширення. Для Firefox використовуйте сумісну збірку та тимчасове завантаження через `about:debugging`.

<h2 align="center"><img src="https://raw.githubusercontent.com/He-Trogati-Mne/NBU-Rate-icons/main/svg/settings.svg" width="22" alt=""> Вимоги до змін</h2>

- Зберігайте наявний дизайн та структуру проєкту; не переробляйте сторонні розділи без необхідності.
- Перевіряйте світлу й темну теми, мобільне та настільне відображення, доступність і локалізації.
- Для розширень перевіряйте сумісні браузери, конвертер, кеш, дозволи та поведінку при помилках API.
- Не додавайте дозволи, трекери, зовнішні скрипти або залежності без обґрунтування.
- Використовуйте офіційні джерела фінансових даних, зазначайте походження та умови використання; не підміняйте відсутні курси вигаданими значеннями.
- Не публікуйте токени, приватні ключі, персональні дані або секрети GitHub Actions. Не запускайте тестові парсери з правом запису в робочу базу.
- Дотримуйтеся [GPL-3.0](LICENSE) для коду цього репозиторію та окремих ліцензій сторонніх ресурсів.

### Перед відкриттям Pull Request

- [ ] Описано мету та обсяг змін.
- [ ] Перевірено змінені функції локально.
- [ ] Немає секретів, зайвих файлів або випадкових змін даних.
- [ ] Оновлено документацію й переклади, якщо потрібно.
- [ ] Додано результати перевірки та скріншоти для візуальних змін.

<h2 align="center"><img src="https://raw.githubusercontent.com/He-Trogati-Mne/NBU-Rate-icons/main/svg/privacy.svg" width="22" alt=""> Правила спільноти</h2>

Дотримуйтеся [Кодексу поведінки](CODE_OF_CONDUCT.md). Конструктивна критика вітається. Розробник може попросити уточнення, зміни або відхилити пропозицію, якщо вона не відповідає цілям чи безпеці проєкту.

---

<a name="english-version"></a>
<details>
<summary><img src="https://flagcdn.com/w40/gb.png" width="22" alt=""> <strong>English version</strong></summary>

## Contributing to NBU Rate

Contributions to the website, browser extensions, documentation, translations and accessibility are welcome. Data collection and JSON changes belong in [nbu-rate-data](https://github.com/He-Trogati-Mne/nbu-rate-data); SVG changes belong in [NBU-Rate-icons](https://github.com/He-Trogati-Mne/NBU-Rate-icons).

Search existing issues before reporting a bug. Include the affected component, version, browser/OS, URL, reproduction steps, expected and actual results, and sanitized evidence. Use Discussions for general questions and ideas. Report security issues privately under [SECURITY.md](SECURITY.md).

Fork the repository, create a feature branch, make focused changes, test locally and open a Pull Request targeting `main` unless instructed otherwise. Explain the changes, link relevant issues and describe your tests. The commands and local setup above apply equally to English-speaking contributors.

Preserve the existing design, test supported browsers and themes, validate external data, justify new permissions or dependencies, and never commit secrets or modify production data during tests. Follow the [GPL-3.0 license](LICENSE), third-party licenses and [Code of Conduct](CODE_OF_CONDUCT.md). The maintainer reviews all proposed changes before acceptance.

</details>

---

<div align="center">
  <img src="https://flagcdn.com/w40/ua.png" width="22" alt="Україна">
  <p><strong>NBU Rate — український незалежний проєкт</strong></p>
  Розробник — <a href="https://github.com/He-Trogati-Mne">He_Trogati_Mne</a>
</div>
