const comparisonModel = require("../model/comparison");
const paperModel = require("../model/paper");
const analysisModel = require("../model/analysis");

class ComparisonService {
	// 生成 cid（时间戳后8位）
	generateCid() {
		return Date.now().toString().slice(-8);
	}

	// 查询所有对比方案
	async list() {
		return await comparisonModel.findAll();
	}

	// 根据ID查询
	async getById(cid) {
		if (!cid) throw new Error("方案ID不能为空");
		const result = await comparisonModel.findById(cid);
		if (!result || result.length === 0) throw new Error("方案不存在");
		return result[0];
	}

	// 创建对比方案
	async create(data) {
		const { cname, pid_list } = data;
		if (!cname) throw new Error("方案名称不能为空");
		if (!pid_list || !Array.isArray(pid_list) || pid_list.length === 0) {
			throw new Error("请至少选择一个试卷");
		}

		const cid = this.generateCid();
		await comparisonModel.create({
			cid,
			cname,
			pid_list: JSON.stringify(pid_list),
		});
		return { cid };
	}

	// 更新对比方案
	async update(cid, data) {
		if (!cid) throw new Error("方案ID不能为空");
		await this.getById(cid);
		return await comparisonModel.update(cid, data);
	}

	// 删除对比方案
	async delete(cid) {
		if (!cid) throw new Error("方案ID不能为空");
		await this.getById(cid);
		return await comparisonModel.delete(cid);
	}

	// 获取对比数据（按题号聚合各试卷的考法）
	async getComparisonData(cid) {
		const scheme = await this.getById(cid);
		const pidList = JSON.parse(scheme.pid_list);

		// 获取所有试卷信息
		const papers = [];
		for (const pid of pidList) {
			const paper = await paperModel.findById(pid);
			if (paper && paper.length > 0) {
				papers.push(paper[0]);
			}
		}

		// 获取所有分析数据
		const analysisData = {};
		for (const pid of pidList) {
			const list = await analysisModel.findByPid(pid);
			analysisData[pid] = list || [];
		}

		// 找出最大题号
		let maxSerialNo = 0;
		for (const pid of pidList) {
			const list = analysisData[pid];
			for (const item of list) {
				if (item.serialNo > maxSerialNo) {
					maxSerialNo = item.serialNo;
				}
			}
		}

		// 按题号组织数据
		const questions = [];
		for (let i = 1; i <= maxSerialNo; i++) {
			const question = {
				serialNo: i,
				papers: [],
			};
			for (const pid of pidList) {
				const list = analysisData[pid];
				const item = list.find((a) => a.serialNo === i);
				const paper = papers.find((p) => p.pid === pid);
				question.papers.push({
					pid,
					pname: paper ? paper.pname : "",
					ekind: paper ? paper.ekind : "",
					content: item ? item.content : "",
				});
			}
			questions.push(question);
		}

		return {
			scheme,
			papers,
			questions,
		};
	}
}

module.exports = new ComparisonService();
