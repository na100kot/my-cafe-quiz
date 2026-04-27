const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const http = require('http'); // Для Socket.io
const { Server } = require('socket.io'); // Для Socket.io
const restRoutes = require('./rest');
const store = require('./store');

const app = express();
const server = http.createServer(app); // Обертываем app
const io = new Server(server);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'view'));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

app.use('/', restRoutes);

// Главная страница меню
app.get('/', (req, res) => {
    let items = store.getAll();
    const searchQuery = req.query.search || '';
    if (searchQuery) {
        items = items.filter(item => 
            item.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }
    const sortOrder = req.query.sort || 'asc';
    items.sort((a, b) => {
        if (sortOrder === 'asc') return a.name.localeCompare(b.name);
        return b.name.localeCompare(a.name);
    });
    const page = parseInt(req.query.page) || 1;
    const limit = 3;
    const totalPages = Math.ceil(items.length / limit);
    const paginatedItems = items.slice((page - 1) * limit, page * limit);

    res.render('index', {
        items: paginatedItems,
        searchQuery,
        sortOrder,
        currentPage: page,
        totalPages
    });
});

// РОУТ ДЛЯ ЧАТА
app.get('/quiz', (req, res) => {
    res.render('quiz');
});

// ЛОГИКА ВИКТОРИНЫ (Socket.io)
const questions = [
    { q: "Как называется итальянский кофе с молоком?", a: "капучино" },
    { q: "Какой десерт называют 'холодным тортом'?", a: "чизкейк" },
    { q: "Черный кофе с добавлением горячей воды?", a: "американо" }
];
let currentQ = 0;

io.on('connection', (socket) => {
    console.log('User connected');

    socket.on('join', (username) => {
        socket.username = username;
        socket.emit('chat message', { user: 'Сервер', text: `Привет, ${username}! Вопрос: ${questions[currentQ].q}` });
    });

    socket.on('chat message', (msg) => {
        io.emit('chat message', { user: socket.username, text: msg });

        // Проверка ответа
        if (msg.toLowerCase().trim() === questions[currentQ].a) {
            io.emit('chat message', { user: 'Сервер', text: `Правильно! ${socket.username} получает балл.` });
            currentQ = (currentQ + 1) % questions.length;
            io.emit('chat message', { user: 'Сервер', text: `Следующий вопрос: ${questions[currentQ].q}` });
        }
    });

    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});

// ПОРТ ДЛЯ РЕНДЕРА И ЗАПУСК
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});