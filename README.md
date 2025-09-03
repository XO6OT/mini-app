# Создаем файл README.md
New-Item -Path "README.md" -ItemType File -Value @"
# Investment Network Visualizer



Это приложение позволяет искать компании и визуализировать их инвестиционные связи в интерактивном графе.

## Особенности

- Поиск компаний по названию и ИНН
- Подробная информация о компаниях
- Интерактивная визуализация инвестиционных связей
- Экспорт графа в PNG и CSV форматы
- Адаптивный дизайн для всех устройств

## Технологии

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- D3.js для визуализации графов
- React

## Установка и запуск

1. Клонируйте репозиторий:
   ```powershell
   git clone https://github.com/ваш-логин/investment-network-visualizer.git