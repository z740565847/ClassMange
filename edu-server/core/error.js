/**
 * 全局错误中间件
 * @param {Error} err - 错误对象
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - 下一步中间件
 */
function errorMiddleware(err, req, res, next) {
	console.error(`[${new Date()}] ERROR:`, err.stack);
	res.status(500).json({
		code: 500,
		message: process.env.NODE_ENV === "production" ? "服务器内部错误" : err.message,
		data: null,
	});
}

module.exports = { errorMiddleware };
