// DOM元素
const todoList = document.getElementById('todoList');
const addTodoForm = document.getElementById('addTodoForm');
const todoInput = document.getElementById('todoInput');

// 待办事项数据
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let completedTodos = JSON.parse(localStorage.getItem('completedTodos')) || [];

// 渲染待办事项
function renderTodos() {
    if (todos.length === 0) {
        todoList.innerHTML = `
            <div class="empty-state">
                <h3>暂无待办事项</h3>
                <p>在底部添加新的待办事项</p>
            </div>
        `;
        return;
    }
    
    // 按强调状态和添加顺序排序
    const sortedTodos = [...todos].sort((a, b) => {
        if (a.important && !b.important) return -1;
        if (!a.important && b.important) return 1;
        return a.id - b.id;
    });
    
    todoList.innerHTML = sortedTodos.map(todo => `
        <div class="todo-item ${todo.important ? 'important' : ''}" data-id="${todo.id}">
            <div class="todo-content">
                <h3>${todo.text}</h3>
                <p>${new Date(todo.createdAt).toLocaleString()}</p>
            </div>
            <div class="todo-actions">
                <button class="btn btn-important ${todo.important ? 'active' : ''}" onclick="toggleImportant(${todo.id})")">
                    ${todo.important ? '取消强调' : '强调'}
                </button>
                <button class="btn btn-complete" onclick="completeTodo(${todo.id})")">完成</button>
            </div>
        </div>
    `).join('');
}

// 添加待办事项
function addTodo(e) {
    e.preventDefault();
    
    const text = todoInput.value.trim();
    if (!text) return;
    
    const newTodo = {
        id: Date.now(),
        text: text,
        createdAt: new Date().toISOString(),
        important: false
    };
    
    todos.push(newTodo);
    saveTodos();
    renderTodos();
    todoInput.value = '';
}

// 标记待办事项为完成
function completeTodo(id) {
    const todoIndex = todos.findIndex(todo => todo.id === id);
    if (todoIndex === -1) return;
    
    const completedTodo = todos.splice(todoIndex, 1)[0];
    completedTodo.completedAt = new Date().toISOString();
    completedTodos.push(completedTodo);
    
    saveTodos();
    renderTodos();
}

// 切换强调状态
function toggleImportant(id) {
    const todo = todos.find(todo => todo.id === id);
    if (!todo) return;
    
    todo.important = !todo.important;
    saveTodos();
    renderTodos();
}

// 保存待办事项到本地存储
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
    localStorage.setItem('completedTodos', JSON.stringify(completedTodos));
}

// 初始化
function init() {
    renderTodos();
    addTodoForm.addEventListener('submit', addTodo);
}

// 启动应用
init();