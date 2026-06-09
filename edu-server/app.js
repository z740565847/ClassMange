// app.js
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const app = express();
const { success, fail } = require("./core/response");

// 全局挂载统一响应
app.use((req, res, next) => {
	res.success = (data, msg, code) => success(res, data, msg, code);
	res.fail = (msg, code, statusCode) => fail(res, msg, code, statusCode);
	next();
});
// 定义服务器端口
const PORT = 8081;
const HOST = "127.0.0.1";

// 确保上传目录存在
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
	fs.mkdirSync(uploadDir, { recursive: true });
}

// 试卷/答题卡上传目录
const paperUploadDir = path.join(__dirname, "uploads", "papers");
if (!fs.existsSync(paperUploadDir)) {
	fs.mkdirSync(paperUploadDir, { recursive: true });
}

// 配置 multer 文件上传（成绩Excel）
const storage = multer.diskStorage({
	destination: function (req, file, cb) {
		cb(null, uploadDir);
	},
	filename: function (req, file, cb) {
		// 使用时间戳和原始文件名避免冲突
		const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
		const ext = path.extname(file.originalname);
		cb(null, "score-" + uniqueSuffix + ext);
	}
});

const upload = multer({
	storage: storage,
	limits: {
		fileSize: 10 * 1024 * 1024 // 限制文件大小为10MB
	},
	fileFilter: function (req, file, cb) {
		const ext = path.extname(file.originalname).toLowerCase();
		if (ext !== '.xlsx' && ext !== '.xls') {
			return cb(new Error('只允许上传Excel文件'));
		}
		cb(null, true);
	}
});

// 配置试卷/答题卡文件上传（支持 docx, doc, pdf）
const paperStorage = multer.diskStorage({
	destination: function (req, file, cb) {
		cb(null, paperUploadDir);
	},
	filename: function (req, file, cb) {
		const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
		const ext = path.extname(file.originalname);
		// 使用原始文件名（确保中文不乱码）
		const originalName = Buffer.from(file.originalname, 'latin1').toString('utf8');
		const safeName = originalName.replace(/[^\w\u4e00-\u9fa5.-]/g, '_');
		cb(null, uniqueSuffix + "-" + safeName);
	}
});

const paperUpload = multer({
	storage: paperStorage,
	limits: {
		fileSize: 20 * 1024 * 1024 // 限制文件大小为20MB
	},
	fileFilter: function (req, file, cb) {
		const ext = path.extname(file.originalname).toLowerCase();
		if (ext !== '.docx' && ext !== '.doc' && ext !== '.pdf') {
			return cb(new Error('只允许上传 docx、doc、pdf 格式的文件'));
		}
		cb(null, true);
	}
});

// 静态文件服务（用于预览文件）
app.use("/api/uploads/papers", express.static(paperUploadDir));

// 核心中间件
app.use(express.json());
// 中间件：解析 URL 编码的请求体
app.use(express.urlencoded({ extended: true }));
app.use(require("./core/error").errorMiddleware); // 全局错误处理
app.use(cors());
app.use("/api/students", require("./routes/student"));
app.use("/api/grades", upload.single('file'), require("./routes/grade"));
app.use("/api/exams", paperUpload.single('file'), require("./routes/exam"));
app.use("/api/papers", paperUpload.single('file'), require("./routes/paper"));
app.use("/api/classes", require("./routes/classes"));
app.use("/api/preview", require("./routes/preview"));
app.use("/api/download", require("./routes/download"));
app.use("/api/analysis", upload.single('file'), require("./routes/analysis"));
app.use("/api/comparison", require("./routes/comparison"));
app.use("/api/seats", require("./routes/seat"));

// 启动服务器，监听指定端口
app.listen(PORT, HOST, () => {});

app.use(function (err, req, res, next) {
	console.log(`output->`,err.stack)
	res.status(500).send({ code: 500, msg: err.stack });
	next();
});
