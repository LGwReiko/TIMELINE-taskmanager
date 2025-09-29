// Vercel Serverless Function for user login
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, password } = req.body;

  try {
    // 简单的用户验证（实际项目中应该使用加密和数据库）
    if (email === 'demo@example.com' && password === 'demo123') {
      // 生成简单的JWT token
      const token = Buffer.from(JSON.stringify({ 
        userId: 'user_123', 
        email: email,
        exp: Date.now() + 24 * 60 * 60 * 1000 // 24小时过期
      })).toString('base64');

      return res.status(200).json({
        success: true,
        token: token,
        user: {
          id: 'user_123',
          email: email,
          name: 'Demo User'
        }
      });
    } else {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
}
