const express = require("express");
const router = express.Router();
const asyncHandler = require("../core/asyncHandler");
const studentService = require("../service/student");
const classesService = require("../service/classes");

router.get(
	"/",
	asyncHandler(async (req, res) => {
		const list = await studentService.list(req.query.cid);
		res.success(list);
	}),
);

router.get(
	"/:sid",
	asyncHandler(async (req, res) => {
		const item = await studentService.getById(req.params.sid);
		if (!item) return res.fail("学生不存在", 404, 404);
		res.success(item);
	}),
);

router.get(
	"/byClass/:cid",
	asyncHandler(async (req, res) => {
		const item = await studentService.getByClass(req.params.cid);
		if (!item) return res.fail("学生不存在", 404, 404);
		res.success(item);
	}),
);

router.post(
	"/",
	asyncHandler(async (req, res) => {
		// const cls = await classesService.getById(req.body.cid);
		// if (!cls) return res.fail("班级不存在", 400, 400);
		
		const data = await studentService.create(req.body);
		res.success(data, "学生添加成功");
	}),
);

router.put(
	"/:sid",
	asyncHandler(async (req, res) => {
		const exists = await studentService.getById(req.params.sid);
		if (!exists) return res.fail("学生不存在", 404, 404);

		await studentService.update(req.params.sid, req.body);
		res.success(null, "学生修改成功");
	}),
);

router.delete(
	"/:sid",
	asyncHandler(async (req, res) => {
		const result = await studentService.delete(req.params.sid);
		if (!result.affectedRows > 0) return res.fail(result.msg, 400, 400);
		res.success(null, "删除成功！");
	}),
);
module.exports = router;
