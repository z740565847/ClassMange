const express = require("express");
const router = express.Router();
const asyncHandler = require("../core/asyncHandler");
const analysisService = require("../service/analysis");
const paperService = require("../service/paper");
const path = require("path");
const fs = require("fs");

// 查询某试卷的分析数据
router.get(
	"/:pid",
	asyncHandler(async (req, res) => {
		const list = await analysisService.getByPid(req.params.pid);
		res.success(list);
	}),
);

// 上传试卷分析 Excel 文件
router.post(
	"/:pid",
	asyncHandler(async (req, res) => {
		const { pid } = req.params;
		const file = req.file;

		if (!file) return res.fail("请选择要上传的文件", 400, 400);

		// 验证 pid 存在
		await paperService.getById(pid);

		try {
			const result = await analysisService.importFromExcel(pid, file.path);
			res.success(result, `分析数据导入成功，共 ${result.count} 条`);
		} finally {
			// 删除临时文件
			try {
				fs.unlinkSync(file.path);
			} catch (e) {}
		}
	}),
);

// 删除某试卷的分析数据
router.delete(
	"/:pid",
	asyncHandler(async (req, res) => {
		await analysisService.deleteByPid(req.params.pid);
		res.success(null, "分析数据删除成功");
	}),
);

// 更新某条分析数据
router.put(
	"/:pid/:serialNo",
	asyncHandler(async (req, res) => {
		const { pid, serialNo } = req.params;
		const { content } = req.body;
		if (!content) return res.fail("考点内容不能为空", 400, 400);
		await analysisService.updateItem(pid, parseInt(serialNo), content);
		res.success(null, "考点内容更新成功");
	}),
);

module.exports = router;
