const pool = require('./config/db');

(async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        
        // 创建对比方案表
        await conn.query(`
            CREATE TABLE IF NOT EXISTS comparison (
                cid CHAR(8) PRIMARY KEY COMMENT '对比方案ID',
                cname VARCHAR(100) NOT NULL COMMENT '方案名称',
                pid_list TEXT NOT NULL COMMENT '试卷ID列表（JSON数组，有序）',
                create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                update_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='试卷对比方案表'
        `);
        console.log('✓ comparison 表创建成功');
        
        // 验证表结构
        const [columns] = await conn.query(`DESCRIBE comparison`);
        console.log('\n=== comparison 表结构 ===');
        columns.forEach(c => {
            console.log(`  ${c.Field.padEnd(15)} | ${c.Type.padEnd(20)} | ${c.Null} | ${c.Key || ''}`);
        });
        
    } catch (err) {
        console.error('操作失败:', err.message);
    } finally {
        if (conn) conn.release();
        process.exit(0);
    }
})();
