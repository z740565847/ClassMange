const pool = require('./config/db');

(async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        
        // 检查表结构
        const [columns] = await conn.query(`DESCRIBE paper`);
        console.log('=== paper 表结构 ===\n');
        columns.forEach(c => {
            console.log(`  ${c.Field.padEnd(15)} | ${c.Type.padEnd(20)} | ${c.Null} | ${c.Default || 'NULL'}`);
        });
        
        // 修改 date 字段为 DATE 类型
        console.log('\n=== 修改 date 字段类型 ===\n');
        await conn.query(`ALTER TABLE paper MODIFY COLUMN date DATE NULL DEFAULT NULL COMMENT '日期'`);
        console.log('✓ 已将 date 字段修改为 DATE 类型');
        
        // 验证修改
        const [newColumns] = await conn.query(`DESCRIBE paper`);
        console.log('\n=== 修改后的表结构 ===\n');
        newColumns.forEach(c => {
            console.log(`  ${c.Field.padEnd(15)} | ${c.Type.padEnd(20)} | ${c.Null} | ${c.Default || 'NULL'}`);
        });
        
    } catch (err) {
        console.error('操作失败:', err.message);
    } finally {
        if (conn) conn.release();
        process.exit(0);
    }
})();
