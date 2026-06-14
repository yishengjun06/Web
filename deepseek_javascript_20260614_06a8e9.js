/**
 * 在线待办事项清单 - 核心功能模块
 * 功能：添加任务、删除任务、标记完成、数据持久化、动画效果
 * 作者：[你的姓名]
 * 日期：2026-06-10
 */

// ========================================
// 数据模型
// ========================================
let todos = [];  // 存储所有任务

// localStorage 的键名
const STORAGE_KEY = 'todo_app_data';

// DOM 元素
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const totalCountSpan = document.getElementById('totalCount');
const pendingCountSpan = document.getElementById('pendingCount');
const completedCountSpan = document.getElementById('completedCount');

// ========================================
// 辅助函数
// ========================================

/**
 * 生成唯一ID
 * 使用时间戳 + 随机数确保唯一性
 */
function generateId() {
    return Date.now().toString() + '-' + Math.random().toString(36).substr(2, 6);
}

/**
 * 获取当前格式化时间
 */
function getCurrentTime() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
}

/**
 * 保存数据到 localStorage
 */
function saveToLocalStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (e) {
        console.error('保存数据失败:', e);
    }
}

/**
 * 从 localStorage 加载数据
 */
function loadFromLocalStorage() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        try {
            todos = JSON.parse(stored);
        } catch (e) {
            console.error('解析数据失败:', e);
            todos = [];
        }
    } else {
        // 初始化示例数据
        todos = [
            {
                id: generateId(),
                content: '📚 完成Web课程设计报告',
                completed: false,
                createTime: getCurrentTime()
            },
            {
                id: generateId(),
                content: '💪 运动30分钟',
                completed: false,
                createTime: getCurrentTime()
            },
            {
                id: generateId(),
                content: '🎯 学习JavaScript高级特性',
                completed: true,
                createTime: getCurrentTime()
            }
        ];
        saveToLocalStorage();
    }
}

/**
 * 更新统计数据（总数、未完成数、已完成数）
 */
function updateStats() {
    const total = todos.length;
    const completed = todos.filter(todo => todo.completed).length;
    const pending = total - completed;

    totalCountSpan.textContent = total;
    pendingCountSpan.textContent = pending;
    completedCountSpan.textContent = completed;
}

/**
 * 渲染空状态
 */
function renderEmptyState() {
    const emptyHTML = `
        <div class="empty-state">
            <i class="fas fa-clipboard-list"></i>
            <p>✨ 暂无任务，添加一条吧~</p>
        </div>
    `;
    todoList.innerHTML = emptyHTML;
}

/**
 * 渲染任务列表
 */
function renderTodoList() {
    if (todos.length === 0) {
        renderEmptyState();
        updateStats();
        return;
    }

    // 按创建时间倒序排列（最新的在上面）
    const sortedTodos = [...todos].sort((a, b) => {
        return new Date(b.createTime) - new Date(a.createTime);
    });

    let html = '';
    for (const todo of sortedTodos) {
        const completedClass = todo.completed ? 'completed' : '';
        const checkedAttr = todo.completed ? 'checked' : '';
        
        html += `
            <li class="todo-item ${completedClass}" data-id="${todo.id}">
                <div class="todo-content" data-action="toggle">
                    <input type="checkbox" class="todo-checkbox" id="todo_${todo.id}" ${checkedAttr} data-action="toggle">
                    <label for="todo_${todo.id}" class="checkbox-custom">
                        <i class="fas fa-check"></i>
                    </label>
                    <span class="todo-text">${escapeHtml(todo.content)}</span>
                </div>
                <div class="todo-actions">
                    <button class="delete-btn" data-action="delete" title="删除任务">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
                <div class="todo-time">
                    <i class="far fa-clock"></i> ${escapeHtml(todo.createTime)}
                </div>
            </li>
        `;
    }
    
    todoList.innerHTML = html;
    updateStats();
}

/**
 * 简单的防XSS攻击：转义HTML特殊字符
 */
function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// ========================================
// 核心功能函数
// ========================================

/**
 * 添加新任务
 */
function addTodo() {
    const content = todoInput.value.trim();
    
    if (content === '') {
        // 简单的提示，可以用更好的通知方式
        alert('✏️ 请填写任务内容～');
        todoInput.focus();
        return;
    }

    const newTodo = {
        id: generateId(),
        content: content,
        completed: false,
        createTime: getCurrentTime()
    };

    todos.unshift(newTodo);  // 添加到数组开头
    saveToLocalStorage();
    renderTodoList();
    
    // 清空输入框并聚焦
    todoInput.value = '';
    todoInput.focus();
    
    // 可选：添加成功动画（滚动到顶部）
    if (todoList.firstChild) {
        todoList.firstChild.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

/**
 * 切换任务完成状态
 * @param {string} id - 任务ID
 */
function toggleTodoStatus(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveToLocalStorage();
        renderTodoList();
    }
}

/**
 * 删除单个任务（带动画效果）
 * @param {string} id - 任务ID
 * @param {HTMLElement} element - 对应的DOM元素
 */
function deleteTodo(id, element) {
    // 添加动画类
    if (element) {
        element.style.animation = 'fadeOut 0.25s ease forwards';
    }
    
    // 延迟删除，让动画先播放
    setTimeout(() => {
        todos = todos.filter(t => t.id !== id);
        saveToLocalStorage();
        renderTodoList();
    }, 250);
}

/**
 * 清除所有已完成的任务（带动画效果）
 */
function clearCompletedTodos() {
    const completedTodos = todos.filter(todo => todo.completed);
    
    if (completedTodos.length === 0) {
        alert('🎉 没有已完成的任务！');
        return;
    }
    
    if (confirm(`确定要删除 ${completedTodos.length} 个已完成的任务吗？`)) {
        todos = todos.filter(todo => !todo.completed);
        saveToLocalStorage();
        renderTodoList();
    }
}

// ========================================
// 事件处理（使用事件委托）
// ========================================

/**
 * 处理任务列表的点击事件（事件委托）
 */
function handleTodoListClick(event) {
    const target = event.target;
    const todoItem = target.closest('.todo-item');
    
    if (!todoItem) return;
    
    const todoId = todoItem.dataset.id;
    
    // 处理删除按钮
    if (target.closest('[data-action="delete"]')) {
        deleteTodo(todoId, todoItem);
        return;
    }
    
    // 处理复选框或任务内容点击（切换完成状态）
    if (target.closest('[data-action="toggle"]') || target.closest('.todo-content')) {
        toggleTodoStatus(todoId);
        return;
    }
}

/**
 * 处理回车键添加任务
 */
function handleKeyPress(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        addTodo();
    }
}

// ========================================
// 移动端优化：输入框获得焦点时滚动到底部避免键盘遮挡
// ========================================
function setupMobileOptimizations() {
    if ('ontouchstart' in window) {
        todoInput.addEventListener('focus', () => {
            setTimeout(() => {
                todoInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 300);
        });
    }
}

// ========================================
// 初始化应用
// ========================================
function init() {
    loadFromLocalStorage();
    renderTodoList();
    
    // 绑定事件
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', handleKeyPress);
    todoList.addEventListener('click', handleTodoListClick);
    clearCompletedBtn.addEventListener('click', clearCompletedTodos);
    
    // 移动端优化
    setupMobileOptimizations();
    
    // 可选：在控制台输出启动信息
    console.log('✅ 待办清单应用已启动 | 数据已加载:', todos.length, '条任务');
}

// 等待DOM加载完成后启动
document.addEventListener('DOMContentLoaded', init);