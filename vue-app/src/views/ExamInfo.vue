<template>
	<div class="exam-container">
		<div v-if="!isShowSubRoute">
			<!-- 筛选表单 -->
			<el-card class="search-card">
			<el-row :gutter="20">
				<el-col :span="3">
					<el-select v-model="filterForm.cid" placeholder="请选择班级" clearable>
						<el-option v-for="cls in classList" :key="cls.cid" :label="cls.cname" :value="cls.cid" />
					</el-select>
				</el-col>
				<el-col :span="4">
					<el-button type="primary" @click="handleFilter">查询</el-button>
					<el-button @click="resetFilter">重置</el-button>
				</el-col>
				<el-col :span="2">
					<el-button type="primary" @click="openAddExamDialog">
						<el-icon>
							<Plus />
						</el-icon>新增测试
					</el-button>
				</el-col>
			</el-row>
		</el-card>

		<el-table ref="examTableRef" :data="filteredExamList" border>
			<el-table-column type="selection" width="55" />
			<el-table-column type="expand">
				<template #default="scope">
					<div class="expand-content">
						<el-descriptions :column="3" border size="small">
							<el-descriptions-item label="考试ID">{{ scope.row.eid }}</el-descriptions-item>
							<el-descriptions-item label="考试名称">{{ scope.row.pname || '-' }}</el-descriptions-item>
							<el-descriptions-item label="考试类型">
								<el-tag size="small" :type="getExamType(scope.row.ekind)" :style="getExamTypeStyle(scope.row.ekind)">{{ scope.row.ekind }}</el-tag>
							</el-descriptions-item>
							<el-descriptions-item label="班级">{{ scope.row.cname }}</el-descriptions-item>
							<el-descriptions-item label="考试日期">{{ formatDate(scope.row.date) }}</el-descriptions-item>
							<el-descriptions-item label="分值">{{ scope.row.full_score }}</el-descriptions-item>
							<el-descriptions-item label="平均分">{{ scope.row.averageScore || '-' }}</el-descriptions-item>
							<el-descriptions-item label="优生人数">{{ scope.row.eugenics || '-' }}</el-descriptions-item>
							<el-descriptions-item label="及格人数">{{ scope.row.pass || '-' }}</el-descriptions-item>
							<el-descriptions-item label="不及格人数">{{ scope.row.fail || '-' }}</el-descriptions-item>
							<el-descriptions-item label="低分人数">{{ scope.row.low_score || '-' }}</el-descriptions-item>
							<el-descriptions-item label="一分三率">{{ scope.row.three_point || '-' }}</el-descriptions-item>
						</el-descriptions>
						</div>
				</template>
			</el-table-column>
			<el-table-column align="center" prop="date" label="日期" width="110">
				<template #default="scope">
					{{ formatDate(scope.row.date) }}
				</template>
			</el-table-column>
			<el-table-column prop="pname" label="考试内容" min-width="180">
				<template #default="scope">
					{{ scope.row.pname || scope.row.ekind + ' ' + formatDate(scope.row.date) }}
				</template>
			</el-table-column>
			<el-table-column align="center" prop="ekind" label="考试类型" width="90" />
			<el-table-column align="center" prop="cname" label="班级" width="105" />
			<el-table-column align="center" prop="full_score" label="分值" width="100" />
			<el-table-column align="center" prop="averageScore" label="平均分" width="100" />
			<!-- <el-table-column align="center" prop="full_marks" label="满分" width="80" /> -->
			<el-table-column align="center" prop="eugenics" label="优生" width="90" />
			<el-table-column align="center" prop="pass" label="及格" width="90" />
			<el-table-column align="center" prop="fail" label="不及格" width="90" />
			<el-table-column align="center" prop="low_score" label="低分" width="90" />
			<el-table-column align="center" prop="three_point" label="一分三率" width="110" />
			<el-table-column align="center" label="试卷" width="60">
				<template #default="scope">
					<el-tooltip :content="scope.row.paper_name ? '查看试卷' : '无试卷'" placement="top">
						<el-button 
							size="small" 
							circle 
							:type="scope.row.paper_url ? 'primary' : 'info'"
							:disabled="!scope.row.paper_url"
							@click="handleDownloadFile(scope.row, 'paper')"
						>
							<el-icon><Document /></el-icon>
						</el-button>
					</el-tooltip>
				</template>
			</el-table-column>
			<el-table-column align="center" label="答题卡" width="70">
				<template #default="scope">
					<el-tooltip :content="scope.row.answer_name ? '查看答题卡' : '无答题卡'" placement="top">
						<el-button 
							size="small" 
							circle 
							:type="scope.row.answer_url ? 'primary' : 'info'"
							:disabled="!scope.row.answer_url"
							@click="handleDownloadFile(scope.row, 'answer')"
						>
							<el-icon><DocumentCopy /></el-icon>
						</el-button>
					</el-tooltip>
				</template>
			</el-table-column>
			<el-table-column align="center" label="答案" width="60">
				<template #default="scope">
					<el-tooltip :content="scope.row.solution_name ? '查看答案' : '无答案'" placement="top">
						<el-button 
							size="small" 
							circle 
							:type="scope.row.solution_url ? 'success' : 'info'"
							:disabled="!scope.row.solution_url"
							@click="handleDownloadFile(scope.row, 'solution')"
						>
							<el-icon><Check /></el-icon>
						</el-button>
					</el-tooltip>
				</template>
			</el-table-column>
			<el-table-column align="center" label="操作" width="200">
				<template #default="scope">
					<el-tooltip content="编辑" placement="top">
						<el-button size="small" circle type="primary" icon="Edit" @click="handleEdit(scope.row)" />
					</el-tooltip>
					<el-tooltip content="上传成绩" placement="top">
						<el-button size="small" circle type="success" icon="Upload"
						@click="goToScoreInput(scope.row.eid, scope.row.cid, scope.row.pname || scope.row.ekind)" />
					</el-tooltip>
					<el-tooltip content="试卷分析" placement="top">
						<el-button size="small" circle type="warning" icon="DataAnalysis"
						@click="showAnalysis(scope.row)" />
					</el-tooltip>
					<el-tooltip content="删除" placement="top">
						<el-button size="small" circle type="danger" icon="Delete" @click="handleDelete(scope.row.eid)" />
					</el-tooltip>
				</template>
			</el-table-column>
		</el-table>
	</div>

	<!-- 新增/编辑考试 Dialog -->
	<div class="exam-dialog">
		<el-dialog v-model="examDialogVisible" :title="isEditMode ? '编辑考试信息' : '新增考试信息'" 
			width="500px" :before-close="handleDialogClose">
		<el-form ref="examFormRef" :model="examForm" :rules="examRules" label-width="100px"
			label-position="right">
			<el-row :gutter="20">
				<el-col :span="24">
				<el-form-item label="班级ID" prop="cid">
					<el-select v-model="examForm.cid" placeholder="请选择班级" clearable>
						<el-option v-for="cls in classList" :key="cls.cid" :label="cls.cname" :value="cls.cid" />
					</el-select>
				</el-form-item>
			</el-col>
			<el-col :span="24">
				<el-form-item label="考试类型" prop="ekind">
					<el-select v-model="examForm.ekind" placeholder="请选择类型" clearable>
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
			</el-col>
			<el-col :span="24">
				<el-form-item label="关联试卷" prop="pid">
					<el-select v-model="examForm.pid" placeholder="请选择试卷（可选）" clearable>
						<el-option v-for="paper in paperList" :key="paper.pid" :label="paper.pname" :value="paper.pid" />
					</el-select>
				</el-form-item>
			</el-col>
				<el-col :span="24">
					<el-form-item label="考试时间" prop="date">
						<el-date-picker v-model="examForm.date" type="date" format="YYYY-MM-DD"
							value-format="YYYY-MM-DD" placeholder="请选择考试日期" />
					</el-form-item>
				</el-col>
				<el-col :span="24">
					<el-form-item label="分值" prop="full_score">
						<el-input v-model="examForm.full_score" type="number" placeholder="请输入满分分值（如：100）" />
					</el-form-item>
				</el-col>
			</el-row>
		</el-form>

		<template #footer>
			<el-button @click="examDialogVisible = false">取消</el-button>
			<el-button type="primary" @click="submitExam">确认提交</el-button>
		</template>
		</el-dialog>
	</div>

	<!-- 试卷分析弹窗 -->
	<el-dialog v-model="analysisDialogVisible" :title="analysisTitle" width="700px" top="5vh">
		<div style="margin-bottom: 12px;">
			<el-button type="primary" size="small" @click="triggerAnalysisUpload">
				<el-icon><Upload /></el-icon>上传分析Excel
			</el-button>
			<input type="file" ref="analysisFileInput" style="display: none" accept=".xlsx,.xls" @change="handleAnalysisUpload" />
		</div>
		<el-table :data="analysisList" border size="small" v-loading="analysisLoading" :max-height="tableMaxHeight">
			<el-table-column align="center" prop="serialNo" label="题号" width="70" />
			<el-table-column prop="content" label="考点内容" min-width="300" show-overflow-tooltip />
		</el-table>
		<template #footer>
			<el-button type="danger" @click="handleDeleteAnalysis">删除分析数据</el-button>
			<el-button @click="analysisDialogVisible = false">关闭</el-button>
		</template>
	</el-dialog>

	<router-view></router-view>
	</div>
