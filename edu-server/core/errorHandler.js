const { fail } = require('../core/response');

const errorHandler = (err, req, res, next) => {
  console.error('服务器异常：', err);
  fail(res, err.message || '服务器错误', 500, 500);
};

module.exports = errorHandler;