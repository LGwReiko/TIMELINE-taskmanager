// 云端同步管理器
class CloudSyncManager {
    constructor() {
        this.isOnline = navigator.onLine;
        this.syncInProgress = false;
        this.setupEventListeners();
    }

    setupEventListeners() {
        // 监听网络状态
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.syncToCloud();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
        });

        // 定期同步
        setInterval(() => {
            if (this.isOnline && !this.syncInProgress) {
                this.syncToCloud();
            }
        }, 30000); // 每30秒同步一次
    }

    // 同步到云端
    async syncToCloud() {
        if (!this.isOnline || this.syncInProgress) return;

        this.syncInProgress = true;
        
        try {
            const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
            const user = JSON.parse(localStorage.getItem('current_user') || '{}');
            
            if (!user.id) {
                console.log('No user logged in, skipping cloud sync');
                return;
            }

            // 发送到云端API
            const response = await fetch('/api/tasks', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...authManager.getAuthHeaders()
                },
                body: JSON.stringify({ 
                    action: 'sync',
                    tasks: tasks,
                    userId: user.id
                })
            });

            if (response.ok) {
                console.log('Tasks synced to cloud successfully');
            } else {
                console.error('Failed to sync tasks to cloud');
            }
        } catch (error) {
            console.error('Cloud sync error:', error);
        } finally {
            this.syncInProgress = false;
        }
    }

    // 从云端同步
    async syncFromCloud() {
        if (!this.isOnline) return;

        try {
            const user = JSON.parse(localStorage.getItem('current_user') || '{}');
            
            if (!user.id) {
                console.log('No user logged in, skipping cloud sync');
                return;
            }

            const response = await fetch('/api/tasks', {
                headers: authManager.getAuthHeaders()
            });

            if (response.ok) {
                const data = await response.json();
                if (data.tasks && data.tasks.length > 0) {
                    // 合并云端数据和本地数据
                    const localTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
                    const mergedTasks = this.mergeTasks(localTasks, data.tasks);
                    
                    localStorage.setItem('tasks', JSON.stringify(mergedTasks));
                    console.log('Tasks synced from cloud successfully');
                    
                    // 重新渲染任务
                    if (window.taskManager) {
                        window.taskManager.loadTasks();
                    }
                }
            }
        } catch (error) {
            console.error('Cloud sync error:', error);
        }
    }

    // 合并任务数据
    mergeTasks(localTasks, cloudTasks) {
        const merged = [...localTasks];
        
        cloudTasks.forEach(cloudTask => {
            const localIndex = merged.findIndex(task => task.id === cloudTask.id);
            if (localIndex >= 0) {
                // 如果本地和云端都有，保留最新的
                const localTask = merged[localIndex];
                const localTime = new Date(localTask.updatedAt || localTask.createdAt).getTime();
                const cloudTime = new Date(cloudTask.updatedAt || cloudTask.createdAt).getTime();
                
                if (cloudTime > localTime) {
                    merged[localIndex] = cloudTask;
                }
            } else {
                // 如果云端有本地没有的，添加
                merged.push(cloudTask);
            }
        });
        
        return merged;
    }

    // 手动同步
    async manualSync() {
        await this.syncFromCloud();
        await this.syncToCloud();
    }
}

// 创建全局实例
const cloudSync = new CloudSyncManager();

// 导出供其他模块使用
window.cloudSync = cloudSync;
