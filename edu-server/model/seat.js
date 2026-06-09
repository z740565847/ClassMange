const BaseDB = require('../core/db');

/**
 * 座位表模型
 * 表名：seat_arrangement
 * 字段：id, cid(班级ID), sid(学生ID), row(行), col(列), created_at, updated_at
 */
class SeatModel extends BaseDB {
  constructor() {
    super('seat_arrangement', 'id');
  }

  // 根据班级查询座位安排
  async findByClass(cid) {
    const sql = `SELECT s.*, st.sname, st.gender 
                 FROM seat_arrangement s 
                 LEFT JOIN student st ON s.sid = st.sid 
                 WHERE s.cid = ? AND s.sid != '__config__'
                 ORDER BY s.row, s.col`;
    return await this.exec(sql, [cid]);
  }

  // 查询班级的布局配置
  async findConfigByClass(cid) {
    const sql = `SELECT config_json FROM seat_arrangement WHERE cid = ? AND sid = '__config__' LIMIT 1`;
    const rows = await this.exec(sql, [cid]);
    if (rows && rows.length > 0 && rows[0].config_json) {
      try {
        return JSON.parse(rows[0].config_json);
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  // 根据班级删除所有座位安排
  async deleteByClass(cid) {
    const sql = `DELETE FROM seat_arrangement WHERE cid = ?`;
    return await this.exec(sql, [cid]);
  }

  // 批量插入座位安排
  async batchInsert(seats) {
    if (!seats || seats.length === 0) return;
    
    const hasConfig = seats.some(s => s.config_json);
    if (hasConfig) {
      // 混合插入（包含配置记录）
      const values = seats.map(() => "(?, ?, ?, ?, ?, ?)").join(",");
      const params = seats.flatMap(s => [s.cid, s.sid, s.row, s.col, s.config_json || null, s.created_at || new Date()]);
      const sql = `INSERT INTO seat_arrangement (cid, sid, row, col, config_json, created_at) VALUES ${values}`;
      return await this.exec(sql, params);
    } else {
      // 普通座位插入（兼容旧逻辑）
      const values = seats.map(() => "(?, ?, ?, ?, ?)").join(",");
      const params = seats.flatMap(s => [s.cid, s.sid, s.row, s.col, s.created_at || new Date()]);
      const sql = `INSERT INTO seat_arrangement (cid, sid, row, col, created_at) VALUES ${values}`;
      return await this.exec(sql, params);
    }
  }
}

module.exports = new SeatModel();
