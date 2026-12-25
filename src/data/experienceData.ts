// Auto-generated from src/content/experience.json. Do not edit manually.
// Run "npm run generate:all" to regenerate.
import type { Role, SkillGroup } from "@/types";

export type { Role, SkillGroup };

export const roles: Array<Role & { ru: { title: string; description: string; summary?: string; period: string; location: string; highlights: string[] } }> = [
  {
    ru: {"period":"апр 2026 — сейчас","title":"Инженер по ИИ","description":"Разрабатываю Copilot для инвестиционной платформы. Отвечаю за архитектуру ассистента и инфраструктуру для запуска моделей.","summary":"Copilot для инвестиционной платформы и инфраструктура его моделей.","highlights":["Разделил задачи между группами по 3–4 агента, чтобы ограничить распространение ошибок. Для координации использую Temporal, LangGraph и PydanticAI.","Вынес расчёты и проверку правил в MCP-серверы на Go и Python.","Сравнил Bifrost, APISIX и Kong и выбрал Bifrost для маршрутизации запросов к моделям.","Развернул Langfuse для анализа запросов и настроил Claude Code для команды."],"location":"Тбилиси, Грузия"},
    id: "garage-ai",
    period: "Apr 2026 — Present",
    company: "Garage IT",
    title: "AI Engineer",
    description:
      "I design Copilot for a regulated investment platform and run the infrastructure that hosts its language models.",
    summary: "Copilot for an investment platform and the infrastructure for its models.",
    tags: ["LangGraph", "PydanticAI", "Temporal", "vLLM", "Python"],
    highlights: [
      "Designing a layered multi-agent system with Temporal, LangGraph, and PydanticAI, capped at 3-4 agents per cluster based on error-propagation research",
      "Separated deterministic logic (MCP servers in Go/Python) from LLM reasoning",
      "Selected Bifrost AI Gateway over APISIX and Kong for multi-LLM routing",
      "Deployed Langfuse for LLM observability and set up Claude Code for the engineering team",
    ],
    location: "Tbilisi, Georgia",
  },
  {
    ru: {"period":"дек 2024 — сейчас","title":"Старший Android-разработчик","description":"Переработал главную Activity на 1 500 строк и перевёл выпуск приложения с Ruby на Kotlin. Настроил правила работы с ассистентами для разработки.","summary":"Главная Activity разделена на плагины, CI переведён с Ruby на Kotlin.","highlights":["Разделил главную Activity на 15 независимых плагинов жизненного цикла и исправил более 10 регрессий, приводивших к сбоям.","Унифицировал навигацию в трёх вариантах приложения и перенёс более 80 экранов в общий код.","За восемь недель заменил Fastlane утилитами на Kotlin и включил кеш конфигурации Gradle.","Описал в AGENTS.md правила для Claude Code, Gemini CLI и Codex в трёх репозиториях."],"location":"Тбилиси, Грузия"},
    id: "garage-senior",
    period: "Dec 2024 — Present",
    company: "Garage IT",
    title: "Senior Android Developer",
    description:
      "Decomposed a 1,500-LOC Activity monolith into a plugin architecture, replaced the Ruby CI pipeline with Kotlin tooling, and introduced AI coding agent workflows.",
    summary: "Main Activity split into plugins, CI moved from Ruby to Kotlin.",
    tags: ["Kotlin", "Compose", "CI/CD", "MobileOps", "Claude Code"],
    highlights: [
      "Decomposed the main Activity into 15 standalone lifecycle plugins, stabilized 10+ crash regressions",
      "Unified navigation across 3 app flavors, moved 80+ screens into the shared codebase",
      "Replaced Fastlane/Ruby CI pipeline with Kotlin CLI tools over 8 weeks, unlocking Gradle Configuration Cache",
      "Designed AGENTS.md policy framework across 3 repos for Claude Code, Gemini CLI, and Codex",
    ],
    location: "Tbilisi, Georgia",
  },
  {
    ru: {"period":"ноя 2022 — дек 2024","title":"Android-разработчик","description":"Работал над инвестиционным приложением для трёх регулируемых рынков. Отвечал за сборку, выпуск версий и внутренние инструменты.","summary":"CI/CD, релизы и внутренние инструменты инвестиционной платформы.","highlights":["За два года разделил монолит на более чем 15 модулей Gradle.","Руководил переходом с RxJava на корутины Kotlin в слое данных. Миграцию включали через Firebase Remote Config.","За шесть недель написал бота для управления CI/CD из Slack на Python, Flask и Slack Bolt."],"location":"Тбилиси, Грузия"},
    id: "garage-android",
    period: "Nov 2022 — Dec 2024",
    company: "Garage IT",
    title: "Android Developer",
    description:
      "Android and MobileOps engineer on a multi-asset retail investment platform across 3 regulated markets. Owned the CI/CD infrastructure, release pipeline, and internal developer tooling.",
    summary: "CI/CD, releases and internal tooling for an investment platform.",
    tags: ["Kotlin", "Compose", "Coroutines", "Gradle", "Python"],
    highlights: [
      "Modularized a monolithic codebase into 15+ Gradle modules over 2 years",
      "Led RxJava to Kotlin Coroutines migration across the data layer, shipped behind a Firebase Remote Config toggle",
      "Built the team's CI/CD Slack bot in 6 weeks (Python, Flask, Slack Bolt)",
    ],
    location: "Tbilisi, Georgia",
  },
  {
    ru: {"period":"фев 2022 — ноя 2022","title":"Android-разработчик","description":"Разрабатывал Клипы внутри основного приложения ВКонтакте.","highlights":["Руководил разделением монолита Клипов на отдельные SDK.","Внедрил управление зависимостями через собственную обёртку над Dagger 2.","С помощью Android Profiler сократил время отклика на 2% и потребление памяти на 11%."],"location":"Санкт-Петербург, Россия"},
    id: "vk-mid",
    period: "Feb 2022 — Nov 2022",
    company: "VK",
    title: "Android Developer",
    description:
      "I worked on VK Clips inside the main VK app.",
    tags: ["Kotlin", "Dagger 2", "Material Design", "Modularization"],
    highlights: [
      "Led the transition from a monolithic codebase to a modularized architecture, splitting VK Clips into separate SDKs",
      "Migrated to Dependency Injection with a custom wrapper over Dagger 2",
      "Optimized performance using Android Profiler: 2% faster response time, 11% reduction in memory usage",
    ],
    location: "Saint Petersburg, Russia",
  },
  {
    ru: {"period":"мар 2021 — фев 2022","title":"Младший Android-разработчик","description":"Работал над интерфейсом и настройками приватности VK Клипов.","highlights":["Ускорил работу ключевых элементов интерфейса на 30%. Это помогло увеличить удержание пользователей на 20%.","Реализовал управление приватностью и данными пользователей для видео.","Разработал интерфейс видеоподборок. Вовлечённость выросла на 7%."],"location":"Санкт-Петербург, Россия"},
    id: "vk-junior",
    period: "Mar 2021 — Feb 2022",
    company: "VK",
    title: "Junior Android Developer",
    description:
      "I built the video collections interface and privacy controls for VK Clips.",
    tags: ["Kotlin", "Android SDK", "UI Performance"],
    highlights: [
      "Accelerated key UI elements by 30%, contributing to a 20% increase in user retention",
      "Built a privacy and user data control system for video content",
      "Developed a curated video collections interface, leading to a 7% increase in user engagement",
    ],
    location: "Saint Petersburg, Russia",
  },
  {
    ru: {"period":"фев 2021 — июн 2021","title":"Стажёр по Android-разработке","description":"На стажировке занимался автоматизацией тестов и кроссплатформенной разработкой.","highlights":["Сделал Android-приложение для D&D с характеристиками персонажей, справочником и виртуальными кубиками.","Работал в команде из четырёх человек по Agile."],"location":"Санкт-Петербург, Россия"},
    id: "epam",
    period: "Feb 2021 — Jun 2021",
    company: "EPAM Systems",
    title: "Industrial Practice (Internship)",
    description:
      "Android development internship focused on Agile practices, automated testing, and cross-platform development.",
    tags: ["Kotlin", "Android", ".NET", "Agile"],
    highlights: [
      "Built a companion Android app for D&D: character stats tracking, reference library, virtual dice-rolling",
      "Worked in a cross-functional team of 4 using Agile methodologies",
    ],
    location: "Saint Petersburg, Russia",
  },
  {
    ru: {"period":"сен 2020 — мар 2021","title":"Младший Android-разработчик, неполный день","description":"Сделал Android-приложение для университетских курсов на Kotlin с архитектурой MVVM.","highlights":["Использовал раннюю версию Jetpack Compose, LiveData и Data Binding. Обучил пятерых коллег работе с Jetpack.","Подключил Moodle через REST API и корутины Kotlin.","За первый месяц приложением пользовались более 50 студентов. 75% отзывов были положительными."],"location":"Санкт-Петербург, Россия"},
    id: "leti",
    period: "Sep 2020 — Mar 2021",
    company: "LETI",
    title: "Junior Android Developer (Part-time)",
    description:
      "Built a Kotlin-based Android app with MVVM architecture as a university course hub.",
    tags: ["Kotlin", "Jetpack Compose", "MVVM", "Docker"],
    highlights: [
      "Used Jetpack Compose (Alpha), LiveData, and Data Binding; trained five team members on Jetpack libraries",
      "Integrated with Moodle via RESTful APIs using Kotlin Coroutines",
      "Achieved 50+ active students within one month; 75% positive feedback",
    ],
    location: "Saint Petersburg, Russia",
  },
];

export const skills: Array<SkillGroup & { labelRu: string }> = [
  { label: "Languages", labelRu: "Языки", items: ["Kotlin", "Python", "Go", "Rust", "TypeScript"] },
  { label: "Android", labelRu: "Android", items: ["Jetpack Compose", "Coroutines/Flow", "Koin", "OkHttp/Retrofit", "Gradle", "KSP", "R8"] },
  { label: "iOS", labelRu: "iOS", items: ["Swift", "SwiftUI"] },
  { label: "AI/ML", labelRu: "ИИ и машинное обучение", items: ["LangGraph", "PydanticAI", "Temporal", "vLLM", "Langfuse", "MCP", "Claude Code", "PyTorch", "On-device ML"] },
  { label: "Backend", labelRu: "Бэкенд", items: ["Flask", "FastAPI", "Slack Bolt", "Google Play API", "Firebase"] },
  { label: "DevOps", labelRu: "DevOps", items: ["GitLab CI", "Docker", "Kubernetes", "Helm", "OpenTelemetry", "GKE"] },
  { label: "Tools", labelRu: "Инструменты", items: ["Android Studio", "Obsidian", "Git", "Macrobenchmark", "Baseline Profiles"] },
];
