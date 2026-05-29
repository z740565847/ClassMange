const express = require("express");
const router = express.Router();
const asyncHandler = require("../core/asyncHandler");
const examService = require("../service/exam");
const classesService = require("../service/classes");
const gradeService = require("../service/grade");
router.get(
	"/",
	asyncHandler(async (req, res) => {
		const list = await examService.list(req.query.cid);
		const calculateScoreStats = (gradeList, fullScore) => {
			if (!Array.isArray(gradeList)) {
				throw new Error("第一个参数必须是对象数组");
			}
			if (typeof fullScore !== "number" || fullScore <= 0) {
				throw new Error("满分分值必须是大于0的数字");
			}
			const validScores = gradeList
				.filter((item) => typeof item === "object" && item !== null && item.score !== "" && !isNaN(item.score))
				.map((item) => Number(item.score));
			const totalCount = validScores.length;

			if (totalCount === 0) {
				return {
					full_marks: "",
					eugenics: "",
					pass: "",
					fail: "",
					low_score: "",
					averageScore: "",
					three_point: "",
				};
			}

			const LOW_SCORE_LINE = fullScore * 0.3;
			const PASS_LINE = fullScore * 0.6;
			const EUGENICS_LINE = fullScore * 0.8;

			let full_marks = 0;
			let eugenics = 0;
			let pass = 0;
			let fail = 0;
			let low_score = 0;

			validScores.forEach((score) => {
				if (score === fullScore) full_marks++;
				if (score >= EUGENICS_LINE) eugenics++;
				if (score >= PASS_LINE) pass++;
				if (score < PASS_LINE) fail++;
				if (score < LOW_SCORE_LINE) low_score++;
			});

			const totalScore = validScores.reduce((sum, score) => sum + score, 0);
			const averageScore = totalScore / totalCount;
			const scoreRate = averageScore / fullScore;
			const eugenicsRate = eugenics / totalCount;
			const passRate = pass / totalCount;
			const lowScoreRate = low_score / totalCount;
			const three_point = scoreRate * 40 + eugenicsRate * 20 + passRate * 30 + (1 - lowScoreRate) * 10;

			const format = (val) => (val === 0 ? "" : val);
			const formatFixed = (val) => (val === 0 ? "" : Number(val.toFixed(2)));

			return {
				full_marks: format(full_marks),
				eugenics: format(eugenics),
				pass: format(pass),
				fail: format(fail),
				low_score: format(low_score),
				averageScore: formatFixed(averageScore),
				three_point: formatFixed(three_point),
			};
		};

		const taskList = list.map(async (item) => {
			const gradeList = await gradeService.getByEid(item.eid);
			const stats = calculateScoreStats(gradeList, item.full_score);
			Object.assign(item, stats);
		});

		await Promise.all(taskList);
		res.success(list);
	}),
);

