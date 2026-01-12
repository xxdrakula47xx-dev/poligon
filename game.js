// Константы и настройки
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 500;
const GRID_SIZE = 20;
const GRID_WIDTH = CANVAS_WIDTH / GRID_SIZE;
const GRID_HEIGHT = CANVAS_HEIGHT / GRID_SIZE;

// Цвета Apple Style
const COLORS = {
    background: '#000000',
    grid: 'rgba(255, 255, 255, 0.03)',
    snakeHead: '#FFFFFF',
    snakeBody: '#007AFF', // Apple Blue
    apple: '#FF3B30', // Apple Red
    goldenApple: '#FFD60A', // Apple Yellow
    text: '#FFFFFF'
};

// Дерзкие фразы
const PHRASES = {
    eat: [
        "Красава, жри дальше!",
        "Опа, хавчик!",
        "Хорош, не подавись!",
        "Четко в рот!",
        "Еще одно, сучка!",
        "Расти большой, не будь лапшой!",
        "Ам-ням, епты!"
    ],
    levelUp: [
        "Ого, уровень вырос! Не просри!",
        "Быстрее, выше, сильнее! Давай!",
        "Ты че, киберспортсмен?",
        "Нормально ты разогнался!",
        "Не расслабляйся, бро!"
    ],
    gameOver: [
        "Ну ты и лошара!",
        "Руки из жопы, че сказать...",
        "Опять сдох? Серьезно?",
        "Иди тренируйся, дно!",
        "Это было жалко.",
        "Пздц ты кривой!",
        "F в чат этому нубу."
    ],
    start: [
        "Покажи, на что способен!",
        "Только не сдохни сразу.",
        "Погнали, ковбой!",
        "Время жрать!"
    ]
};

function showPhrase(type) {
    const container = document.getElementById('phrase-container');
    if (!container) return;
    
    const phraseList = PHRASES[type];
    const phrase = phraseList[Math.floor(Math.random() * phraseList.length)];
    
    const toast = document.createElement('div');
    toast.className = 'phrase-toast';
    toast.textContent = phrase;
    
    // Очищаем старые фразы
    container.innerHTML = '';
    container.appendChild(toast);
    
    setTimeout(() => {
        if (toast.parentNode === container) {
            container.removeChild(toast);
        }
    }, 2500);
}

// Элементы DOM
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const levelElement = document.getElementById('level');
const snakeLengthElement = document.getElementById('snake-length');
const applesEatenElement = document.getElementById('apples-eaten');
const gameTimeElement = document.getElementById('game-time');
const speedElement = document.getElementById('speed');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const helpBtn = document.getElementById('help-btn');
const gameOverlay = document.getElementById('game-overlay');
const soundToggle = document.getElementById('sound-toggle');
const gridToggle = document.getElementById('grid-toggle');
const speedSlider = document.getElementById('speed-slider');
const speedValue = document.getElementById('speed-value');
const helpModal = document.getElementById('help-modal');
const closeModal = document.querySelector('.close');

// Состояние игры
let snake = [];
let food = { x: 0, y: 0, isGolden: false };
let direction = 'right';
let nextDirection = 'right';
let gameRunning = false;
let gamePaused = false;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let level = 1;
let applesEaten = 0;
let gameStartTime = 0;
let gameTimer = 0;
let gameSpeed = 1;
let animationId = null;

// Инициализация игры
function init() {
    // Установка начальных значений
    highScoreElement.textContent = highScore;
    
    // Создание начальной змейки
    snake = [
        { x: 5, y: 10 },
        { x: 4, y: 10 },
        { x: 3, y: 10 }
    ];
    
    // Генерация первой еды
    generateFood();
    
    // Отрисовка начального состояния
    draw();
    
    // Обновление интерфейса
    updateUI();
}

// Генерация еды
function generateFood() {
    let foodOnSnake;
    do {
        foodOnSnake = false;
        food.x = Math.floor(Math.random() * GRID_WIDTH);
        food.y = Math.floor(Math.random() * GRID_HEIGHT);
        
        // Проверка, не находится ли еда на змейке
        for (let segment of snake) {
            if (segment.x === food.x && segment.y === food.y) {
                foodOnSnake = true;
                break;
            }
        }
        
        // Случайно делаем еду золотой (10% шанс)
        food.isGolden = Math.random() < 0.1;
    } while (foodOnSnake);
}

