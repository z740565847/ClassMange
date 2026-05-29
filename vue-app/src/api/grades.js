import request from "../utils/request";

/**
 * 获取指定班级的成绩列表
 * @param {string} examId - 考试ID
 * @returns {Promise} 成绩列表数据
 */
export const getScoreList = (examId) => {
	if (!examId) return request.get("/grades");
	return request.get(`/grades/${examId}`);
};

/**
 * 新增成绩记录
 * @param {Object} data - 成绩数据
 * @returns {Promise} 新增结果
 */
export const addScoreRecord = (eid, gradeData) => {
	return request.post("/grades", { eid, gradeData });
};

/**
 * 更新成绩记录
 * @param {Object} data - 成绩数据
 * @param {string} data.sid - 学生ID
 * @param {string} data.eid - 考试ID
 * @param {number} data.score - 分数
 * @param {string} [data.remark] - 备注
 * @returns {Promise} 更新结果
 */
export const updateScoreRecord = (data) => {
	return request.put(`/grades/${data.sid}/${data.eid}`, data);
};

/**
 * 删除成绩记录
 * @param {string} id - 记录ID
 * @returns {Promise} 删除结果
 */
export const deleteScoreRecord = (id) => {
	return request.delete(`/grades/${id}`);
};

/**
 * 按考试ID清空所有成绩
 * @param {string} eid - 考试ID
 * @returns {Promise} 删除结果
 */
export const clearScoreByExam = (eid) => {
	return request.delete(`/grades/exam/${eid}`);
};

/**
 * 获取成绩统计数据
 * @param {string} classId - 班级ID
 * @param {string} examId - 考试ID
 * @returns {Promise} 统计数据（平均分、最高分、最低分等）
 */
export const getgradestats = (classId, examId) => {
	return request.get("/grades/stats", { classId, examId });
};

/**
 * 上传Excel文件导入成绩
 * @param {FormData} formData - 包含文件、examId、classId的表单数据
 * @returns {Promise} 导入结果
 */
export const uploadScoreExcel = (formData) => {
	return request.post("/grades/upload", formData, {
		headers: {
			'Content-Type': 'multipart/form-data'
		}
	});
};
