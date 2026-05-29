<template>
	<div class="student-score-container">
		<el-row class="header-row">
			<el-col :span="8" style="text-align: left">
				<el-button type="success" round @click="router.go(-1)">返回</el-button>
			</el-col>
			<el-col class="title" :span="8" style="text-align: center">{{ content }}</el-col>
			<el-col :span="8" style="text-align: right">
				<template v-if="pageType == 'show'">
					<el-button type="primary" round @click="handleEdit">编辑成绩</el-button>
					<input 
						type="file" 
						id="excel-upload" 
						style="display: none" 
						accept=".xlsx,.xls"
						@change="handleFileUpload" 
					/>
					<el-button type="success" round @click="triggerFileUpload" style="margin-left: 12px;">
						<Upload />导入成绩
					</el-button>
					<el-button type="info" round @click="handleDownloadScore" style="margin-left: 12px;">
						<Download />下载成绩
					</el-button>
					<el-button type="danger" round @click="handleClearScore" style="margin-left: 12px;">
						<Delete />清空成绩
					</el-button>
				</template>
				<template v-else>
					<el-button type="warning" round @click="handleCancel">取消编辑</el-button>
					<el-button type="primary" round @click="onSubmit()">保存修改</el-button>
					<input 
						type="file" 
						id="excel-upload" 
						style="display: none" 
						accept=".xlsx,.xls"
						@change="handleFileUpload" 
					/>
					<el-button type="success" round @click="triggerFileUpload" style="margin-left: 12px;">
						<Upload />导入成绩
					</el-button>
				</template>
			</el-col>
		</el-row>
		<div class="student-list-wrapper">
			<div class="student-list">
				<div v-for="(item, index) in studentData" :key="item.sid">
					<el-text class="mx-1">{{ item.sname }}</el-text>
					<el-input :readonly="pageType == 'show' ? true : false" v-model="item.score"
						@blur="blurEvent(item.score, index)" />
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
	import { ref, onMounted } from "vue";
	import { Upload, Download, Delete } from '@element-plus/icons-vue';
	import { getStudentListByCid } from "../api/student";
	import { getScoreList, addScoreRecord, updateScoreRecord, uploadScoreExcel, clearScoreByExam } from "../api/grades";
	import { exportSingleExamScore } from "../api/exam";
	import { useRouter, useRoute } from "vue-router";
	import { ElMessage, ElMessageBox } from 'element-plus';

	const route = useRoute();
	const router = useRouter();

	const classId = route.params.classId;
	const examId = route.params.examId;
	const content = route.params.content;
	const pageType = ref("edit");
	const studentData = ref([]);
	const originalData = ref([]); // 保存原始数据用于取消编辑

	onMounted(async () => {
		try {
			let result = await getScoreList(examId);
			studentData.value = result;
			originalData.value = JSON.parse(JSON.stringify(result)); // 保存原始数据
			pageType.value = "show";
		} catch (error) {
			console.error(error);
			let result = await getStudentListByCid(classId);
			result.forEach((item) => {
				item.score = "";
			});
			studentData.value = result;
			pageType.value = "edit";
		}
	});

	// 触发文件选择
	const triggerFileUpload = async () => {
		// 如果成绩已存在（查看模式且有数据），先进行二次确认
		const hasData = originalData.value && originalData.value.length > 0;
		if (pageType.value === 'show' && hasData) {
			try {
				await ElMessageBox.confirm(
					`该考试已有 ${originalData.value.length} 条成绩记录，导入将覆盖现有成绩，是否确定导入？`,
					'成绩覆盖确认',
					{
						confirmButtonText: '确定导入',
						cancelButtonText: '取消',
						type: 'warning',
					}
				);
			} catch {
				// 用户取消，不打开文件选择框
				return;
			}
		}
		// 打开文件选择框
		document.getElementById('excel-upload').click();
	};

	// 处理文件上传
	const handleFileUpload = async (event) => {
		const file = event.target.files[0];
		if (!file) return;

		// 验证文件类型
		const fileName = file.name.toLowerCase();
		if (!fileName.endsWith('.xlsx') && !fileName.endsWith('.xls')) {
			ElMessage.error('请选择 Excel 文件（.xlsx 或 .xls）');
			event.target.value = '';
			return;
		}

		// 验证文件大小（限制 10MB）
		if (file.size > 10 * 1024 * 1024) {
			ElMessage.error('文件大小不能超过 10MB');
			event.target.value = '';
			return;
		}

		const formData = new FormData();
		formData.append('file', file);
		formData.append('examId', examId);
		formData.append('classId', classId);

		try {
			ElMessage.info('正在导入成绩...');
			const result = await uploadScoreExcel(formData);
			
			// 请求拦截器已经处理了 code 判断，这里直接接收 data 数据
			// result 就是后端返回的 data 字段内容
			if (result && Array.isArray(result)) {
				const updateCount = result.length;
				ElMessage.success(`成功更新 ${updateCount} 条成绩`);
				// 刷新成绩列表
				studentData.value = result;
				originalData.value = JSON.parse(JSON.stringify(result));
				pageType.value = "show";
			} else {
				// 重新获取成绩列表以获取更新后的数据
				const scoreResult = await getScoreList(examId);
				const updateCount = scoreResult.length;
				ElMessage.success(`成功更新 ${updateCount} 条成绩`);
				studentData.value = scoreResult;
				originalData.value = JSON.parse(JSON.stringify(scoreResult));
				pageType.value = "show";
			}
		} catch (error) {
			console.error('上传失败:', error);
			ElMessage.error('上传失败，请重试');
		}

		// 清空文件选择
		event.target.value = '';
	};

	// 开始编辑
	const handleEdit = () => {
		pageType.value = "edit";
	};

	// 取消编辑
	const handleCancel = () => {
		if (pageType.value === "edit") {
			if (originalData.value.length > 0) {
				// 如果是编辑已有成绩，恢复原始数据
				studentData.value = JSON.parse(JSON.stringify(originalData.value));
			} else {
				// 如果是新增成绩，清空输入
				studentData.value.forEach(item => {
					item.score = "";
				});
			}
			pageType.value = "show";
		}
	};

	// 保存修改
	const onSubmit = async () => {
		try {
			// 筛选出有分数的学生
			const scoredItems = studentData.value.filter(item => item.score !== undefined && item.score !== "");
			
			if (scoredItems.length === 0) {
				ElMessage.warning('请至少输入一个成绩');
				return;
			}
			
			// 判断是首次录入还是编辑修改
			if (originalData.value.length === 0) {
				// 首次录入成绩
				await addScoreRecord(examId, scoredItems);
				originalData.value = JSON.parse(JSON.stringify(studentData.value));
				ElMessage.success(`成功录入 ${scoredItems.length} 条成绩`);
			} else {
				// 编辑模式：需要同时处理新增和修改
				let addCount = 0;
				let updateCount = 0;
				
				// 分离新增和修改的数据
				const addItems = [];
				const updateItems = [];
				
				scoredItems.forEach(item => {
					const originalItem = originalData.value.find(o => o.sid === item.sid);
					if (originalItem) {
						// 原始数据存在，检查分数是否变化
						if (item.score !== originalItem.score) {
							updateItems.push(item);
						}
					} else {
						// 原始数据不存在，属于新增
						addItems.push(item);
					}
				});
				
				// 处理新增成绩（针对之前未录入成绩的学生）
				if (addItems.length > 0) {
					await addScoreRecord(examId, addItems);
					addCount = addItems.length;
				}
				
				// 处理修改成绩
				if (updateItems.length > 0) {
					for (const item of updateItems) {
						await updateScoreRecord({
							sid: item.sid,
							eid: examId,
							score: item.score
						});
					}
					updateCount = updateItems.length;
				}
				
				// 更新成功后保存副本
				originalData.value = JSON.parse(JSON.stringify(studentData.value));
				
				// 根据操作类型显示不同提示
				if (addCount > 0 && updateCount > 0) {
					ElMessage.success(`成功新增 ${addCount} 条成绩，修改 ${updateCount} 条成绩`);
				} else if (addCount > 0) {
					ElMessage.success(`成功新增 ${addCount} 条成绩`);
				} else {
					ElMessage.success(`成功修改 ${updateCount} 条成绩`);
				}
			}
			pageType.value = "show";
		} catch (error) {
			console.error('保存失败:', error);
			ElMessage.error('保存失败，请重试');
		}
	};

	// 下载成绩
	const handleDownloadScore = async () => {
		try {
			ElMessage.info('正在导出成绩数据...');
			const response = await exportSingleExamScore(examId);
			
			const blob = new Blob([response.data], { type: 'application/vnd.ms-excel' });
			const url = window.URL.createObjectURL(blob);
			const link = document.createElement('a');
			link.href = url;
			const filename = response.headers['content-disposition'] 
				? decodeURIComponent(response.headers['content-disposition'].split('filename=')[1])
				: `${content}_成绩_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.xls`;
			link.download = filename;
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);
			window.URL.revokeObjectURL(url);
			
			ElMessage.success('成绩导出成功');
		} catch (error) {
			console.error('下载失败:', error);
			ElMessage.error('下载失败，请重试');
		}
	};

	// 清空成绩
	const handleClearScore = async () => {
		if (originalData.value.length === 0) {
			ElMessage.warning('当前没有成绩记录');
			return;
		}

		try {
			await ElMessageBox.confirm(
				`确定要清空该考试的所有成绩吗？共 ${originalData.value.length} 条记录，此操作不可恢复！`,
				'清空成绩确认',
				{
					confirmButtonText: '确定清空',
					cancelButtonText: '取消',
					type: 'error',
					confirmButtonClass: 'el-button--danger',
				}
			);

			await clearScoreByExam(examId);

			ElMessage.success('成绩已清空');
			
			// 返回考试信息页面并刷新
			router.push('/exam');
		} catch {
			// 用户取消
		}
	};
