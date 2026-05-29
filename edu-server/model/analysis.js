const BaseDB = require("../core/db");

class AnalysisModel extends BaseDB {
	constructor() {
		super("analysis", "pid");
	}

	// 根据 pid 查询所有分析记录
	async findByPid(pid) {
		return await this.exec(`SELECT * FROM ${this.tableName} WHERE pid = ? ORDER BY serialNo ASC`, [pid]);
	}

	// 根据 pid 删除所有分析记录
	async deleteByPid(pid) {
		return await this.exec(`DELETE FROM ${this.tableName} WHERE pid = ?`, [pid]);
	}
}

module.exports = new AnalysisModel();
