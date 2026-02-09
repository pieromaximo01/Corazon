// Configuración del juego
const CONFIG = {
    TARGET_SCORE: 14,
    HEART_SPAWN_INTERVAL: 800,
    HEART_FALL_DURATION: 5000,
    HEART_EMOJIS: ['❤️', '💖', '💝', '💗', '💕', '💓']
};

// Estado del juego
let score = 0;
let gameActive = false;
let heartSpawnInterval = null;
let mouseX = 0;
let mouseY = 0;

// Elementos del DOM
const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const invitationScreen = document.getElementById('invitation-screen');
const responseScreen = document.getElementById('response-screen');
const startBtn = document.getElementById('start-btn');
const gameArea = document.getElementById('game-area');
const scoreElement = document.getElementById('score');
const progressBar = document.getElementById('progress-bar');
const yesBtn = document.getElementById('yes-btn');
const superYesBtn = document.getElementById('super-yes-btn');

// Crear cursor personalizado
const customCursor = document.createElement('div');
customCursor.className = 'custom-cursor';
customCursor.textContent = '💖';
document.body.appendChild(customCursor);

// Función para cambiar de pantalla
function switchScreen(hideScreen, showScreen) {
    hideScreen.classList.remove('active');
    setTimeout(() => {
        showScreen.classList.add('active');
    }, 300);
}

// Actualizar cursor personalizado en desktop (solo si no es móvil)
if (window.innerWidth > 768) {
    document.addEventListener('mousemove', (e) => {
        customCursor.style.left = `${e.clientX}px`;
        customCursor.style.top = `${e.clientY}px`;
    });

    // Mostrar cursor cuando el mouse entra al área de juego
    gameArea.addEventListener('mouseenter', () => {
        if (gameActive) {
            customCursor.classList.add('active');
        }
    });

    // Ocultar cursor cuando el mouse sale del área de juego
    gameArea.addEventListener('mouseleave', () => {
        customCursor.classList.remove('active');
    });
}

// Iniciar juego
startBtn.addEventListener('click', () => {
    switchScreen(startScreen, gameScreen);
    startGame();
});

// Función principal del juego
function startGame() {
    score = 0;
    gameActive = true;
    updateScore();

    // Activar cursor personalizado en desktop
    if (window.innerWidth > 768) {
        gameArea.classList.add('playing');
        customCursor.classList.add('active');
    }

    // Generar corazones periódicamente
    heartSpawnInterval = setInterval(() => {
        if (gameActive) {
            createFallingHeart();
        }
    }, CONFIG.HEART_SPAWN_INTERVAL);
}

// Crear corazón que cae
function createFallingHeart() {
    const heart = document.createElement('div');
    heart.classList.add('falling-heart');
    heart.textContent = CONFIG.HEART_EMOJIS[Math.floor(Math.random() * CONFIG.HEART_EMOJIS.length)];

    // Posición inicial aleatoria
    const startX = Math.random() * (window.innerWidth - 60);
    heart.style.left = `${startX}px`;
    heart.style.top = '-60px';

    // Duración de caída aleatoria
    const duration = CONFIG.HEART_FALL_DURATION + (Math.random() * 2000 - 1000);
    heart.style.animationDuration = `${duration}ms, 2s`;

    gameArea.appendChild(heart);

    // Evento de click/touch para capturar
    heart.addEventListener('click', () => catchHeart(heart));
    heart.addEventListener('touchstart', (e) => {
        e.preventDefault();
        catchHeart(heart);
    });

    // Remover corazón cuando llegue al fondo
    setTimeout(() => {
        if (heart.parentElement && !heart.classList.contains('caught')) {
            heart.remove();
        }
    }, duration);
}

// Capturar corazón
function catchHeart(heart) {
    if (heart.classList.contains('caught')) return;

    heart.classList.add('caught');
    score++;
    updateScore();

    // Reproducir sonido de confirmación (feedback visual)
    createSparkles(heart);

    setTimeout(() => {
        heart.remove();
    }, 600);

    // Verificar si alcanzó el objetivo
    if (score >= CONFIG.TARGET_SCORE) {
        endGame();
    }
}

