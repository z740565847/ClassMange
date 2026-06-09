const express = require("express");
const router = express.Router();
const asyncHandler = require("../core/asyncHandler");
const seatService = require("../service/seat");

// 获取班级座位安排
router.get(
	"/class/:cid",
	asyncHandler(async (req, res) => {
		const list = await seatService.getByClass(req.params.cid);
		res.success(list);
	}),
);

// 生成智能座位安排
router.post(
	"/generate/:cid",
	asyncHandler(async (req, res) => {
		const { rows, cols, strategy, keepFrontEmpty } = req.body;
		const seats = await seatService.generateArrangement(req.params.cid, {
			rows,
			cols,
			strategy,
			keepFrontEmpty
		});
		res.success(seats);
	}),
);

// 保存座位安排
router.post(
	"/save/:cid",
	asyncHandler(async (req, res) => {
		const { seats, config } = req.body;
		await seatService.saveArrangement(req.params.cid, seats, config);
		res.success(null, "座位安排保存成功");
	}),
);

// 删除座位安排
router.delete(
	"/class/:cid",
	asyncHandler(async (req, res) => {
		await seatService.deleteByClass(req.params.cid);
		res.success(null, "座位安排删除成功");
	}),
);

module.exports = router;
