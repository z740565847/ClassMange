const pool = require('./config/db');
const path = require('path');
const fs = require('fs');

(async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        
        // 修复"中考数学模拟二"的答题卡 - 指向实际存在的文件
        await conn.query(
            `UPDATE paper SET answer_url = '/api/uploads/papers/1779624965807-453499571-2026年4月初中毕业年级模拟考试-答题卡.pdf', answer_name = '2026年4月初中毕业年级模拟考试-答题卡.pdf' WHERE pname = '中考数学模拟二'`
        );
        console.log('✓ 已修复 中考数学模拟二 的答题卡路径');
        
        // 修复"襄阳四月调考"的答题卡 - 指向实际存在的文件
        await conn.query(
            `UPDATE paper SET answer_url = '/api/uploads/papers/1779624965807-453499571-2026年4月初中毕业年级模拟考试-答题卡.pdf', answer_name = '2026年4月初中毕业年级模拟考试-答题卡.pdf' WHERE pname = '襄阳四月调考'`
        );
        console.log('✓ 已修复 襄阳四月调考 的答题卡路径');
        
        // 修复"2026年三模"的答题卡 - 指向实际存在的文件
        await conn.query(
            `UPDATE paper SET answer_url = '/api/uploads/papers/1779624965807-453499571-2026年4月初中毕业年级模拟考试-答题卡.pdf', answer_name = '2026年4月初中毕业年级模拟考试-答题卡.pdf' WHERE pname = '2026年三模'`
        );
        console.log('✓ 已修复 2026年三模 的答题卡路径');
        
        // 验证修复结果
        const [papers] = await conn.query(`SELECT pid, pname, answer_url, answer_name FROM paper WHERE answer_url IS NOT NULL`);
        console.log('\n=== 修复后的答题卡记录 ===\n');
        papers.forEach(p => {
            const filename = p.answer_url.split('/').pop();
            const exists = fs.existsSync(path.join(__dirname, 'uploads', 'papers', filename));
            console.log(`  ${p.pname}: ${exists ? '✓' : '✗'} ${filename}`);
        });
        
    } catch (err) {
        console.error('操作失败:', err.message);
    } finally {
        if (conn) conn.release();
        process.exit(0);
    }
})();
