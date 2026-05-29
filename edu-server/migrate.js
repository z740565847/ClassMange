// 数据库迁移脚本：添加试卷和答题卡字段
const pool = require('./config/db');

async function migrate() {
    let conn;
    try {
        conn = await pool.getConnection();
        
        // 检查字段是否已存在
        const [columns] = await conn.query("SHOW COLUMNS FROM exam LIKE 'paper_url'");
        
        if (columns.length === 0) {
            console.log('正在添加试卷和答题卡字段...');
            
            await conn.query(`ALTER TABLE exam ADD COLUMN paper_url VARCHAR(500) DEFAULT NULL COMMENT '试卷文件路径'`);
            await conn.query(`ALTER TABLE exam ADD COLUMN paper_name VARCHAR(255) DEFAULT NULL COMMENT '试卷文件名'`);
            await conn.query(`ALTER TABLE exam ADD COLUMN answer_url VARCHAR(500) DEFAULT NULL COMMENT '答题卡文件路径'`);
            await conn.query(`ALTER TABLE exam ADD COLUMN answer_name VARCHAR(255) DEFAULT NULL COMMENT '答题卡文件名'`);
            
            console.log('数据库迁移成功！');
        } else {
            console.log('字段已存在，跳过迁移。');
        }
    } catch (err) {
        console.error('迁移失败:', err.message);
    } finally {
        if (conn) conn.release();
        process.exit(0);
    }
}

migrate();
