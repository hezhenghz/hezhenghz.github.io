// 贪吃蛇游戏实现
// 等待DOM加载完成
window.addEventListener('load', function() {
    // 获取DOM元素
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const levelValueElement = document.getElementById('level-value');
    const rankingBtn = document.getElementById('rankingBtn');
    const rankingModal = document.getElementById('rankingModal');
    const nameInputModal = document.getElementById('nameInputModal');
    const playerNameInput = document.getElementById('playerName');
    const submitNameBtn = document.getElementById('submitNameBtn');
    const closeRankingBtn = rankingModal.querySelector('.close');
    const rankingBody = document.getElementById('rankingBody');
    
    // 确保所有必要的DOM元素都已加载
    if (!canvas || !ctx || !scoreElement || !levelValueElement) {
        console.error('无法找到必要的DOM元素');
        return;
    }
    
    // 游戏变量
    let GRID_SIZE = 20; // 网格大小（像素），现在可以动态调整
    let GRID_WIDTH = 20; // 地图宽度（格子数）
    let GRID_HEIGHT = 20; // 地图高度（格子数）
    let CANVAS_WIDTH = GRID_WIDTH * GRID_SIZE;
    let CANVAS_HEIGHT = GRID_HEIGHT * GRID_SIZE;
    const MAX_GRID_SIZE = 20; // 最大格子尺寸
    const MIN_GRID_SIZE = 10; // 最小格子尺寸
    const INITIAL_GRID_SIZE = 20; // 初始格子尺寸
    let snake = [];
    let direction = 'right';
    let nextDirection = 'right';
    let score = 0;
    let gameInterval;
    let gameSpeed = 150; // 游戏循环间隔（毫秒），值越小速度越快
    let snakeSpeed = 7; // 蛇的移动速度因子，值越大速度越快
    let isGameOver = false;
    let isPaused = false;
    let isGameStarted = false; // 跟踪游戏是否已经开始
    let level = 1;
    let gameStartTime = null; // 游戏开始时间
    let gameDuration = 0; // 游戏时长（秒）
    let initialSpeed = gameSpeed;
    let initialSnakeSpeed = snakeSpeed;
    let initialGridWidth = GRID_WIDTH;
    let initialGridHeight = GRID_HEIGHT;
    
    // 升级卡片相关变量
    const upgradeModal = document.getElementById('upgradeModal');
    const upgradeCards = document.querySelectorAll('.upgrade-card');
    const upgradeOptions = [
        { id: 'score', name: '分数增加', description: '每次吃食物获得额外分数', value: 5 },
        { id: 'speed', name: '移动减速', description: '蛇的移动速度减慢', value: 5 },
        { id: 'food', name: '食物增加', description: '地图上同时存在的食物数量增加', value: 1 },
        { id: 'life', name: '生命增加', description: '获得额外生命，遇到危险时恢复' }
    ];
    let currentUpgrades = [];
    let extraScorePerFood = 0; // 吃食物额外获得的分数
    let speedReduction = 0; // 速度减慢的数值
    let extraFoodCount = 0; // 额外的食物数量
    let extraLives = 0; // 额外的生命数量
    let activeFoods = []; // 当前地图上的所有食物位置
    
    // 立即初始化蛇和食物，以便在游戏开始前就能看到它们
    initSnakeAndFood();
    
    // 更新等级显示
    levelValueElement.textContent = level;
    
    // 根据窗口大小调整格子尺寸
    function adjustGridSize() {
        // 获取可用的窗口空间，考虑到边距
        const availableWidth = window.innerWidth * 0.95; // 留5%的边距
        const availableHeight = window.innerHeight * 0.9; // 留10%的边距
        
        // 根据当前地图大小和可用窗口空间计算适合的格子尺寸
        const requiredWidth = GRID_WIDTH * GRID_SIZE;
        const requiredHeight = GRID_HEIGHT * GRID_SIZE;
        
        // 只有当地图尺寸大于窗口可用空间时才缩小格子尺寸
        if (requiredWidth > availableWidth || requiredHeight > availableHeight) {
            // 计算基于宽度和高度的最大可能格子尺寸
            const maxSizeByWidth = Math.floor(availableWidth / GRID_WIDTH);
            const maxSizeByHeight = Math.floor(availableHeight / GRID_HEIGHT);
            
            // 取较小的值，并确保在最小和最大范围内
            const newGridSize = Math.max(MIN_GRID_SIZE, Math.min(MAX_GRID_SIZE, Math.min(maxSizeByWidth, maxSizeByHeight)));
            
            // 保存旧的格子尺寸
            const oldGridSize = GRID_SIZE;
            
            // 更新格子尺寸
            GRID_SIZE = newGridSize;
            
            // 重新计算画布尺寸
            CANVAS_WIDTH = GRID_WIDTH * GRID_SIZE;
            CANVAS_HEIGHT = GRID_HEIGHT * GRID_SIZE;
            
            // 更新画布尺寸
            canvas.width = CANVAS_WIDTH;
            canvas.height = CANVAS_HEIGHT;
            
            // 蛇的位置不需要调整，因为位置是以格子为单位的
        }
    }
    
    // 随机选择3个不重复的升级卡片
    function getRandomUpgrades() {
        const shuffled = [...upgradeOptions].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, 3);
    }
    
    // 显示升级卡片弹窗
    function showUpgradeModal() {
        // 暂停游戏
        clearInterval(gameInterval);
        isPaused = true;
        
        // 获取随机升级卡片
        currentUpgrades = getRandomUpgrades();
        
        // 更新卡片内容
        upgradeCards.forEach((card, index) => {
            if (currentUpgrades[index]) {
                const upgrade = currentUpgrades[index];
                card.dataset.upgrade = upgrade.id;
                card.innerHTML = `
                    <h3>${upgrade.name}</h3>
                    <p>${upgrade.description}</p>
                `;
                card.style.display = 'flex';
            } else {
                card.style.display = 'none';
            }
        });
        
        // 显示弹窗
        upgradeModal.style.display = 'block';
    }
    
    // 处理升级卡片选择
    function handleUpgradeSelection(upgradeId) {
        const selectedUpgrade = currentUpgrades.find(upgrade => upgrade.id === upgradeId);
        
        if (!selectedUpgrade) return;
        
        // 应用升级效果
        switch (selectedUpgrade.id) {
            case 'score':
                extraScorePerFood += selectedUpgrade.value;
                break;
            case 'speed':
                speedReduction += selectedUpgrade.value;
                gameSpeed = calculateGameSpeed();
                break;
            case 'food':
                extraFoodCount += selectedUpgrade.value;
                generateFoods();
                break;
            case 'life':
                extraLives += 1;
                break;
        }
        
        // 隐藏弹窗
        upgradeModal.style.display = 'none';
        
        // 继续游戏
        isPaused = false;
        gameInterval = setInterval(gameLoop, gameSpeed);
    }
    
    // 生成多个食物
    function generateFoods() {
        // 计算需要的食物总数
        const totalFoods = 1 + extraFoodCount;
        
        // 只补充不足数量的食物，保留已有食物
        const foodsToAdd = totalFoods - activeFoods.length;
        for (let i = 0; i < foodsToAdd; i++) {
            generateFood();
        }
        
        // 确保至少有一个食物
        if (activeFoods.length === 0) {
            generateFood();
        }
    }
    
    // 初始化蛇和食物
    function initSnakeAndFood() {
        // 重置地图大小（格子数）
        GRID_WIDTH = initialGridWidth;
        GRID_HEIGHT = initialGridHeight;
        
        // 重置格子尺寸为初始值
        GRID_SIZE = INITIAL_GRID_SIZE;
        
        // 设置画布尺寸为网格数量乘以格子大小
        CANVAS_WIDTH = GRID_WIDTH * GRID_SIZE;
        CANVAS_HEIGHT = GRID_HEIGHT * GRID_SIZE;
        
        // 根据窗口大小调整格子尺寸
        adjustGridSize();
        
        // 更新画布尺寸
        canvas.width = CANVAS_WIDTH;
        canvas.height = CANVAS_HEIGHT;
        
        // 设置蛇的初始位置
        const centerX = Math.floor(GRID_WIDTH / 2);
        const centerY = Math.floor(GRID_HEIGHT / 2);
        snake = [
            { x: centerX, y: centerY },
            { x: centerX - 1, y: centerY },
            { x: centerX - 2, y: centerY }
        ];
        
        // 设置初始方向
        direction = 'right';
        nextDirection = 'right';
        
        // 重置升级相关变量
        extraScorePerFood = 0;
        speedReduction = 0;
        extraFoodCount = 0;
        extraLives = 0;
        activeFoods = [];
        
        // 生成初始食物
        generateFoods();
        
        // 绘制初始游戏画面
        drawGame();
    }
    
    // 将snakeSpeed转换为游戏循环间隔（毫秒）
    function calculateGameSpeed() {
        // 使用1/snakeSpeed来实现等比关系，基础值设为1500确保合理的速度范围
        // 考虑速度减慢升级的效果
        const baseSpeed = Math.max(20, Math.floor(1500 / snakeSpeed));
        return baseSpeed + speedReduction;
    }
    
    // 初始化游戏
    function initGame() {
        console.log('进入initGame()函数');
        // 重置速度变量
        snakeSpeed = initialSnakeSpeed;
        gameSpeed = calculateGameSpeed();
        console.log('游戏速度设置为:', gameSpeed);
        
        // 重置等级
        level = 1;
        
        // 重置分数
        score = 0;
        scoreElement.textContent = score;
        
        // 重置游戏状态
        isGameOver = false;
        isPaused = false;
        isGameStarted = true;
        console.log('游戏状态已更新:', {isGameOver, isPaused, isGameStarted});
        
        // 记录游戏开始时间
        gameStartTime = new Date();
        gameDuration = 0;
        
        // 启动游戏循环（不重新生成蛇和食物的位置）
        if (gameInterval) clearInterval(gameInterval);
        gameInterval = setInterval(gameLoop, gameSpeed);
        console.log('游戏循环已启动，interval ID:', gameInterval);
        
        // 关闭排行榜弹窗
        rankingModal.style.display = 'none';
        
        // 更新排行榜按钮状态
        updateRankingButtonState();
    }
    
    // 生成食物
    function generateFood() {
        // 确保食物不会出现在蛇身上、其他食物上，也不会刷新在地图的边缘
        let newFood;
        let isValidPosition = false;
        
        do {
            // 生成食物时距离地图边缘至少1个格子
            newFood = {
                x: 1 + Math.floor(Math.random() * (GRID_WIDTH - 2)),
                y: 1 + Math.floor(Math.random() * (GRID_HEIGHT - 2))
            };
            
            // 检查食物是否与蛇身重叠
            const notOnSnake = !snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
            
            // 检查食物是否与其他食物重叠
            const notOnOtherFood = !activeFoods.some(food => food.x === newFood.x && food.y === newFood.y);
            
            // 检查新食物是否与已有食物保持一定距离且不在同一行/列
            const distanceCheck = !activeFoods.some(food => {
                // 计算曼哈顿距离，确保至少有2个格子的距离
                const distance = Math.abs(food.x - newFood.x) + Math.abs(food.y - newFood.y);
                // 检查是否在同一行或同一列
                const sameRowOrColumn = food.x === newFood.x || food.y === newFood.y;
                
                return distance < 3 || sameRowOrColumn;
            });
            
            isValidPosition = notOnSnake && notOnOtherFood && distanceCheck;
        } while (!isValidPosition);
        
        // 添加到activeFoods数组
        activeFoods.push(newFood);
        
        return newFood;
    }
    
    // 游戏主循环
    function gameLoop() {
        // 先检查游戏状态，如果暂停或结束，绘制画面并返回
        if (isPaused || isGameOver) {
            drawGame();
            return;
        }
        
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
        // 边界碰撞 - 调整碰撞检测逻辑，确保与视觉表现一致
        // 使用GRID_WIDTH-1和GRID_HEIGHT-1作为边界，这样当蛇头完全处于网格内时才不会触发碰撞
        if (head.x < 0 || head.x > GRID_WIDTH - 1 || head.y < 0 || head.y > GRID_HEIGHT - 1) {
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
        let ateFood = false;
        let foodIndex = -1;
        
        // 检查是否吃到任何食物
        foodIndex = activeFoods.findIndex(f => f.x === head.x && f.y === head.y);
        ateFood = foodIndex !== -1;
        
        if (ateFood) {
            // 增加分数，包括额外分数
            score += 20 + extraScorePerFood;
            scoreElement.textContent = score;
            
            // 从数组中移除被吃掉的食物
            activeFoods.splice(foodIndex, 1);
            
            // 立即生成一个新的食物，确保食物总数保持不变
            generateFood();
            
            // 检查是否升级（每100分升级一次）
            const newLevel = Math.floor(score / 100) + 1;
            if (newLevel > level) {
                level = newLevel;
                levelValueElement.textContent = level;
                
                // 每次升级时，地图的长和宽各增加2个格子，最大到40*40
                // 保存旧的网格数量
                const oldGridWidth = GRID_WIDTH;
                const oldGridHeight = GRID_HEIGHT;
                
                // 增加网格数量
                GRID_WIDTH = Math.min(40, GRID_WIDTH + 2);
                GRID_HEIGHT = Math.min(40, GRID_HEIGHT + 2);
                
                // 根据窗口大小调整格子尺寸
                adjustGridSize();
                
                // 重新计算画布尺寸
                CANVAS_WIDTH = GRID_WIDTH * GRID_SIZE;
                CANVAS_HEIGHT = GRID_HEIGHT * GRID_SIZE;
                
                // 更新画布尺寸
                canvas.width = CANVAS_WIDTH;
                canvas.height = CANVAS_HEIGHT;
                
                // 计算新旧网格数量的差值
                const gridWidthDiff = GRID_WIDTH - oldGridWidth;
                const gridHeightDiff = GRID_HEIGHT - oldGridHeight;
                
                // 蛇的位置平移差值的一半，确保蛇在屏幕上的相对位置不变
                snake = snake.map(segment => ({
                    x: segment.x + Math.floor(gridWidthDiff / 2),
                    y: segment.y + Math.floor(gridHeightDiff / 2)
                }));
                
                // 重新生成所有食物
                generateFoods();
                
                // 每次升级时，蛇的速度增加1
                snakeSpeed += 1;
                gameSpeed = calculateGameSpeed();
                
                // 显示升级卡片弹窗
                showUpgradeModal();
                
                // 只有当地图还未达到最大尺寸时才执行滚动操作
                if (GRID_WIDTH < 40 && GRID_HEIGHT < 40) {
                    setTimeout(() => {
                        const canvasRect = canvas.getBoundingClientRect();
                        const scrollX = canvasRect.left + canvasRect.width / 2 - window.innerWidth / 2;
                        const scrollY = canvasRect.top + canvasRect.height / 2 - window.innerHeight / 2;
                        window.scrollTo({
                            left: scrollX,
                            top: scrollY,
                            behavior: 'smooth'
                        });
                    }, 100);
                }
            }
        } else {
            // 如果没有吃到食物，移除尾部
            snake.pop();
        }
        
        // 在游戏逻辑执行完毕后绘制游戏画面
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
        
        // 绘制所有食物（统一使用深红色）
        ctx.fillStyle = '#D32F2F'; // 深红色
        activeFoods.forEach(food => {
            ctx.beginPath();
            ctx.arc(
                food.x * GRID_SIZE + GRID_SIZE / 2,
                food.y * GRID_SIZE + GRID_SIZE / 2,
                GRID_SIZE / 2,
                0,
                Math.PI * 2
            );
            ctx.fill();
        });
        
        // 如果游戏结束，显示游戏结束信息
        if (isGameOver) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            
            ctx.fillStyle = 'white';
            ctx.font = 'bold 48px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('游戏结束', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 30);
            ctx.font = '24px Arial';
            ctx.fillText(`最终得分: ${score}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 10);
            ctx.fillText('按空格开始新游戏', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 50);
        }
        
        // 如果游戏暂停，显示暂停信息
        if (isPaused && isGameStarted) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            
            ctx.fillStyle = 'white';
            ctx.font = 'bold 48px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('暂停', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
            ctx.font = '24px Arial';
            ctx.fillText('按空格继续游戏', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30);
        }
        
        // 如果游戏未开始，显示开始提示
        if (!isGameStarted && !isGameOver) {
            // 绘制全屏半透明遮罩，与暂停和游戏结束状态保持一致
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            
            ctx.fillStyle = 'white';
            ctx.font = 'bold 48px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('贪吃蛇', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 30);
            ctx.font = '24px Arial';
            ctx.fillText('按空格开始游戏', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 10);
        }
    }
    
    // 游戏结束处理
    function gameOver() {
        // 检查是否有额外生命
        if (extraLives > 0 && !isGameOver) {
            // 使用一个额外生命
            extraLives--;
            
            // 重置蛇的位置，但保持分数和等级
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
            
            // 重新生成食物
            generateFoods();
            
            // 继续游戏
            drawGame();
            return;
        }
        
        isGameOver = true;
        clearInterval(gameInterval);
        
        // 计算游戏时长
        if (gameStartTime) {
            gameDuration = Math.floor((new Date() - gameStartTime) / 1000);
        }
        
        // 立即绘制游戏画面，确保游戏结束遮罩正确显示
        drawGame();
        
        // 检查分数是否进入前100名
        checkAndShowRankingInput();
        
        // 更新排行榜按钮状态
        updateRankingButtonState();
    }
    
    // 排行榜相关函数
    
    // 获取排行榜数据
    function getRankingData() {
        const data = localStorage.getItem('snakeGameRanking');
        return data ? JSON.parse(data) : [];
    }
    
    // 保存排行榜数据
    function saveRankingData(data) {
        localStorage.setItem('snakeGameRanking', JSON.stringify(data));
    }
    
    // 检查分数是否进入前100名并显示输入框
    function checkAndShowRankingInput() {
        const rankingData = getRankingData();
        
        // 如果当前分数高于最低分或者排行榜未满100名
        if (rankingData.length < 100 || score > Math.min(...rankingData.map(item => item.score))) {
            // 重置输入框
            playerNameInput.value = '';
            // 显示名称输入弹窗
            nameInputModal.style.display = 'block';
        }
    }
    
    // 截断玩家名称（限制6个中文字或12个英文字符）
    function truncatePlayerName(name) {
        let length = 0;
        let result = '';
        
        for (let i = 0; i < name.length; i++) {
            // 假设中文字符占2个单位长度
            const charLength = /[\u4e00-\u9fa5]/.test(name[i]) ? 2 : 1;
            
            if (length + charLength > 12) {
                break;
            }
            
            result += name[i];
            length += charLength;
        }
        
        return result;
    }
    
    // 添加新的排行榜记录
    function addRankingRecord(name, score, duration) {
        const rankingData = getRankingData();
        
        // 格式化时长
        const formattedDuration = formatDuration(duration);
        
        // 添加新记录
        rankingData.push({
            name: truncatePlayerName(name),
            score: score,
            duration: formattedDuration,
            timestamp: new Date().getTime()
        });
        
        // 按分数降序排序，分数相同则按时间升序排序
        rankingData.sort((a, b) => {
            if (a.score !== b.score) {
                return b.score - a.score;
            }
            return a.timestamp - b.timestamp;
        });
        
        // 保留前100名
        if (rankingData.length > 100) {
            rankingData.splice(100);
        }
        
        // 保存更新后的排行榜数据
        saveRankingData(rankingData);
    }
    
    // 格式化游戏时长（秒转换为分:秒格式）
    function formatDuration(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    
    // 格式化日期时间
    function formatDateTime(timestamp) {
        const date = new Date(timestamp);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
    
    // 渲染排行榜
    function renderRanking() {
        const rankingData = getRankingData();
        rankingBody.innerHTML = '';
        
        // 最多显示前100名
        const displayData = rankingData.slice(0, 100);
        
        displayData.forEach((record, index) => {
            // 格式化日期
            const formattedDate = formatDateTime(record.timestamp);
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${record.name}</td>
                <td>${record.score}</td>
                <td>${formattedDate} ${record.duration}</td>
            `;
            rankingBody.appendChild(row);
        });
        
        // 如果排行榜为空，显示提示信息
        if (displayData.length === 0) {
            const row = document.createElement('tr');
            row.innerHTML = '<td colspan="4" style="text-align: center;">暂无记录</td>';
            rankingBody.appendChild(row);
        }
    }
    
    // 更新排行榜按钮状态
    function updateRankingButtonState() {
        rankingBtn.disabled = isGameStarted && !isGameOver && !isPaused;
    }
    
    // 暂停/继续游戏
    function togglePause() {
        console.log('进入togglePause()函数 - 当前状态:', {isGameOver, isPaused});
        if (isGameOver) {
            console.log('游戏已结束，不执行暂停/继续操作');
            return;
        }
        
        isPaused = !isPaused;
        console.log('游戏暂停状态已切换为:', isPaused);
        
        if (isPaused) {
            // 暂停游戏时，清除游戏循环
            console.log('暂停游戏，清除游戏循环');
            clearInterval(gameInterval);
        } else {
            // 继续游戏时，重新计算游戏速度并启动游戏循环
            console.log('继续游戏，重新计算游戏速度并启动游戏循环');
            gameSpeed = calculateGameSpeed();
            gameInterval = setInterval(gameLoop, gameSpeed);
            console.log('游戏循环已重新启动，interval ID:', gameInterval);
            // 关闭排行榜弹窗
            rankingModal.style.display = 'none';
        }
        
        // 立即绘制游戏画面，确保遮罩正确显示
        drawGame();
        
        // 更新排行榜按钮状态
        updateRankingButtonState();
    }
    
    // 处理键盘输入
    function handleKeyDown(e) {
        const key = e.key.toLowerCase();
        
        // 空格键处理
        if (key === ' ') {
            console.log('空格键被按下 - 当前游戏状态:', {isGameOver, isGameStarted, isPaused});
            if (isGameOver) {
                // 游戏结束时，重新初始化蛇和食物并开始游戏
                console.log('游戏结束状态，重新初始化蛇和食物并开始游戏');
                initSnakeAndFood();
                initGame();
            } else if (!isGameStarted) {
                // 游戏未开始时，开始游戏
                console.log('游戏未开始状态，调用initGame()开始游戏');
                initGame();
            } else {
                // 游戏进行中或暂停时，使用togglePause函数处理
                console.log('游戏进行中或暂停状态，调用togglePause()');
                togglePause();
            }
            return;
        }
        
        // ESC键重置游戏
        if (e.key === 'Escape') {
            // 清除游戏循环
            clearInterval(gameInterval);
            
            // 重置游戏状态
            isGameOver = false;
            isPaused = false;
            isGameStarted = false;
            
            // 重新初始化蛇和食物
            initSnakeAndFood();
            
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
    
    // 升级卡片点击事件监听
    upgradeCards.forEach(card => {
        card.addEventListener('click', function() {
            const upgradeId = this.dataset.upgrade;
            handleUpgradeSelection(upgradeId);
        });
    });
    
    // 点击升级弹窗外部区域关闭弹窗（可选）
    upgradeModal.addEventListener('click', function(event) {
        if (event.target === upgradeModal) {
            // 不允许点击外部关闭，强制玩家选择一个升级
            // upgradeModal.style.display = 'none';
            // handleUpgradeSelection(currentUpgrades[0].id); // 选择第一个升级
        }
    });
    
    // 排行榜按钮事件监听
    rankingBtn.addEventListener('click', function() {
        if (!rankingBtn.disabled) {
            renderRanking();
            rankingModal.style.display = 'block';
        }
    });
    
    // 关闭排行榜弹窗
    closeRankingBtn.addEventListener('click', function() {
        rankingModal.style.display = 'none';
    });
    
    // 提交玩家名称
    submitNameBtn.addEventListener('click', function() {
        let playerName = playerNameInput.value.trim();
        
        // 如果用户没有输入名称，使用默认名称
        if (!playerName) {
            playerName = '匿名玩家';
        }
        
        // 添加排行榜记录
        addRankingRecord(playerName, score, gameDuration);
        
        // 关闭名称输入弹窗
        nameInputModal.style.display = 'none';
        
        // 显示更新后的排行榜
        renderRanking();
        rankingModal.style.display = 'block';
    });
    
    // 点击弹窗外部区域关闭弹窗
    window.addEventListener('click', function(event) {
        if (event.target === rankingModal) {
            rankingModal.style.display = 'none';
        }
        if (event.target === nameInputModal) {
            nameInputModal.style.display = 'none';
        }
    });
    
    // 初始化蛇和食物并绘制初始游戏界面
    initSnakeAndFood();
    
    // 初始化排行榜按钮状态
    updateRankingButtonState();
    
    // 移除响应式缩放逻辑，保持格子和蛇的宽度恒定不变
    // 确保画布尺寸始终以像素为单位设置，不进行缩放
    canvas.style.width = 'auto';
    canvas.style.height = 'auto';
    // 添加窗口大小变化事件监听器，使用防抖避免频繁调整
    let resizeTimeout;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(function() {
            adjustGridSize();
            // 重新绘制游戏画面以反映尺寸变化
            drawGame();
        }, 200); // 200毫秒防抖延迟
    });
});