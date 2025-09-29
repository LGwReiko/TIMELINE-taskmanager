// 任务管理应用
class TaskManager {
    constructor() {
        this.tasks = [];
        this.taskIdCounter = 1;
        this.subTaskIdCounter = 1;
        this.currentTaskId = null; // 当前选中的任务ID
        this.timelineView = 'today'; // 当前时间线视图模式
        this.init();
    }

    init() {
        this.loadTasks();
        this.bindEvents();
        this.renderTasks();
        this.updateStats();
        this.renderSubTasks();
        this.initTimeline();
    }

    bindEvents() {
        // 新建任务按钮
        document.getElementById('addTaskBtn').addEventListener('click', () => {
            this.showModal();
        });

        // 模态框关闭
        document.getElementById('closeModal').addEventListener('click', () => {
            this.hideModal();
        });

        document.getElementById('cancelTask').addEventListener('click', () => {
            this.hideModal();
        });

        // 保存任务
        document.getElementById('saveTask').addEventListener('click', () => {
            this.saveTask();
        });

        // 点击模态框背景关闭
        document.getElementById('taskModal').addEventListener('click', (e) => {
            if (e.target.id === 'taskModal') {
                this.hideModal();
            }
        });

        // 子任务模态框事件
        document.getElementById('closeSubTaskModal').addEventListener('click', () => {
            this.hideSubTaskModal();
        });

        document.getElementById('cancelSubTask').addEventListener('click', () => {
            this.hideSubTaskModal();
        });

        document.getElementById('saveSubTask').addEventListener('click', () => {
            this.saveSubTask();
        });

        document.getElementById('subTaskModal').addEventListener('click', (e) => {
            if (e.target.id === 'subTaskModal') {
                this.hideSubTaskModal();
            }
        });

        // 警告模态框事件
        document.getElementById('closeWarningModal').addEventListener('click', () => {
            this.hideWarningModal();
        });

        document.getElementById('confirmWarning').addEventListener('click', () => {
            this.hideWarningModal();
        });

        document.getElementById('warningModal').addEventListener('click', (e) => {
            if (e.target.id === 'warningModal') {
                this.hideWarningModal();
            }
        });

        // 时间线控制按钮事件
        const timelineControls = document.querySelectorAll('.timeline-controls .btn');
        timelineControls.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // 移除所有按钮的active状态
                timelineControls.forEach(b => b.classList.remove('btn-primary'));
                timelineControls.forEach(b => b.classList.add('btn-outline'));
                
                // 设置当前按钮为active状态
                e.target.classList.remove('btn-outline');
                e.target.classList.add('btn-primary');
                
                // 根据按钮文本切换视图
                const viewType = e.target.textContent.trim();
                this.switchTimelineView(viewType);
            });
        });
    }

    showModal() {
        document.getElementById('taskModal').style.display = 'flex';
        document.getElementById('taskName').focus();
    }

    hideModal() {
        document.getElementById('taskModal').style.display = 'none';
        this.clearForm();
    }

    clearForm() {
        document.getElementById('taskName').value = '';
        document.getElementById('taskPriority').value = 'medium';
        document.getElementById('taskDeadline').value = '';
        document.getElementById('color-blue').checked = true; // 重置为默认蓝色
        document.getElementById('taskTag').value = '';
    }

    saveTask() {
        const name = document.getElementById('taskName').value.trim();
        const priority = document.getElementById('taskPriority').value;
        const deadline = parseInt(document.getElementById('taskDeadline').value);
        const color = document.querySelector('input[name="taskColor"]:checked').value;
        const tag = document.getElementById('taskTag').value.trim();

        if (!name) {
            alert('请输入任务名称');
            return;
        }

        if (!deadline || deadline <= 0) {
            alert('请输入有效的截止时间');
            return;
        }

        const task = {
            id: this.taskIdCounter++,
            name: name,
            priority: priority,
            deadline: deadline,
            color: color,
            tag: tag,
            status: 'todo', // todo, inProgress, completed
            createdAt: new Date(),
            isActive: false,
            timeRecords: [], // 记录开始和结束时间
            progress: 0,
            subTasks: [], // 子任务列表
            isCollapsed: false // 子任务栏是否收起
        };

        this.tasks.push(task);
        this.sortTasks();
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.updateTimeline();
        this.hideModal();
    }

    sortTasks() {
        // 按优先级排序，高优先级在前，已完成任务在最后
        this.tasks.sort((a, b) => {
            if (a.status === 'completed' && b.status !== 'completed') return 1;
            if (a.status !== 'completed' && b.status === 'completed') return -1;
            if (a.status === 'completed' && b.status === 'completed') return 0;

            const priorityOrder = { high: 3, medium: 2, low: 1 };
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        });
    }

    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        if (task.isActive) {
            // 停止任务
            task.isActive = false;
            task.status = 'todo';
            if (task.timeRecords.length > 0) {
                const lastRecord = task.timeRecords[task.timeRecords.length - 1];
                if (!lastRecord.endTime) {
                    lastRecord.endTime = new Date();
                }
            }
        } else {
            // 开始任务前，检查是否有其他任务正在进行
            const activeTask = this.tasks.find(t => t.isActive && t.id !== taskId);
            if (activeTask) {
                this.showWarningModal(`任务"${activeTask.name}"正在进行中，请先停止该任务后再开始新任务。`);
                // 重新渲染任务列表，确保按钮状态正确（回到未激活状态）
                this.renderTasks();
                return; // 阻止启动新任务
            }
            
            // 开始任务
            task.isActive = true;
            task.status = 'inProgress';
            task.timeRecords.push({
                startTime: new Date(),
                endTime: null
            });
        }

        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.updateTimeline();
    }

    completeTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        task.status = 'completed';
        task.isActive = false;
        task.progress = 100;

        // 结束当前进行中的时间记录
        if (task.timeRecords.length > 0) {
            const lastRecord = task.timeRecords[task.timeRecords.length - 1];
            if (!lastRecord.endTime) {
                lastRecord.endTime = new Date();
            }
        }

        this.sortTasks();
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.updateTimeline();
    }

    deleteTask(taskId) {
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
    }

    renderTasks() {
        const taskList = document.getElementById('taskList');
        taskList.innerHTML = '';

        this.tasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            taskList.appendChild(taskElement);
        });
    }

    createTaskElement(task) {
        const taskDiv = document.createElement('div');
        taskDiv.className = `task-card ${task.status === 'completed' ? 'completed' : ''}`;
        
        const createdDate = task.createdAt.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).replace(/\//g, '.');

        // 确保任务有颜色和标签属性（兼容旧数据）
        const taskColor = task.color || '#667eea';
        const taskTag = task.tag || '';

        taskDiv.innerHTML = `
            <div class="task-color-bar" style="background-color: ${taskColor}"></div>
            <div class="task-card-header">
                <div class="task-title">${task.name}</div>
                <label class="toggle-switch">
                    <input type="checkbox" ${task.isActive ? 'checked' : ''} 
                           onchange="taskManager.toggleTask(${task.id})">
                    <span class="toggle-slider"></span>
                </label>
            </div>
            ${taskTag ? `<div class="task-tag">${taskTag}</div>` : ''}
            <div class="task-subtitle" onclick="taskManager.addBlankSubTaskToTask(${task.id})">编辑子任务</div>
            <div class="task-dates">
                <span class="task-created">${createdDate}</span>
                <span class="task-deadline">${task.deadline}H</span>
            </div>
            <div class="task-progress">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${task.progress}%; background-color: ${taskColor}"></div>
                </div>
                <div class="task-actions">
                    <button class="action-btn complete-btn" onclick="taskManager.completeTask(${task.id})">完成</button>
                    <span class="action-separator">|</span>
                    <button class="action-btn delete-btn" onclick="taskManager.deleteTask(${task.id})">删除</button>
                </div>
            </div>
        `;

        return taskDiv;
    }

    updateStats() {
        const todoCount = this.tasks.filter(t => t.status === 'todo').length;
        const inProgressCount = this.tasks.filter(t => t.status === 'inProgress').length;
        const completedCount = this.tasks.filter(t => t.status === 'completed').length;

        document.getElementById('todoCount').textContent = todoCount;
        document.getElementById('inProgressCount').textContent = inProgressCount;
        document.getElementById('completedCount').textContent = completedCount;
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
        localStorage.setItem('taskIdCounter', this.taskIdCounter.toString());
        
        // 同步到云端
        if (window.cloudSync) {
            window.cloudSync.syncToCloud();
        }
    }

    loadTasks() {
        const savedTasks = localStorage.getItem('tasks');
        const savedCounter = localStorage.getItem('taskIdCounter');
        
        if (savedTasks) {
            this.tasks = JSON.parse(savedTasks).map(task => ({
                ...task,
                createdAt: new Date(task.createdAt),
                timeRecords: task.timeRecords.map(record => ({
                    ...record,
                    startTime: new Date(record.startTime),
                    endTime: record.endTime ? new Date(record.endTime) : null
                })),
                subTasks: task.subTasks || []
            }));
        }
        
        if (savedCounter) {
            this.taskIdCounter = parseInt(savedCounter);
        }

        // 如果没有任务，创建一个测试任务
        if (this.tasks.length === 0) {
            this.tasks.push({
                id: this.taskIdCounter++,
                name: '测试任务',
                priority: 'medium',
                deadline: 72,
                color: '#667eea',
                tag: '示例标签',
                status: 'todo',
                createdAt: new Date(),
                isActive: false,
                timeRecords: [],
                progress: 0,
                subTasks: [],
                isCollapsed: false
            });
            this.saveTasks();
        }

        // 每天清空已完成的任务
        this.clearCompletedTasks();
    }

    clearCompletedTasks() {
        const today = new Date().toDateString();
        const lastClearDate = localStorage.getItem('lastClearDate');
        
        if (lastClearDate !== today) {
            this.tasks = this.tasks.filter(task => task.status !== 'completed');
            this.saveTasks();
            localStorage.setItem('lastClearDate', today);
        }
    }

    // 选择任务（用于显示子任务）
    selectTask(taskId) {
        // 如果点击的是同一个任务，不重复渲染
        if (this.currentTaskId === taskId) {
            return;
        }
        
        this.currentTaskId = taskId;
        this.renderSubTasks();
    }

    // 添加空白子任务卡片
    addBlankSubTask() {
        if (!this.currentTaskId) {
            alert('请先选择一个任务');
            return;
        }

        const task = this.tasks.find(t => t.id === this.currentTaskId);
        if (!task) return;

        const subTask = {
            id: this.subTaskIdCounter++,
            name: '任务名称A',
            completed: false,
            createdAt: new Date(),
            isEditing: true // 标记为编辑状态
        };

        task.subTasks.push(subTask);
        this.sortSubTasks(task);
        this.updateTaskProgress(task);
        this.saveTasks();
        this.renderSubTasks();
    }

    // 为指定任务添加空白子任务卡片
    addBlankSubTaskToTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        const subTask = {
            id: this.subTaskIdCounter++,
            name: '任务名称A',
            completed: false,
            createdAt: new Date(),
            isEditing: true // 标记为编辑状态
        };

        task.subTasks.push(subTask);
        this.sortSubTasks(task);
        this.updateTaskProgress(task);
        this.saveTasks();
        this.renderSubTasks();
    }

    // 显示子任务模态框
    showSubTaskModal() {
        if (!this.currentTaskId) {
            alert('请先选择一个任务');
            return;
        }
        document.getElementById('subTaskModal').style.display = 'flex';
        document.getElementById('subTaskName').focus();
    }

    // 隐藏子任务模态框
    hideSubTaskModal() {
        document.getElementById('subTaskModal').style.display = 'none';
        document.getElementById('subTaskName').value = '';
    }

    showWarningModal(message) {
        document.getElementById('warningText').textContent = message;
        document.getElementById('warningModal').style.display = 'flex';
    }

    hideWarningModal() {
        document.getElementById('warningModal').style.display = 'none';
    }

    // 保存子任务
    saveSubTask() {
        const name = document.getElementById('subTaskName').value.trim();
        
        if (!name) {
            alert('请输入子任务名称');
            return;
        }

        const task = this.tasks.find(t => t.id === this.currentTaskId);
        if (!task) return;

        const subTask = {
            id: this.subTaskIdCounter++,
            name: name,
            completed: false,
            createdAt: new Date()
        };

        task.subTasks.push(subTask);
        this.updateTaskProgress(task);
        this.saveTasks();
        this.renderSubTasks();
        this.hideSubTaskModal();
    }

    // 编辑子任务名称
    editSubTaskName(taskId, subTaskId, newName) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        const subTask = task.subTasks.find(st => st.id === subTaskId);
        if (!subTask) return;

        subTask.name = newName.trim() || '任务名称A';
        subTask.isEditing = false;
        this.sortSubTasks(task);
        this.saveTasks();
        this.renderSubTasks();
    }

    // 开始编辑子任务
    startEditSubTask(taskId, subTaskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        const subTask = task.subTasks.find(st => st.id === subTaskId);
        if (!subTask) return;

        subTask.isEditing = true;
        this.saveTasks();
        this.renderSubTasks();
    }

    // 完成子任务
    completeSubTask(taskId, subTaskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        const subTask = task.subTasks.find(st => st.id === subTaskId);
        if (!subTask) return;

        subTask.completed = !subTask.completed;
        this.sortSubTasks(task);
        this.updateTaskProgress(task);
        this.saveTasks();
        this.renderSubTasks();
    }

    // 子任务排序（未完成的在前，已完成的在后）
    sortSubTasks(task) {
        task.subTasks.sort((a, b) => {
            if (a.completed && !b.completed) return 1;
            if (!a.completed && b.completed) return -1;
            return 0;
        });
    }

    // 删除子任务
    deleteSubTask(taskId, subTaskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        task.subTasks = task.subTasks.filter(st => st.id !== subTaskId);
        this.updateTaskProgress(task);
        this.saveTasks();
        this.renderSubTasks();
    }

    // 更新任务进度
    updateTaskProgress(task) {
        if (task.subTasks.length === 0) {
            task.progress = 0;
            return;
        }

        const completedCount = task.subTasks.filter(st => st.completed).length;
        task.progress = Math.round((completedCount / task.subTasks.length) * 100);
    }

    // 收起/展开子任务栏
    toggleSubTaskCollapse(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        task.isCollapsed = !task.isCollapsed;
        this.saveTasks();
        this.renderSubTasks();
    }

    // 渲染子任务栏
    renderSubTasks() {
        const subTaskBars = document.getElementById('subTaskBars');
        subTaskBars.innerHTML = '';

        // 显示所有有子任务的主任务
        const tasksWithSubTasks = this.tasks.filter(task => task.subTasks && task.subTasks.length > 0);
        
        if (tasksWithSubTasks.length === 0) {
            subTaskBars.innerHTML = `
                <div class="no-task-selected">
                    <p>暂无子任务，请先为某个任务添加子任务</p>
                </div>
            `;
            return;
        }

        // 为每个有子任务的主任务创建一个子任务栏
        tasksWithSubTasks.forEach(task => {
            // 确保子任务排序正确
            this.sortSubTasks(task);

            const subTaskSection = document.createElement('div');
            subTaskSection.className = `sub-task-section ${task.isCollapsed ? 'collapsed' : ''}`;
            
            const completedCount = task.subTasks.filter(st => st.completed).length;
            const totalCount = task.subTasks.length;
            const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

            subTaskSection.innerHTML = `
                <div class="sub-task-header">
                    <h4>${task.name}</h4>
                    <button class="collapse-btn" onclick="taskManager.toggleSubTaskCollapse(${task.id})">
                        ${task.isCollapsed ? '+' : '−'}
                    </button>
                </div>
                <div class="sub-task-content ${task.isCollapsed ? 'collapsed' : ''}">
                    <div class="sub-task-actions">
                        <button class="add-subtask-btn" onclick="taskManager.addBlankSubTaskToTask(${task.id})">添加任务</button>
                        <button class="delete-subtask-btn" onclick="taskManager.deleteAllSubTasks(${task.id})">删除任务</button>
                    </div>
                    <div class="sub-task-list">
                        ${task.subTasks.map(subTask => `
                            <div class="sub-task-item ${subTask.completed ? 'completed' : ''} ${subTask.isEditing ? 'editing' : ''}">
                                <label class="sub-task-checkbox">
                                    <input type="checkbox" ${subTask.completed ? 'checked' : ''} 
                                           onchange="taskManager.completeSubTask(${task.id}, ${subTask.id})">
                                    <span class="checkmark"></span>
                                </label>
                                ${subTask.isEditing ? 
                                    `<input type="text" class="sub-task-input" value="${subTask.name}" 
                                            onblur="taskManager.editSubTaskName(${task.id}, ${subTask.id}, this.value)"
                                            onkeypress="if(event.key==='Enter') taskManager.editSubTaskName(${task.id}, ${subTask.id}, this.value)">` :
                                    `<span class="sub-task-title" onclick="taskManager.startEditSubTask(${task.id}, ${subTask.id})">${subTask.name}</span>`
                                }
                                <button class="delete-subtask-item" onclick="taskManager.deleteSubTask(${task.id}, ${subTask.id})">×</button>
                            </div>
                        `).join('')}
                    </div>
                    <div class="sub-task-progress">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${progressPercent}%"></div>
                        </div>
                        <span class="progress-text">${completedCount}/${totalCount}</span>
                    </div>
                </div>
            `;

            subTaskBars.appendChild(subTaskSection);
        });
    }

    // 删除所有子任务
    deleteAllSubTasks(taskId) {
        if (!confirm('确定要删除所有子任务吗？')) return;

        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        task.subTasks = [];
        this.updateTaskProgress(task);
        this.saveTasks();
        this.renderSubTasks();
    }

    // ==================== 时间线视图相关方法 ====================
    
    initTimeline() {
        this.switchTimelineView('今天');
    }

    switchTimelineView(viewType) {
        this.timelineView = viewType;
        
        switch (viewType) {
            case '今天':
                this.renderTodayTimeline();
                break;
            case '昨天':
                this.renderYesterdayTimeline();
                break;
            case '本周':
                this.renderWeekTimeline();
                break;
            default:
                this.showTimelinePlaceholder();
        }
    }

    showTimelinePlaceholder() {
        document.getElementById('timelinePlaceholder').style.display = 'block';
        document.getElementById('timelineView').style.display = 'none';
    }

    renderTodayTimeline() {
        document.getElementById('timelinePlaceholder').style.display = 'none';
        document.getElementById('timelineView').style.display = 'block';
        
        this.updateTimelineHeader();
        this.renderTimelineGrid();
        this.updateTimelineStats();
    }

    renderYesterdayTimeline() {
        document.getElementById('timelinePlaceholder').style.display = 'none';
        document.getElementById('timelineView').style.display = 'block';
        
        this.updateTimelineHeader();
        this.renderTimelineGrid();
        this.updateTimelineStats();
    }

    renderWeekTimeline() {
        document.getElementById('timelinePlaceholder').style.display = 'none';
        document.getElementById('timelineView').style.display = 'block';
        
        this.updateTimelineHeader();
        this.renderTimelineGrid();
        this.updateTimelineStats();
    }


    updateTimelineHeader() {
        let title, dateRange;
        
        switch (this.timelineView) {
            case '今天':
                const today = new Date();
                title = '今天';
                dateRange = today.toLocaleDateString('zh-CN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    weekday: 'long'
                });
                break;
            case '昨天':
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                title = '昨天';
                dateRange = yesterday.toLocaleDateString('zh-CN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    weekday: 'long'
                });
                break;
            case '本周':
                title = '本周';
                const weekStart = this.getWeekStart(new Date());
                const weekEnd = this.getWeekEnd(new Date());
                dateRange = `${weekStart.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })} - ${weekEnd.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}`;
                break;
            default:
                title = '时间线';
                dateRange = '';
        }
        
        document.getElementById('timelineDate').textContent = title;
        document.getElementById('timelineDateRange').textContent = dateRange;
    }

    // 获取周的开始日期（周一）
    getWeekStart(date) {
        const day = date.getDay();
        const diff = date.getDate() - day + (day === 0 ? -6 : 1); // 调整周日为-6
        return new Date(date.setDate(diff));
    }

    // 获取周的结束日期（周日）
    getWeekEnd(date) {
        const weekStart = this.getWeekStart(new Date(date));
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        return weekEnd;
    }

    renderTimelineGrid() {
        this.renderTimelineMain();
        this.renderTimelineScale();
    }

    renderTimelineMain() {
        const timelineMain = document.getElementById('timelineMain');
        timelineMain.innerHTML = '';
        
        // 获取指定时间范围的时间记录
        const timeSegments = this.getTimeSegments();
        
        // 渲染时间线段
        timeSegments.forEach(segment => {
            const segmentElement = this.createTimelineSegment(segment);
            timelineMain.appendChild(segmentElement);
        });
    }

    getTimeSegments() {
        let startTime, endTime, timeRange;
        
        switch (this.timelineView) {
            case '今天':
                const today = new Date();
                startTime = new Date(today.getFullYear(), today.getMonth(), today.getDate());
                endTime = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
                timeRange = endTime - startTime;
                break;
            case '昨天':
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                startTime = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());
                endTime = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate() + 1);
                timeRange = endTime - startTime;
                break;
            case '本周':
                const weekStart = this.getWeekStart(new Date());
                const weekEnd = this.getWeekEnd(new Date());
                startTime = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate());
                endTime = new Date(weekEnd.getFullYear(), weekEnd.getMonth(), weekEnd.getDate() + 1);
                timeRange = endTime - startTime;
                break;
            default:
                return [];
        }
        
        const segments = [];
        
        this.tasks.forEach(task => {
            const taskColor = task.color || '#667eea';
            
            task.timeRecords.forEach(record => {
                const recordStart = new Date(record.startTime);
                const recordEnd = record.endTime ? new Date(record.endTime) : new Date();
                
                // 检查时间记录是否在指定范围内
                if (recordStart < endTime && recordEnd > startTime) {
                    const segmentStart = new Date(Math.max(recordStart, startTime));
                    const segmentEnd = new Date(Math.min(recordEnd, endTime));
                    
                    // 计算在时间线中的位置
                    const startPercent = ((segmentStart - startTime) / timeRange) * 100;
                    const duration = segmentEnd - segmentStart;
                    const widthPercent = (duration / timeRange) * 100;
                    
                    segments.push({
                        task: task,
                        startPercent: startPercent,
                        widthPercent: widthPercent,
                        color: taskColor,
                        isActive: task.isActive && !record.endTime,
                        duration: duration,
                        recordStart: segmentStart,
                        recordEnd: segmentEnd
                    });
                }
            });
        });
        
        return segments;
    }

    createTimelineSegment(segment) {
        const segmentElement = document.createElement('div');
        segmentElement.className = `timeline-segment ${segment.isActive ? 'active' : ''}`;
        
        // 设置位置和大小，增加最小宽度
        segmentElement.style.left = `${segment.startPercent}%`;
        
        // 计算最小宽度：如果实际宽度小于2%，则使用2%作为最小宽度
        const minWidthPercent = 2;
        const actualWidth = Math.max(segment.widthPercent, minWidthPercent);
        segmentElement.style.width = `${actualWidth}%`;
        
        segmentElement.style.backgroundColor = segment.color;
        
        // 设置显示文本
        const durationMinutes = Math.round(segment.duration / (1000 * 60));
        const hours = Math.floor(durationMinutes / 60);
        const minutes = durationMinutes % 60;
        const displayText = hours > 0 ? `${hours}h${minutes}m` : `${minutes}m`;
        
        segmentElement.textContent = displayText;
        segmentElement.title = `${segment.task.name} - ${displayText}`;
        
        return segmentElement;
    }

    calculateTodayProgress(task) {
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
        
        let totalMinutes = 0;
        
        // 计算今天的总工作时间
        task.timeRecords.forEach(record => {
            const startTime = new Date(record.startTime);
            const endTime = record.endTime ? new Date(record.endTime) : new Date();
            
            // 只计算今天的时间记录
            if (startTime >= startOfDay && startTime < endOfDay) {
                const recordEnd = endTime < endOfDay ? endTime : endOfDay;
                const recordStart = startTime > startOfDay ? startTime : startOfDay;
                totalMinutes += (recordEnd - recordStart) / (1000 * 60);
            }
        });
        
        // 转换为百分比（假设最大工作时间为8小时 = 480分钟）
        const maxWorkMinutes = 480;
        return Math.min((totalMinutes / maxWorkMinutes) * 100, 100);
    }

    renderTimelineScale() {
        const scaleContainer = document.getElementById('timelineScale');
        scaleContainer.innerHTML = '';
        
        switch (this.timelineView) {
            case '今天':
            case '昨天':
                this.renderDailyScale(scaleContainer);
                break;
            case '本周':
                this.renderWeeklyScale(scaleContainer);
                break;
            default:
                this.renderDailyScale(scaleContainer);
        }
    }

    // 日时间线刻度（24小时，每30分钟一个刻度）
    renderDailyScale(scaleContainer) {
        // 生成48个刻度（每30分钟一个），确保铺满整个宽度
        for (let i = 0; i <= 48; i++) {
            const marker = document.createElement('div');
            marker.className = 'timeline-scale-marker daily';
            
            // 每2小时（4个刻度）一个主要标记
            if (i % 4 === 0) {
                marker.classList.add('major');
            }
            
            // 确保刻度铺满整个宽度
            marker.style.left = `${(i / 48) * 100}%`;
            
            // 只在主要标记上显示标签（每2小时显示一次）
            if (i % 4 === 0 && i <= 48) {
                const hour = Math.floor(i / 2);
                if (hour <= 24) {
                    const label = document.createElement('div');
                    label.className = 'timeline-scale-label';
                    label.textContent = `${hour}:00`;
                    marker.appendChild(label);
                }
            }
            
            scaleContainer.appendChild(marker);
        }
    }

    // 周时间线刻度（7天，每天一个刻度）
    renderWeeklyScale(scaleContainer) {
        const weekStart = this.getWeekStart(new Date());
        
        for (let i = 0; i <= 7; i++) {
            const marker = document.createElement('div');
            marker.className = 'timeline-scale-marker weekly';
            
            // 每天都是主要标记
            marker.classList.add('major');
            
            // 确保刻度铺满整个宽度
            marker.style.left = `${(i / 7) * 100}%`;
            
            // 显示日期标签
            const currentDate = new Date(weekStart);
            currentDate.setDate(weekStart.getDate() + i);
            
            const label = document.createElement('div');
            label.className = 'timeline-scale-label';
            
            if (i === 0 || i === 7 || i % 2 === 0) { // 显示周一、周三、周五、周日
                const dayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
                const dayName = dayNames[currentDate.getDay() === 0 ? 6 : currentDate.getDay() - 1];
                const dayNumber = currentDate.getDate();
                label.textContent = `${dayName} ${dayNumber}`;
                marker.appendChild(label);
            }
            
            scaleContainer.appendChild(marker);
        }
    }


    updateTimelineStats() {
        let startTime, endTime;
        
        switch (this.timelineView) {
            case '今天':
                const today = new Date();
                startTime = new Date(today.getFullYear(), today.getMonth(), today.getDate());
                endTime = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
                break;
            case '昨天':
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                startTime = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());
                endTime = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate() + 1);
                break;
            case '本周':
                const weekStart = this.getWeekStart(new Date());
                const weekEnd = this.getWeekEnd(new Date());
                startTime = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate());
                endTime = new Date(weekEnd.getFullYear(), weekEnd.getMonth(), weekEnd.getDate() + 1);
                break;
            default:
                startTime = new Date();
                endTime = new Date();
        }
        
        let totalMinutes = 0;
        let completedTasks = 0;
        
        this.tasks.forEach(task => {
            // 计算指定时间范围内完成的任务数
            if (task.status === 'completed') {
                const completedDate = task.createdAt;
                if (completedDate >= startTime && completedDate < endTime) {
                    completedTasks++;
                }
            }
            
            // 计算指定时间范围内的总工作时间
            task.timeRecords.forEach(record => {
                const recordStart = new Date(record.startTime);
                const recordEnd = record.endTime ? new Date(record.endTime) : new Date();
                
                if (recordStart < endTime && recordEnd > startTime) {
                    const segmentStart = new Date(Math.max(recordStart, startTime));
                    const segmentEnd = new Date(Math.min(recordEnd, endTime));
                    totalMinutes += (segmentEnd - segmentStart) / (1000 * 60);
                }
            });
        });
        
        const totalHours = Math.round(totalMinutes / 60 * 10) / 10;
        
        document.getElementById('totalDuration').textContent = `${totalHours}小时`;
        document.getElementById('completedTasks').textContent = `${completedTasks}个`;
    }

    // 更新任务状态时同步更新时间线
    updateTimeline() {
        if (['今天', '昨天', '本周'].includes(this.timelineView)) {
            this.renderTimelineMain();
            this.updateTimelineStats();
        }
    }

    // API相关方法
    async loadTasksFromAPI() {
        try {
            const response = await fetch('/api/tasks', {
                headers: authManager.getAuthHeaders()
            });
            
            if (response.ok) {
                const data = await response.json();
                this.tasks = data.tasks || [];
                this.taskIdCounter = Math.max(...this.tasks.map(t => t.id), 0) + 1;
                this.renderTasks();
                this.updateStats();
                this.updateTimeline();
            } else {
                console.error('Failed to load tasks');
                this.loadTasks(); // 回退到本地存储
            }
        } catch (error) {
            console.error('Error loading tasks:', error);
            this.loadTasks(); // 回退到本地存储
        }
    }

    async saveTaskToAPI(task) {
        try {
            const response = await fetch('/api/tasks', {
                method: 'POST',
                headers: authManager.getAuthHeaders(),
                body: JSON.stringify(task)
            });
            
            if (response.ok) {
                const data = await response.json();
                return data.task;
            } else {
                console.error('Failed to save task');
                return null;
            }
        } catch (error) {
            console.error('Error saving task:', error);
            return null;
        }
    }

    async updateTaskToAPI(taskId, updates) {
        try {
            const response = await fetch('/api/tasks', {
                method: 'PUT',
                headers: authManager.getAuthHeaders(),
                body: JSON.stringify({ id: taskId, ...updates })
            });
            
            if (response.ok) {
                const data = await response.json();
                return data.task;
            } else {
                console.error('Failed to update task');
                return null;
            }
        } catch (error) {
            console.error('Error updating task:', error);
            return null;
        }
    }

    async deleteTaskFromAPI(taskId) {
        try {
            const response = await fetch(`/api/tasks?id=${taskId}`, {
                method: 'DELETE',
                headers: authManager.getAuthHeaders()
            });
            
            return response.ok;
        } catch (error) {
            console.error('Error deleting task:', error);
            return false;
        }
    }
}

