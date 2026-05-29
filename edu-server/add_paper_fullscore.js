const pool = require('./config/db');

(async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        
        // 检查 full_score 字段是否存在
        const [columns] = await conn.query("SHOW COLUMNS FROM paper LIKE 'full_score'");
        
        if (columns.length === 0) {
            await conn.query(`ALTER TABLE paper ADD COLUMN full_score INT DEFAULT 120 COMMENT '满分分值'`);
            console.log('✓ 已添加 full_score 字段到 paper 表');
        } else {
            console.log('full_score 字段已存在，跳过');
        }
        
        // 显示表结构
        console.log('\npaper 表当前结构:');
        const [finalColumns] = await conn.query('DESCRIBE paper');
        finalColumns.forEach(c => console.log(`  ${c.Field.padEnd(15)} | ${c.Type}`));
        
    } catch (err) {
        console.error('操作失败:', err.message);
    } finally {
        if (conn) conn.release();
        process.exit(0);
    }
})();
