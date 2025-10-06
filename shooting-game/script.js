// 获取DOM元素
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');

// 设置画布尺寸
canvas.width = 400;
canvas.height = 600;

// 游戏状态变量
let gameRunning = false;
let gamePaused = false;
let score = 0;
let lives = 3;
let gameLoopId = null;

// 玩家飞机
const player = {
    x: canvas.width / 2 - 20,
    y: canvas.height - 60,
    width: 40,
    height: 40,
    speed: 5,
    bullets: [],
    bulletSpeed: 8,
    bulletCooldown: 300, // 子弹冷却时间（毫秒）
    lastShotTime: 0
};

// 敌机数组
let enemies = [];
let enemySpawnRate = 1500; // 敌机生成频率（毫秒）
let lastEnemySpawn = 0;

// 背景滚动
const background = {
    y1: 0,
    y2: -canvas.height,
    speed: 1.5,
    stars: []
};

// 初始化星空背景
function initStars() {
    for (let i = 0; i < 100; i++) {
        background.stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 2,
            brightness: Math.random() * 0.8 + 0.2
        });
    }
}

// 重置游戏
function resetGame() {
    score = 0;
    lives = 3;
    player.x = canvas.width / 2 - 20;
    player.y = canvas.height - 60;
    player.bullets = [];
    enemies = [];
    scoreElement.textContent = score;
    livesElement.textContent = lives;
    gameRunning = true;
    gamePaused = false;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    restartBtn.disabled = false;
    lastEnemySpawn = Date.now();
}

// 绘制玩家飞机
function drawPlayer() {
    ctx.fillStyle = '#00ffff';
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // 绘制飞机细节
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(player.x + 5, player.y + 5, player.width - 10, player.height - 10);
    
    // 绘制机翼
    ctx.fillStyle = '#00ffff';
    ctx.fillRect(player.x - 10, player.y + 15, 10, 10);
    ctx.fillRect(player.x + player.width, player.y + 15, 10, 10);
}

// 生成敌机
function spawnEnemy() {
    const enemyTypes = [
        { width: 30, height: 30, speed: 2, health: 1 },
        { width: 40, height: 40, speed: 1.5, health: 2 },
        { width: 25, height: 25, speed: 3, health: 1 }
    ];
    
    const randomType = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
    const x = Math.random() * (canvas.width - randomType.width);
    
    enemies.push({
        x: x,
        y: -randomType.height,
        width: randomType.width,
        height: randomType.height,
        speed: randomType.speed,
        health: randomType.health,
        color: randomType.health > 1 ? '#ff6600' : '#ff3333'
    });
}

// 绘制敌机
function drawEnemies() {
    enemies.forEach(enemy => {
        ctx.fillStyle = enemy.color;
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
        
        // 绘制敌机细节
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(enemy.x + 5, enemy.y + 5, enemy.width - 10, enemy.height - 10);
    });
}

// 发射子弹
function shoot() {
    const now = Date.now();
    if (now - player.lastShotTime < player.bulletCooldown) return;
    
    player.lastShotTime = now;
    
    // 在玩家飞机中心发射子弹
    player.bullets.push({
        x: player.x + player.width / 2 - 2,
        y: player.y - 10,
        width: 4,
        height: 10
    });
}

// 绘制子弹
function drawBullets() {
    player.bullets.forEach(bullet => {
        ctx.fillStyle = '#ffff00';
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });
}

// 绘制背景
function drawBackground() {
    // 绘制星空
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    background.stars.forEach(star => {
        // 根据背景滚动更新星星位置
        let starY = (star.y + background.y1) % canvas.height;
        if (starY < 0) starY += canvas.height;
        
        ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness})`;
        ctx.beginPath();
        ctx.arc(star.x, starY, star.radius, 0, Math.PI * 2);
        ctx.fill();
    });
}

// 更新游戏状态
function update() {
    if (!gameRunning || gamePaused) return;
    
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制背景
    drawBackground();
    
    // 更新背景滚动
    background.y1 += background.speed;
    if (background.y1 >= canvas.height) {
        background.y1 = -canvas.height;
    }
    
    // 绘制玩家
    drawPlayer();
    
    // 生成敌机
    const now = Date.now();
    if (now - lastEnemySpawn > enemySpawnRate) {
        spawnEnemy();
        lastEnemySpawn = now;
        // 随着时间增加难度
        if (enemySpawnRate > 500) {
            enemySpawnRate -= 10;
        }
    }
    
    // 更新和绘制敌机
    enemies.forEach((enemy, index) => {
        enemy.y += enemy.speed;
        
        // 检查敌机是否飞出屏幕
        if (enemy.y > canvas.height) {
            enemies.splice(index, 1);
        }
    });
    drawEnemies();
    
    // 更新和绘制子弹
    player.bullets.forEach((bullet, bulletIndex) => {
        bullet.y -= player.bulletSpeed;
        
        // 检查子弹是否飞出屏幕
        if (bullet.y < 0) {
            player.bullets.splice(bulletIndex, 1);
            return;
        }
        
        // 检查子弹是否击中敌机
        enemies.forEach((enemy, enemyIndex) => {
            if (bullet.x < enemy.x + enemy.width &&
                bullet.x + bullet.width > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + bullet.height > enemy.y) {
                
                // 移除子弹
                player.bullets.splice(bulletIndex, 1);
                
                // 减少敌机生命值
                enemy.health -= 1;
                
                // 如果敌机被击毁
                if (enemy.health <= 0) {
                    enemies.splice(enemyIndex, 1);
                    score += 10;
                    scoreElement.textContent = score;
                }
            }
        });
    });
    drawBullets();
    
    // 检查玩家与敌机碰撞
    enemies.forEach((enemy, index) => {
        if (player.x < enemy.x + enemy.width &&
            player.x + player.width > enemy.x &&
            player.y < enemy.y + enemy.height &&
            player.y + player.height > enemy.y) {
            
            // 移除敌机
            enemies.splice(index, 1);
            
            // 减少生命值
            lives -= 1;
            livesElement.textContent = lives;
            
            // 游戏结束
            if (lives <= 0) {
                gameOver();
            } else {
                // 玩家闪烁效果（简单实现）
                player.x = canvas.width / 2 - 20;
                player.y = canvas.height - 60;
            }
        }
    });
    
    // 继续游戏循环
    gameLoopId = requestAnimationFrame(update);
}

// 游戏结束
function gameOver() {
    gameRunning = false;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    
    // 显示游戏结束信息
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#ff3333';
    ctx.font = '40px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束', canvas.width / 2, canvas.height / 2 - 30);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px Arial';
    ctx.fillText(`最终分数: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
    
    cancelAnimationFrame(gameLoopId);
}