// Отрисовка сетки
function drawGrid() {
    if (!gridToggle.checked) return;
    
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 0.5;
    
    // Вертикальные линии
    for (let x = 0; x <= CANVAS_WIDTH; x += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CANVAS_HEIGHT);
        ctx.stroke();
    }
    
    // Горизонтальные линии
    for (let y = 0; y <= CANVAS_HEIGHT; y += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_WIDTH, y);
        ctx.stroke();
    }
}

// Отрисовка змейки
function drawSnake() {
    // Отрисовка тела
    for (let i = 0; i < snake.length; i++) {
        const segment = snake[i];
        const x = segment.x * GRID_SIZE;
        const y = segment.y * GRID_SIZE;
        
        // Голова рисуется другим цветом
        if (i === 0) {
            ctx.fillStyle = COLORS.snakeHead;
            ctx.shadowColor = COLORS.snakeHead;
            ctx.shadowBlur = 10;
        } else {
            ctx.fillStyle = COLORS.snakeBody;
            ctx.shadowColor = COLORS.snakeBody;
            ctx.shadowBlur = 5;
        }
        
        // Скругленные квадраты для более красивого вида
        ctx.fillRect(x + 1, y + 1, GRID_SIZE - 2, GRID_SIZE - 2);
        
        // Глаза на голове
        if (i === 0) {
            ctx.fillStyle = '#000';
            const eyeSize = GRID_SIZE / 5;
            
            // Позиция глаз в зависимости от направления
            let leftEyeX, leftEyeY, rightEyeX, rightEyeY;
            
            switch(direction) {
                case 'right':
                    leftEyeX = x + GRID_SIZE - eyeSize - 2;
                    leftEyeY = y + eyeSize * 1.5;
                    rightEyeX = x + GRID_SIZE - eyeSize - 2;
                    rightEyeY = y + GRID_SIZE - eyeSize * 2.5;
                    break;
                case 'left':
                    leftEyeX = x + 2;
                    leftEyeY = y + eyeSize * 1.5;
                    rightEyeX = x + 2;
                    rightEyeY = y + GRID_SIZE - eyeSize * 2.5;
                    break;
                case 'up':
                    leftEyeX = x + eyeSize * 1.5;
                    leftEyeY = y + 2;
                    rightEyeX = x + GRID_SIZE - eyeSize * 2.5;
                    rightEyeY = y + 2;
                    break;
                case 'down':
                    leftEyeX = x + eyeSize * 1.5;
                    leftEyeY = y + GRID_SIZE - eyeSize - 2;
                    rightEyeX = x + GRID_SIZE - eyeSize * 2.5;
                    rightEyeY = y + GRID_SIZE - eyeSize - 2;
                    break;
            }
            
            ctx.fillRect(leftEyeX, leftEyeY, eyeSize, eyeSize);
            ctx.fillRect(rightEyeX, rightEyeY, eyeSize, eyeSize);
        }
    }
    ctx.shadowBlur = 0;
}

