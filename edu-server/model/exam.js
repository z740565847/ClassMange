const BaseDB = require("../core/db");
const classesModel = require("../model/classes");

class ExamModel extends BaseDB {
	constructor() {
		super("exam", "eid");
	}

	async findAll() {
		return await this.exec(`
			SELECT e.*, c.cname,
				p.pname, p.paper_url, p.paper_name, p.answer_url, p.answer_name, p.solution_url, p.solution_name
			FROM ${this.tableName} e
			INNER JOIN ${classesModel.tableName} c ON e.cid = c.cid
			LEFT JOIN paper p ON e.pid = p.pid
			ORDER BY e.date ASC
		`);
	}

	async findByClass(classes) {
		const sql = `SELECT * FROM exam WHERE cid = ?`;
		return await this.exec(sql, [classes]);
	}

	async findByIds(eids) {
		if (!eids || eids.length === 0) return [];
		const placeholders = eids.map(() => '?').join(',');
		const sql = `
			SELECT e.*, c.cname,
				p.pname, p.paper_url, p.paper_name, p.answer_url, p.answer_name, p.solution_url, p.solution_name
			FROM ${this.tableName} e
			INNER JOIN ${classesModel.tableName} c ON e.cid = c.cid
			LEFT JOIN paper p ON e.pid = p.pid
			WHERE e.eid IN (${placeholders})
		`;
		return await this.exec(sql, eids);
	}
}

module.exports = new ExamModel();