router.get(
	"/export",
	asyncHandler(async (req, res) => {
		const { ids, format = "excel" } = req.query;
		
		if (!ids) {
			return res.fail("请选择要导出的考试", 400, 400);
		}
		
		const eidList = ids.split(",").filter(id => id.trim());
		let data = await examService.exportData(eidList);
		
		// 日期格式化函数
		const formatDate = (dateStr) => {
			if (!dateStr) return "";
			const date = new Date(dateStr);
			const year = date.getFullYear();
			const month = String(date.getMonth() + 1).padStart(2, '0');
			const day = String(date.getDate()).padStart(2, '0');
			return `${year}年${month}月${day}日`;
		};

		// 添加成绩统计计算（与根路由相同的逻辑）
		const calculateScoreStats = (gradeList, fullScore) => {
			if (!Array.isArray(gradeList)) {
				throw new Error("第一个参数必须是对象数组");
			}
			if (typeof fullScore !== "number" || fullScore <= 0) {
				throw new Error("满分分值必须是大于0的数字");
			}
			const validScores = gradeList
				.filter((item) => typeof item === "object" && item !== null && item.score !== "" && !isNaN(item.score))
				.map((item) => Number(item.score));
			const totalCount = validScores.length;

			if (totalCount === 0) {
				return {
					full_marks: "",
					eugenics: "",
					pass: "",
					fail: "",
					low_score: "",
					averageScore: "",
					three_point: "",
				};
			}

			const LOW_SCORE_LINE = fullScore * 0.3;
			const PASS_LINE = fullScore * 0.6;
			const EUGENICS_LINE = fullScore * 0.8;

			let full_marks = 0;
			let eugenics = 0;
			let pass = 0;
			let fail = 0;
			let low_score = 0;

			validScores.forEach((score) => {
				if (score === fullScore) full_marks++;
				if (score >= EUGENICS_LINE) eugenics++;
				if (score >= PASS_LINE) pass++;
				if (score < PASS_LINE) fail++;
				if (score < LOW_SCORE_LINE) low_score++;
			});

			const totalScore = validScores.reduce((sum, score) => sum + score, 0);
			const averageScore = totalScore / totalCount;
			const scoreRate = averageScore / fullScore;
			const eugenicsRate = eugenics / totalCount;
			const passRate = pass / totalCount;
			const lowScoreRate = low_score / totalCount;
			const three_point = scoreRate * 40 + eugenicsRate * 20 + passRate * 30 + (1 - lowScoreRate) * 10;

			const format = (val) => (val === 0 ? "" : val);
			const formatFixed = (val) => (val === 0 ? "" : Number(val.toFixed(2)));

			return {
				full_marks: format(full_marks),
				eugenics: format(eugenics),
				pass: format(pass),
				fail: format(fail),
				low_score: format(low_score),
				averageScore: formatFixed(averageScore),
				three_point: formatFixed(three_point),
			};
		};

		// 为每个考试计算统计数据
		const taskList = data.map(async (item) => {
			const gradeList = await gradeService.getByEid(item.eid);
			const stats = calculateScoreStats(gradeList, item.full_score);
			Object.assign(item, stats);
		});
		await Promise.all(taskList);
		
		const headers = ["考试ID", "班级ID", "班级名称", "考试内容", "考试类型", "考试日期", "分值", "平均分", "满分人数", "优生人数", "及格人数", "不及格人数", "低分人数", "一分三率"];
		const rows = data.map(item => [
			item.eid,
			item.cid,
			item.cname || "",
			item.content,
			item.ekind || "",
			formatDate(item.date),
			item.full_score || "",
			item.averageScore || "",
			item.full_marks || "",
			item.eugenics || "",
			item.pass || "",
			item.fail || "",
			item.low_score || "",
			item.three_point || ""
		]);
		
		if (format === "csv") {
			const csvContent = [headers.join(","), ...rows.map(row => row.join(","))].join("\n");
			const buffer = Buffer.from("\uFEFF" + csvContent, "utf8");
			res.setHeader("Content-Type", "text/csv;charset=utf-8");
			res.setHeader("Content-Disposition", `attachment;filename=exam_data_${Date.now()}.csv`);
			res.send(buffer);
		} else {
			const htmlContent = generateExcelHTML(headers, rows);
			const buffer = Buffer.from(htmlContent, "utf8");
			res.setHeader("Content-Type", "application/vnd.ms-excel");
			res.setHeader("Content-Disposition", `attachment;filename=exam_data_${Date.now()}.xls`);
			res.send(buffer);
		}
	}),
);

router.get(
	"/:eid",
	asyncHandler(async (req, res) => {
		const item = await examService.getById(req.params.eid);
		if (!item) return res.fail("考试不存在", 404, 404);
		res.success(item);
	}),
);

router.get(
	"/:eid/scores/export",
	asyncHandler(async (req, res) => {
		const { eid } = req.params;
		
		const exam = await examService.getById(eid);
		if (!exam) return res.fail("考试不存在", 404, 404);
		
		const scores = await gradeService.getByEid(eid);
		
		const headers = ["排名", "学生ID", "学生姓名", "分数"];
		const rows = scores.map((item, index) => [
			index + 1,
			item.sid,
			item.sname || "",
			item.score || ""
		]);
		
		const htmlContent = generateExcelHTML(headers, rows);
		const buffer = Buffer.from(htmlContent, "utf8");
		res.setHeader("Content-Type", "application/vnd.ms-excel");
		const filename = `exam_${eid}_scores.xls`;
		res.setHeader("Content-Disposition", `attachment;filename=${filename}`);
		res.send(buffer);
	}),
);

router.post(
	"/",
	asyncHandler(async (req, res) => {
		const cls = await classesService.getById(req.body.cid);
		if (!cls) return res.fail("班级不存在", 400, 400);
		const data = await examService.create(req.body);
		res.success(data, "考试添加成功");
	}),
);

router.put(
	"/:eid",
	asyncHandler(async (req, res) => {
		const exists = await examService.getById(req.params.eid);
		if (!exists) return res.fail("考试不存在", 404, 404);

		await examService.update(req.params.eid, req.body);
		res.success(null, "考试修改成功");
	}),
);

router.delete(
	"/:eid",
	asyncHandler(async (req, res) => {
		const result = await examService.delete(req.params.eid);
		if (!result.affectedRows > 0) return res.fail(result.msg, 400, 400);
		res.success(null, result.msg);
	}),
);

function generateExcelHTML(headers, rows) {
	return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #000; padding: 8px; text-align: center; }
        th { background-color: #f0f0f0; font-weight: bold; }
    </style>
</head>
<body>
    <table>
        <thead>
            <tr>${headers.map(h => `<th>${h}</th>`).join("")}</tr>
        </thead>
        <tbody>
            ${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}
        </tbody>
    </table>
</body>
</html>
    `.trim();
}

module.exports = router;
