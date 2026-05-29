const express = require("express");
const router = express.Router();
const asyncHandler = require("../core/asyncHandler");
const classesService = require("../service/classes");

// 新增
router.post(
	"/",
	asyncHandler(async (req, res) => {
		const data = await classesService.create(req.body);
		res.success(data, "班级添加成功");
	}),
);

// 列表
router.get(
	"/",
	asyncHandler(async (req, res) => {
		const list = await classesService.list();
		res.success(list);
	}),
);

// 单个
router.get(
	"/:cid",
	asyncHandler(async (req, res) => {
		const item = await classesService.getById(req.params.cid);
		if (!item) return res.fail("班级不存在", 404, 404);
		res.success(item);
	}),
);

// 修改
router.put(
	"/:cid",
	asyncHandler(async (req, res) => {
		const exists = await classesService.getById(req.params.cid);
		if (!exists) return res.fail("班级不存在", 404, 404);

		await classesService.update(req.params.cid, req.body);
		res.success(null, "班级修改成功");
	}),
);

// 删除
router.delete(
	"/:cid",
	asyncHandler(async (req, res) => {
		const result = await classesService.delete(req.params.cid);
		if (!result.affectedRows > 0) return res.fail(result.msg, 400, 400);
		res.success(null, "删除成功！");
	}),
);
module.exports = router;
