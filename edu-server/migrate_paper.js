// 迁移脚本：创建 paper 试卷管理表
const pool = require('./config/db');

async function migrate() {
    let conn;
    try {
        conn = await pool.getConnection();
        
        // 检查表是否已存在
        const [tables] = await conn.query("SHOW TABLES LIKE 'paper'");
        
        if (tables.length === 0) {
            console.log('正在创建 paper 表...');
            
            await conn.query(`
                CREATE TABLE paper (
                    pid INT NOT NULL AUTO_INCREMENT COMMENT '试卷ID',
                    pname VARCHAR(255) NOT NULL COMMENT '试卷名称',
                    ekind VARCHAR(50) DEFAULT NULL COMMENT '考试类型（周考/单元测试/月考/模拟考/期中/期末/调考）',
                    cid VARCHAR(20) DEFAULT NULL COMMENT '班级ID',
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
            
            console.log('paper 表创建成功！');
        } else {
            console.log('paper 表已存在，跳过创建。');
        }
    } catch (err) {
        console.error('迁移失败:', err.message);
    } finally {
        if (conn) conn.release();
        process.exit(0);
    }
}

migrate();
