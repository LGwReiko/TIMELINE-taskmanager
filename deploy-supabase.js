const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Supabase配置
const supabaseUrl = 'https://hkqoulwrahyxjnxpdjvf.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhrcW91bHdyYWh5eGpueHBkanZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkxMzQ2MjAsImV4cCI6MjA3NDcxMDYyMH0.qoYHxi_JdoZt6CgatNPxLRTN4hM-YpqKm91XaTo_v1w';

const supabase = createClient(supabaseUrl, supabaseKey);

// 要上传的文件列表
const filesToUpload = [
    { name: 'index.html', type: 'text/html' },
    { name: 'script.js', type: 'application/javascript' },
    { name: 'styles.css', type: 'text/css' },
    { name: 'auth.js', type: 'application/javascript' },
    { name: 'supabase-config.js', type: 'application/javascript' },
    { name: 'supabase-db.js', type: 'application/javascript' },
    { name: 'cloud-sync.js', type: 'application/javascript' },
    { name: 'package.json', type: 'application/json' }
];

async function deployToSupabase() {
    try {
        console.log('🚀 开始部署到Supabase...');
        
        // 首先检查存储桶是否存在
        const { data: buckets, error: listError } = await supabase.storage.listBuckets();
        
        if (listError) {
            console.error('❌ 获取存储桶列表失败:', listError);
            return;
        }
        
        console.log('📦 现有存储桶:', buckets.map(b => b.name));
        
        // 检查web-assets桶是否存在
        const webAssetsBucket = buckets.find(b => b.name === 'web-assets');
        
        if (!webAssetsBucket) {
            console.log('📦 创建web-assets存储桶...');
            const { data: bucket, error: bucketError } = await supabase.storage.createBucket('web-assets', {
                public: true,
                allowedMimeTypes: ['text/html', 'text/css', 'application/javascript', 'application/json'],
                fileSizeLimit: 50 * 1024 * 1024 // 50MB
            });
            
            if (bucketError) {
                console.error('❌ 创建存储桶失败:', bucketError);
                return;
            }
            
            console.log('✅ 存储桶创建成功');
        } else {
            console.log('✅ web-assets存储桶已存在');
        }
        
        // 上传文件
        for (const file of filesToUpload) {
            if (fs.existsSync(file.name)) {
                console.log(`📤 上传 ${file.name}...`);
                
                const fileContent = fs.readFileSync(file.name, 'utf8');
                const { data, error } = await supabase.storage
                    .from('web-assets')
                    .upload(file.name, fileContent, {
                        contentType: file.type,
                        upsert: true
                    });
                
                if (error) {
                    console.error(`❌ 上传 ${file.name} 失败:`, error);
                } else {
                    console.log(`✅ ${file.name} 上传成功`);
                }
            } else {
                console.log(`⚠️ ${file.name} 文件不存在，跳过`);
            }
        }
        
        console.log('\n🎉 部署完成！');
        console.log('🌐 您的网站地址：');
        console.log('https://hkqoulwrahyxjnxpdjvf.supabase.co/storage/v1/object/public/web-assets/index.html');
        
        // 测试访问
        console.log('\n🧪 测试网站访问...');
        try {
            const response = await fetch('https://hkqoulwrahyxjnxpdjvf.supabase.co/storage/v1/object/public/web-assets/index.html');
            if (response.ok) {
                console.log('✅ 网站可以正常访问！');
            } else {
                console.log('❌ 网站访问失败，状态码:', response.status);
            }
        } catch (testError) {
            console.log('❌ 网站访问测试失败:', testError.message);
        }
        
    } catch (error) {
        console.error('❌ 部署失败:', error);
    }
}

deployToSupabase();
