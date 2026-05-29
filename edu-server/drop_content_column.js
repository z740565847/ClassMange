const pool = require('./config/db');

(async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        
        // 检查 content 字段是否存在
        const [columns] = await conn.query("SHOW COLUMNS FROM exam LIKE 'content'");
        
        if (columns.length > 0) {
            await conn.query(`ALTER TABLE exam DROP COLUMN content`);
            console.log('✓ 已删除 exam 表的 content 字段');
        } else {
            console.log('content 字段不存在，跳过');
        }
        
        // 显示最终表结构
        console.log('\nexam 表当前结构:');
        const [finalColumns] = await conn.query('DESCRIBE exam');
        finalColumns.forEach(c => console.log(`  ${c.Field.padEnd(15)} | ${c.Type}`));
        
    } catch (err) {
        console.error('操作失败:', err.message);
    } finally {
        if (conn) conn.release();
        process.exit(0);
    }
})();
