const pool = require('./config/db');

(async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        
        // 查找所有日期记录
        const [papers] = await conn.query(`SELECT pid, pname, date FROM paper WHERE date IS NOT NULL`);
        
        console.log('=== 修复日期格式 ===\n');
        
        for (const paper of papers) {
            const dateStr = paper.date?.toString() || '';
            
            // 如果是 JavaScript Date 字符串格式，提取日期
            if (dateStr.includes('GMT') || dateStr.includes('中国标准时间')) {
                const date = new Date(dateStr);
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const day = String(date.getDate()).padStart(2, '0');
                const fixedDate = `${year}-${month}-${day}`;
                
                await conn.query(`UPDATE paper SET date = ? WHERE pid = ?`, [fixedDate, paper.pid]);
                console.log(`✓ ${paper.pname}: ${dateStr} → ${fixedDate}`);
            } else {
                console.log(`  ${paper.pname}: ${dateStr} (无需修复)`);
            }
        }
        
        // 验证修复结果
        console.log('\n=== 验证修复结果 ===\n');
        const [fixed] = await conn.query(`SELECT pid, pname, date FROM paper WHERE date IS NOT NULL`);
        fixed.forEach(p => {
            console.log(`  ${p.pname}: ${p.date}`);
        });
        
    } catch (err) {
        console.error('操作失败:', err.message);
    } finally {
        if (conn) conn.release();
        process.exit(0);
    }
})();
