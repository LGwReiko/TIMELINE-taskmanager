// Supabase部署脚本
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Supabase配置
const supabaseUrl = 'https://hkqoulwrahyxjnxpdjvf.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhrcW91bHdyYWh5eGpueHBkanZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkxMzQ2MjAsImV4cCI6MjA3NDcxMDYyMH0.qoYHxi_JdoZt6CgatNPxLRTN4hM-YpqKm91XaTo_v1w';

const supabase = createClient(supabaseUrl, supabaseKey);

// 要上传的文件列表
const filesToUpload = [
    'index.html',
    'script.js',
    'styles.css',
    'auth.js',
    'supabase-config.js',
    'supabase-db.js',
    'cloud-sync.js',
    'package.json'
];

async function deployToSupabase() {
    try {
        console.log('开始部署到Supabase...');
        
        for (const file of filesToUpload) {
            if (fs.existsSync(file)) {
                const fileContent = fs.readFileSync(file, 'utf8');
                const { data, error } = await supabase.storage
                    .from('web-assets')
                    .upload(file, fileContent, {
                        contentType: getContentType(file),
                        upsert: true
                    });
                
                if (error) {
                    console.error(`上传 ${file} 失败:`, error);
                } else {
                    console.log(`✅ ${file} 上传成功`);
                }
            } else {
                console.log(`⚠️ ${file} 文件不存在，跳过`);
            }
        }
        
        console.log('部署完成！');
        console.log('您的网站地址：https://hkqoulwrahyxjnxpdjvf.supabase.co/storage/v1/object/public/web-assets/index.html');
        
    } catch (error) {
        console.error('部署失败:', error);
    }
}

function getContentType(filename) {
    const ext = path.extname(filename).toLowerCase();
    const types = {
        '.html': 'text/html',
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.json': 'application/json'
    };
    return types[ext] || 'text/plain';
}

deployToSupabase();
