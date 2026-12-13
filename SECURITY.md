<div align="center">
  <a href="https://nbu-rate.info/"><img src="nbu-rate-extension/icon128.png" width="80" height="80" alt="NBU Rate"></a>
  <h1><img src="https://raw.githubusercontent.com/He-Trogati-Mne/NBU-Rate-icons/main/svg/privacy.svg" width="26" height="26" alt=""> Політика безпеки</h1>
  <p><strong>NBU Rate — курси валют, фінансові ринки та інструменти.</strong></p>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-GPL_v3-1a73e8?style=flat-square" alt="GPL v3"></a>
  <img src="https://img.shields.io/badge/Manifest-V3-1a73e8?style=flat-square" alt="Manifest V3">
  <img src="https://img.shields.io/badge/Disclosure-Responsible-1a73e8?style=flat-square" alt="Responsible disclosure">
  <p><a href="https://nbu-rate.info/">Вебсайт</a> · <a href="https://github.com/He-Trogati-Mne/NBU-Rate/releases">Релізи</a> · <a href="#english-version">English</a></p>
</div>

---

<h2 align="center"><img src="https://raw.githubusercontent.com/He-Trogati-Mne/NBU-Rate-icons/main/svg/info.svg" width="22" alt=""> Підтримувані версії</h2>

| Компонент | Підтримка |
| :--- | :---: |
| Остання стабільна версія розширення (Chrome, Edge, Firefox) | Так |
| Opera | Після офіційної публікації |
| Вебсайт nbu-rate.info та код у `main` | Так |
| Попередні версії розширення | Не підтримуються окремо |
| Експериментальні збірки | Без гарантій підтримки |

Використовуйте останню доступну офіційну збірку. Версії в магазинах можуть відрізнятися через модерацію.

<h2 align="center"><img src="https://raw.githubusercontent.com/He-Trogati-Mne/NBU-Rate-icons/main/svg/privacy.svg" width="22" alt=""> Як повідомити про вразливість</h2>

> **Не створюйте публічний Issue або Discussion із деталями невиправленої вразливості, токенами чи персональними даними.**

