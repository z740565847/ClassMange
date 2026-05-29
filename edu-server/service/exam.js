const examModel = require("../model/exam");
const classesModel = require("../model/classes");

/**
 * 考务业务层
 */
class ExamService {
	// 1. 查询所有考试
	async list() {
		return await examModel.findAll();
	}

	// 2. 根据考试ID查询
	async getById(eid) {
		if (!eid) {
			throw new Error("考试ID不能为空");
		}
		const exam = await examModel.findById(eid);
		if (!exam || exam.length === 0) {
			throw new Error(`考试${eid}不存在`);
		}
		return exam[0];
	}

	// 3. 新增考试
	async create(examData) {
		const { eid, cid, content, full_score, date, ekind } = examData;

		// 业务校验
		if (!eid || !cid || !content || !full_score || !date || !ekind) {
			throw new Error("考试ID、班级、考试内容、分值、时间、类型不能为空");
		}
		if (!/^e\d+$/.test(eid)) {
			throw new Error("考试ID格式错误，必须以e开头后跟10位数字（如：e23050101）");
		}

		// 校验班级是否存在
		const classExist = await classesModel.findById(cid);
		if (!classExist || classExist.length === 0) {
			throw new Error(`班级${cid}不存在`);
		}

		// 校验考试ID是否重复
		const existExam = await examModel.findById(eid);
		if (existExam && existExam.length > 0) {
			throw new Error(`考试${eid}已存在`);
		}

		return await examModel.create({ eid, ekind, cid, content, full_score, date });
	}

	// 4. 更新考试信息
	async update(eid, examData) {
		if (!eid) {
			throw new Error("考试ID不能为空");
		}

		// 校验考试是否存在
		await this.getById(eid);

		// 若更新班级，校验班级是否存在
		if (examData.cid) {
			const classExist = await classesModel.findById(examData.cid);
			if (!classExist || classExist.length === 0) {
				throw new Error(`班级${examData.cid}不存在`);
			}
		}

		return await examModel.update(eid, examData);
	}

	// 5. 删除考试
	async delete(eid) {
		if (!eid) {
			throw new Error("考试ID不能为空");
		}

		// 校验考试是否存在
		await this.getById(eid);

		return await examModel.delete(eid);
	}

	async getByClass(classes) {
		if (!classes) {
			throw new Error("班级编号不能为空");
		}
		return await examModel.findByClass(classes);
	}

	async exportData(eids) {
		if (!eids || eids.length === 0) {
			throw new Error("请选择要导出的考试");
		}
		
		return await examModel.findByIds(eids);
	}
}

module.exports = new ExamService();
