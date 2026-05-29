const pool = require('./config/db');

(async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        
        // 删除 date 列
        await conn.query(`ALTER TABLE paper DROP COLUMN date`);
        console.log('✓ 已删除 paper 表的 date 列');
        
        // 验证表结构
        const [columns] = await conn.query(`DESCRIBE paper`);
        console.log('\n=== paper 表结构 ===');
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
