const paperModel = require("../model/paper");

class PaperService {
	// 生成 pid（时间戳后8位）
	generatePid() {
		return Date.now().toString().slice(-8);
	}

	// 查询所有（按考试类型顺序 + 试卷名称降序）
	async list() {
		return await paperModel.findAllWithOrder();
	}

	// 根据ID查询
	async getById(pid) {
		if (!pid) throw new Error("试卷ID不能为空");
		const result = await paperModel.findById(pid);
		if (!result || result.length === 0) throw new Error("试卷不存在");
		return result[0];
	}

	// 新增试卷
	async create(data) {
		const { pname, ekind, remark } = data;
		if (!pname) throw new Error("试卷名称不能为空");

		// 生成 pid
		const pid = this.generatePid();

		await paperModel.create({ pid, pname, ekind, remark });
		return { pid };
	}

	// 更新试卷
	async update(pid, data) {
		if (!pid) throw new Error("试卷ID不能为空");
		await this.getById(pid);
		return await paperModel.update(pid, data);
	}

	// 删除试卷
	async delete(pid) {
		if (!pid) throw new Error("试卷ID不能为空");
		await this.getById(pid);
		return await paperModel.delete(pid);
	}
}

module.exports = new PaperService();
