<template>
	<div class="paper-container">
		<!-- 顶部操作栏 -->
		<div class="action-bar">
			<el-button type="primary" @click="handleAdd">
				<el-icon><Plus /></el-icon>新增试卷
			</el-button>
		</div>

		<!-- 试卷列表 -->
		<el-table :data="paperList" border v-loading="loading">
			<el-table-column type="selection" width="45" />
			<el-table-column prop="pname" label="试卷名称" min-width="200" show-overflow-tooltip />
			<el-table-column align="center" prop="ekind" label="考试类型" width="100">
				<template #default="scope">
					<el-tag size="small" :type="getExamType(scope.row.ekind)" :style="getExamTypeStyle(scope.row.ekind)">{{ scope.row.ekind || '—' }}</el-tag>
				</template>
			</el-table-column>
			<el-table-column align="center" label="试卷" min-width="140">
				<template #default="scope">
					<template v-if="scope.row.paper_url">
						<el-tooltip :content="scope.row.paper_name" placement="top" :show-after="300">
							<el-button size="small" type="primary" link @click="handleDownloadFile(scope.row, 'paper')">
								<el-icon><Document /></el-icon>
								<span class="file-name">{{ scope.row.paper_name }}</span>
							</el-button>
						</el-tooltip>
					</template>
					<span v-else class="no-file">—</span>
				</template>
			</el-table-column>
			<el-table-column align="center" label="答题卡" min-width="140">
				<template #default="scope">
					<template v-if="scope.row.answer_url">
						<el-tooltip :content="scope.row.answer_name" placement="top" :show-after="300">
							<el-button size="small" type="primary" link @click="handleDownloadFile(scope.row, 'answer')">
								<el-icon><Document /></el-icon>
								<span class="file-name">{{ scope.row.answer_name }}</span>
							</el-button>
						</el-tooltip>
					</template>
					<span v-else class="no-file">—</span>
				</template>
			</el-table-column>
			<el-table-column align="center" label="答案" min-width="140">
				<template #default="scope">
					<template v-if="scope.row.solution_url">
						<el-tooltip :content="scope.row.solution_name" placement="top" :show-after="300">
							<el-button size="small" type="success" link @click="handleDownloadFile(scope.row, 'solution')">
								<el-icon><Document /></el-icon>
								<span class="file-name">{{ scope.row.solution_name }}</span>
							</el-button>
						</el-tooltip>
					</template>
					<span v-else class="no-file">—</span>
				</template>
			</el-table-column>
			<el-table-column align="center" label="试卷分析" width="100">
				<template #default="scope">
					<el-button size="small" :type="scope.row._hasAnalysis ? 'success' : 'info'" link @click="showAnalysis(scope.row)">
						{{ scope.row._hasAnalysis ? '查看分析' : '未分析' }}
					</el-button>
				</template>
			</el-table-column>
			<el-table-column align="center" label="操作" width="250">
				<template #default="scope">
					<el-tooltip content="编辑" placement="top">
						<el-button size="small" circle type="primary" icon="Edit" @click="handleEdit(scope.row)" />
					</el-tooltip>
					<el-tooltip content="上传试卷" placement="top">
						<el-button size="small" circle :type="scope.row.paper_url ? 'warning' : 'info'" @click="triggerUpload(scope.row, 'paper')">
							<el-icon><Upload /></el-icon>
						</el-button>
					</el-tooltip>
					<el-tooltip content="上传答题卡" placement="top">
						<el-button size="small" circle :type="scope.row.answer_url ? 'warning' : 'info'" @click="triggerUpload(scope.row, 'answer')">
							<el-icon><Upload /></el-icon>
						</el-button>
					</el-tooltip>
					<el-tooltip content="上传答案" placement="top">
						<el-button size="small" circle :type="scope.row.solution_url ? 'warning' : 'info'" @click="triggerUpload(scope.row, 'solution')">
							<el-icon><Upload /></el-icon>
						</el-button>
					</el-tooltip>
					<el-tooltip content="删除" placement="top">
						<el-button size="small" circle type="danger" icon="Delete" @click="handleDelete(scope.row.pid)" />
					</el-tooltip>
				</template>
			</el-table-column>
		</el-table>
	</div>

	<!-- 隐藏的文件上传 input -->
	<input type="file" id="paper-file-upload" style="display: none" accept=".docx,.doc,.pdf" @change="handleFileUpload" />
	<input type="file" id="dialog-paper-upload" style="display: none" accept=".docx,.doc,.pdf" @change="handleDialogPaperChange" />
	<input type="file" id="dialog-answer-upload" style="display: none" accept=".docx,.doc,.pdf" @change="handleDialogAnswerChange" />
	<input type="file" id="dialog-solution-upload" style="display: none" accept=".docx,.doc,.pdf" @change="handleDialogSolutionChange" />

	<!-- 新增/编辑试卷 Dialog -->
	<el-dialog v-model="dialogVisible" :title="isEditMode ? '编辑试卷' : '新增试卷'" width="500px">
		<el-form ref="formRef" :model="paperForm" :rules="formRules" label-width="100px">
			<el-form-item label="试卷名称" prop="pname">
				<el-input v-model="paperForm.pname" placeholder="请输入试卷名称" />
			</el-form-item>
			<el-form-item label="试卷类别" prop="ekind">
				<el-select v-model="paperForm.ekind" placeholder="请选择类型" clearable>
					<el-option label="周考" value="周考" />
					<el-option label="单元测试" value="单元测试" />
					<el-option label="月考" value="月考" />
					<el-option label="调考" value="调考" />
					<el-option label="一模" value="一模" />
					<el-option label="二模" value="二模" />
					<el-option label="三模" value="三模" />
					<el-option label="中考真题" value="中考真题" />
					<el-option label="期中" value="期中" />
					<el-option label="期末" value="期末" />
				</el-select>
			</el-form-item>
			<el-form-item label="试卷文件">
				<div class="upload-area">
					<el-button size="small" type="primary" plain @click="triggerDialogUpload('paper')">
						<el-icon><Upload /></el-icon>选择文件
					</el-button>
					<template v-if="dialogPaperFile">
						<span class="upload-file-name">{{ dialogPaperFile.name }}</span>
						<el-button size="small" type="danger" link @click="dialogPaperFile = null">移除</el-button>
					</template>
					<template v-else-if="paperForm.paper_name">
						<span class="upload-file-name uploaded">{{ paperForm.paper_name }}</span>
					</template>
					<span v-else class="upload-hint">支持 docx、doc、pdf 格式</span>
				</div>
			</el-form-item>
			<el-form-item label="答题卡文件">
				<div class="upload-area">
					<el-button size="small" type="primary" plain @click="triggerDialogUpload('answer')">
						<el-icon><Upload /></el-icon>选择文件
					</el-button>
					<template v-if="dialogAnswerFile">
						<span class="upload-file-name">{{ dialogAnswerFile.name }}</span>
						<el-button size="small" type="danger" link @click="dialogAnswerFile = null">移除</el-button>
					</template>
					<template v-else-if="paperForm.answer_name">
						<span class="upload-file-name uploaded">{{ paperForm.answer_name }}</span>
					</template>
					<span v-else class="upload-hint">支持 docx、doc、pdf 格式</span>
				</div>
			</el-form-item>
			<el-form-item label="答案文件">
				<div class="upload-area">
					<el-button size="small" type="success" plain @click="triggerDialogUpload('solution')">
						<el-icon><Upload /></el-icon>选择文件
					</el-button>
					<template v-if="dialogSolutionFile">
						<span class="upload-file-name">{{ dialogSolutionFile.name }}</span>
						<el-button size="small" type="danger" link @click="dialogSolutionFile = null">移除</el-button>
					</template>
					<template v-else-if="paperForm.solution_name">
						<span class="upload-file-name uploaded">{{ paperForm.solution_name }}</span>
					</template>
					<span v-else class="upload-hint">支持 docx、doc、pdf 格式</span>
				</div>
			</el-form-item>
			<el-form-item label="备注" prop="remark">
				<el-input v-model="paperForm.remark" type="textarea" :rows="2" placeholder="请输入备注（可选）" />
			</el-form-item>
		</el-form>
		<template #footer>
			<el-button @click="dialogVisible = false">取消</el-button>
			<el-button type="primary" @click="submitForm">确认</el-button>
		</template>
	</el-dialog>

	<!-- 试卷分析查看弹窗 -->
	<el-dialog v-model="analysisDialogVisible" :title="analysisTitle" width="850px" top="5vh">
		<!-- 未上传时显示上传区域 -->
		<div v-if="!analysisList.length && !analysisLoading" class="analysis-upload-area">
			<el-upload
				drag
				action="#"
				:auto-upload="false"
				:show-file-list="false"
				accept=".xlsx,.xls"
				:on-change="handleAnalysisFileChange"
			>
				<el-icon class="el-icon--upload"><upload-filled /></el-icon>
				<div class="el-upload__text">
					将文件拖到此处，或 <em>点击上传</em>
				</div>
				<template #tip>
					<div class="el-upload__tip">
						Excel 格式：A列题号，B列考点内容
					</div>
				</template>
			</el-upload>
		</div>
		<!-- 已上传时显示表格 -->
		<template v-else>
			<el-table :data="analysisList" border size="small" v-loading="analysisLoading" :max-height="tableMaxHeight">
				<el-table-column align="center" prop="serialNo" label="题号" width="70" />
				<el-table-column prop="content" label="考点内容" min-width="600" />
				<el-table-column align="center" label="操作" width="100">
					<template #default="scope">
						<el-button size="small" type="primary" link @click="editAnalysisItem(scope.row)">编辑</el-button>
					</template>
				</el-table-column>
			</el-table>
		</template>
		<template #footer>
			<el-button v-if="analysisList.length" type="danger" @click="handleDeleteAnalysis">删除分析数据</el-button>
			<el-button @click="analysisDialogVisible = false">关闭</el-button>
		</template>
	</el-dialog>

	<!-- 编辑考点弹窗 -->
	<el-dialog v-model="editAnalysisVisible" title="编辑考点内容" width="500px" append-to-body>
		<el-form label-width="80px">
			<el-form-item label="题号">
				<el-input :model-value="editAnalysisForm.serialNo" disabled />
			</el-form-item>
			<el-form-item label="考点内容">
				<el-input v-model="editAnalysisForm.content" type="textarea" :rows="4" placeholder="请输入考点内容" />
			</el-form-item>
		</el-form>
		<template #footer>
			<el-button @click="editAnalysisVisible = false">取消</el-button>
			<el-button type="primary" @click="saveAnalysisItem">保存</el-button>
		</template>
	</el-dialog>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import { Plus, Edit, Delete, Upload, Document, UploadFilled } from "@element-plus/icons-vue";
