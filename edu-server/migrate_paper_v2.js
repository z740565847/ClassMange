const pool = require('./config/db');

(async () => {
    let conn;
    try {
        conn = await pool.getConnection();
        
        // 检查 paper 表是否存在
        const [tables] = await conn.query("SHOW TABLES LIKE 'paper'");
        
        if (tables.length === 0) {
            // 创建新表（无 cid，pid 为 char(8)）
            await conn.query(`
                CREATE TABLE paper (
                    pid CHAR(8) NOT NULL COMMENT '试卷ID（时间戳后8位）',
                    pname VARCHAR(255) NOT NULL COMMENT '试卷名称',
                    ekind VARCHAR(50) DEFAULT NULL COMMENT '考试类型',
                    date DATE DEFAULT NULL COMMENT '考试日期',
                    paper_url VARCHAR(500) DEFAULT NULL COMMENT '试卷文件路径',
                    paper_name VARCHAR(255) DEFAULT NULL COMMENT '试卷文件名',
                    answer_url VARCHAR(500) DEFAULT NULL COMMENT '答题卡文件路径',
                    answer_name VARCHAR(255) DEFAULT NULL COMMENT '答题卡文件名',
                    remark VARCHAR(500) DEFAULT NULL COMMENT '备注',
                    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
                    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
                    PRIMARY KEY (pid)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='试卷管理表';
            `);
            console.log('paper 表创建成功（无cid）');
        } else {
            // 删除旧表并重建
            await conn.query('DROP TABLE paper');
            await conn.query(`
                CREATE TABLE paper (
                    pid CHAR(8) NOT NULL COMMENT '试卷ID（时间戳后8位）',
                    pname VARCHAR(255) NOT NULL COMMENT '试卷名称',
                    ekind VARCHAR(50) DEFAULT NULL COMMENT '考试类型',
                    date DATE DEFAULT NULL COMMENT '考试日期',
                    paper_url VARCHAR(500) DEFAULT NULL COMMENT '试卷文件路径',
                    paper_name VARCHAR(255) DEFAULT NULL COMMENT '试卷文件名',
                    answer_url VARCHAR(500) DEFAULT NULL COMMENT '答题卡文件路径',
                    answer_name VARCHAR(255) DEFAULT NULL COMMENT '答题卡文件名',
                    remark VARCHAR(500) DEFAULT NULL COMMENT '备注',
                    create_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
                    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
                    PRIMARY KEY (pid)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='试卷管理表';
            `);
            console.log('paper 表重建成功（无cid，pid为char(8)）');
        }
        
        // 验证表结构
        const [columns] = await conn.query('DESCRIBE paper');
        console.log('\n=== paper 表结构 ===');
        columns.forEach(col => {
            console.log(`${col.Field.padEnd(18)} | ${col.Type.padEnd(18)} | ${col.Null} | ${col.Key}`);
        });
        
    } catch (err) {
        console.error('迁移失败:', err.message);
    } finally {
        if (conn) conn.release();
        process.exit(0);
    }
})();