// Crear efecto de brillos al capturar
function createSparkles(heart) {
    const rect = heart.getBoundingClientRect();
    const sparkles = ['✨', '⭐', '💫', '🌟'];

    for (let i = 0; i < 4; i++) {
        const sparkle = document.createElement('div');
        sparkle.textContent = sparkles[Math.floor(Math.random() * sparkles.length)];
        sparkle.style.position = 'fixed';
        sparkle.style.left = `${rect.left + rect.width / 2}px`;
        sparkle.style.top = `${rect.top + rect.height / 2}px`;
        sparkle.style.fontSize = '20px';
        sparkle.style.pointerEvents = 'none';
        sparkle.style.zIndex = '1000';

        const angle = (Math.PI * 2 * i) / 4;
        const distance = 50;
        const endX = rect.left + rect.width / 2 + Math.cos(angle) * distance;
        const endY = rect.top + rect.height / 2 + Math.sin(angle) * distance;

        sparkle.animate([
            { transform: 'translate(0, 0) scale(1)', opacity: 1 },
            { transform: `translate(${endX - rect.left - rect.width / 2}px, ${endY - rect.top - rect.height / 2}px) scale(0)`, opacity: 0 }
        ], {
            duration: 600,
            easing: 'ease-out'
        });

        document.body.appendChild(sparkle);

        setTimeout(() => sparkle.remove(), 600);
    }
}

// Actualizar puntuación y barra de progreso
function updateScore() {
    scoreElement.textContent = score;
    const progress = (score / CONFIG.TARGET_SCORE) * 100;
    progressBar.style.width = `${Math.min(progress, 100)}%`;

    // Animación de celebración cuando llega a ciertos hitos
    if (score % 5 === 0 && score > 0 && score < CONFIG.TARGET_SCORE) {
        scoreElement.style.animation = 'none';
        setTimeout(() => {
            scoreElement.style.animation = 'heartBeat 0.5s ease-in-out';
        }, 10);
    }
}

// Terminar juego
function endGame() {
    gameActive = false;
    clearInterval(heartSpawnInterval);

    // Desactivar cursor personalizado
    gameArea.classList.remove('playing');
    customCursor.classList.remove('active');

    // Remover todos los corazones restantes
    const remainingHearts = gameArea.querySelectorAll('.falling-heart');
    remainingHearts.forEach(heart => {
        heart.style.animation = 'catchEffect 0.6s ease-out forwards';
        setTimeout(() => heart.remove(), 600);
    });

    // Mostrar pantalla de invitación
    setTimeout(() => {
        switchScreen(gameScreen, invitationScreen);
    }, 800);
}

// Respuestas a la invitación
yesBtn.addEventListener('click', () => {
    showResponse();
});

superYesBtn.addEventListener('click', () => {
    showResponse();
});

function showResponse() {
    switchScreen(invitationScreen, responseScreen);
    createConfetti();
}

// Crear confeti de corazones
function createConfetti() {
    const confettiCount = 30;

    for (let i = 0; i < confettiCount; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.textContent = CONFIG.HEART_EMOJIS[Math.floor(Math.random() * CONFIG.HEART_EMOJIS.length)];
            confetti.style.position = 'fixed';
            confetti.style.left = `${Math.random() * window.innerWidth}px`;
            confetti.style.top = '-50px';
            confetti.style.fontSize = `${20 + Math.random() * 30}px`;
            confetti.style.pointerEvents = 'none';
            confetti.style.zIndex = '10000';

            const duration = 3000 + Math.random() * 2000;
            const sway = 100 + Math.random() * 100;

            confetti.animate([
                { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
                { transform: `translateY(${window.innerHeight + 100}px) translateX(${Math.random() > 0.5 ? sway : -sway}px) rotate(${360 * (Math.random() > 0.5 ? 1 : -1)}deg)`, opacity: 0.5 }
            ], {
                duration: duration,
                easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
            });

            document.body.appendChild(confetti);

            setTimeout(() => confetti.remove(), duration);
        }, i * 100);
    }
}

// Prevenir scroll en móviles durante el juego
document.body.addEventListener('touchmove', (e) => {
    if (gameActive) {
        e.preventDefault();
    }
}, { passive: false });