import {
	getPaperList, addPaper, updatePaper, deletePaper,
	uploadPaperFile, uploadAnswerFile, deletePaperFile, deleteAnswerFile,
	uploadSolutionFile, deleteSolutionFile,
	getPaperPreviewUrl,
	getPaperDownloadUrl,
	getAnalysisByPid, uploadAnalysisFile, deleteAnalysis, updateAnalysisItem,
} from "../api/paper";
import { ElMessage, ElMessageBox } from "element-plus";

const loading = ref(false);
const paperList = ref([]);

// 试卷分析相关
const analysisDialogVisible = ref(false);
const analysisTitle = ref("");
const analysisList = ref([]);
const analysisLoading = ref(false);
const currentAnalysisPid = ref(null);
const tableMaxHeight = window.innerHeight * 0.7;

// 编辑考点
const editAnalysisVisible = ref(false);
const editAnalysisForm = reactive({ serialNo: "", content: "" });

// 新增/编辑
const dialogVisible = ref(false);
const isEditMode = ref(false);
const formRef = ref(null);
const paperForm = reactive({
	pid: null,
	pname: "",
	ekind: "",
	remark: "",
});
const formRules = {
	pname: [{ required: true, message: "请输入试卷名称", trigger: "blur" }],
};

// 文件上传
const currentUploadRow = ref(null);
const currentUploadType = ref("");

