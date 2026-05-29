<template>
	<div class="comparison-container">
		<!-- 顶部操作栏 -->
		<div class="action-bar">
			<el-button type="primary" @click="showCreateDialog">
				<el-icon><Plus /></el-icon>新建对比方案
			</el-button>
		</div>

		<!-- 方案列表 -->
		<el-table :data="schemeList" border v-loading="loading">
			<el-table-column prop="cname" label="方案名称" min-width="200" />
			<el-table-column prop="create_time" label="创建时间" width="180" />
			<el-table-column align="center" label="操作" width="200">
				<template #default="scope">
					<el-button size="small" type="primary" @click="viewComparison(scope.row)">查看对比</el-button>
					<el-button size="small" @click="editScheme(scope.row)">编辑</el-button>
					<el-button size="small" type="danger" @click="deleteScheme(scope.row.cid)">删除</el-button>
				</template>
			</el-table-column>
		</el-table>
		<!-- 新建/编辑方案弹窗 -->
		<el-dialog v-model="dialogVisible" :title="isEdit ? '编辑对比方案' : '新建对比方案'" width="900px">
			<el-form label-width="100px">
				<el-form-item label="方案名称">
					<el-input v-model="form.cname" placeholder="请输入方案名称" />
				</el-form-item>
				<el-form-item label="选择试卷">
					<div class="paper-select-container">
						<!-- 可选试卷 -->
						<div class="paper-list-box">
							<div class="box-header">可选试卷</div>
							<el-input v-model="filterText" placeholder="搜索试卷" clearable size="small" />
							<div class="box-content">
								<div
									v-for="paper in filteredAvailablePapers"
									:key="paper.pid"
									class="paper-item-select"
									@click="addToSelected(paper)"
								>
									<span>{{ paper.pname }} ({{ paper.ekind }})</span>
									<el-icon><ArrowRight /></el-icon>
								</div>
							</div>
						</div>
						<!-- 已选试卷（可拖拽排序） -->
						<div class="paper-list-box">
							<div class="box-header">已选试卷（拖拽排序）</div>
							<div class="box-content selected-list">
								<draggable
									v-model="form.selectedPapers"
									item-key="pid"
									handle=".drag-handle"
								>
									<template #item="{ element, index }">
										<div class="paper-item-selected">
											<el-icon class="drag-handle"><Rank /></el-icon>
											<span class="paper-index">{{ index + 1 }}</span>
											<span class="paper-name">{{ element.pname }}</span>
											<el-icon class="remove-btn" @click="removeFromSelected(index)"><Close /></el-icon>
										</div>
									</template>
								</draggable>
							</div>
						</div>
					</div>
				</el-form-item>
			</el-form>
			<template #footer>
				<el-button @click="dialogVisible = false">取消</el-button>
				<el-button type="primary" @click="saveScheme">保存</el-button>
			</template>
		</el-dialog>

		<!-- 对比结果显示弹窗 -->
		<el-dialog v-model="comparisonVisible" :title="currentScheme?.cname" width="90%" top="3vh" :fullscreen="isFullscreen">
			<template #header>
				<div class="dialog-header">
					<span>{{ currentScheme?.cname }}</span>
					<div>
						<el-button type="primary" size="small" @click="downloadHtml">
							<el-icon><Download /></el-icon>下载HTML
						</el-button>
						<el-button link @click="toggleFullscreen">
							<el-icon><FullScreen /></el-icon>
						</el-button>
					</div>
				</div>
			</template>
			<div v-loading="comparisonLoading" class="comparison-content" id="comparison-content">
				<div v-for="question in comparisonData.questions" :key="question.serialNo" class="question-block">
					<div class="question-title">第 {{ question.serialNo }} 题</div>
					<div class="paper-list">
						<div v-for="paper in question.papers" :key="paper.pid" class="paper-item">
							<div class="paper-name">{{ paper.pname }} ({{ paper.ekind }})</div>
							<div class="paper-tags">
								<el-tag
									v-for="(tag, idx) in getTags(paper.content)"
									:key="idx"
									type="primary"
									class="content-tag"
								>{{ tag }}</el-tag>
								<span v-if="!paper.content" class="no-content">暂无考法分析</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</el-dialog>
	</div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from "vue";
import { Plus, FullScreen, ArrowRight, Rank, Close, Download } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";
import draggable from "vuedraggable";
import request from "../utils/request";
import { getPaperList } from "../api/paper";

const loading = ref(false);
const schemeList = ref([]);
const paperOptions = ref([]);

// 弹窗相关
const dialogVisible = ref(false);
const isEdit = ref(false);
const form = reactive({
	cid: "",
	cname: "",
	selectedPapers: [], // 已选试卷列表（可拖拽排序）
});
const filterText = ref(""); // 搜索过滤文本

// 过滤后的可选试卷
const filteredAvailablePapers = computed(() => {
	const selectedIds = form.selectedPapers.map(p => p.pid);
	return paperOptions.value.filter(p => {
		const notSelected = !selectedIds.includes(p.pid);
		const matchFilter = !filterText.value || p.label.toLowerCase().includes(filterText.value.toLowerCase());
		return notSelected && matchFilter;
	});
});

