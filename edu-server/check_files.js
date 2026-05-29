const pool = require('./config/db');
const path = require('path');
const fs = require('fs');

(async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        
        // 查询所有 paper 记录
        const [papers] = await conn.query(`SELECT pid, pname, paper_url, paper_name, answer_url, answer_name, solution_url, solution_name FROM paper`);
        
        const papersDir = path.join(__dirname, 'uploads', 'papers');
        const actualFiles = fs.readdirSync(papersDir);
        
        console.log('=== 数据库记录 vs 实际文件 ===\n');
        
        for (const paper of papers) {
            console.log(`试卷: ${paper.pname}`);
            
            // 检查 paper_url
            if (paper.paper_url) {
                const paperFilename = paper.paper_url.split('/').pop();
                const exists = actualFiles.includes(paperFilename);
                console.log(`  试卷文件: ${paperFilename}`);
                console.log(`    存在: ${exists ? '✓' : '✗ 不存在!'}`);
                if (!exists) {
                    // 尝试模糊匹配
                    const match = actualFiles.find(f => f.includes(paper.pname?.substring(0, 4) || ''));
                    if (match) console.log(`    可能匹配: ${match}`);
                }
            }
            
            // 检查 answer_url
            if (paper.answer_url) {
                const answerFilename = paper.answer_url.split('/').pop();
                const exists = actualFiles.includes(answerFilename);
                console.log(`  答题卡文件: ${answerFilename}`);
                console.log(`    存在: ${exists ? '✓' : '✗ 不存在!'}`);
                if (!exists) {
                    const match = actualFiles.find(f => f.includes('答题卡'));
                    if (match) console.log(`    可能匹配: ${match}`);
                }
            }
            
            // 检查 solution_url
            if (paper.solution_url) {
                const solutionFilename = paper.solution_url.split('/').pop();
                const exists = actualFiles.includes(solutionFilename);
                console.log(`  答案文件: ${solutionFilename}`);
                console.log(`    存在: ${exists ? '✓' : '✗ 不存在!'}`);
            }
            
            console.log('');
        }
        
        console.log('\n=== 实际文件列表 ===\n');
        actualFiles.forEach(f => {
            const stats = fs.statSync(path.join(papersDir, f));
            console.log(`  ${(f + ' ').padEnd(60)} ${(stats.size / 1024).toFixed(1)} KB`);
        });
        
    } catch (err) {
        console.error('操作失败:', err.message);
    } finally {
        if (conn) conn.release();
        process.exit(0);
    }
})();