1. Відкрийте [Security → Report a vulnerability](https://github.com/He-Trogati-Mne/NBU-Rate/security/advisories/new), якщо приватні звіти увімкнено.
2. Опишіть проблему та надайте мінімальний безпечний приклад відтворення.
3. Якщо приватна форма недоступна, попросіть розробника надати приватний канал зв'язку через [профіль GitHub](https://github.com/He-Trogati-Mne) або [Issues](https://github.com/He-Trogati-Mne/NBU-Rate/issues/new), не розкриваючи деталей проблеми. Використовуйте електронну адресу лише якщо її опубліковано самим розробником.

Для проблем збору даних, парсерів або цілісності JSON у окремому репозиторії звертайтеся до [nbu-rate-data](https://github.com/He-Trogati-Mne/nbu-rate-data/security). Для бібліотеки SVG — до [NBU-Rate-icons](https://github.com/He-Trogati-Mne/NBU-Rate-icons/security). Якщо приватний канал там недоступний, використовуйте описаний вище спосіб зв'язку.

### Що додати до звіту

| Параметр | Опис |
| :--- | :--- |
| Компонент | Вебсайт, розширення, PWA, інтеграція API або автоматизація |
| Версія | Версія розширення, браузер, ОС, commit SHA або URL |
| Відтворення | Безпечні кроки, мінімальний приклад та передумови |
| Вплив | Які дані, користувачі або функції можуть постраждати |
| Докази | Знеособлені логи, скріншоти або PoC без реальних секретів |
| Виправлення | Пропозиція, якщо є |
| Подяка | Чи бажаєте ви публічної згадки після виправлення |

<h2 align="center"><img src="https://raw.githubusercontent.com/He-Trogati-Mne/NBU-Rate-icons/main/svg/tools.svg" width="22" alt=""> Сфера безпеки</h2>

До звітів про безпеку належать, зокрема, XSS, небезпечна обробка JSON/HTML, виконання неперевіреного коду, витік секретів, обхід дозволів, підміна фінансових даних, ризики залежностей, кешу PWA та GitHub Actions.

Звичайні затримки синхронізації, помилки верстки, відсутність окремого курсу, обмеження сторонніх API або несумісність зі старим браузером зазвичай є функціональними проблемами. Для них використовуйте [Issues](https://github.com/He-Trogati-Mne/NBU-Rate/issues). Якщо проблема має вплив на безпеку або цілісність даних, повідомляйте приватно.

### Відповідальне дослідження

- Тестуйте лише власні локальні копії та системи, на які маєте дозвіл.
- Не отримуйте доступу до чужих акаунтів, секретів чи персональних даних; не змінюйте робочі JSON та не порушуйте доступність сервісу.
- Не проводьте навантажувальні тести, сканування сторонніх банків або бірж від імені NBU Rate.
- Зупиніть перевірку, щойно підтвердили проблему; узгодьте розкриття з розробником.

### Орієнтовні строки

| Етап | Цільовий строк |
| :--- | :--- |
| Підтвердження отримання | До 72 годин |
| Первинна оцінка | До 7 днів |
| Виправлення критичних проблем | За можливості до 30 днів |
| Публічне повідомлення | За узгодженням після підготовки виправлення |

NBU Rate — незалежний проєкт. Це орієнтири, а не гарантований SLA. Строки залежать від складності проблеми та доступності розробника.

<h2 align="center"><img src="https://raw.githubusercontent.com/He-Trogati-Mne/NBU-Rate-icons/main/svg/code.svg" width="22" alt=""> Архітектура та дозволи</h2>

Розширення v3.0.0 використовує Manifest V3, JavaScript, фонове оновлення курсів, локальні ресурси й браузерне сховище. Нижче наведено дозволи за збереженим маніфестом основної збірки v3.0.0; окремі збірки для магазинів можуть відрізнятися.

| Дозвіл | Призначення |
| :--- | :--- |
| `storage` | Налаштування, кеш, історія та параметри розрахунків |
| `alarms` | Планування фонового оновлення кожні 30 хвилин |
| `https://bank.gov.ua/*` | Офіційні курси НБУ |
| `https://api.privatbank.ua/*` | Публічні курси ПриватБанку |
| `https://api.monobank.ua/*` | Публічні курси monobank |
| `https://api.github.com/*` | Публічні примітки до релізів |

У перевіреному маніфесті немає `tabs`, `history`, `bookmarks` або `content_scripts`. Нові дозволи мають бути обґрунтовані у Pull Request.

Для вебсайту та автоматизації застосовуйте мінімальні привілеї, перевірку вхідних даних, безпечне відображення тексту, контроль сторонніх ресурсів і залежностей. Секрети GitHub Actions, токени бота та ключі API не повинні зберігатися у відкритому коді, клієнтському JavaScript або логах. Публічний JSON не є сховищем секретів.

<h2 align="center"><img src="https://raw.githubusercontent.com/He-Trogati-Mne/NBU-Rate-icons/main/svg/privacy.svg" width="22" alt=""> Приватність</h2>

Розширення призначено для отримання публічних курсів і розрахунків, а не для збору історії переглядів. Налаштування можуть синхронізуватися через браузерний акаунт (`chrome.storage.sync`), а кеш та історія курсів зберігаються локально (`chrome.storage.local`). Мережеві запити до API можуть передавати звичайні технічні метадані відповідним сервісам.

Вебсайт, Telegram-бот та сторонні сервіси мають окремі умови роботи. Детальніше — [політика конфіденційності NBU Rate](https://nbu-rate.info/privacy/) та [README](README.md).

### Подяки та ліцензія

Дякуємо дослідникам, які відповідально повідомляють про проблеми. Публічна згадка можлива за згодою автора звіту. Винагорода за звіт не гарантується.

Код поширюється за умовами [GNU GPL v3.0](LICENSE). Сторонні ресурси можуть мати окремі ліцензії.

---

<a name="english-version"></a>
<details>
<summary><img src="https://flagcdn.com/w40/gb.png" width="22" alt=""> <strong>English version</strong></summary>

## Security policy

NBU Rate covers the website, browser extensions and their integrations. Security support targets the latest stable published extension releases, the production website and the main branch. Opera is supported after publication; older releases and experimental builds are not separately supported.

**Report vulnerabilities privately** using [GitHub private vulnerability reporting](https://github.com/He-Trogati-Mne/NBU-Rate/security/advisories/new), when enabled. If unavailable, ask the maintainer for a private contact channel via their [GitHub profile](https://github.com/He-Trogati-Mne) or a public issue containing no vulnerability details. Never disclose secrets or unpatched exploit details in public issues or discussions.

Include the component, version, browser/OS or commit, safe reproduction steps, impact, sanitized evidence, suggested fix and attribution preference. Report data-collection or SVG-specific issues to the corresponding repositories. Ordinary functional bugs belong in Issues unless they affect security or data integrity.

Test only authorized systems; do not access other users' data, alter production datasets or disrupt services. Coordinate disclosure with the maintainer. Target response times are 72 hours for acknowledgment, seven days for initial assessment and, where feasible, 30 days for critical fixes. These are goals, not guaranteed service levels. No bounty is promised.

The reviewed v3.0.0 extension manifest declares `storage`, `alarms` and host access to NBU, PrivatBank, monobank and GitHub APIs. Store-specific builds may differ. Keep permissions minimal, validate untrusted data, review dependencies and keep credentials out of public code and logs. Browser settings may sync via the browser account; cached rates and history are stored locally. The website, bot and third-party services have separate privacy considerations.

See the [privacy policy](https://nbu-rate.info/privacy/) and [GPL-3.0 license](LICENSE).

</details>

---

<div align="center">
  <img src="https://flagcdn.com/w40/ua.png" width="22" alt="Україна">
  <p><strong>NBU Rate — український незалежний проєкт</strong></p>
  <a href="https://nbu-rate.info/">nbu-rate.info</a>
</div>
