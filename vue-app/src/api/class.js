import request from "../utils/request";

/**
 * 获取所有班级列表
 * @returns {Promise} 班级列表数据
 */
export const getClassList = () => {
	return request.get("/classes");
};

/**
 * 新增班级
 * @param {Object} data 班级信息
 * @param {string} data.cid 班级ID
 * @param {string} data.cname 班级名称
 * @returns {Promise} 新增结果
 */
export const addClass = (data) => {
	return request.post("/classes", data);
};

/**
 * 更新班级信息
 * @param {Object} data 班级信息（含ID）
 * @param {string} data.cid 班级ID
 * @param {string} data.cname 班级名称
 * @returns {Promise} 更新结果
 */
export const updateClass = (data) => {
	return request.put(`/classes/${data.cid}`, data);
};

/**
 * 删除班级
 * @param {string} cid 班级ID
 * @returns {Promise} 删除结果
 */
export const deleteClass = (cid) => {
	return request.delete(`/classes/${cid}`);
};