// 对话框内文件上传
const dialogPaperFile = ref(null);
const dialogAnswerFile = ref(null);
const dialogSolutionFile = ref(null);
const dialogUploadType = ref("");

const getExamType = (ekind) => {
	const tagMap = {
		"中考真题": "danger",
	};
	return tagMap[ekind] || "";
};

const getExamTypeStyle = (ekind) => {
	const colorMap = {
		"期末": "#c41e3a",
		"期中": "#e6a23c",
		"调考": "#f89898",
		"三模": "#67c23a",
		"二模": "#95d475",
		"一模": "#b3e19d",
		"月考": "#409eff",
		"周考": "#a0cfff",
		"单元测试": "#c6e2ff",
	};
	const color = colorMap[ekind];
	if (!color) return {};
	return {
		backgroundColor: color,
		borderColor: color,
		color: "#fff"
	};
};

const fetchList = async () => {
	loading.value = true;
	try {
		const list = await getPaperList();
		// 为每条记录查询是否有分析数据
		for (const item of list) {
			try {
				const data = await getAnalysisByPid(item.pid);
				item._hasAnalysis = data && data.length > 0;
			} catch {
				item._hasAnalysis = false;
			}
		}
		paperList.value = list;
	} catch (error) {
		ElMessage.error("获取试卷列表失败");
	} finally {
		loading.value = false;
	}
};

