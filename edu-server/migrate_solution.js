const pool = require('./config/db');

(async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        
        const [columns] = await conn.query("SHOW COLUMNS FROM paper LIKE 'solution_url'");
        
        if (columns.length === 0) {
            console.log('正在添加答案文件字段...');
            await conn.query(`ALTER TABLE paper ADD COLUMN solution_url VARCHAR(500) DEFAULT NULL COMMENT '答案文件路径'`);
            await conn.query(`ALTER TABLE paper ADD COLUMN solution_name VARCHAR(255) DEFAULT NULL COMMENT '答案文件名'`);
            console.log('字段添加成功！');
        } else {
            console.log('字段已存在，跳过。');
        }
        
        const [cols] = await conn.query('DESCRIBE paper');
        console.log('\n=== paper 表结构 ===');
        cols.forEach(c => console.log(`  ${c.Field.padEnd(18)} | ${c.Type}`));
    } catch (err) {
        console.error('操作失败:', err.message);
    } finally {
        if (conn) conn.release();
        process.exit(0);
    }
})();
