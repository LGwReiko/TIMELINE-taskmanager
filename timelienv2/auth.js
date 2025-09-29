// 用户认证管理类
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.token = null;
        this.init();
    }

    init() {
        // 调试模式：直接显示主应用，跳过登录
        this.token = 'debug_token';
        this.currentUser = {
            id: 'user_123',
            email: 'demo@example.com',
            name: 'Demo User'
        };
        
        // 保存到本地存储
        localStorage.setItem('auth_token', this.token);
        localStorage.setItem('current_user', JSON.stringify(this.currentUser));
        
        this.showMainApp();
    }

    showLoginForm() {
        // 隐藏主应用，显示登录表单
        document.getElementById('mainApp').style.display = 'none';
        document.getElementById('loginForm').style.display = 'block';
    }

    showMainApp() {
        // 隐藏登录表单，显示主应用
        document.getElementById('loginForm').style.display = 'none';
        document.getElementById('mainApp').style.display = 'block';
        
        // 显示用户信息
        if (this.currentUser) {
            document.getElementById('userInfo').textContent = `欢迎，${this.currentUser.name}`;
        }
    }

    async login(email, password) {
        try {
            // 本地测试模式：直接验证账号
            if (email === 'demo@example.com' && password === 'demo123') {
                // 生成简单的本地token
                const token = Buffer.from(JSON.stringify({ 
                    userId: 'user_123', 
                    email: email,
                    exp: Date.now() + 24 * 60 * 60 * 1000 // 24小时过期
                })).toString('base64');

                this.token = token;
                this.currentUser = {
                    id: 'user_123',
                    email: email,
                    name: 'Demo User'
                };
                
                // 保存到本地存储
                localStorage.setItem('auth_token', this.token);
                localStorage.setItem('current_user', JSON.stringify(this.currentUser));
                
                this.showMainApp();
                return true;
            } else {
                throw new Error('账号或密码错误');
            }
        } catch (error) {
            console.error('Login error:', error);
            alert('登录失败：' + error.message);
            return false;
        }
    }

    logout() {
        // 清除认证信息
        this.token = null;
        this.currentUser = null;
        localStorage.removeItem('auth_token');
        localStorage.removeItem('current_user');
        
        this.showLoginForm();
    }

    // 获取认证头
    getAuthHeaders() {
        return {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json',
        };
    }

    // 检查是否已登录
    isAuthenticated() {
        return this.token && this.currentUser;
    }
}

// 全局认证管理器实例
const authManager = new AuthManager();