const handleAdd = () => {
	isEditMode.value = false;
	dialogPaperFile.value = null;
	dialogAnswerFile.value = null;
	dialogSolutionFile.value = null;
	Object.assign(paperForm, { pid: null, pname: "", ekind: "", date: "", remark: "", paper_name: "", answer_name: "", solution_name: "" });
	dialogVisible.value = true;
};

const handleEdit = (row) => {
	isEditMode.value = true;
	dialogPaperFile.value = null;
	dialogAnswerFile.value = null;
	dialogSolutionFile.value = null;
	Object.assign(paperForm, { pid: row.pid, pname: row.pname, ekind: row.ekind, remark: row.remark, paper_name: row.paper_name || "", answer_name: row.answer_name || "", solution_name: row.solution_name || "" });
	dialogVisible.value = true;
};

const submitForm = async () => {
	try {
		await formRef.value.validate();
	} catch { return; }

	try {
		let pid = paperForm.pid;
		
		if (isEditMode.value) {
			await updatePaper(pid, paperForm);
		} else {
			const result = await addPaper(paperForm);
			// 获取后端生成的 pid
			pid = result.pid || result[0]?.pid;
		}

		// 上传试卷文件（如果选择了新文件）
		if (dialogPaperFile.value && pid) {
			try {
				await uploadPaperFile(pid, dialogPaperFile.value);
			} catch { /* 文件上传失败不影响主流程 */ }
		}

		// 上传答题卡文件（如果选择了新文件）
		if (dialogAnswerFile.value && pid) {
			try {
				await uploadAnswerFile(pid, dialogAnswerFile.value);
			} catch { /* 文件上传失败不影响主流程 */ }
		}

		// 上传答案文件（如果选择了新文件）
		if (dialogSolutionFile.value && pid) {
			try {
				await uploadSolutionFile(pid, dialogSolutionFile.value);
			} catch { /* 文件上传失败不影响主流程 */ }
		}

		dialogVisible.value = false;
		ElMessage.success(isEditMode.value ? "修改成功" : "添加成功");
		fetchList();
	} catch (error) {
		ElMessage.error(isEditMode.value ? "修改失败" : "添加失败");
	}
};

const handleDelete = async (pid) => {
	try {
		await ElMessageBox.confirm("确定要删除该试卷吗？", "提示", { type: "warning" });
		await deletePaper(pid);
		ElMessage.success("删除成功");
		fetchList();
	} catch { /* 取消 */ }
};

// 文件上传
const triggerUpload = (row, type) => {
	currentUploadRow.value = row;
	currentUploadType.value = type;
	document.getElementById("paper-file-upload").click();
};

