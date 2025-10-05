// 贪吃蛇游戏 - 全新实现
// 等待DOM加载完成
window.addEventListener('load', function() {
    // 获取DOM元素
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreDisplay = document.getElementById('score');
    const highScoreDisplay = document.getElementById('high-score');
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const restartBtn = document.getElementById('restartBtn');
    
    // 确保所有必要的DOM元素都已加载
    if (!canvas || !ctx || !scoreDisplay || !highScoreDisplay || !startBtn || !pauseBtn || !restartBtn) {
        console.error('无法找到必要的DOM元素');
        return;
    }
    
    // 游戏常量
    const GRID_SIZE = 20;
    
    // 游戏变量
    let CANVAS_WIDTH = canvas.width;
    let CANVAS_HEIGHT = canvas.height;
    let GRID_WIDTH = CANVAS_WIDTH / GRID_SIZE;
    let GRID_HEIGHT = CANVAS_HEIGHT / GRID_SIZE;
    let snake = [];
    let food = {};
    let direction = 'right';
    let nextDirection = 'right';
    let score = 0;
    let highScore = localStorage.getItem('snakeHighScore') || 0;
    let gameInterval;
    let gameSpeed = 150;
    let isGameOver = false;
    let isPaused = false;
    let level = 1;
    let levelDisplay = null;
    let initialSpeed = gameSpeed;
    let initialCanvasWidth = CANVAS_WIDTH;
    let initialCanvasHeight = CANVAS_HEIGHT;
    
    // 更新最高分显示
    highScoreDisplay.textContent = highScore;
    
    // 初始化游戏
    function initGame() {
        // 重置画布尺寸
        CANVAS_WIDTH = initialCanvasWidth;
        CANVAS_HEIGHT = initialCanvasHeight;
        canvas.width = CANVAS_WIDTH;
        canvas.height = CANVAS_HEIGHT;
        GRID_WIDTH = CANVAS_WIDTH / GRID_SIZE;
        GRID_HEIGHT = CANVAS_HEIGHT / GRID_SIZE;
        
        // 重置游戏速度
        gameSpeed = initialSpeed;
        
        // 重置等级
        level = 1;
        
        // 确保.game-info元素存在
        const gameInfoElement = document.querySelector('.game-info');
        if (gameInfoElement) {
            if (!levelDisplay) {
                // 动态创建等级显示元素
                levelDisplay = document.createElement('div');
                levelDisplay.className = 'level';
                levelDisplay.innerHTML = '等级: <span id="level-value">1</span>';
                gameInfoElement.appendChild(levelDisplay);
            } else {
                const levelValueElement = document.getElementById('level-value');
                if (levelValueElement) {
                    levelValueElement.textContent = level;
                }
            }
        }
        
        // 重置蛇的位置和长度
        const centerX = Math.floor(GRID_WIDTH / 2);
        const centerY = Math.floor(GRID_HEIGHT / 2);
        snake = [
            { x: centerX, y: centerY },
            { x: centerX - 1, y: centerY },
            { x: centerX - 2, y: centerY }
        ];
        
        // 重置方向
        direction = 'right';
        nextDirection = 'right';
        
        // 重置分数
        score = 0;
        scoreDisplay.textContent = score;
        
        // 生成食物
        generateFood();
        
        // 重置游戏状态
        isGameOver = false;
        isPaused = false;
        pauseBtn.textContent = '暂停';
        
        // 启动游戏循环
        if (gameInterval) clearInterval(gameInterval);
        gameInterval = setInterval(gameLoop, gameSpeed);
        
        // 绘制游戏画面
        drawGame();
    }
    
    // 生成食物
    function generateFood() {
        // 确保食物不会出现在蛇身上
        let newFood;
        do {
            newFood = {
                x: Math.floor(Math.random() * GRID_WIDTH),
                y: Math.floor(Math.random() * GRID_HEIGHT)
            };
        } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
        
        food = newFood;
    }
    
    // 游戏主循环
    function gameLoop() {
        // 检查游戏状态
        if (isPaused || isGameOver) return;
        
        // 更新方向
        direction = nextDirection;
        
        // 获取蛇头
        const head = { ...snake[0] };
        
        // 根据方向移动蛇头
        switch (direction) {
            case 'up':
                head.y--;
                break;
            case 'down':
                head.y++;
                break;
            case 'left':
                head.x--;
                break;
            case 'right':
                head.x++;
                break;
        }
        
        // 检查碰撞
        // 边界碰撞
        if (head.x < 0 || head.x >= GRID_WIDTH || head.y < 0 || head.y >= GRID_HEIGHT) {
            gameOver();
            return;
        }
        
        // 自身碰撞
        if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
            gameOver();
            return;
        }
        
        // 添加新的蛇头
        snake.unshift(head);
        
        // 检查是否吃到食物
        if (head.x === food.x && head.y === food.y) {
            // 增加分数
            score += 10;
            scoreDisplay.textContent = score;
            
            // 更新最高分
            if (score > highScore) {
                highScore = score;
                highScoreDisplay.textContent = highScore;
                localStorage.setItem('snakeHighScore', highScore);
            }
            
            // 生成新食物
            generateFood();
            
            // 检查是否升级（每100分升级一次）
            const newLevel = Math.floor(score / 100) + 1;
            if (newLevel > level) {
                level = newLevel;
                const levelValueElement = document.getElementById('level-value');
                if (levelValueElement) {
                    levelValueElement.textContent = level;
                }
                
                // 速度增加5%
                gameSpeed = Math.max(50, Math.floor(gameSpeed * 0.95));
                clearInterval(gameInterval);
                gameInterval = setInterval(gameLoop, gameSpeed);
                
                // 地图扩大10%
                const expansionFactor = 1.1;
                const newWidth = Math.floor(CANVAS_WIDTH * expansionFactor);
                const newHeight = Math.floor(CANVAS_HEIGHT * expansionFactor);
                
                // 调整画布大小
                canvas.width = newWidth;
                canvas.height = newHeight;
                CANVAS_WIDTH = newWidth;
                CANVAS_HEIGHT = newHeight;
                GRID_WIDTH = CANVAS_WIDTH / GRID_SIZE;
                GRID_HEIGHT = CANVAS_HEIGHT / GRID_SIZE;
                
                // 重新定位蛇，使其在新地图中居中
                const centerX = Math.floor(GRID_WIDTH / 2);
                const centerY = Math.floor(GRID_HEIGHT / 2);
                
                // 计算蛇头到中心的偏移量
                const headXOffset = snake[0].x - centerX;
                const headYOffset = snake[0].y - centerY;
                
                // 调整蛇的所有段的位置
                for (let i = 0; i < snake.length; i++) {
                    snake[i].x -= headXOffset;
                    snake[i].y -= headYOffset;
                }
                
                // 重新生成食物
                generateFood();
            }
        } else {
            // 如果没有吃到食物，移除尾部
            snake.pop();
        }
        
        // 绘制游戏
        drawGame();
    }
    
    // 绘制游戏
    function drawGame() {
        // 清空画布（白色地图）
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        // 绘制蛇
        snake.forEach((segment, index) => {
            if (index === 0) {
                // 绘制蛇头 - 三角形
                ctx.fillStyle = '#2E7D32'; // 深绿色
                ctx.beginPath();
                const centerX = segment.x * GRID_SIZE + GRID_SIZE / 2;
                const centerY = segment.y * GRID_SIZE + GRID_SIZE / 2;
                const size = GRID_SIZE / 2;
                
                // 根据蛇的方向确定三角形的朝向
                switch (direction) {
                    case 'up':
                        ctx.moveTo(centerX, centerY - size);
                        ctx.lineTo(centerX - size, centerY + size);
                        ctx.lineTo(centerX + size, centerY + size);
                        break;
                    case 'down':
                        ctx.moveTo(centerX, centerY + size);
                        ctx.lineTo(centerX - size, centerY - size);
                        ctx.lineTo(centerX + size, centerY - size);
                        break;
                    case 'left':
                        ctx.moveTo(centerX - size, centerY);
                        ctx.lineTo(centerX + size, centerY - size);
                        ctx.lineTo(centerX + size, centerY + size);
                        break;
                    case 'right':
                        ctx.moveTo(centerX + size, centerY);
                        ctx.lineTo(centerX - size, centerY - size);
                        ctx.lineTo(centerX - size, centerY + size);
                        break;
                }
                ctx.closePath();
                ctx.fill();
            } else {
                // 绘制蛇身 - 方块
                // 蛇身使用渐变颜色
                const greenShade = 100 + Math.floor((index / snake.length) * 55);
                ctx.fillStyle = `rgb(56, ${greenShade}, 60)`;
                ctx.fillRect(segment.x * GRID_SIZE, segment.y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
            }
        });
        
        // 绘制食物
        ctx.fillStyle = '#D32F2F'; // 深红色
        ctx.beginPath();
        ctx.arc(
            food.x * GRID_SIZE + GRID_SIZE / 2,
            food.y * GRID_SIZE + GRID_SIZE / 2,
            GRID_SIZE / 2,
            0,
            Math.PI * 2
        );
        ctx.fill();
        
        // 如果游戏结束，显示游戏结束信息
        if (isGameOver) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            
            ctx.fillStyle = 'white';
            ctx.font = 'bold 30px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('游戏结束', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 30);
            ctx.font = '20px Arial';
            ctx.fillText(`最终得分: ${score}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 10);
            ctx.fillText('按重新开始按钮再来一次', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 50);
        }
        
        // 如果游戏暂停，显示暂停信息
        if (isPaused) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            
            ctx.fillStyle = 'white';
            ctx.font = 'bold 30px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('游戏暂停', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
        }
    }
    
    // 游戏结束处理
    function gameOver() {
        isGameOver = true;
        clearInterval(gameInterval);
    }
    
    // 暂停/继续游戏
    function togglePause() {
        if (isGameOver) return;
        
        isPaused = !isPaused;
        pauseBtn.textContent = isPaused ? '继续' : '暂停';
    }
    
    // 处理键盘输入
    function handleKeyDown(e) {
        const key = e.key.toLowerCase();
        
        // 游戏未开始时的处理
        if (isGameOver && (key === ' ' || key === 'enter')) {
            initGame();
            return;
        }
        
        // 暂停/继续游戏
        if (key === 'p' && !isGameOver) {
            togglePause();
            return;
        }
        
        // 控制方向
        // 防止蛇直接反向移动
        if ((key === 'arrowup' || key === 'w') && direction !== 'down') {
            nextDirection = 'up';
        } else if ((key === 'arrowdown' || key === 's') && direction !== 'up') {
            nextDirection = 'down';
        } else if ((key === 'arrowleft' || key === 'a') && direction !== 'right') {
            nextDirection = 'left';
        } else if ((key === 'arrowright' || key === 'd') && direction !== 'left') {
            nextDirection = 'right';
        }
    }
    
    // 添加触摸支持 - 移动设备
    let touchStartX = 0;
    let touchStartY = 0;
    let touchEndX = 0;
    let touchEndY = 0;
    
    function handleTouchStart(e) {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
    }
    
    function handleTouchEnd(e) {
        touchEndX = e.changedTouches[0].screenX;
        touchEndY = e.changedTouches[0].screenY;
        handleSwipe();
    }
    
    function handleSwipe() {
        const diffX = touchEndX - touchStartX;
        const diffY = touchEndY - touchStartY;
        
        // 确定滑动方向
        if (Math.abs(diffX) > Math.abs(diffY)) {
            // 水平滑动
            if (diffX > 0 && direction !== 'left') {
                nextDirection = 'right';
            } else if (diffX < 0 && direction !== 'right') {
                nextDirection = 'left';
            }
        } else {
            // 垂直滑动
            if (diffY > 0 && direction !== 'up') {
                nextDirection = 'down';
            } else if (diffY < 0 && direction !== 'down') {
                nextDirection = 'up';
            }
        }
    }
    
    // 添加事件监听器
    document.addEventListener('keydown', handleKeyDown);
    canvas.addEventListener('touchstart', handleTouchStart);
    canvas.addEventListener('touchend', handleTouchEnd);
    
    // 按钮事件监听
    startBtn.addEventListener('click', initGame);
    pauseBtn.addEventListener('click', togglePause);
    restartBtn.addEventListener('click', initGame);
    
    // 初始绘制游戏界面
    drawGame();
    
    // 添加响应式处理
    window.addEventListener('resize', function() {
        const container = canvas.parentElement;
        const containerWidth = container.clientWidth;
        
        // 确保画布不会超过容器的宽度
        if (containerWidth < CANVAS_WIDTH) {
            canvas.style.width = '100%';
            canvas.style.height = 'auto';
        } else {
            canvas.style.width = CANVAS_WIDTH + 'px';
            canvas.style.height = CANVAS_HEIGHT + 'px';
        }
    });
    
    // 初始化响应式
    window.dispatchEvent(new Event('resize'));
});