</template>

<script setup>
import { onMounted, watch, computed, ref, reactive } from "vue";
import { Plus, Right, Edit, Delete, Upload, Document, DocumentCopy, Check } from "@element-plus/icons-vue";
import { getExamList, addExamRecord, updateExamRecord, deleteExamRecord, exportExamData, exportSingleExamScore } from "../api/exam";
import { getPaperPreviewUrl, convertWordToPDF, getPaperList, getPaperDownloadUrl, getAnalysisByPid, uploadAnalysisFile, deleteAnalysis } from "../api/paper";
import { getClassList } from "../api/class";
import { useRouter, useRoute } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";

const router = useRouter();
const route = useRoute();

const examList = ref([]);
const classList = ref([]);
const paperList = ref([]);
const filteredExamList = ref([]);

const filterForm = reactive({
	cid: "",
});

const examDialogVisible = ref(false);
const isEditMode = ref(false);
const examFormRef = ref(null);
const examTableRef = ref(null);

// 试卷分析相关
const analysisDialogVisible = ref(false);
const analysisTitle = ref("");
const analysisList = ref([]);
const analysisLoading = ref(false);
const currentAnalysisPid = ref(null);
const analysisFileInput = ref(null);
const tableMaxHeight = window.innerHeight * 0.7;

const examForm = reactive({
	eid: "",
	cid: "",
	pid: "",
	ekind: "",
	date: "",
	full_score: 120,
});

