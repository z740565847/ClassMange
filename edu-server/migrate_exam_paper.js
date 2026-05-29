const pool = require('./config/db');

(async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        
        console.log('=== 步骤1: 添加 pid 字段到 exam 表 ===\n');
        
        // 检查字段是否已存在
        const [columns] = await conn.query("SHOW COLUMNS FROM exam LIKE 'pid'");
        
        if (columns.length === 0) {
            await conn.query(`ALTER TABLE exam ADD COLUMN pid CHAR(8) DEFAULT NULL COMMENT '关联paper表的主键' AFTER cid`);
            console.log('✓ 已添加 pid 字段到 exam 表');
        } else {
            console.log('pid 字段已存在，跳过');
        }
        
        // 显示当前 exam 表结构
        const [examColumns] = await conn.query('DESCRIBE exam');
        console.log('\nexam 表当前结构:');
        examColumns.forEach(c => console.log(`  ${c.Field.padEnd(15)} | ${c.Type}`));
        
        console.log('\n=== 步骤2: 匹配 exam 和 paper 记录 ===\n');
        
        // 查询所有 exam 记录
        const [exams] = await conn.query(`
            SELECT e.eid, e.ekind, e.date, e.pid as current_pid,
                   p.pid as matched_pid, p.pname, p.paper_name
            FROM exam e
            LEFT JOIN paper p ON e.ekind = p.ekind AND e.date = p.date
        `);
        
        console.log('exam 记录匹配情况:');
        let matched = 0, unmatched = 0;
        
        for (const exam of exams) {
            if (exam.matched_pid) {
                matched++;
                console.log(`  ✓ ${exam.eid} (${exam.ekind}, ${exam.date}) -> pid=${exam.matched_pid} (${exam.pname})`);
            } else {
                unmatched++;
                console.log(`  ✗ ${exam.eid} (${exam.ekind}, ${exam.date}) -> 未匹配`);
            }
        }
        
        console.log(`\n匹配成功: ${matched} 条`);
        console.log(`未匹配: ${unmatched} 条`);
        
        console.log('\n=== 步骤3: 更新 exam 表的 pid ===\n');
        
        // 更新匹配的记录
        let updated = 0;
        for (const exam of exams) {
            if (exam.matched_pid) {
                await conn.query(`UPDATE exam SET pid = ? WHERE eid = ?`, [exam.matched_pid, exam.eid]);
                updated++;
            }
        }
        
        console.log(`✓ 已更新 ${updated} 条记录`);
        
        // 显示最终数据
        console.log('\n=== 最终 exam 表数据 ===\n');
        const [finalExams] = await conn.query(`
            SELECT e.eid, e.cid, e.date, e.ekind, e.pid, p.pname
            FROM exam e
            LEFT JOIN paper p ON e.pid = p.pid
            ORDER BY e.date DESC
        `);
        
        console.log('eid           | cid    | date       | ekind   | pid      | pname');
        console.log('-'.repeat(90));
        finalExams.forEach(e => {
            console.log(`${(e.eid || '').padEnd(14)}| ${(e.cid || '').padEnd(6)}| ${(e.date || '').toString().padEnd(10)}| ${(e.ekind || '').padEnd(7)}| ${(e.pid || '').padEnd(8)}| ${e.pname || '(未关联)'}`);
        });
        
        console.log('\n=== 完成 ===');
        
    } catch (err) {
        console.error('操作失败:', err.message);
    } finally {
        if (conn) conn.release();
        process.exit(0);
    }
})();
