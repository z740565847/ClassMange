const pool = require('./config/db');

(async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        
        // 查看表结构
        const [columns] = await conn.query('DESCRIBE paper');
        console.log('=== paper 表结构 ===');
        columns.forEach(col => {
            console.log(`${col.Field.padEnd(20)} | ${col.Type.padEnd(20)} | ${col.Null} | ${col.Key} | ${col.Default || ''} | ${col.Comment || ''}`);
        });
        
        // 查看所有表
        const [tables] = await conn.query("SHOW TABLES");
        console.log('\n=== 数据库中的所有表 ===');
        tables.forEach(t => console.log(Object.values(t)[0]));
        
    } catch (err) {
        console.error('查询失败:', err.message);
    } finally {
        if (conn) conn.release();
        process.exit(0);
    }
})();