// Отрисовка еды
function drawFood() {
    const x = food.x * GRID_SIZE;
    const y = food.y * GRID_SIZE;
    
    if (food.isGolden) {
        // Золотое яблоко с градиентом
        const gradient = ctx.createRadialGradient(
            x + GRID_SIZE/2, y + GRID_SIZE/2, 0,
            x + GRID_SIZE/2, y + GRID_SIZE/2, GRID_SIZE/2
        );
        gradient.addColorStop(0, '#ffd700');
        gradient.addColorStop(1, '#b8860b');
        ctx.fillStyle = gradient;
        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 15;
    } else {
        // Обычное красное яблоко
        const gradient = ctx.createRadialGradient(
            x + GRID_SIZE/2, y + GRID_SIZE/2, 0,
            x + GRID_SIZE/2, y + GRID_SIZE/2, GRID_SIZE/2
        );
        gradient.addColorStop(0, '#ff6b6b');
        gradient.addColorStop(1, '#c0392b');
        ctx.fillStyle = gradient;
        ctx.shadowColor = '#e74c3c';
        ctx.shadowBlur = 10;
    }
    
    // Рисуем яблоко как круг с черешком
    ctx.beginPath();
    ctx.arc(x + GRID_SIZE/2, y + GRID_SIZE/2, GRID_SIZE/2 - 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Черешок
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(x + GRID_SIZE/2 - 1, y - 2, 2, 5);
    
    // Листик
    ctx.fillStyle = '#2ecc71';
    ctx.beginPath();
    ctx.ellipse(x + GRID_SIZE/2 + 3, y - 1, 3, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.shadowBlur = 0;
}

// Основная отрисовка
function draw() {
    // Очистка холста
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Отрисовка сетки
    drawGrid();
    
    // Отрисовка еды
    drawFood();
    
    // Отрисовка змейки
    drawSnake();
}

// Обновление игровой логики
function update() {
    // Обновление направления
    direction = nextDirection;
    
    // Создание новой головы на основе текущего направления
    const head = { ...snake[0] };
    
    switch(direction) {
        case 'up': head.y--; break;
        case 'down': head.y++; break;
        case 'left': head.x--; break;
        case 'right': head.x++; break;
    }
    
    // Проверка столкновения со стенами
    if (head.x < 0 || head.x >= GRID_WIDTH || head.y < 0 || head.y >= GRID_HEIGHT) {
        gameOver();
        return;
    }
    
    // Проверка столкновения с собой
    for (let segment of snake) {
        if (segment.x === head.x && segment.y === head.y) {
            gameOver();
            return;
        }
    }
    
    // Добавление новой головы
    snake.unshift(head);
    
    // Проверка, съела ли змейка еду
    if (head.x === food.x && head.y === food.y) {
        // Увеличение счета
        const points = food.isGolden ? 50 : 10;
        score += points;
        applesEaten++;
        
        // Обновление рекорда
        if (score > highScore) {
            highScore = score;
            localStorage.setItem('snakeHighScore', highScore);
        }
        
        // Проверка уровня (каждые 100 очков - новый уровень)
        const newLevel = Math.floor(score / 100) + 1;
        if (newLevel > level) {
            level = newLevel;
            gameSpeed = Math.min(level, 5); // Максимальная скорость 5x
            speedSlider.value = gameSpeed;
            speedValue.textContent = gameSpeed;
            speedElement.textContent = gameSpeed + 'x';
            showPhrase('levelUp');
        } else {
            showPhrase('eat');
        }
        
        // Генерация новой еды
        generateFood();
        
        // Воспроизведение звука (если включено)
        if (soundToggle.checked) {
            playEatSound();
        }
    } else {
        // Если не съела, удаляем хвост
        snake.pop();
    }
    
    // Обновление интерфейса
    updateUI();
}

// Обновление UI
function updateUI() {
    scoreElement.textContent = score;
    highScoreElement.textContent = highScore;
    levelElement.textContent = level;
    snakeLengthElement.textContent = snake.length;
    applesEatenElement.textContent = applesEaten;
    speedElement.textContent = gameSpeed + 'x';
    
    // Обновление времени игры
    if (gameRunning && !gamePaused) {
        const elapsedSeconds = Math.floor((Date.now() - gameStartTime) / 1000);
        const minutes = Math.floor(elapsedSeconds / 60).toString().padStart(2, '0');
        const seconds = (elapsedSeconds % 60).toString().padStart(2, '0');
        gameTimeElement.textContent = `${minutes}:${seconds}`;
    }
}

// Игровой цикл
function gameLoop() {
    if (!gameRunning || gamePaused) return;
    
    update();
    draw();
    
    // Скорость игры (чем выше уровень, тем быстрее)
    const speedFactor = 150 - (level - 1) * 20;
    animationId = setTimeout(gameLoop, Math.max(50, speedFactor / gameSpeed));
}

// Начало игры
function startGame() {
    if (gameRunning && !gamePaused) return;
    
    if (!gameRunning) {
        showPhrase('start');
        // Новая игра
        gameRunning = true;
        gameStartTime = Date.now();
        score = 0;
        level = 1;
        applesEaten = 0;
        gameSpeed = 1;
        speedSlider.value = 1;
        speedValue.textContent = '1';
        
        init();
        gameOverlay.style.display = 'none';
        startBtn.innerHTML = '<i class="fas fa-play"></i> Продолжить';
    }
    
    gamePaused = false;
    pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Пауза';
    gameLoop();
}

// Пауза игры
function pauseGame() {
    if (!gameRunning) return;
    
    gamePaused = !gamePaused;
    
    if (gamePaused) {
        pauseBtn.innerHTML = '<i class="fas fa-play"></i> Продолжить';
        clearTimeout(animationId);
        gameOverlay.style.display = 'flex';
        gameOverlay.innerHTML = `
            <h2>ПАУЗА</h2>
            <p>Нажмите "Продолжить" чтобы вернуться к игре</p>
        `;
    } else {
        pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Пауза';
        gameOverlay.style.display = 'none';
        gameLoop();
    }
}

// Сброс игры
function resetGame() {
    clearTimeout(animationId);
    gameRunning = false;
    gamePaused = false;
    startBtn.innerHTML = '<i class="fas fa-play"></i> Старт';
    pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Пауза';
    
    init();
    gameOverlay.style.display = 'flex';
    gameOverlay.innerHTML = `
        <h2>Готовы играть?</h2>
        <p>Нажмите <strong>Старт</strong> чтобы начать</p>
        <p>Используйте стрелки или WASD для управления</p>
    `;
}

// Конец игры
function gameOver() {
    gameRunning = false;
    clearTimeout(animationId);
    showPhrase('gameOver');
    
    gameOverlay.style.display = 'flex';
    gameOverlay.innerHTML = `
        <h2 style="color: #FF3B30;">ВСЁ, ПРИПЛЫЛИ</h2>
        <p>Счёт: <strong>${score}</strong></p>
        <p>Рекорд: <strong>${highScore}</strong></p>
        <button class="btn btn-start" style="margin-top: 20px; background: white; color: black;" onclick="startGame()">
            <i class="fas fa-redo"></i> Ещё раз, нуб
        </button>
    `;
    
    // Воспроизведение звука (если включено)
    if (soundToggle.checked) {
        playGameOverSound();
    }
}

// Звуковые эффекты (упрощенные)
function playEatSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.2);
    } catch (e) {
        console.log('Audio not supported');
    }
}