const examRules = reactive({
	cid: [{ required: true, message: "请选择班级", trigger: "change" }],
	ekind: [{ required: true, message: "请选择考试类型", trigger: "change" }],
	date: [{ required: true, message: "请选择考试时间", trigger: "change" }],
	full_score: [{ required: true, message: "请输入分值", trigger: "blur" }],
});

const isShowSubRoute = computed(() => !!route.params.examId);

const formatDate = (date) => {
	if (!date) return "";
	const d = new Date(date);
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const getExamType = (ekind) => {
	const tagMap = {
		'中考真题': 'danger',
	};
	return tagMap[ekind] || '';
};

const getExamTypeStyle = (ekind) => {
	const colorMap = {
		'期末': '#c41e3a',
		'期中': '#e6a23c',
		'调考': '#f89898',
		'三模': '#67c23a',
		'二模': '#95d475',
		'一模': '#b3e19d',
		'月考': '#409eff',
		'周考': '#a0cfff',
		'单元测试': '#c6e2ff',
	};
	const color = colorMap[ekind];
	if (!color) return {};
	return {
		backgroundColor: color,
		borderColor: color,
		color: '#fff'
	};
};

const filterExamList = () => {
	if (!filterForm.cid) {
		filteredExamList.value = [...examList.value];
		return;
	}
	filteredExamList.value = examList.value.filter(item => item.cid === filterForm.cid);
};

const handleFilter = () => {
	console.log("筛选条件：", filterForm);
};

const resetFilter = () => {
	filterForm.cid = "";
};

const goToScoreInput = (examId, classID, content) => {
	router.push(`/exam/list/${examId}/${classID}/${content}`);
};

const openAddExamDialog = () => {
	isEditMode.value = false;
	resetExamForm();
	examDialogVisible.value = true;
};

const handleEdit = (row) => {
	isEditMode.value = true;
	Object.assign(examForm, {
		eid: row.eid,
		cid: row.cid,
		pid: row.pid,
		ekind: row.ekind,
		date: formatDate(row.date),
		full_score: row.full_score,
	});
	examDialogVisible.value = true;
};

const resetExamForm = () => {
	if (examFormRef.value) {
		examFormRef.value.resetFields();
	}
	Object.assign(examForm, {
		eid: "",
		cid: "",
		pid: "",
		ekind: "",
		date: "",
		full_score: 120,
	});
};

const handleDialogClose = () => {
	examDialogVisible.value = false;
	resetExamForm();
};

const submitExam = async () => {
	if (!examFormRef.value) return;
	
	try {
		await examFormRef.value.validate();
	} catch {
		ElMessage.warning("请完善必填项后提交");
		return;
	}

	if (isEditMode.value) {
		await updateExamRecord({
			eid: examForm.eid,
			cid: examForm.cid,
			pid: examForm.pid,
			ekind: examForm.ekind,
			date: examForm.date,
			full_score: examForm.full_score,
		});
		const index = examList.value.findIndex(item => item.eid === examForm.eid);
		if (index !== -1) {
			examList.value[index] = {
				...examList.value[index],
				cid: examForm.cid,
				pid: examForm.pid,
				ekind: examForm.ekind,
				date: examForm.date,
				full_score: examForm.full_score,
				cname: classList.value.find(cls => cls.cid === examForm.cid)?.cname || "",
			};
		}
		ElMessage.success("修改成功");
	} else {
		examForm.eid = `e${examForm.date.replace(/-/g, "").slice(2, 8)}${String(Math.floor(Math.random() * 90) + 10)}`;
		await addExamRecord(examForm);

		const newExam = {
			...examForm,
			averageScore: null,
			full_marks: null,
			eugenics: null,
			pass: null,
			fail: null,
			low_score: null,
			three_point: null,
			cname: classList.value.find(cls => cls.cid === examForm.cid)?.cname || "",
		};
		examList.value.push(newExam);
		ElMessage.success("新增成功");
	}

	filterExamList();
	examDialogVisible.value = false;
};

const handleDelete = async (eid) => {
	try {
		await ElMessageBox.confirm("确定删除该考试？", "提示", { type: "warning" });
		await deleteExamRecord(eid);
		examList.value = examList.value.filter(item => item.eid !== eid);
		filterExamList();
		ElMessage.success("删除成功");
	} catch {
		// 用户取消删除
	}
};

const handleDownload = async () => {
		const selectedRows = examTableRef.value?.getSelectionRows() || [];
		
		if (selectedRows.length === 0) {
			ElMessage.warning("请先选择要下载的数据");
			return;
		}

		const selectedIds = selectedRows.map(row => row.eid);
		
		try {
			ElMessage.info("正在导出数据...");
			const response = await exportExamData(selectedIds, "excel");
			
			const blob = new Blob([response.data], { type: 'application/vnd.ms-excel' });
			const url = window.URL.createObjectURL(blob);
			const link = document.createElement('a');
			link.href = url;
			const filename = response.headers['content-disposition'] 
				? decodeURIComponent(response.headers['content-disposition'].split('filename=')[1])
				: `考试数据_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.xls`;
			link.download = filename;
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);
			window.URL.revokeObjectURL(url);
			
			ElMessage.success("导出成功");
		} catch (error) {
			console.error("下载失败:", error);
			ElMessage.error("下载失败，请重试");
		}
	};

	const downloadSingleExamScore = async (row) => {
		try {
			ElMessage.info("正在导出成绩数据...");
			const response = await exportSingleExamScore(row.eid);
			
			const blob = new Blob([response.data], { type: 'application/vnd.ms-excel' });
			const url = window.URL.createObjectURL(blob);
			const link = document.createElement('a');
			link.href = url;
			const filename = response.headers['content-disposition'] 
				? decodeURIComponent(response.headers['content-disposition'].split('filename=')[1])
				: `${row.pname || row.ekind}_成绩_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.xls`;
			link.download = filename;
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);
			window.URL.revokeObjectURL(url);
			
			ElMessage.success("导出成功");
		} catch (error) {
			console.error("下载失败:", error);
			ElMessage.error("下载失败，请重试");
		}
	};

	// 下载文件到本地
	const handleDownloadFile = (row, type) => {
		const urlMap = { paper: row.paper_url, answer: row.answer_url, solution: row.solution_url };
		const url = urlMap[type];
		if (!url) {
			ElMessage.warning("文件不存在");
			return;
		}
		const downloadUrl = getPaperDownloadUrl(url);
		if (downloadUrl) {
			window.location.href = downloadUrl;
		}
	};

	// ===== 试卷分析功能 =====

	// 查看试卷分析
	const showAnalysis = async (row) => {
		if (!row.pid) {
			ElMessage.warning("该考试未关联试卷，无法查看分析");
			return;
		}
		currentAnalysisPid.value = row.pid;
		analysisTitle.value = `${row.pname || row.ekind} - 试卷分析`;
		analysisDialogVisible.value = true;
		analysisLoading.value = true;
		analysisList.value = [];

		try {
			const data = await getAnalysisByPid(row.pid);
			analysisList.value = data || [];
		} catch {
			analysisList.value = [];
		} finally {
			analysisLoading.value = false;
		}
	};

	// 触发分析文件上传
	const triggerAnalysisUpload = () => {
		analysisFileInput.value?.click();
	};

	// 处理分析文件上传
	const handleAnalysisUpload = async (event) => {
		const file = event.target.files[0];
		if (!file) return;

		const ext = file.name.toLowerCase().split(".").pop();
		if (!["xlsx", "xls"].includes(ext)) {
			ElMessage.error("只支持 xlsx、xls 格式");
			event.target.value = "";
			return;
		}

		try {
			ElMessage.info("正在导入分析数据...");
			await uploadAnalysisFile(currentAnalysisPid.value, file);
			ElMessage.success("分析数据导入成功");
			// 刷新分析列表
			const data = await getAnalysisByPid(currentAnalysisPid.value);
			analysisList.value = data || [];
		} catch (error) {
			ElMessage.error(error.response?.data?.msg || "导入失败，请检查Excel格式（A列题号，B列考点）");
		}
		event.target.value = "";
	};

	// 删除分析数据
	const handleDeleteAnalysis = async () => {
		try {
			await ElMessageBox.confirm("确定要删除该试卷的分析数据吗？", "提示", { type: "warning" });
			await deleteAnalysis(currentAnalysisPid.value);
			analysisList.value = [];
			ElMessage.success("分析数据删除成功");
		} catch { /* 取消 */ }
	};