// 对话框内触发文件选择
const triggerDialogUpload = (type) => {
	dialogUploadType.value = type;
	const inputMap = { paper: "dialog-paper-upload", answer: "dialog-answer-upload", solution: "dialog-solution-upload" };
	document.getElementById(inputMap[type]).click();
};

// 对话框内试卷文件选择
const handleDialogPaperChange = (event) => {
	const file = event.target.files[0];
	if (!file) return;
	const ext = file.name.toLowerCase().split(".").pop();
	if (!["docx", "doc", "pdf"].includes(ext)) {
		ElMessage.error("只支持 docx、doc、pdf 格式");
		event.target.value = "";
		return;
	}
	dialogPaperFile.value = file;
	event.target.value = "";
};

// 对话框内答题卡文件选择
const handleDialogAnswerChange = (event) => {
	const file = event.target.files[0];
	if (!file) return;
	const ext = file.name.toLowerCase().split(".").pop();
	if (!["docx", "doc", "pdf"].includes(ext)) {
		ElMessage.error("只支持 docx、doc、pdf 格式");
		event.target.value = "";
		return;
	}
	dialogAnswerFile.value = file;
	event.target.value = "";
};

// 对话框内答案文件选择
const handleDialogSolutionChange = (event) => {
	const file = event.target.files[0];
	if (!file) return;
	const ext = file.name.toLowerCase().split(".").pop();
	if (!["docx", "doc", "pdf"].includes(ext)) {
		ElMessage.error("只支持 docx、doc、pdf 格式");
		event.target.value = "";
		return;
	}
	dialogSolutionFile.value = file;
	event.target.value = "";
};

const handleFileUpload = async (event) => {
	const file = event.target.files[0];
	if (!file) return;

	const ext = file.name.toLowerCase().split(".").pop();
	if (!["docx", "doc", "pdf"].includes(ext)) {
		ElMessage.error("只支持 docx、doc、pdf 格式");
		event.target.value = "";
		return;
	}

	try {
		const row = currentUploadRow.value;
		const type = currentUploadType.value;
		const uploadFn = type === "paper" ? uploadPaperFile : type === "answer" ? uploadAnswerFile : uploadSolutionFile;
		const label = type === "paper" ? "试卷" : type === "answer" ? "答题卡" : "答案";

		ElMessage.info(`正在上传${label}...`);
		const response = await uploadFn(row.pid, file);

		const index = paperList.value.findIndex((item) => item.pid === row.pid);
		if (index !== -1) {
			paperList.value[index][`${type}_url`] = response.data.data.url;
			paperList.value[index][`${type}_name`] = response.data.data.name;
		}
		ElMessage.success(`${label}上传成功`);
	} catch (error) {
		ElMessage.error("上传失败，请重试");
	}
	event.target.value = "";
};

// 记录已下载的文件 { "pid-type": true }
const downloadedFiles = ref({});

// 下载文件到本地
const handleDownloadFile = async (row, type) => {
	const urlMap = { paper: row.paper_url, answer: row.answer_url, solution: row.solution_url };
	const url = urlMap[type];
	if (!url) {
		ElMessage.warning("文件不存在");
		return;
	}
	const downloadUrl = getPaperDownloadUrl(url);
	if (!downloadUrl) return;

	const fileKey = `${row.pid}-${type}`;

	if (downloadedFiles.value[fileKey]) {
		// 已下载过，直接打开
		window.open(downloadUrl, '_blank');
	} else {
		// 首次下载（使用 fetch + Blob 避免页面跳转丢失状态）
		try {
			const response = await fetch(downloadUrl);
			const blob = await response.blob();
			const blobUrl = URL.createObjectURL(blob);
			const link = document.createElement('a');
			link.href = blobUrl;
			link.download = row[`${type}_name`] || `${type}.pdf`;
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);
			URL.revokeObjectURL(blobUrl);
			downloadedFiles.value[fileKey] = true;
		} catch {
			ElMessage.error("下载失败");
		}
	}
};

