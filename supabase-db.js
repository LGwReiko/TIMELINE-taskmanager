// Supabase数据库操作类
class SupabaseDB {
    constructor() {
        this.client = window.supabaseClient;
    }

    // 用户认证
    async signUp(email, password, name) {
        try {
            const { data, error } = await this.client.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: {
                        name: name
                    }
                }
            });
            
            if (error) throw error;
            return { success: true, user: data.user };
        } catch (error) {
            console.error('Sign up error:', error);
            return { success: false, error: error.message };
        }
    }

    async signIn(email, password) {
        try {
            const { data, error } = await this.client.auth.signInWithPassword({
                email: email,
                password: password
            });
            
            if (error) throw error;
            return { success: true, user: data.user };
        } catch (error) {
            console.error('Sign in error:', error);
            return { success: false, error: error.message };
        }
    }

    async signOut() {
        try {
            const { error } = await this.client.auth.signOut();
            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Sign out error:', error);
            return { success: false, error: error.message };
        }
    }

    // 获取当前用户
    getCurrentUser() {
        return this.client.auth.getUser();
    }

    // 任务操作
    async getTasks(userId) {
        try {
            const { data, error } = await this.client
                .from('tasks')
                .select(`
                    *,
                    subtasks (*),
                    time_records (*)
                `)
                .eq('user_id', userId)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return { success: true, tasks: data };
        } catch (error) {
            console.error('Get tasks error:', error);
            return { success: false, error: error.message };
        }
    }

    async createTask(taskData) {
        try {
            const { data, error } = await this.client
                .from('tasks')
                .insert([taskData])
                .select()
                .single();

            if (error) throw error;
            return { success: true, task: data };
        } catch (error) {
            console.error('Create task error:', error);
            return { success: false, error: error.message };
        }
    }

    async updateTask(taskId, updates) {
        try {
            const { data, error } = await this.client
                .from('tasks')
                .update({ ...updates, updated_at: new Date().toISOString() })
                .eq('id', taskId)
                .select()
                .single();

            if (error) throw error;
            return { success: true, task: data };
        } catch (error) {
            console.error('Update task error:', error);
            return { success: false, error: error.message };
        }
    }

    async deleteTask(taskId) {
        try {
            const { error } = await this.client
                .from('tasks')
                .delete()
                .eq('id', taskId);

            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Delete task error:', error);
            return { success: false, error: error.message };
        }
    }

    // 子任务操作
    async createSubtask(taskId, title) {
        try {
            const { data, error } = await this.client
                .from('subtasks')
                .insert([{
                    task_id: taskId,
                    title: title
                }])
                .select()
                .single();

            if (error) throw error;
            return { success: true, subtask: data };
        } catch (error) {
            console.error('Create subtask error:', error);
            return { success: false, error: error.message };
        }
    }

    async updateSubtask(subtaskId, updates) {
        try {
            const { data, error } = await this.client
                .from('subtasks')
                .update(updates)
                .eq('id', subtaskId)
                .select()
                .single();

            if (error) throw error;
            return { success: true, subtask: data };
        } catch (error) {
            console.error('Update subtask error:', error);
            return { success: false, error: error.message };
        }
    }

    async deleteSubtask(subtaskId) {
        try {
            const { error } = await this.client
                .from('subtasks')
                .delete()
                .eq('id', subtaskId);

            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Delete subtask error:', error);
            return { success: false, error: error.message };
        }
    }

    // 时间记录操作
    async createTimeRecord(taskId, startTime, endTime = null) {
        try {
            const { data, error } = await this.client
                .from('time_records')
                .insert([{
                    task_id: taskId,
                    start_time: startTime,
                    end_time: endTime,
                    duration: endTime ? Math.floor((new Date(endTime) - new Date(startTime)) / 1000) : 0
                }])
                .select()
                .single();

            if (error) throw error;
            return { success: true, timeRecord: data };
        } catch (error) {
            console.error('Create time record error:', error);
            return { success: false, error: error.message };
        }
    }

    async updateTimeRecord(recordId, updates) {
        try {
            const { data, error } = await this.client
                .from('time_records')
                .update(updates)
                .eq('id', recordId)
                .select()
                .single();

            if (error) throw error;
            return { success: true, timeRecord: data };
        } catch (error) {
            console.error('Update time record error:', error);
            return { success: false, error: error.message };
        }
    }
}

// 创建全局实例
const supabaseDB = new SupabaseDB();
window.supabaseDB = supabaseDB;
