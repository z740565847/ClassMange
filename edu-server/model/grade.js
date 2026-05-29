const BaseDB = require("../core/db");
const StudentModel = require("./student");

/**
 * 成绩模型
 * 表名：grade
 * 字段：sid(联合主键), eid(联合主键), score, remark
 * 注：联合主键需扩展自定义方法
 */
class GradeModel extends BaseDB {
	constructor() {
		super("grade", "sid"); // 主主键（sid），联合主键需自定义方法
	}

	// 通用查询所有
	async findAll() {
		return await this.exec(`SELECT * FROM ${this.tableName}  order by score desc`);
	}

	// 覆盖：根据联合主键查询成绩
	async findBySidEid(sid, eid) {
		const sql = `SELECT * FROM grade WHERE sid = ? AND eid = ? order by score desc`;
		return await this.exec(sql, [sid, eid]);
	}

	// 覆盖：新增成绩（适配联合主键）
	async createGrade(eid, data) {
		const values = data.map(item => `('${item.sid}', '${eid}', ${item.score})`).join(", ");
		const sql = `INSERT INTO grade (sid, eid, score) VALUES ${values};`;
		try {
			// 假设 affectedRows 是总数
			return await this.exec(sql);
		} catch (error) {
			// 注意：批量插入如果某一条违反唯一约束（如联合主键），整批会回滚
			return `批量插入失败，数据可能重复或格式错误:${error}`;
		}
	}

	// 覆盖：更新成绩（适配联合主键）
	async updateGrade(sid, eid, data) {
		const { score } = data;
		const sql = `UPDATE grade SET score = ? WHERE sid = ? AND eid = ?`;
		return await this.exec(sql, [score, sid, eid]);
	}

	// 覆盖：删除成绩（适配联合主键）
	async deleteGrade(sid, eid) {
		const sql = `DELETE FROM grade WHERE sid = ? AND eid = ?`;
		return await this.exec(sql, [sid, eid]);
	}

	// 扩展：根据学生ID查询所有成绩
	async findBySid(sid) {
		const sql = `SELECT * FROM grade WHERE sid = ?`;
		return await this.exec(sql, [sid]);
	}

	// 扩展：根据考试ID查询所有成绩
	async findByEid(eid) {
		const sql = `SELECT g.*,s.sname FROM ${this.tableName} g inner join ${StudentModel.tableName} s on g.sid=s.sid WHERE g.eid = ? order by score desc`;
		return await this.exec(sql, [eid]);
	}

	// 扩展：根据考试ID删除所有成绩
	async deleteByEid(eid) {
		const sql = `DELETE FROM grade WHERE eid = ?`;
		return await this.exec(sql, [eid]);
	}

	// 扩展：批量插入或更新成绩
	async batchCreateOrUpdate(eid, data) {
		// 构建 VALUES 部分
		const values = data.map(item => {
			return `('${item.sid}', '${eid}', ${item.score})`;
		}).join(", ");

		// 使用 INSERT ... ON DUPLICATE KEY UPDATE 实现批量插入或更新
		const sql = `
			INSERT INTO grade (sid, eid, score) 
			VALUES ${values}
			ON DUPLICATE KEY UPDATE 
			score = VALUES(score)
		`;

		try {
			return await this.exec(sql);
		} catch (error) {
			throw new Error(`批量操作失败: ${error.message}`);
		}
	}
}

module.exports = new GradeModel();
