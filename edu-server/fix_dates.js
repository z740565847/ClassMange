const pool = require('./config/db');

(async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        
        // 查找日期格式错误的记录
        const [papers] = await conn.query(`SELECT pid, pname, date FROM paper WHERE date IS NOT NULL`);
        
        console.log('=== 检查日期格式 ===\n');
        
        for (const paper of papers) {
            const dateStr = paper.date?.toString() || '';
            const isValid = /^\d{4}-\d{2}-\d{2}/.test(dateStr) || dateStr.includes('-');
            
            if (!isValid || dateStr.includes('T') || dateStr.includes('Z')) {
                console.log(`❌ ${paper.pname}: ${dateStr}`);
                
                // 尝试修复日期格式
                let fixedDate = dateStr;
                if (dateStr.includes('T')) {
                    fixedDate = dateStr.split('T')[0];
                } else if (dateStr.includes(' ')) {
                    fixedDate = dateStr.split(' ')[0];
                }
                
                // 验证修复后的格式
                if (/^\d{4}-\d{2}-\d{2}$/.test(fixedDate)) {
                    await conn.query(`UPDATE paper SET date = ? WHERE pid = ?`, [fixedDate, paper.pid]);
                    console.log(`   → 已修复为: ${fixedDate}`);
                }
            } else {
                console.log(`✓ ${paper.pname}: ${dateStr}`);
            }
        }
        
        console.log('\n=== 修复完成 ===');
        
    } catch (err) {
        console.error('操作失败:', err.message);
    } finally {
        if (conn) conn.release();
        process.exit(0);
    }
})();
