import request from "../utils/request";

/**
 * 获取学生列表（关联班级）
 * @param {string} sid 查询参数
 */
export const getStudentList = sid => {
	return request.get("/students", { sid });
};

/**
 * 获取学生列表（关联班级）
 * @param {string} sid 查询参数
 */
export const getStudentListByCid = cid => {
	return request.get(`/students/byClass/${cid}`);
};

/**
 * 新增学生
 * @param {Object} data 学生信息
 * @param {string} data.sid 学号
 * @param {string} data.sname 姓名
 * @param {string} [data.gender] 性别
 * @param {string} [data.birthDate] 出生日期
 * @param {string} [data.address] 家长联系方式
 * @param {string} [data.parentName] 家长联系方式
 * @param {string} [data.parentContact] 家长联系方式
 * @returns {Promise} 新增结果
 */
export const addStudent = data => {
	return request.post("/students", data);
};

/**
 * 更新学生信息
 * @param {number} id 学生ID
 * @param {Object} data 待更新的学生信息
 * @param {number} [data.student_id] 所属班级ID
 * @param {number} [data.class_id] 所属班级ID
 * @param {string} [data.student_no] 学号
 * @param {string} [data.name] 姓名
 * @param {string} [data.gender] 性别
 * @param {string} [data.birthDate] 出生日期
 * @param {string} [data.parentContact] 家长联系方式
 * @returns {Promise} 更新结果
 */
export const updateStudent = data => {
	return request.put(`/students/${data.sid}`, data);
};

/**
 * 删除学生
 * @param {number} id 学生ID
 * @returns {Promise} 删除结果
 */
export const deleteStudent = id => {
	return request.delete(`/students/${id}`);
};
