// DOM元素
const completedList = document.getElementById('completedList');
const clearCompletedBtn = document.getElementById('clearCompleted');
const calendarGrid = document.getElementById('calendarGrid');
const calendarWeekdays = document.getElementById('calendarWeekdays');
const currentMonthEl = document.getElementById('currentMonth');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');

// 已完成事项数据
let completedTodos = JSON.parse(localStorage.getItem('completedTodos')) || [];
let todos = JSON.parse(localStorage.getItem('todos')) || [];

// 日历相关变量
let currentDate = new Date();
let selectedDate = null;

// 渲染已完成事项
function renderCompletedTodos(filterDate = null) {
    let filteredTodos = [...completedTodos];
    
    // 按日期筛选
    if (filterDate) {
        const filterDateStr = filterDate.toISOString().split('T')[0];
        
        filteredTodos = completedTodos.filter(todo => {
            return todo.completedAt.split('T')[0] === filterDateStr;
        });
    }
    
    if (filteredTodos.length === 0) {
        completedList.innerHTML = `
            <div class="empty-state">
                <h3>${filterDate ? '该日期暂无已完成事项' : '暂无已完成事项'}</h3>
                <p>${filterDate ? '完成待办事项后会显示在这里' : '完成待办事项后会显示在这里'}</p>
            </div>
        `;
        clearCompletedBtn.style.display = filterDate ? 'none' : 'block';
        return;
    }
    
    // 按完成时间倒序排序
    const sortedTodos = filteredTodos.sort((a, b) => {
        return new Date(b.completedAt) - new Date(a.completedAt);
    });
    
    completedList.innerHTML = sortedTodos.map(todo => `
        <div class="todo-item ${todo.important ? 'important' : ''}" data-id="${todo.id}">
            <div class="todo-content">
                <h3>${todo.text}</h3>
                <p>创建时间: ${new Date(todo.createdAt).toLocaleString()}</p>
                <p>完成时间: ${new Date(todo.completedAt).toLocaleString()}</p>
            </div>
        </div>
    `).join('');
    
    clearCompletedBtn.style.display = filterDate ? 'none' : 'block';
}

// 清空已完成事项
function clearCompleted() {
    if (confirm('确定要清空所有已完成事项吗？')) {
        completedTodos = [];
        saveTodos();
        renderCompletedTodos();
        generateCalendar();
    }
}

// 生成日历
function generateCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // 更新当前月份显示
    currentMonthEl.textContent = `${year}年${month + 1}月`;
    
    // 获取当月第一天
    const firstDay = new Date(year, month, 1);
    // 获取当月最后一天
    const lastDay = new Date(year, month + 1, 0);
    // 获取当月第一天是星期几
    const startDay = firstDay.getDay();
    // 获取当月的天数
    const daysInMonth = lastDay.getDate();
    
    // 获取上个月的最后几天
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    
    // 生成星期标题
    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    let weekdaysHTML = '';
    weekdays.forEach(day => {
        weekdaysHTML += `<div class="calendar-weekday">${day}</div>`;
    });
    calendarWeekdays.innerHTML = weekdaysHTML;
    
    // 生成日期格子
    let calendarHTML = '';
    
    // 添加上个月的日期
    for (let i = startDay - 1; i >= 0; i--) {
        const day = prevMonthLastDay - i;
        calendarHTML += `<div class="calendar-day other-month">${day}</div>`;
    }
    
    // 添加当月的日期
    for (let i = 1; i <= daysInMonth; i++) {
        const date = new Date(year, month, i);
        const dateStr = date.toISOString().split('T')[0];
        
        // 检查当天是否有任务
        const hasTodos = completedTodos.some(todo => todo.completedAt.split('T')[0] === dateStr) ||
                        todos.some(todo => todo.createdAt.split('T')[0] === dateStr);
        
        // 检查是否是今天
        const isToday = dateStr === new Date().toISOString().split('T')[0];
        
        // 检查是否被选中
        const isSelected = selectedDate && selectedDate.toISOString().split('T')[0] === dateStr;
        
        // 添加日期单元格
        let classes = 'calendar-day';
        if (isToday) classes += ' today';
        if (hasTodos) classes += ' has-todos';
        if (isSelected) classes += ' selected';
        
        calendarHTML += `<div class="${classes}" data-date="${dateStr}" onclick="selectDate('${dateStr}')">${i}</div>`;
    }
    
    // 添加下个月的日期
    const remainingDays = 42 - (startDay + daysInMonth);
    for (let i = 1; i <= remainingDays; i++) {
        calendarHTML += `<div class="calendar-day other-month">${i}</div>`;
    }
    
    // 更新日历网格
    calendarGrid.innerHTML = calendarHTML;
}

// 选择日期
function selectDate(dateStr) {
    selectedDate = new Date(dateStr);
    renderCompletedTodos(selectedDate);
    generateCalendar();
}

// 切换到上个月
function prevMonth() {
    currentDate.setMonth(currentDate.getMonth() - 1);
    generateCalendar();
}

// 切换到下个月
function nextMonth() {
    currentDate.setMonth(currentDate.getMonth() + 1);
    generateCalendar();
}

// 保存待办事项到本地存储
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
    localStorage.setItem('completedTodos', JSON.stringify(completedTodos));
}

// 初始化
function init() {
    renderCompletedTodos();
    generateCalendar();
    
    clearCompletedBtn.addEventListener('click', clearCompleted);
    prevMonthBtn.addEventListener('click', prevMonth);
    nextMonthBtn.addEventListener('click', nextMonth);
}

// 启动应用
init();