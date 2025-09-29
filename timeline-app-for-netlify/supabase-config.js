// Supabase配置
const SUPABASE_URL = 'https://hkqoulwrahyxjnxpdjvf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhrcW91bHdyYWh5eGpueHBkanZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkxMzQ2MjAsImV4cCI6MjA3NDcxMDYyMH0.qoYHxi_JdoZt6CgatNPxLRTN4hM-YpqKm91XaTo_v1w';

// 初始化Supabase客户端
const { createClient } = supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 导出供其他模块使用
window.supabaseClient = supabaseClient;
