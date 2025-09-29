// Vercel Serverless Function for tasks CRUD operations
export default async function handler(req, res) {
  // 设置CORS头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // 简单的token验证
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authHeader.substring(7);
  let user;
  try {
    const decoded = JSON.parse(Buffer.from(token, 'base64').toString());
    if (decoded.exp < Date.now()) {
      return res.status(401).json({ error: 'Token expired' });
    }
    user = decoded;
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }

  // 模拟数据库（实际项目中应该使用真实的数据库）
  const tasksKey = `tasks_${user.userId}`;
  
  // 从环境变量或模拟数据中获取任务
  let tasks = [];
  try {
    // 这里应该从数据库获取数据
    tasks = JSON.parse(process.env[tasksKey] || '[]');
  } catch (error) {
    tasks = [];
  }

  switch (req.method) {
    case 'GET':
      return res.status(200).json({ tasks });

    case 'POST':
      const newTask = {
        id: Date.now(),
        ...req.body,
        userId: user.userId,
        createdAt: new Date().toISOString()
      };
      tasks.push(newTask);
      
      // 保存到环境变量（实际项目中应该保存到数据库）
      process.env[tasksKey] = JSON.stringify(tasks);
      
      return res.status(201).json({ task: newTask });

    case 'PUT':
      const { id, ...updateData } = req.body;
      const taskIndex = tasks.findIndex(task => task.id === id && task.userId === user.userId);
      
      if (taskIndex === -1) {
        return res.status(404).json({ error: 'Task not found' });
      }
      
      tasks[taskIndex] = { ...tasks[taskIndex], ...updateData };
      process.env[tasksKey] = JSON.stringify(tasks);
      
      return res.status(200).json({ task: tasks[taskIndex] });

    case 'DELETE':
      const taskId = req.query.id;
      tasks = tasks.filter(task => task.id !== parseInt(taskId) && task.userId === user.userId);
      process.env[tasksKey] = JSON.stringify(tasks);
      
      return res.status(200).json({ success: true });

    default:
      return res.status(405).json({ error: 'Method not allowed' });
  }
}
