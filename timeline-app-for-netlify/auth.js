// 用户认证管理类
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.token = null;
        this.init();
    }

    init() {
        // 检查是否已登录
        this.token = localStorage.getItem('auth_token');
        this.currentUser = JSON.parse(localStorage.getItem('current_user'));
        
        if (this.checkAuth()) {
            this.showMainApp();
        } else {
            this.showLoginForm();
        }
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
            // 使用Supabase认证
            if (window.supabaseDB) {
                const result = await window.supabaseDB.signIn(email, password);
                if (result.success) {
                    this.currentUser = result.user;
                    this.token = result.user.access_token;
                    
                    // 保存到本地存储
                    localStorage.setItem('auth_token', this.token);
                    localStorage.setItem('current_user', JSON.stringify(this.currentUser));
                    
                    this.showMainApp();
                    return true;
                } else {
                    throw new Error(result.error);
                }
            } else {
                // 回退到本地认证
                if (email === 'demo@example.com' && password === 'demo123') {
                    this.token = 'demo-token-' + Date.now();
                    this.currentUser = {
                        id: 'user_123',
                        email: email,
                        name: 'Demo User'
                    };
                    
                    localStorage.setItem('auth_token', this.token);
                    localStorage.setItem('current_user', JSON.stringify(this.currentUser));
                    
                    this.showMainApp();
                    return true;
                } else {
                    throw new Error('账号或密码错误');
                }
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

    // 注册功能
    async register(name, email, password, confirmPassword) {
        try {
            // 验证密码确认
            if (password !== confirmPassword) {
                alert('两次输入的密码不一致');
                return false;
            }
            
            // 使用Supabase注册
            if (window.supabaseDB) {
                const result = await window.supabaseDB.signUp(email, password, name);
                if (result.success) {
                    this.currentUser = result.user;
                    this.token = result.user.access_token;
                    
                    localStorage.setItem('auth_token', this.token);
                    localStorage.setItem('current_user', JSON.stringify(this.currentUser));
                    
                    this.showMainApp();
                    alert('注册成功！');
                    return true;
                } else {
                    throw new Error(result.error);
                }
            } else {
                // 回退到本地注册
                const users = JSON.parse(localStorage.getItem('registered_users') || '[]');
                if (users.find(u => u.email === email)) {
                    alert('该邮箱已被注册');
                    return false;
                }
                
                const newUser = {
                    id: Date.now(),
                    name: name,
                    email: email,
                    password: password
                };
                
                users.push(newUser);
                localStorage.setItem('registered_users', JSON.stringify(users));
                
                this.token = 'user-token-' + Date.now();
                this.currentUser = {
                    id: newUser.id,
                    email: newUser.email,
                    name: newUser.name
                };
                
                localStorage.setItem('auth_token', this.token);
                localStorage.setItem('current_user', JSON.stringify(this.currentUser));
                
                this.showMainApp();
                alert('注册成功！');
                return true;
            }
        } catch (error) {
            console.error('注册失败:', error);
            alert('注册失败：' + error.message);
            return false;
        }
    }
}

// 全局认证管理器实例
const authManager = new AuthManager();