function playGameOverSound() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 200;
        oscillator.type = 'sawtooth';
        
        gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } catch (e) {
        console.log('Audio not supported');
    }
}

// Обработчики событий клавиатуры
document.addEventListener('keydown', (e) => {
    switch(e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (direction !== 'down') nextDirection = 'up';
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (direction !== 'up') nextDirection = 'down';
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (direction !== 'right') nextDirection = 'left';
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (direction !== 'left') nextDirection = 'right';
            break;
        case ' ':
            // Пробел для паузы/продолжения
            if (gameRunning) {
                pauseGame();
            }
            break;
        case 'Enter':
            // Enter для перезапуска
            resetGame();
            break;
    }
});

// Обработчики кнопок
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
resetBtn.addEventListener('click', resetGame);

helpBtn.addEventListener('click', () => {
    helpModal.style.display = 'flex';
});

closeModal.addEventListener('click', () => {
    helpModal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === helpModal) {
        helpModal.style.display = 'none';
    }
});

// Обработчики настроек
speedSlider.addEventListener('input', () => {
    gameSpeed = parseInt(speedSlider.value);
    speedValue.textContent = gameSpeed;
    speedElement.textContent = gameSpeed + 'x';
});

// Инициализация при загрузке страницы
window.addEventListener('load', () => {
    init();
    
    // Проверка, поддерживается ли canvas
    if (!canvas.getContext) {
        alert('Ваш браузер не поддерживает Canvas. Пожалуйста, обновите браузер.');
        return;
    }
    
    // Показ инструкций
    gameOverlay.style.display = 'flex';
});

// Экспорт функций для глобального доступа (для кнопок в HTML)
window.startGame = startGame;
window.pauseGame = pauseGame;
window.resetGame = resetGame;