// 处理键盘输入
const keys = {};

window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    
    // 发射子弹
    if ((e.key === ' ' || e.key === 'z' || e.key === 'Z') && gameRunning && !gamePaused) {
        shoot();
    }
    
    // 暂停/继续游戏
    if (e.key === 'p' || e.key === 'P') {
        togglePause();
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// 处理玩家移动
function handlePlayerMovement() {
    if (!gameRunning || gamePaused) return;
    
    // 左右移动
    if ((keys['ArrowLeft'] || keys['a'] || keys['A']) && player.x > -10) {
        player.x -= player.speed;
    }
    if ((keys['ArrowRight'] || keys['d'] || keys['D']) && player.x < canvas.width - player.width + 10) {
        player.x += player.speed;
    }
    
    // 上下移动
    if ((keys['ArrowUp'] || keys['w'] || keys['W']) && player.y > 0) {
        player.y -= player.speed;
    }
    if ((keys['ArrowDown'] || keys['s'] || keys['S']) && player.y < canvas.height - player.height) {
        player.y += player.speed;
    }
}

// 暂停/继续游戏
function togglePause() {
    if (!gameRunning) return;
    
    gamePaused = !gamePaused;
    
    if (gamePaused) {
        pauseBtn.textContent = '继续';
        cancelAnimationFrame(gameLoopId);
        
        // 显示暂停信息
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#00ffff';
        ctx.font = '30px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('游戏暂停', canvas.width / 2, canvas.height / 2);
    } else {
        pauseBtn.textContent = '暂停';
        lastEnemySpawn = Date.now(); // 重置敌机生成时间
        update();
    }
}

// 添加触摸控制（移动设备）
let touchStartX = null;
let touchStartY = null;

canvas.addEventListener('touchstart', (e) => {
    if (!gameRunning || gamePaused) return;
    
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    e.preventDefault();
}, { passive: false });

canvas.addEventListener('touchmove', (e) => {
    if (!gameRunning || gamePaused || touchStartX === null || touchStartY === null) return;
    
    const touch = e.touches[0];
    const deltaX = touch.clientX - touchStartX;
    const deltaY = touch.clientY - touchStartY;
    
    // 更新玩家位置
    player.x = Math.max(-10, Math.min(canvas.width - player.width + 10, player.x + deltaX));
    player.y = Math.max(0, Math.min(canvas.height - player.height, player.y + deltaY));
    
    // 更新触摸起点
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    
    e.preventDefault();
}, { passive: false });

canvas.addEventListener('touchend', () => {
    touchStartX = null;
    touchStartY = null;
});

// 添加按钮点击事件
startBtn.addEventListener('click', () => {
    resetGame();
    update();
    // 设置游戏循环，包含玩家移动
    function gameLoop() {
        if (gameRunning && !gamePaused) {
            handlePlayerMovement();
        }
        if (gameRunning) {
            requestAnimationFrame(gameLoop);
        }
    }
    gameLoop();
});

pauseBtn.addEventListener('click', togglePause);

restartBtn.addEventListener('click', () => {
    resetGame();
    update();
});

// 初始化游戏
initStars();

// 绘制初始界面
function drawStartScreen() {
    drawBackground();
    
    ctx.fillStyle = '#00ffff';
    ctx.font = '30px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('雷电战机', canvas.width / 2, canvas.height / 2 - 80);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px Arial';
    ctx.fillText('点击开始游戏', canvas.width / 2, canvas.height / 2);
    
    // 绘制示例飞机
    ctx.fillStyle = '#00ffff';
    ctx.fillRect(canvas.width / 2 - 20, canvas.height / 2 + 50, player.width, player.height);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(canvas.width / 2 - 15, canvas.height / 2 + 55, player.width - 10, player.height - 10);
}

drawStartScreen();