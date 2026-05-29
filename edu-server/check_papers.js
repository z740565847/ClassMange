const pool = require('./config/db');

(async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        
        // 检查 paper 表
        const [papers] = await conn.query(`SELECT pid, pname, paper_url, paper_name FROM paper`);
        console.log('paper 表中的试卷文件:');
        papers.forEach(p => console.log(`  ${p.pid} | ${p.pname} | ${p.paper_url}`));
        
    } catch (err) {
        console.error('查询失败:', err.message);
    } finally {
        if (conn) conn.release();
        process.exit(0);
    }
})();
