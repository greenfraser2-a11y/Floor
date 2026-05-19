// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game variables
let score = 0;
const scoreDisplay = document.getElementById('score');
const resetBtn = document.getElementById('resetBtn');

// Player object
const player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    width: 25,
    height: 25,
    speed: 5,
    color: '#FF6B9D'
};

// Petals array
let petals = [];

// Keys pressed
const keys = {};

// Initialize game
function init() {
    score = 0;
    scoreDisplay.textContent = '0';
    player.x = canvas.width / 2;
    player.y = canvas.height / 2;
    petals = [];
    generatePetals(15);
}

// Generate random petals
function generatePetals(count) {
    for (let i = 0; i < count; i++) {
        petals.push({
            x: Math.random() * (canvas.width - 20) + 10,
            y: Math.random() * (canvas.height - 20) + 10,
            width: 15,
            height: 15,
            color: getRandomColor(),
            collected: false
        });
    }
}

// Get random petal color
function getRandomColor() {
    const colors = ['#FF69B4', '#FF1493', '#FFB6C1', '#FFC0CB', '#FF69B4', '#FFD700', '#FFA500'];
    return colors[Math.floor(Math.random() * colors.length)];
}

// Event listeners for keyboard
document.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    keys[e.key] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
    keys[e.key] = false;
});

// Update player position
function updatePlayer() {
    // Arrow keys and WASD support
    if (keys['arrowup'] || keys['w']) {
        player.y = Math.max(0, player.y - player.speed);
    }
    if (keys['arrowdown'] || keys['s']) {
        player.y = Math.min(canvas.height - player.height, player.y + player.speed);
    }
    if (keys['arrowleft'] || keys['a']) {
        player.x = Math.max(0, player.x - player.speed);
    }
    if (keys['arrowright'] || keys['d']) {
        player.x = Math.min(canvas.width - player.width, player.x + player.speed);
    }
}

// Check collision between player and petals
function checkCollisions() {
    petals.forEach((petal, index) => {
        if (!petal.collected) {
            // Simple AABB collision detection
            if (
                player.x < petal.x + petal.width &&
                player.x + player.width > petal.x &&
                player.y < petal.y + petal.height &&
                player.y + player.height > petal.y
            ) {
                petal.collected = true;
                score++;
                scoreDisplay.textContent = score;
                
                // Generate new petal to replace the collected one
                const newPetal = {
                    x: Math.random() * (canvas.width - 20) + 10,
                    y: Math.random() * (canvas.height - 20) + 10,
                    width: 15,
                    height: 15,
                    color: getRandomColor(),
                    collected: false
                };
                petals[index] = newPetal;
            }
        }
    });
}

// Draw player
function drawPlayer() {
    // Draw character body
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // Draw eyes
    ctx.fillStyle = 'white';
    ctx.fillRect(player.x + 5, player.y + 5, 5, 5);
    ctx.fillRect(player.x + 15, player.y + 5, 5, 5);
    
    // Draw pupils
    ctx.fillStyle = 'black';
    ctx.fillRect(player.x + 6, player.y + 6, 3, 3);
    ctx.fillRect(player.x + 16, player.y + 6, 3, 3);
    
    // Draw smile
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(player.x + 12.5, player.y + 18, 5, 0, Math.PI);
    ctx.stroke();
}

// Draw petals
function drawPetals() {
    petals.forEach((petal) => {
        if (!petal.collected) {
            // Draw petal (star shape)
            drawStar(petal.x, petal.y, 5, petal.width / 2, petal.width / 4, petal.color);
        }
    });
}

// Draw a star-shaped petal
function drawStar(cx, cy, spikes, outerRadius, innerRadius, color) {
    let rot = Math.PI / 2 * 3;
    let step = Math.PI / spikes;

    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    
    for (let i = 0; i < spikes; i++) {
        ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
        rot += step;

        ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
        rot += step;
    }
    
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    
    // Add outline
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
}

// Draw background decorations
function drawBackground() {
    // Clear canvas with gradient
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#e0f4ff');
    gradient.addColorStop(1, '#ffe0f0');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw decorative flowers
    drawFlowers();
}

// Draw decorative flowers around the game area
function drawFlowers() {
    const flowers = [
        { x: 50, y: 50 },
        { x: canvas.width - 50, y: 50 },
        { x: 50, y: canvas.height - 50 },
        { x: canvas.width - 50, y: canvas.height - 50 }
    ];

    flowers.forEach((flower) => {
        ctx.fillStyle = 'rgba(255, 107, 157, 0.3)';
        for (let i = 0; i < 5; i++) {
            const angle = (i * Math.PI * 2) / 5;
            const px = flower.x + Math.cos(angle) * 15;
            const py = flower.y + Math.sin(angle) * 15;
            ctx.beginPath();
            ctx.arc(px, py, 5, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(flower.x, flower.y, 5, 0, Math.PI * 2);
        ctx.fill();
    });
}

// Main game loop
function gameLoop() {
    drawBackground();
    updatePlayer();
    checkCollisions();
    drawPetals();
    drawPlayer();
    requestAnimationFrame(gameLoop);
}

// Reset button functionality
resetBtn.addEventListener('click', init);

// Start the game
init();
gameLoop();
