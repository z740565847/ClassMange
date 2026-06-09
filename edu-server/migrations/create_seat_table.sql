-- 创建座位安排表
CREATE TABLE IF NOT EXISTS seat_arrangement (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cid VARCHAR(50) NOT NULL COMMENT '班级ID',
    sid VARCHAR(50) COMMENT '学生ID',
    row INT NOT NULL COMMENT '行号',
    col INT NOT NULL COMMENT '列号',
    config_json TEXT COMMENT '布局配置JSON（仅特殊记录使用）',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_cid_row_col (cid, row, col),
    KEY idx_cid (cid)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='座位安排表';
