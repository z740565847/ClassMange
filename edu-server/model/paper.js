const BaseDB = require("../core/db");

class PaperModel extends BaseDB {
	constructor() {
		super("paper", "pid");
	}

	async findAll() {
		return await this.exec(`SELECT * FROM ${this.tableName} ORDER BY create_time DESC`);
	}

	// 按考试类型顺序 + 试卷名称降序
	async findAllWithOrder() {
		return await this.exec(`
			SELECT * FROM ${this.tableName}
			ORDER BY
				FIELD(ekind, '中考真题', '一模', '二模', '三模', '期中', '期末', '周考', '单元测试', '月考', '调考'),
				pname DESC
		`);
	}

	async findById(pid) {
		return await this.exec(`SELECT * FROM ${this.tableName} WHERE pid = ?`, [pid]);
	}

	async create(data) {
		const keys = Object.keys(data);
		const values = Object.values(data);
		const placeholders = keys.map(() => "?").join(",");
		return await this.exec(`INSERT INTO ${this.tableName} (${keys.join(",")}) VALUES (${placeholders})`, values);
	}

	async update(pid, data) {
		const updateStr = Object.keys(data).map((key) => `${key} = ?`).join(",");
		return await this.exec(`UPDATE ${this.tableName} SET ${updateStr} WHERE pid = ?`, [...Object.values(data), pid]);
	}

	async delete(pid) {
		return await this.exec(`DELETE FROM ${this.tableName} WHERE pid = ?`, [pid]);
	}
}

module.exports = new PaperModel();
