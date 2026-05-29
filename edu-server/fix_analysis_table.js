const pool = require('./config/db');

(async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        
        // 1. 先删除旧表
        await conn.query(`DROP TABLE IF EXISTS analysis`);
        console.log('✓ 已删除旧 analysis 表');
        
        // 2. 重建 analysis 表（无 id 字段，使用联合主键）
        await conn.query(`
            CREATE TABLE analysis (
                pid CHAR(8) NOT NULL COMMENT '关联试卷ID',
                serialNo INT NOT NULL COMMENT '题号',
                content TEXT COMMENT '考点内容',
                PRIMARY KEY (pid, serialNo)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='试卷分析表'
        `);
        console.log('✓ analysis 表重建成功（已删除 id 字段）');
        
        // 3. 验证表结构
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
