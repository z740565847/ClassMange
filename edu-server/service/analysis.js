const analysisModel = require("../model/analysis");
const XLSX = require("xlsx");

class AnalysisService {
	// 根据 pid 查询分析数据
	async getByPid(pid) {
		return await analysisModel.findByPid(pid);
	}

	// 解析 Excel 文件并批量导入分析数据
	async importFromExcel(pid, filePath) {
		// 读取 Excel 文件
		const workbook = XLSX.readFile(filePath);
		const sheetName = workbook.SheetNames[0];
		const sheet = workbook.Sheets[sheetName];

		// 转换为 JSON 数组
		const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

		if (rows.length < 2) {
			throw new Error("Excel 文件为空或格式不正确");
		}

		// 先删除该 pid 的旧数据
		await analysisModel.deleteByPid(pid);

		// 解析数据（跳过表头）
		const records = [];
		for (let i = 1; i < rows.length; i++) {
			const row = rows[i];
			const serialNo = parseInt(row[0]);
			const content = row[1] ? String(row[1]).trim() : "";

			if (!isNaN(serialNo) && content) {
				records.push([pid, serialNo, content]);
			}
		}

		if (records.length === 0) {
			throw new Error("未找到有效的分析数据");
		}

		// 批量插入
		const placeholders = records.map(() => "(?, ?, ?)").join(",");
		const flatValues = records.flat();
		await analysisModel.exec(
			`INSERT INTO analysis (pid, serialNo, content) VALUES ${placeholders}`,
			flatValues
		);

		return { count: records.length };
	}

	// 删除某试卷的分析数据
	async deleteByPid(pid) {
		return await analysisModel.deleteByPid(pid);
	}

	// 更新某条分析数据
	async updateItem(pid, serialNo, content) {
		return await analysisModel.exec(
			`UPDATE analysis SET content = ? WHERE pid = ? AND serialNo = ?`,
			[content, pid, serialNo]
		);
	}
}

module.exports = new AnalysisService();
