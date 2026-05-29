const { success, serverError, paramError } = require("./response");

/**
 * 通用路由处理包装器
 * @param {Function} handler - 业务处理函数
 * @returns {Function} Express路由处理函数
 */
function wrapHandler(res,handler, params) {
	return async () => {
		try {
			// 通用参数校验（可扩展）
			if (["POST", "PUT"].includes(req.method) && Object.keys(req.body).length === 0) {
				return paramError(res, params);
			}
			// 执行业务逻辑
			const data = await handler(req);
			success(res, data);
		} catch (err) {
			serverError(res, err.message);
		}
	};
}
module.exports = wrapHandler;
