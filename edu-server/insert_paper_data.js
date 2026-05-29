const pool = require('./config/db');

(async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        
        console.log('=== 重新插入试卷数据 ===\n');
        
        // 手动插入之前迁移失败的试卷数据
        const papers = [
            { pname: '中考数学模拟二', ekind: '模拟考', date: '2025-06-30', paper_url: '/api/uploads/papers/1748268606175-284622324-2026年4月调考-试卷.docx', paper_name: '2026年4月调考-试卷.docx', answer_url: '/api/uploads/papers/1748268617170-73466997-2026年4月调考-答题卡.docx', answer_name: '2026年4月调考-答题卡.docx' },
            { pname: '湖北省2026年初中学业水平考试', ekind: '期末', date: '2026-05-25', paper_url: '/api/uploads/papers/1748268636346-495548934-湖北省2026年初中学业水平考试-试卷.docx', paper_name: '湖北省2026年初中学业水平考试-试卷.docx', answer_url: null, answer_name: null },
            { pname: '襄阳四月调考', ekind: '调考', date: '2026-04-17', paper_url: '/api/uploads/papers/1748268655396-649738616-襄阳四月调考-试卷.docx', paper_name: '襄阳四月调考-试卷.docx', answer_url: '/api/uploads/papers/1748268666318-795581621-襄阳四月调考-答题卡.docx', answer_name: '襄阳四月调考-答题卡.docx' },
            { pname: '2026年三模', ekind: '模拟考', date: '2026-05-11', paper_url: '/api/uploads/papers/1748268685441-938449434-2026年三模-试卷.docx', paper_name: '2026年三模-试卷.docx', answer_url: '/api/uploads/papers/1748268696333-796730237-2026年三模-答题卡.docx', answer_name: '2026年三模-答题卡.docx' }
        ];
        
        for (let i = 0; i < papers.length; i++) {
            const p = papers[i];
            // 生成 8 位 pid
            const pid = (Date.now() + i).toString().slice(-8);
            
            try {
                await conn.query(`
                    INSERT INTO paper (pid, pname, ekind, date, paper_url, paper_name, answer_url, answer_name)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                `, [pid, p.pname, p.ekind, p.date, p.paper_url, p.paper_name, p.answer_url, p.answer_name]);
                console.log(`✓ 插入: ${p.pname} (pid=${pid})`);
            } catch (insertErr) {
                console.log(`✗ 失败: ${p.pname} (${insertErr.message})`);
            }
        }
        
        // 验证结果
        const [paperList] = await conn.query(`SELECT pid, pname, ekind FROM paper`);
        console.log(`\n=== paper 表现有 ${paperList.length} 条记录 ===`);
        paperList.forEach(p => console.log(`  ${p.pid} | ${p.pname} | ${p.ekind}`));
        
    } catch (err) {
        console.error('操作失败:', err.message);
    } finally {
        if (conn) conn.release();
        process.exit(0);
    }
})();
