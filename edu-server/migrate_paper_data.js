const pool = require('./config/db');

(async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        
        console.log('=== 开始数据迁移 ===\n');
        
        // 1. 查询 exam 表中有试卷或答题卡的记录
        const [examPapers] = await conn.query(`
            SELECT eid, content, ekind, cid, date, paper_url, paper_name, answer_url, answer_name 
            FROM exam 
            WHERE paper_url IS NOT NULL OR answer_url IS NOT NULL
        `);
        
        console.log(`找到 ${examPapers.length} 条有试卷/答题卡的考试记录\n`);
        
        // 2. 迁移数据到 paper 表
        let migratedCount = 0;
        for (const exam of examPapers) {
            if (exam.paper_url || exam.answer_url) {
                // 生成 pid（时间戳后8位 + 随机数确保唯一）
                const pid = Date.now().toString().slice(-8) + Math.floor(Math.random() * 10);
                
                try {
                    await conn.query(`
                        INSERT INTO paper (pid, pname, ekind, date, paper_url, paper_name, answer_url, answer_name)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    `, [
                        pid,
                        exam.content || '未命名试卷',
                        exam.ekind,
                        exam.date,
                        exam.paper_url,
                        exam.paper_name,
                        exam.answer_url,
                        exam.answer_name
                    ]);
                    migratedCount++;
                    console.log(`✓ 迁移: ${exam.content} -> paper.pid=${pid}`);
                } catch (insertErr) {
                    console.log(`✗ 跳过: ${exam.content} (${insertErr.message})`);
                }
            }
        }
        
        console.log(`\n成功迁移 ${migratedCount} 条记录到 paper 表\n`);
        
        // 3. 从 exam 表删除试卷相关字段
        console.log('正在从 exam 表删除试卷相关字段...');
        
        await conn.query(`ALTER TABLE exam DROP COLUMN paper_url`);
        await conn.query(`ALTER TABLE exam DROP COLUMN paper_name`);
        await conn.query(`ALTER TABLE exam DROP COLUMN answer_url`);
        await conn.query(`ALTER TABLE exam DROP COLUMN answer_name`);
        
        console.log('✓ exam 表字段删除成功\n');
        
        // 4. 验证结果
        const [paperCount] = await conn.query(`SELECT COUNT(*) as count FROM paper`);
        const [examColumns] = await conn.query(`SHOW COLUMNS FROM exam`);
        
        console.log('=== 迁移完成 ===\n');
        console.log(`paper 表现有记录: ${paperCount[0].count} 条`);
        console.log(`\nexam 表当前字段:`);
        examColumns.forEach(col => console.log(`  - ${col.Field} (${col.Type})`));
        
    } catch (err) {
        console.error('迁移失败:', err.message);
    } finally {
        if (conn) conn.release();
        process.exit(0);
    }
})();
