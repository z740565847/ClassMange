const pool = require('./config/db');
const path = require('path');
const fs = require('fs');

(async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        
        // 更新襄阳四月调考的文件
        // 文件名包含"初中毕业年级模拟考试"
        const newUrl = '/api/uploads/papers/1779624894915-313329669-2026年4月初中毕业年级模拟考试.pdf';
        const newName = '1779624894915-313329669-2026年4月初中毕业年级模拟考试.pdf';
        
        await conn.query(`UPDATE paper SET paper_url = ?, paper_name = ? WHERE pname LIKE ?`, 
            [newUrl, newName, '%襄阳%']);
        
        console.log('已更新襄阳四月调考的文件路径');
        
        // 显示最终数据
        const [papers] = await conn.query(`SELECT pid, pname, paper_url, paper_name FROM paper`);
        console.log('\n最终 paper 表:');
        papers.forEach(p => console.log(`  ${p.pname}: ${p.paper_name}`));
        
    } catch (err) {
        console.error('操作失败:', err.message);
    } finally {
        if (conn) conn.release();
        process.exit(0);
    }
})();
