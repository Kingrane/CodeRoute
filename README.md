<div align="center">

<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/logo-dark.svg" />
    <img src="public/logo.svg" alt="" width="68" height="68" />
  </picture>
  <br />
  CodeRoute
</h1>

<img src="assets/coderoute.gif" alt="Демо CodeRoute" width="65%" />

<br/>

![коммиты](https://img.shields.io/github/commit-activity/t/Kingrane/CodeRoute?style=flat-square&label=%D0%BA%D0%BE%D0%BC%D0%BC%D0%B8%D1%82%D1%8B&color=1F6FEB)
[![Открыть сайт](https://img.shields.io/badge/ОТКРЫТЬ_САЙТ_%E2%86%97-B94312?style=flat-square)](https://web07-mmcs.sfedu.ru)
[![Резервный сайт](https://img.shields.io/badge/Резерв-52525B?style=flat-square)](https://coderoute.layero.dev)

<br/>

<img src="https://skillicons.dev/icons?i=react,vite,tailwind,cs,dotnet,docker&theme=dark" alt="Стек технологий" />

<br/>

</div>

<br/>

> **CodeRoute** — игровой сервис для изучения программирования: короткие задания, очки, жизни и разбор ошибок.
> Курс построен как дерево уровней, а каждое задание — мини-игра: собрать программу из перемешанных строк, найти строку с ошибкой, угадать вывод.
> Объяснения ошибок и новые задания на слабые темы будет подсказывать ИИ-ассистент.

**Тип проекта:** веб-сервис. **Цель:** помочь новичкам освоить Python короткими уроками. **Задачи:** уроки-мини-игры, проверка ответов, очки и жизни, сохранение прогресса.

## Как это устроено

- **Интерфейс** — React, Vite, Tailwind CSS.
- **Сервер** — ASP.NET Core: отдаёт уроки и проверяет ответы, правильный порядок строк остаётся на сервере.
- **Контент** — JSON в `content/python`; прогресс хранится в `localStorage` браузера.

## Где посмотреть

| Адрес | Что это |
|---|---|
| [web07-mmcs.sfedu.ru](https://web07-mmcs.sfedu.ru) | Основной: на выделенном организаторами сервере |
| [coderoute.layero.dev](https://coderoute.layero.dev) | Резервный: если основной недоступен |

## Как запустить

Нужен Node.js 20+.

```powershell
git clone https://github.com/Kingrane/CodeRoute.git
cd CodeRoute
npm install
npm run dev
```

Сайт откроется на http://localhost:5173

Бэкенд (нужен .NET 10 SDK):

```powershell
dotnet run --project backend/CodeRoute.Api --urls http://127.0.0.1:5070
```

## Что проверить

1. Открыть «Python» и взять урок 1. Для быстрой проверки экрана итогов есть «Тестовый урок» из двух заданий.
2. Собрать строки и специально ошибиться — появится подсказка, жизнь уменьшится.
3. Дойти до итогов и нажать F5 — очки и прогресс сохранятся.

Ограничения: входа нет, прогресс только в браузере. Код Python выполняется в браузере через Pyodide, первый запуск грузит около 10 МБ. Проверено в актуальных Chrome, Firefox и Edge на ширине от 320 до 1280 px.

## Команда:
Борисов Роман, Исоян Анна, Каршинова Мирослава, Чибичян Георгий, Клявина Александра, Мартыненко Кирилл

[![Conributors][contibutors-logo]](https://github.com/Kingrane/CodeRoute/graphs/contributors)

<br/>

<div align="center">

**Сделано командой MOGnit**

<sub>Учебный проект. Не является официальным продуктом университета.</sub>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:FFE6D8,50:FF6B1A,100:BC4312&height=120&section=footer&reversal=true" width="100%" alt="" />

</div>

[contibutors-logo]: https://contrib.rocks/image?repo=Kingrane/CodeRoute