// 初始化应用
const taskManager = new TaskManager();

// 认证相关事件监听器
document.addEventListener('DOMContentLoaded', function() {
    // 登录表单提交
    const loginForm = document.getElementById('loginFormElement');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            const success = await authManager.login(email, password);
            if (success) {
                // 登录成功后加载用户任务
                taskManager.loadTasks();
                // 从云端同步数据
                if (window.cloudSync) {
                    await window.cloudSync.syncFromCloud();
                }
            }
        });
    }
    
    // 登出按钮
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            authManager.logout();
        });
    }

    // 注册表单切换
    const switchToRegister = document.getElementById('switchToRegister');
    const switchToLogin = document.getElementById('switchToLogin');
    const registerForm = document.getElementById('registerFormElement');
    const loginPrompt = document.getElementById('loginPrompt');

    if (switchToRegister) {
        switchToRegister.addEventListener('click', function() {
            loginForm.style.display = 'none';
            registerForm.style.display = 'block';
            switchToRegister.style.display = 'none';
            switchToLogin.style.display = 'inline';
            loginPrompt.textContent = '创建新账号';
        });
    }

    if (switchToLogin) {
        switchToLogin.addEventListener('click', function() {
            registerForm.style.display = 'none';
            loginForm.style.display = 'block';
            switchToLogin.style.display = 'none';
            switchToRegister.style.display = 'inline';
            loginPrompt.textContent = '请登录以访问您的任务';
        });
    }

    // 注册表单提交
    const registerFormElement = document.getElementById('registerFormElement');
    if (registerFormElement) {
        registerFormElement.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const name = document.getElementById('regName').value;
            const email = document.getElementById('regEmail').value;
            const password = document.getElementById('regPassword').value;
            const confirmPassword = document.getElementById('regConfirmPassword').value;
            
            const success = await authManager.register(name, email, password, confirmPassword);
            if (success) {
                // 注册成功后加载用户任务
                taskManager.loadTasks();
            }
        });
    }
});