// 对比结果相关
const comparisonVisible = ref(false);
const comparisonLoading = ref(false);
const currentScheme = ref(null);
const comparisonData = reactive({
	questions: [],
});
const isFullscreen = ref(false);

// 获取方案列表
const fetchList = async () => {
	loading.value = true;
	try {
		const data = await request.get("/comparison");
		schemeList.value = data || [];
	} catch (error) {
		ElMessage.error("获取方案列表失败");
	} finally {
		loading.value = false;
	}
};

// 获取试卷列表（用于选择）
const fetchPapers = async () => {
	try {
		const list = await getPaperList();
		paperOptions.value = list.map((p) => ({
			pid: p.pid,
			key: p.pid,
			label: `${p.pname} (${p.ekind})`,
			pname: p.pname,
			ekind: p.ekind,
		}));
	} catch (error) {
		ElMessage.error("获取试卷列表失败");
	}
};

// 显示新建弹窗
const showCreateDialog = () => {
	isEdit.value = false;
	form.cid = "";
	form.cname = "";
	form.selectedPapers = [];
	filterText.value = "";
	dialogVisible.value = true;
};

// 添加到已选
const addToSelected = (paper) => {
	form.selectedPapers.push({
		pid: paper.pid,
		pname: paper.pname,
		ekind: paper.ekind,
	});
};

// 从已选移除
const removeFromSelected = (index) => {
	form.selectedPapers.splice(index, 1);
};

// 编辑方案
const editScheme = (row) => {
	isEdit.value = true;
	form.cid = row.cid;
	form.cname = row.cname;
	const pidList = JSON.parse(row.pid_list || "[]");
	// 根据pid_list顺序构建selectedPapers
	form.selectedPapers = pidList.map(pid => {
		const paper = paperOptions.value.find(p => p.pid === pid);
		return {
			pid,
			pname: paper ? paper.pname : "",
			ekind: paper ? paper.ekind : "",
		};
	}).filter(p => p.pname);
	filterText.value = "";
	dialogVisible.value = true;
};

// 保存方案
const saveScheme = async () => {
	if (!form.cname.trim()) {
		ElMessage.warning("请输入方案名称");
		return;
	}
	if (form.selectedPapers.length === 0) {
		ElMessage.warning("请至少选择一个试卷");
		return;
	}

	const pidList = form.selectedPapers.map(p => p.pid);

	try {
		if (isEdit.value) {
			await request.put(`/comparison/${form.cid}`, {
				cname: form.cname,
				pid_list: JSON.stringify(pidList),
			});
			ElMessage.success("方案更新成功");
		} else {
			await request.post("/comparison", {
				cname: form.cname,
				pid_list: pidList,
			});
			ElMessage.success("方案创建成功");
		}
		dialogVisible.value = false;
		fetchList();
	} catch (error) {
		ElMessage.error(error.response?.data?.msg || "保存失败");
	}
};

// 删除方案
const deleteScheme = async (cid) => {
	try {
		await ElMessageBox.confirm("确定要删除该对比方案吗？", "提示", { type: "warning" });
		await request.delete(`/comparison/${cid}`);
		ElMessage.success("删除成功");
		fetchList();
	} catch { /* 取消 */ }
};

// 查看对比
const viewComparison = async (row) => {
	currentScheme.value = row;
	comparisonVisible.value = true;
	comparisonLoading.value = true;
	try {
		const data = await request.get(`/comparison/${row.cid}/data`);
		comparisonData.questions = data.questions || [];
	} catch (error) {
		ElMessage.error("获取对比数据失败");
	} finally {
		comparisonLoading.value = false;
	}
};

// 切换全屏
const toggleFullscreen = () => {
	isFullscreen.value = !isFullscreen.value;
};

// 下载为HTML
const downloadedFiles = ref({}); // 记录已下载的文件 { cid: htmlString }

