import request from "../utils/request";

/**
 * 获取班级座位安排
 * @param {string} cid 班级ID
 */
export const getSeatArrangement = cid => {
	return request.get(`/seats/class/${cid}`);
};

/**
 * 生成智能座位安排
 * @param {string} cid 班级ID
 * @param {Object} options 排座位选项
 * @param {number} options.rows 行数
 * @param {number} options.cols 列数
 * @param {string} options.strategy 排序策略
 * @param {number} options.keepFrontEmpty 前排留空行数
 */
export const generateSeats = (cid, options) => {
	return request.post(`/seats/generate/${cid}`, options);
};

/**
 * 保存座位安排
 * @param {string} cid 班级ID
 * @param {Array} seats 座位数据
 * @param {Object} config 布局配置（aisleCols等）
 */
export const saveSeats = (cid, seats, config) => {
	return request.post(`/seats/save/${cid}`, { seats, config });
};

/**
 * 删除座位安排
 * @param {string} cid 班级ID
 */
export const deleteSeats = cid => {
	return request.delete(`/seats/class/${cid}`);
};
