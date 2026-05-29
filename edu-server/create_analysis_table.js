const pool = require('./config/db');

(async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        
        // 删除旧表
        await conn.query(`DROP TABLE IF EXISTS analysis`);
        console.log('✓ 已删除旧 analysis 表');
        
        // 重建 analysis 表
        await conn.query(`
            CREATE TABLE analysis (
                id INT AUTO_INCREMENT PRIMARY KEY,
                pid CHAR(8) NOT NULL COMMENT '关联试卷ID',
                serialNo INT NOT NULL COMMENT '题号',
                content TEXT COMMENT '考点内容',
                UNIQUE KEY uk_pid_serial (pid, serialNo),
                KEY idx_pid (pid)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='试卷分析表'
        `);
        console.log('✓ analysis 表重建成功');
        
        // 验证表结构
        const [columns] = await conn.query(`DESCRIBE analysis`);
        console.log('\n=== analysis 表结构 ===');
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
