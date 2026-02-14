const express = require('express');
const path = require('path');
const https = require('https');

const app = express();
const PORT = process.env.PORT || 3000;

// Отдаем статические файлы
app.use(express.static(path.join(__dirname)));

// Главная страница
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Endpoint для проверки здоровья (для пингов)
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'alive', timestamp: new Date().toISOString() });
});

// Функция самопинга для предотвращения засыпания
function keepAlive() {
  const url = process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`;
  
  setInterval(() => {
    https.get(`${url}/health`, (res) => {
      if (res.statusCode === 200) {
        console.log('✅ Keep-alive ping successful');
      } else {
        console.log('⚠️ Keep-alive ping failed');
      }
    }).on('error', (err) => {
      console.log('❌ Keep-alive ping error:', err.message);
    });
  }, 14 * 60 * 1000); // Пинг каждые 14 минут
}

// Запуск сервера
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Сервер запущен на порту ${PORT}`);
  
  // Запускаем keep-alive только на Render (не локально)
  if (process.env.RENDER) {
    console.log('🔄 Keep-alive активирован');
    keepAlive();
  }
});
