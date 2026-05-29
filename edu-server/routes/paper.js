const express = require("express");
const router = express.Router();
const asyncHandler = require("../core/asyncHandler");
const paperService = require("../service/paper");

// 查询所有
router.get(
	"/",
	asyncHandler(async (req, res) => {
		const list = await paperService.list();
		res.success(list);
	}),
);

// 根据ID查询
router.get(
	"/:pid",
	asyncHandler(async (req, res) => {
		const item = await paperService.getById(req.params.pid);
		res.success(item);
	}),
);

// 新增试卷（pid 由后端自动生成）
router.post(
	"/",
	asyncHandler(async (req, res) => {
		const data = await paperService.create(req.body);
		res.success(data, "试卷添加成功");
	}),
);

// 更新试卷
router.put(
	"/:pid",
	asyncHandler(async (req, res) => {
		await paperService.update(req.params.pid, req.body);
		res.success(null, "试卷修改成功");
	}),
);

// 删除试卷
router.delete(
	"/:pid",
	asyncHandler(async (req, res) => {
		const result = await paperService.delete(req.params.pid);
		if (!result.affectedRows > 0) return res.fail("删除失败", 400, 400);
		res.success(null, "试卷删除成功");
	}),
);

// 上传试卷文件
router.post(
	"/:pid/paper",
	asyncHandler(async (req, res) => {
		const { pid } = req.params;
		const file = req.file;

		if (!file) return res.fail("请选择要上传的文件", 400, 400);
		await paperService.getById(pid);

		const originalName = Buffer.from(file.originalname, "latin1").toString("utf8");
		const fileUrl = `/api/uploads/papers/${file.filename}`;

		await paperService.update(pid, {
			paper_url: fileUrl,
			paper_name: originalName,
		});

		res.success({ url: fileUrl, name: originalName }, "试卷上传成功");
	}),
);

// 上传答题卡文件
router.post(
	"/:pid/answer",
	asyncHandler(async (req, res) => {
		const { pid } = req.params;
		const file = req.file;

		if (!file) return res.fail("请选择要上传的文件", 400, 400);
		await paperService.getById(pid);

		const originalName = Buffer.from(file.originalname, "latin1").toString("utf8");
		const fileUrl = `/api/uploads/papers/${file.filename}`;

		await paperService.update(pid, {
			answer_url: fileUrl,
			answer_name: originalName,
		});

		res.success({ url: fileUrl, name: originalName }, "答题卡上传成功");
	}),
);

// 删除试卷文件
router.delete(
	"/:pid/paper",
	asyncHandler(async (req, res) => {
		await paperService.update(req.params.pid, {
			paper_url: null,
			paper_name: null,
		});
		res.success(null, "试卷文件删除成功");
	}),
);

// 删除答题卡文件
router.delete(
	"/:pid/answer",
	asyncHandler(async (req, res) => {
		await paperService.update(req.params.pid, {
			answer_url: null,
			answer_name: null,
		});
		res.success(null, "答题卡文件删除成功");
	}),
);

// 上传答案文件
router.post(
	"/:pid/solution",
	asyncHandler(async (req, res) => {
		const { pid } = req.params;
		const file = req.file;

		if (!file) return res.fail("请选择要上传的文件", 400, 400);
		await paperService.getById(pid);

		const originalName = Buffer.from(file.originalname, "latin1").toString("utf8");
		const fileUrl = `/api/uploads/papers/${file.filename}`;

		await paperService.update(pid, {
			solution_url: fileUrl,
			solution_name: originalName,
		});

		res.success({ url: fileUrl, name: originalName }, "答案上传成功");
	}),
);

// 删除答案文件
router.delete(
	"/:pid/solution",
	asyncHandler(async (req, res) => {
		await paperService.update(req.params.pid, {
			solution_url: null,
			solution_name: null,
		});
		res.success(null, "答案文件删除成功");
	}),
);

module.exports = router;