// 删除文件
const handleDeleteFile = async (row, type) => {
	try {
		await ElMessageBox.confirm("确定要删除该文件吗？", "提示", { type: "warning" });
		const deleteFnMap = { paper: deletePaperFile, answer: deleteAnswerFile, solution: deleteSolutionFile };

		await deleteFnMap[type](row.pid);
		const index = paperList.value.findIndex((item) => item.pid === row.pid);
		if (index !== -1) {
			paperList.value[index][`${type}_url`] = null;
			paperList.value[index][`${type}_name`] = null;
		}
		ElMessage.success("文件删除成功");
	} catch { /* 取消 */ }
};

// ===== 试卷分析功能 =====

// 处理分析文件上传（el-upload 组件用）
const handleAnalysisFileChange = async (uploadFile) => {
	const file = uploadFile.raw;
	if (!file) return;

	const ext = file.name.toLowerCase().split(".").pop();
	if (!["xlsx", "xls"].includes(ext)) {
		ElMessage.error("只支持 xlsx、xls 格式");
		return;
	}

	try {
		ElMessage.info("正在导入分析数据...");
		await uploadAnalysisFile(currentAnalysisPid.value, file);
		ElMessage.success("分析数据导入成功");
		// 刷新分析列表
		const data = await getAnalysisByPid(currentAnalysisPid.value);
		analysisList.value = data || [];
		// 刷新列表中的分析状态
		await fetchList();
	} catch (error) {
		ElMessage.error(error.response?.data?.msg || "导入失败，请检查Excel格式（A列题号，B列考点）");
	}
};

// 查看试卷分析
const showAnalysis = async (row) => {
	currentAnalysisPid.value = row.pid;
	analysisTitle.value = `${row.pname} - 试卷分析`;
	analysisDialogVisible.value = true;
	analysisLoading.value = true;
	analysisList.value = [];

	try {
		const data = await getAnalysisByPid(row.pid);
		analysisList.value = data || [];
	} catch (error) {
		analysisList.value = [];
	} finally {
		analysisLoading.value = false;
	}
};

// 删除分析数据
const handleDeleteAnalysis = async () => {
	try {
		await ElMessageBox.confirm("确定要删除该试卷的分析数据吗？", "提示", { type: "warning" });
		await deleteAnalysis(currentAnalysisPid.value);
		analysisList.value = [];
		analysisDialogVisible.value = false;
		ElMessage.success("分析数据删除成功");
		await fetchList();
	} catch { /* 取消 */ }
};

// 编辑考点内容
const editAnalysisItem = (row) => {
	editAnalysisForm.serialNo = row.serialNo;
	editAnalysisForm.content = row.content;
	editAnalysisVisible.value = true;
};

// 保存考点内容
const saveAnalysisItem = async () => {
	if (!editAnalysisForm.content.trim()) {
		ElMessage.warning("考点内容不能为空");
		return;
	}
	try {
		await updateAnalysisItem(currentAnalysisPid.value, editAnalysisForm.serialNo, editAnalysisForm.content.trim());
		// 更新列表中的数据
		const item = analysisList.value.find(i => i.serialNo === editAnalysisForm.serialNo);
		if (item) item.content = editAnalysisForm.content.trim();
		editAnalysisVisible.value = false;
		ElMessage.success("考点内容更新成功");
	} catch (error) {
		ElMessage.error("更新失败");
	}
};

onMounted(async () => {
	await fetchList();
});
</script>

<style lang="scss" scoped>
.paper-container {
	background: #f5f7fa;
	min-height: calc(100vh - 104px);
	padding: 20px;
}

.action-bar {
	margin-bottom: 16px;
}

.upload-area {
	display: flex;
	align-items: center;
	gap: 8px;
	flex-wrap: wrap;
}

.upload-file-name {
	font-size: 13px;
	color: #409eff;
	max-width: 200px;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.upload-file-name.uploaded {
	color: #67c23a;
}

.upload-hint {
	font-size: 12px;
	color: #c0c4cc;
}

.el-table {
	font-size: 14px;
	font-family: "Inter", "PingFang SC", "Microsoft YaHei", sans-serif;
}

.no-file {
	color: #c0c4cc;
	font-size: 13px;
}

.file-name {
	max-width: 100px;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	display: inline-block;
	vertical-align: middle;
}

</style>