</script>

<style scoped>
	.student-score-container {
		padding: 20px;
		background: #f5f7fa;
		height: calc(100vh - 104px);
		overflow: hidden;
		display: flex;
		flex-direction: column;
	}

	.header-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20px 24px;
		background: #ffffff;
		border-radius: 12px;
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
		border: 1px solid #e5e7eb;
		margin-bottom: 20px;
		width: 100%;
		max-width: 1400px;
		margin-left: auto;
		margin-right: auto;
		box-sizing: border-box;
	}

	.header-row > div:first-child {
		display: flex;
		gap: 12px;
	}

	.title {
		font-size: 18px;
		font-weight: 600;
		color: #1f2937;
		font-family: "Inter", "PingFang SC", "Microsoft YaHei", sans-serif;
	}

	.student-list-wrapper {
		flex: 1;
		overflow-y: auto;
	}

	.student-list {
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
		padding: 24px;
		background: #ffffff;
		border-radius: 12px;
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
		border: 1px solid #e5e7eb;
		width: 100%;
		max-width: 1400px;
		margin-left: auto;
		margin-right: auto;
		box-sizing: border-box;
		gap: 16px;
	}

	.student-list > div {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12px;
		padding: 12px 16px;
		background: #fafbfc;
		border-radius: 10px;
		transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
		border: 2px solid transparent;

		&:hover {
			background: #f1f5f9;
			box-shadow: 0 4px 12px rgba(64, 129, 255, 0.1);
		}

		.el-text {
			display: inline-block;
			width: 4em;
			font-size: 15px;
			font-weight: 500;
			color: #1f2937;
			text-align: center;
		}

		.el-input {
			width: 90px;

			:deep(.el-input__wrapper) {
				border-radius: 8px;
				border-color: #e2e8f0;
				transition: all 0.25s ease;

				&:focus-within {
					border-color: #4081ff;
					box-shadow: 0 0 0 3px rgba(64, 129, 255, 0.12);
				}
			}

			:deep(.el-input__inner) {
				font-size: 15px;
				text-align: center;
				font-weight: 500;
				color: #1f2937;
			}
		}
	}
</style>
