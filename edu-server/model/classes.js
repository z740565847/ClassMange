const BaseDB = require("../core/db");

/**
 * 班级模型
 * 表名：classes
 * 字段：cid(主键), cname
 */
class ClassesModel extends BaseDB {
	constructor() {
		super("classes", "cid"); // 表名 + 主键字段
	}

	// 扩展：根据班级名称查询
	async findByName(cname) {
		const sql = `SELECT * FROM classes WHERE cname = ?`;
		return await this.exec(sql, [cname]);
	}
}

module.exports = new ClassesModel();
