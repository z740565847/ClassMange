const express = require("express");
const router = express.Router();
const asyncHandler = require("../core/asyncHandler");
const comparisonService = require("../service/comparison");

// 查询所有对比方案
router.get(
	"/",
	asyncHandler(async (req, res) => {
		const list = await comparisonService.list();
		res.success(list);
	}),
);

// 根据ID查询对比方案
router.get(
	"/:cid",
	asyncHandler(async (req, res) => {
		const data = await comparisonService.getById(req.params.cid);
		res.success(data);
	}),
);

// 创建对比方案
router.post(
	"/",
	asyncHandler(async (req, res) => {
		const result = await comparisonService.create(req.body);
		res.success(result, "对比方案创建成功");
	}),
);

// 更新对比方案
router.put(
	"/:cid",
	asyncHandler(async (req, res) => {
		await comparisonService.update(req.params.cid, req.body);
		res.success(null, "对比方案更新成功");
	}),
);

// 删除对比方案
router.delete(
	"/:cid",
	asyncHandler(async (req, res) => {
		await comparisonService.delete(req.params.cid);
		res.success(null, "对比方案删除成功");
	}),
);

// 获取对比数据（按题号聚合）
router.get(
	"/:cid/data",
	asyncHandler(async (req, res) => {
		const data = await comparisonService.getComparisonData(req.params.cid);
		res.success(data);
	}),
);

module.exports = router;
