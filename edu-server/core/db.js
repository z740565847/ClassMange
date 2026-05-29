const pool = require("../config/db"); // 确认路径正确

/**
 * 通用数据库操作类（封装所有CRUD模板）
 * 所有Model只需继承此类，传入表名/主键即可复用所有CRUD
 */
class BaseDB {
	constructor(tableName, primaryKey) {
		this.tableName = tableName; // 表名
		this.primaryKey = primaryKey; // 主键字段（如sid/eid/cid）
	}

	// 通用查询所有
	async findAll() {
		return await this.exec(`SELECT * FROM ${this.tableName}`);
	}

	// 通用根据主键查询
	async findById(id) {
		return await this.exec(`SELECT * FROM ${this.tableName} WHERE ${this.primaryKey} = ?`, [id]);
	}

	// 通用新增
	async create(data) {
		const keys = Object.keys(data);
		const values = Object.values(data);
		const placeholders = keys.map(() => "?").join(",");
		return await this.exec(`INSERT INTO ${this.tableName} (${keys.join(",")}) VALUES (${placeholders})`, values);
	}

	// 通用更新（根据主键）
	async update(id, data) {
		const updateStr = Object.keys(data)
			.map((key) => `${key} = ?`)
			.join(",");
		const values = [...Object.values(data), id];
		return await this.exec(`UPDATE ${this.tableName} SET ${updateStr} WHERE ${this.primaryKey} = ?`, values);
	}

	// 通用删除（根据主键）
	async delete(id) {
		return await this.exec(`DELETE FROM ${this.tableName} WHERE ${this.primaryKey} = ?`, [id]);
	}

	// 私有执行方法（重点检查 getConnection 调用）
	async exec(sql, params = []) {
		let conn;
		try {
			conn = await pool.getConnection();
			const result = (await conn.query(sql, params))[0];
			return result;
		} catch (err) {
			throw new Error(`DB_ERROR: ${err.message} (SQL: ${sql})`);
		} finally {
			if (conn) conn.release(); // 释放连接
		}
	}
}

module.exports = BaseDB;