onMounted(async () => {
	examList.value = await getExamList();
	classList.value = await getClassList();
	paperList.value = await getPaperList();
	filterExamList();
});

watch(() => filterForm.cid, () => {
	filterExamList();
}, { deep: true });

watch(() => route.params.examId, (newVal) => {
	if (!newVal) {
		filterExamList();
	}
}, { immediate: true });
</script>

<style lang="scss">
	.exam-container {
		background: #f5f7fa;
		min-height: calc(100vh - 104px);
	}

	.search-card {
		background: #ffffff;
		border-radius: 12px;
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
		border: 1px solid #e5e7eb;
		margin-bottom: 20px;
	}

	.search-card :deep(.el-card__body) {
		padding: 20px 24px;
	}

	.el-table {
		margin: 0 0 20px 0;
		font-size: 14px;
		font-family: "Inter", "PingFang SC", "Microsoft YaHei", sans-serif;
	}

	.el-table :deep(.el-button--small) {
		padding: 6px;
		width: 32px;
		height: 32px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		margin-right: 4px;
	}

	/* 弹窗表单样式 */
	.exam-dialog :deep(.el-dialog) {
		border-radius: 12px;
		// box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
		overflow: hidden;
		border: 1px solid #e5e7eb;
	}

	.exam-dialog :deep(.el-dialog__header) {
		background: #ffffff;
		padding: 16px 20px;
		border-bottom: 1px solid #f1f5f9;
	}

	.exam-dialog :deep(.el-dialog__title) {
		color: #1f2937;
		font-size: 16px;
		font-weight: 600;
	}

	.exam-dialog :deep(.el-dialog__close) {
		color: #9ca3af;
		transition: all 0.25s ease;

		&:hover {
			color: #64748b;
			background: #f1f5f9;
		}
	}

	.exam-dialog :deep(.el-dialog__body) {
		padding: 20px;
		background: #ffffff;
	}

	.exam-dialog :deep(.el-form) {
		padding: 10px 0;

		.el-form-item {
			margin-bottom: 24px;
		}

		.el-form-item:last-child {
			margin-bottom: 0;
		}

		.el-form-item__label {
			font-weight: 500;
			color: #374151;
			font-size: 14px;
			padding-bottom: 8px;
		}

		.el-form-item__content {
			.el-input, .el-select, .el-date-picker {
				width: 100%;

				:deep(.el-input__wrapper) {
					border-radius: 8px;
					border-color: #e5e7eb;
					transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);

					&:hover {
						border-color: #d1d5db;
					}

					&:focus-within {
						border-color: #4081ff;
						box-shadow: 0 0 0 2px rgba(64, 129, 255, 0.1);
					}
				}

				:deep(.el-input__inner) {
					padding: 12px 14px;
					font-size: 14px;
					color: #1f2937;
				}
			}

			.el-date-picker :deep(.el-input__inner) {
				padding-right: 32px;
			}
		}
	}

	.exam-dialog :deep(.el-dialog__footer) {
		padding: 14px 20px;
		background: #fafbfc;
		border-top: 1px solid #f1f5f9;
		display: flex;
		justify-content: flex-end;
		gap: 10px;
	}

	.exam-dialog :deep(.el-dialog__footer .el-button) {
		padding: 8px 20px;
		border-radius: 8px;
		font-size: 14px;
		font-weight: 500;
		transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
	}

	.exam-dialog :deep(.el-dialog__footer .el-button--default) {
		background: #ffffff;
		border-color: #e5e7eb;
		color: #64748b;

		&:hover {
			background: #f8fafc;
			border-color: #cbd5e1;
		}
	}

	.exam-dialog :deep(.el-dialog__footer .el-button--primary) {
		background: linear-gradient(135deg, #4081ff 0%, #6253e1 100%);
		border: none;
		color: #ffffff;

		&:hover {
			transform: translateY(-1px);
			box-shadow: 0 4px 12px rgba(64, 129, 255, 0.35);
		}
	}

	/* 展开行样式 */
	.expand-content {
		padding: 16px 24px;
	}
</style>
