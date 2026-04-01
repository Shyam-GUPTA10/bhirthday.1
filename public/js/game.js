const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let gameLoop;
let score = 0;
let gameOver = false;
let gameSpeed = 5;
let frames = 0;

const boy = {
    x: 50,
    y: 300,
    width: 40,
    height: 60,
    dy: 0,
    jumpForce: -12,
    originalHeight: 60,
    grounded: false,
    jumpTimer: 0
};

const gravity = 0.6;
const obstacles = [];
const obstacleTypes = ["🎂", "🍫", "🧁", "🍩"];

function init() {
    obstacles.length = 0;
    score = 0;
    gameOver = false;
    gameSpeed = 5;
    frames = 0;
    boy.y = canvas.height - boy.height - 20; // 20 is ground offset
    boy.dy = 0;
    document.getElementById("score").innerText = score;
    document.getElementById("startScreen").style.display = "none";
    document.getElementById("gameOverScreen").style.display = "none";
}

function startGame() {
    init();
    gameLoop = requestAnimationFrame(update);
}

function update() {
    if (gameOver) return;

    frames++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Ground
    ctx.fillStyle = "#8FBC8F";
    ctx.fillRect(0, canvas.height - 20, canvas.width, 20);

    // Apply gravity
    boy.dy += gravity;
    boy.y += boy.dy;

    // Ground collision
    if (boy.y + boy.height >= canvas.height - 20) {
        boy.y = canvas.height - 20 - boy.height;
        boy.dy = 0;
        boy.grounded = true;
    } else {
        boy.grounded = false;
    }

    // Draw Boy
    ctx.font = "50px Arial";
    ctx.fillText("👦", boy.x, boy.y + 45); // emoji drawing offset

    // Spawn Obstacles
    if (frames % 100 === 0) { // spawn rate
        let h = 40;
        let w = 40;
        let objType = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];
        obstacles.push({
            x: canvas.width,
            y: canvas.height - 20 - h,
            width: w,
            height: h,
            emoji: objType
        });
    }

    // Update & Draw Obstacles
    for (let i = 0; i < obstacles.length; i++) {
        let obs = obstacles[i];
        obs.x -= gameSpeed;

        ctx.font = "40px Arial";
        ctx.fillText(obs.emoji, obs.x, obs.y + 35);

        // AABB Collision Detection
        // Adjust hitbox since emoji rendering isn't perfect box
        let hitBoxX = boy.x + 10;
        let hitBoxW = boy.width - 20;
        let obsHitBoxX = obs.x + 10;
        let obsHitBoxW = obs.width - 20;

        if (hitBoxX < obsHitBoxX + obsHitBoxW &&
            hitBoxX + hitBoxW > obsHitBoxX &&
            boy.y < obs.y + obs.height &&
            boy.y + boy.height > obs.y) {

            gameOver = true;
            document.getElementById("gameOverScreen").style.display = "flex";
            document.getElementById("finalScore").innerText = score;
            cancelAnimationFrame(gameLoop);
            return;
        }
    }

    // Remove off-screen obstacles & increase score
    if (obstacles.length > 0 && obstacles[0].x < -50) {
        obstacles.shift();
        score += 10;
        document.getElementById("score").innerText = score;

        // Increase difficulty
        if (score % 50 === 0) {
            gameSpeed += 0.5;
        }
    }

    requestAnimationFrame(update);
}

function jump() {
    if (boy.grounded && !gameOver) {
        boy.dy = boy.jumpForce;
        boy.grounded = false;
    }
}

document.addEventListener("keydown", (e) => {
    if (e.code === "Space" || e.code === "ArrowUp") {
        jump();
        e.preventDefault(); // prevent scrolling
    }
});

canvas.addEventListener("mousedown", jump);
canvas.addEventListener("touchstart", (e) => {
    jump();
    e.preventDefault();
}, { passive: false });
