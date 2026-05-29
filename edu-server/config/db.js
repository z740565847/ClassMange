const mysql = require("mysql2/promise"); // 使用promise版本，支持async/await
require("dotenv").config(); // 加载.env环境变量（需安装dotenv依赖）

const poolConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'class',
  port: process.env.DB_PORT || 3306,
};

// 创建数据库连接池
const pool = mysql.createPool(poolConfig);
module.exports = pool;