const downloadHtml = () => {
	const schemeName = currentScheme.value?.cname || '试卷对比分析';
	const cid = currentScheme.value?.cid;

	// 如果已下载过，直接打开
	if (downloadedFiles.value[cid]) {
		const blob = new Blob([downloadedFiles.value[cid]], { type: 'text/html;charset=utf-8' });
		const url = URL.createObjectURL(blob);
		window.open(url, '_blank');
		return;
	}

	// 生成HTML内容
	let html = `<!DOCTYPE html>
<html>
<head>
	<meta charset="UTF-8">
	<title>${schemeName}</title>
	<style>
		body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 20px; background: #f5f7fa; }
		.container { max-width: 1200px; margin: 0 auto; }
		h1 { text-align: center; color: #303133; margin-bottom: 30px; }
		.question-block { background: #fff; border-radius: 8px; padding: 20px; margin-bottom: 20px; box-shadow: 0 2px 12px rgba(0,0,0,0.1); }
		.question-title { font-size: 18px; font-weight: bold; color: #409eff; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid #e4e7ed; }
		.paper-item { display: flex; align-items: flex-start; padding: 12px 0; border-bottom: 1px solid #ebeef5; }
		.paper-item:last-child { border-bottom: none; }
		.paper-name { font-weight: bold; color: #606266; min-width: 200px; margin-right: 20px; }
		.paper-tags { flex: 1; display: flex; flex-wrap: wrap; gap: 8px; }
		.tag { background: #ecf5ff; color: #409eff; padding: 6px 12px; border-radius: 4px; font-size: 14px; }
		.no-content { color: #909399; font-size: 14px; }
	</style>
</head>
<body>
	<div class="container">
		<h1>${schemeName}</h1>
`;

	comparisonData.questions.forEach(q => {
		html += `		<div class="question-block">
			<div class="question-title">第 ${q.serialNo} 题</div>
`;
		q.papers.forEach(p => {
			const tags = getTags(p.content);
			html += `			<div class="paper-item">
				<div class="paper-name">${p.pname} (${p.ekind})</div>
				<div class="paper-tags">
`;
			if (tags.length > 0) {
				tags.forEach(tag => {
					html += `					<span class="tag">${tag}</span>
`;
				});
			} else {
				html += `					<span class="no-content">暂无考法分析</span>
`;
			}
			html += `				</div>
			</div>
`;
		});
		html += `		</div>
`;
	});

	html += `	</div>
</body>
</html>`;

	// 保存到已下载记录
	downloadedFiles.value[cid] = html;

	// 下载文件
	const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = `${schemeName}.html`;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
	URL.revokeObjectURL(url);
	ElMessage.success('HTML下载成功');
};

// 将考点内容按 / 分割成标签数组
const getTags = (content) => {
	if (!content) return [];
	return content.split('/').map(t => t.trim()).filter(t => t);
};

// 保存编辑内容（这里只是前端保存，实际应该调用API保存到analysis表）
const saveContent = (serialNo, paper) => {
	// 可以在这里添加保存到后端的逻辑
	console.log(`保存第${serialNo}题 - ${paper.pname}: ${paper.content}`);
};

onMounted(() => {
	fetchList();
	fetchPapers();
});
</script>

<style scoped>
.comparison-container {
	padding: 20px;
}

.action-bar {
	margin-bottom: 20px;
}

.dialog-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.comparison-content {
	max-height: 80vh;
	overflow-y: auto;
}

.question-block {
	margin-bottom: 12px;
	padding: 10px 12px;
	border: 1px solid #e4e7ed;
	border-radius: 4px;
}

.question-title {
	font-size: 16px;
	font-weight: bold;
	margin-bottom: 8px;
	color: #409eff;
}

.paper-list {
	display: flex;
	flex-direction: column;
	gap: 6px;
}

.paper-item {
	padding: 8px 10px;
	background: #f5f7fa;
	border-radius: 4px;
	width: 100%;
	display: flex;
	align-items: center;
	gap: 10px;
}

.paper-name {
	font-weight: bold;
	color: #606266;
	min-width: 150px;
	white-space: nowrap;
}

.paper-content-input {
	flex: 1;
}

.paper-tags {
	flex: 1;
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
	align-items: center;
}

.content-tag {
	margin: 0;
	font-size: 14px;
	padding: 6px 12px;
}

.no-content {
	color: #909399;
	font-size: 14px;
}

/* 试卷选择容器 */
.paper-select-container {
	display: flex;
	gap: 20px;
	height: 400px;
}

.paper-list-box {
	flex: 1;
	border: 1px solid #dcdfe6;
	border-radius: 4px;
	overflow: hidden;
	display: flex;
	flex-direction: column;
}

.box-header {
	padding: 10px 15px;
	background: #f5f7fa;
	border-bottom: 1px solid #dcdfe6;
	font-weight: bold;
	font-size: 14px;
}

.box-content {
	flex: 1;
	overflow-y: auto;
	padding: 10px;
}

.box-content .el-input {
	margin-bottom: 10px;
}

/* 可选试卷项 */
.paper-item-select {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 8px 10px;
	margin-bottom: 5px;
	border-radius: 4px;
	cursor: pointer;
	transition: all 0.2s;
}

.paper-item-select:hover {
	background: #ecf5ff;
	color: #409eff;
}

/* 已选试卷项 */
.paper-item-selected {
	display: flex;
	align-items: center;
	padding: 10px;
	margin-bottom: 8px;
	background: #f5f7fa;
	border-radius: 4px;
	cursor: move;
}

.paper-item-selected .drag-handle {
	cursor: move;
	color: #909399;
	margin-right: 10px;
}

.paper-item-selected .paper-index {
	width: 24px;
	height: 24px;
	line-height: 24px;
	text-align: center;
	background: #409eff;
	color: #fff;
	border-radius: 50%;
	font-size: 12px;
	margin-right: 10px;
}

.paper-item-selected .paper-name {
	flex: 1;
	margin-bottom: 0;
	font-weight: normal;
}

.paper-item-selected .remove-btn {
	cursor: pointer;
	color: #f56c6c;
	padding: 4px;
}

.paper-item-selected .remove-btn:hover {
	color: #ff4d4f;
}

.selected-list:empty::after {
	content: "暂无已选试卷";
	display: block;
	text-align: center;
	color: #909399;
	padding: 40px 0;
}
</style>
