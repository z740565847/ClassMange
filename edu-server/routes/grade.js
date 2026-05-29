const express = require("express");
const router = express.Router();
const asyncHandler = require("../core/asyncHandler");
const gradeService = require("../service/grade");

router.get(
	"/",
	asyncHandler(async (req, res) => {
		const list = await gradeService.list(req.query);
		res.success(list, `共查询到${list.length}条记录`);
	}),
);

router.get(
	"/:id",
	asyncHandler(async (req, res) => {
		const item = await gradeService.getByEid(req.params.id);
		if (item.length == 0) return res.fail("成绩不存在,成绩录入", 400, 400);
		res.success(item, `共查询到${item.length}条记录`);
	}),
);

router.post(
	"/",
	asyncHandler(async (req, res) => {
		const result = await gradeService.create(req.body);
		if (!result.affectedRows > 0) return res.fail(result.msg, 400, 400);
		res.success("", `成功${result.affectedRows}条`);
	}),
);

// 按考试ID清空所有成绩（必须放在 /:sid/:eid 之前，避免路径冲突）
router.delete(
	"/exam/:eid",
	asyncHandler(async (req, res) => {
		const result = await gradeService.deleteByEid(req.params.eid);
		res.success(null, "成绩清空成功");
	}),
);

router.put(
	"/:sid/:eid",
	asyncHandler(async (req, res) => {
		const ok = await gradeService.update(req.params.sid, req.params.eid, req.body);
		if (!ok) return res.fail("成绩修改失败", 400, 400);
		res.success(null, "成绩修改成功");
	}),
);

router.delete(
	"/:sid/:eid",
	asyncHandler(async (req, res) => {
		const ok = await gradeService.delete(req.params.sid, req.params.eid);
		if (!ok) return res.fail("成绩删除失败", 400, 400);
		res.success(null, "成绩删除成功");
	}),
);

// 上传Excel文件导入成绩
router.post(
	"/upload",
	asyncHandler(async (req, res) => {
		if (!req.file) {
			return res.fail("请选择要上传的文件", 400, 400);
		}
		
		const examId = req.body.examId;
		const classId = req.body.classId;
		
		if (!examId || !classId) {
			return res.fail("缺少考试ID或班级ID", 400, 400);
		}
		
		const result = await gradeService.uploadExcel(req.file.path, examId, classId);
		res.success(result.data, result.message, 200, {
			successCount: result.successCount,
			skipCount: result.skipCount
		});
	}),
);

module.exports = router;
