const BaseDB = require('../core/db');

/**
 * 学生模型
 * 表名：student
 * 字段：sid(主键), classes, sname
 */
class StudentModel extends BaseDB {
  constructor() {
    super('student', 'sid'); // 表名 + 主键字段
  }

  // 扩展：根据班级查询学生
  async findByClass(classes) {
    const sql = `SELECT sid,sname,gender FROM student WHERE cid = ?`;
    return await this.exec(sql, [classes]);
  }

    // 扩展：根据班级查询学生
  async findBySid(sid) {
    const sql = `SELECT * FROM student WHERE sid = ?`;
    return await this.exec(sql, [sid]);
  }
}

// 单例导出（避免重复实例化）
module.exports = new StudentModel();