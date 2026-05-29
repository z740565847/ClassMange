const studentModel = require("../model/student");
const classesModel = require("../model/classes");

/**
 * 学生业务层
 * 负责：业务规则校验、逻辑处理、调用Model层
 */
class StudentService {
	// 1. 查询所有学生
	async list() {
		return await studentModel.findAll();
	}
	// 2. 根据学号查询学生
	async getById(sid) {
		if (!sid) {
			throw new Error("学号不能为空");
		}
		if (!sid || typeof sid !== "string") {
			throw new Error(`学号必须是字符串类型${sid}`);
		}
		const student = await studentModel.findById(sid);
		if (!student || student.length === 0) {
			throw new Error(`学号${sid}不存在`);
		}
		return student[0];
	}

	// 3. 新增学生
	async create(studentData) {
		const { sid, cid, sname } = studentData;

		// 业务校验
		if (!sid || !cid || !sname) {
			throw new Error("学号、班级、姓名不能为空");
		}
		if (!/^s\d+$/.test(sid)) {
			throw new Error("学号格式错误，必须以s开头后跟数字（如：s230511）");
		}

		// 校验班级是否存在
		const classExist = await classesModel.findById(cid);
		if (!classExist || classExist.length === 0) {
			throw new Error(`班级${classes}不存在，请先创建班级`);
		}

		// 校验学号是否重复
		const existStudent = await studentModel.findById(sid);
		if (existStudent && existStudent.length > 0) {
			throw new Error(`学号${sid}已存在`);
		}

		return await studentModel.create({ sid, cid, sname });
	}

	// 4. 更新学生信息
	async update(sid, studentData) {
		if (!sid) {
			throw new Error("学号不能为空");
		}

		// 校验学生是否存在
		await this.getById(sid);

		// 若更新班级，校验班级是否存在
		if (studentData.cid) {
			const classExist = await classesModel.findById(studentData.cid);
			if (!classExist || classExist.length === 0) {
				throw new Error(`班级${studentData.classes}不存在`);
			}
		}

		return await studentModel.update(sid, studentData);
	}

	// 5. 删除学生
	async delete(sid) {
		if (!sid) {
			throw new Error("学号不能为空");
		}

		// 校验学生是否存在
		await this.getById(sid);

		return await studentModel.delete(sid);
	}

	// 6. 根据班级查询学生
	async getByClass(classes) {
		if (!classes) {
			throw new Error("班级编号不能为空");
		}
		return await studentModel.findByClass(classes);
	}
}

module.exports = new StudentService();
