const gradeModel = require("../model/grade");
const studentModel = require("../model/student");
const examModel = require("../model/exam");
const XLSX = require("xlsx");
const fs = require("fs");

/**
 * 成绩业务层
 */
class GradeService {
	// 1. 查询所有成绩
	async list() {
		return await gradeModel.findAll();
	}

	// 2. 根据联合主键查询成绩
	async getBySidEid(sid, eid) {
		if (!sid || !eid) {
			throw new Error("学生ID和考试ID不能为空");
		}
		const grade = await gradeModel.findBySidEid(sid, eid);
		if (!grade || grade.length === 0) {
			throw new Error(`学生${sid}的考试${eid}成绩不存在`);
		}
		return grade[0];
	}

	// 3. 新增成绩
	async create(data) {
		const { eid, gradeData } = data;
		return await gradeModel.createGrade(eid, gradeData);
		
		// // 业务校验
		// if (!sid || !eid || score === undefined) {
		// 	throw new Error("学生ID、考试ID、成绩不能为空");
		// }
		// if (isNaN(score) || score < 0 || score > 100) {
		// 	throw new Error("成绩必须是0-100之间的数字");
		// }

		// // 校验学生是否存在
		// const studentExist = await studentModel.findById(sid);
		// if (!studentExist || studentExist.length === 0) {
		// 	throw new Error(`学生${sid}不存在`);
		// }

		// // 校验考试是否存在
		// const examExist = await examModel.findById(eid);
		// if (!examExist || examExist.length === 0) {
		// 	throw new Error(`考试${eid}不存在`);
		// }

		// // 校验成绩是否已存在
		// const existGrade = await gradeModel.findBySidEid(sid, eid);
		// if (existGrade && existGrade.length > 0) {
		// 	throw new Error(`学生${sid}的考试${eid}成绩已存在`);
		// }
	}

	// 4. 更新成绩
	async update(sid, eid, gradeData) {
		const { score, remark } = gradeData;

		// 校验参数
		if (!sid || !eid) {
			throw new Error("学生ID和考试ID不能为空");
		}
		// if (score !== undefined && (isNaN(score) || score < 0 || score > 100)) {
		// 	throw new Error("成绩必须是0-100之间的数字");
		// }

		// 校验成绩是否存在
		await this.getBySidEid(sid, eid);

		return await gradeModel.updateGrade(sid, eid, { score, remark });
	}

	// 5. 删除成绩
	async delete(sid, eid) {
		if (!sid || !eid) {
			throw new Error("学生ID和考试ID不能为空");
		}

		// 校验成绩是否存在
		await this.getBySidEid(sid, eid);

		return await gradeModel.deleteGrade(sid, eid);
	}

	// 6. 根据学生ID查询所有成绩
	async getBySid(sid) {
		if (!sid) {
			throw new Error("学生ID不能为空");
		}
		return await gradeModel.findBySid(sid);
	}

	// 7. 根据考试ID查询所有成绩
	async getByEid(eid) {
		if (!eid) {
			throw new Error("考试ID不能为空");
		}
		return await gradeModel.findByEid(eid);
	}

	// 7.1 根据考试ID清空所有成绩
	async deleteByEid(eid) {
		if (!eid) {
			throw new Error("考试ID不能为空");
		}
		return await gradeModel.deleteByEid(eid);
	}

	// 8. 上传Excel文件导入成绩
	async uploadExcel(filePath, examId, classId) {
		try {
			// 读取Excel文件
			const workbook = XLSX.readFile(filePath);
			const sheetName = workbook.SheetNames[0];
			const worksheet = workbook.Sheets[sheetName];
			
			// 解析Excel数据，从第二行开始（跳过表头）
			const jsonData = XLSX.utils.sheet_to_json(worksheet, {
				header: ['name', 'score'],
				skipHeader: true
			});

			// 获取班级学生列表
			const students = await studentModel.findByClass(classId);
			const studentMap = new Map();
			students.forEach(student => {
				studentMap.set(student.sname, student);
			});

			// 准备要保存的成绩数据
			const validData = [];
			let successCount = 0;
			let skipCount = 0;

			for (const row of jsonData) {
				const studentName = String(row.name).trim();
				const scoreValue = row.score;

				// 验证数据
				if (!studentName || scoreValue === undefined || scoreValue === null) {
					skipCount++;
					continue;
				}

				// 查找学生
				const student = studentMap.get(studentName);
				if (!student) {
					skipCount++;
					continue;
				}

				// 验证成绩是否为有效数字
				const score = parseFloat(scoreValue);
				if (isNaN(score)) {
					skipCount++;
					continue;
				}

				validData.push({
					sid: student.sid,
					sname: student.sname,
					score: score
				});
				successCount++;
			}

			// 如果有有效数据，批量保存
			if (validData.length > 0) {
				await gradeModel.batchCreateOrUpdate(examId, validData);
			}

			// 获取更新后的完整成绩列表
			const updatedGrades = await gradeModel.findByEid(examId);

			// 清理上传的临时文件
			fs.unlinkSync(filePath);

			return {
				data: updatedGrades,
				message: `成功导入 ${successCount} 条成绩`,
				successCount,
				skipCount
			};
		} catch (error) {
			// 清理上传的临时文件（如果存在）
			if (fs.existsSync(filePath)) {
				fs.unlinkSync(filePath);
			}
			throw new Error(`导入失败: ${error.message}`);
		}
	}
}

module.exports = new GradeService();
