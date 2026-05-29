import request from "../utils/request";
import axios from "axios";

/**
 * 获取考试记录列表
 * @param {string} eid -
 * @returns {Promise} - 包含考试记录列表的Promise
 */
export const getExamList = (eid) => {
	return request.get("/exams", {
		eid,
	});
};

/**
 * 新增考试记录
 * @param {Object} data - 考试记录数据
 * @param {string} data.examID - 考试ID
 * @param {string} data.classId - 班级ID
 * @param {string} data.date - 考试日期（YYYY-MM-DD，界面显示为简化格式如250917）
 * @param {string} data.content - 考试内容（如"第二十一章单元检测"）
 * @param {number} data.score - 分值（如120）
 * @returns {Promise} - 新增结果的Promise
 */
export const addExamRecord = (data) => {
	return request.post("/exams", data);
};

/**
 * 更新考试记录
 * @param {Object} data - 考试记录数据（含ID）
 * @param {string} data.eid - 记录ID
 * @param {string} data.classId - 班级ID
 * @param {string} data.date - 考试日期
 * @param {string} data.content - 考试内容
 * @param {number} data.score - 分值
 * @param {number} data.studentCount - 参考人数
 * @param {number} [data.fullMark] - 满分人数
 * @param {number} [data.excellent] - 优生人数
 * @param {number} [data.pass] - 及格人数
 * @param {number} [data.fail] - 不及格人数
 * @param {number} [data.lowScore] - 低分人数
 * @returns {Promise} - 更新结果的Promise
 */
export const updateExamRecord = (data) => {
	return request.put(`/exams/${data.eid}`, data);
};

/**
 * 删除考试记录
 * @param {string} id - 考试记录ID
 * @returns {Promise} - 删除结果的Promise
 */
export const deleteExamRecord = (eid) => {
	return request.delete(`/exams/${eid}`);
};

/**
 * 导出指定考试记录的数据
 * @param {Array<string>} ids - 考试记录ID数组（如['1001', '1002']）
 * @param {string} format - 导出格式（'excel'或'csv'）
 * @returns {Promise} - 包含文件流的Promise（用于下载）
 */
export const exportExamData = (ids, format = "excel") => {
	// 检测是否在 Electron 环境中
	const isElectron = window && window.process && window.process.type;
	const baseURL = isElectron ? "http://localhost:3000" : "http://127.0.0.1:8081/api";
	
	// 使用原生axios直接请求，绕过响应拦截器处理文件下载
	return axios.get(`${baseURL}/exams/export`, {
		params: {
			ids: ids.join(","),
			format,
		},
		responseType: "blob",
	});
};

/**
 * 获取班级考试统计数据
 * @param {string} classId - 班级ID
 * @returns {Promise} - 统计数据（如平均分、考试次数、各分数段占比等）
 */
export const getExamStats = (classId) => {
	return request.get("/exams/stats", { classId });
};

/**
 * 导出单项考试的所有学生成绩
 * @param {string} eid - 考试ID
 * @returns {Promise} - 包含文件流的Promise（用于下载）
 */
export const exportSingleExamScore = (eid) => {
	const isElectron = window && window.process && window.process.type;
	const baseURL = isElectron ? "http://localhost:3000" : "http://127.0.0.1:8081/api";
	
	return axios.get(`${baseURL}/exams/${eid}/scores/export`, {
		responseType: "blob",
	});
};
