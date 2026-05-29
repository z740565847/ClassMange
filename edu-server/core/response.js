/**
 * 统一成功响应
 * @param {*} res Express 响应对象
 * @param {*} data 返回数据
 * @param {*} msg 提示语
 * @param {*} code 业务码
 */
const success = (res, data = null, msg = "操作成功", code = 200) => {
	res.status(200).json({
		code,
		msg,
		data,
	});
};

/**
 * 统一失败响应
 * @param {*} res Express 响应对象
 * @param {*} msg 错误信息
 * @param {*} code 业务码
 * @param {*} statusCode HTTP状态码
 */
const fail = (res, msg = "操作失败", code = 500, statusCode = 500) => {
	res.status(statusCode).json({
		code,
		msg,
		data: null,
	});
};

module.exports = { success, fail };
