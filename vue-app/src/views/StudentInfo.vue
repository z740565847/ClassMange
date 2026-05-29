<template>
	<!-- 搜索区域 -->
	<div class="search-area">
		<el-select v-model="searchForm.cid" placeholder="请选择班级" clearable class="class-select">
			<el-option v-for="cls in classList" :key="cls.cid" :label="cls.cname" :value="cls.cid" />
		</el-select>
		<el-button @click="resetSearch" class="reset-btn">重置</el-button>
		<el-button type="primary" @click="handleSearch" class="search-btn">查询</el-button>
		<el-button type="primary" icon="Plus" @click="handleAdd" class="add-btn">新增学生</el-button>
	</div>

	<!-- 表格区域 -->
	<el-table :data="tableData" border :loading="loading">
		<el-table-column prop="sid" label="学号" align="center"  width="150"/>
		<el-table-column prop="sname" label="姓名"align="center" width="120"/>
		<el-table-column prop="cid" label="班级" align="center"  width="100"/>
		<el-table-column prop="gender" label="性别"  align="center" width="100">
			<template #default="scope">
				<el-tag :type="scope.row.gender === '男' ? 'primary' : 'danger'">
					{{ scope.row.gender }}
				</el-tag>
			</template>
		</el-table-column>
		<el-table-column prop="birth_date" label="出生日期" align="center" width="120">
			<template #default="scope">
				{{ scope.row.birth_date ? moment(scope.row.birth_date).format("YYYY-MM-DD") : "" }}
			</template>
		</el-table-column>

		<el-table-column prop="address" label="家庭住址" align="center" />
		<el-table-column prop="parent_name" label="家长姓名" align="center" width="120"/>
		<el-table-column prop="parent_contact" label="家长联系方式"  align="center" width="180"/>

		<el-table-column label="操作" width="120" align="center">
			<template #default="scope">
				<el-button size="small" type="primary" icon="Edit" @click="handleEdit(scope.row)" class="circle-btn" />
				<el-button size="small" type="danger" icon="Delete" @click="handleDelete(scope.row)"
					class="circle-btn" />
			</template>
		</el-table-column>
	</el-table>

	<!-- 新增/编辑弹窗 -->
	<el-dialog v-model="dialogVisible" :title="dialogType === 'add' ? '新增学生' : '编辑学生'" :width="dialogWidth"
		:before-close="handleDialogClose">
		<el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px" class="student-form">
			<el-row :gutter="20">
				<el-col :span="12">
					<el-form-item label="姓名" prop="sname">
						<el-input v-model="formData.sname" placeholder="请输入姓名" />
					</el-form-item>
				</el-col>
				<el-col :span="12">
					<el-form-item label="班级" prop="class_id">
						<el-select v-model="formData.cid" placeholder="请选择班级">
							<el-option v-for="cls in classList" :key="cls.cid" :label="cls.cname" :value="cls.cid" />
						</el-select>
					</el-form-item>
				</el-col>
			</el-row>

			<el-row :gutter="20">
				<el-col :span="12">
					<el-form-item label="性别" prop="gender">
						<el-radio-group v-model="formData.gender">
							<el-radio label="男" />
							<el-radio label="女" />
						</el-radio-group>
					</el-form-item>
				</el-col>
				<el-col :span="12">
					<el-form-item label="出生日期" prop="birth_date">
						<el-date-picker v-model="formData.birth_date" type="date" placeholder="选择出生日期"
							format="YYYY-MM-DD" value-format="YYYY-MM-DD" />
					</el-form-item>
				</el-col>
			</el-row>
			<el-row :gutter="20">
				<el-col :span="24">
					<el-form-item label="家庭住址" prop="address">
						<el-input v-model="formData.address" placeholder="请输入家庭住址" />
					</el-form-item>
				</el-col>
			</el-row>
			<el-row :gutter="20">
				<el-col :span="12">
					<el-form-item label="家长姓名" prop="parent_name">
						<el-input v-model="formData.parent_name" placeholder="请输入家长姓名" />
					</el-form-item>
				</el-col>
				<el-col :span="12">
					<el-form-item label="家长联系方式" prop="parent_contact">
						<el-input v-model="formData.parent_contact" placeholder="请输入家长联系方式" />
					</el-form-item>
				</el-col>
			</el-row>
		</el-form>

		<template #footer>
			<el-button @click="dialogVisible = false">取消</el-button>
			<el-button type="primary" @click="handleSubmit"> 确认 </el-button>
		</template>
	</el-dialog>

	<!-- 删除确认弹窗 -->
	<el-dialog v-model="deleteDialogVisible" title="确认删除" width="30%">
		<p class="delete-message">
			您确定要删除 <span class="highlight">{{ deleteStudentName }}</span> 的信息吗？ 此操作不可撤销。
		</p>
		<template #footer>
			<el-button @click="deleteDialogVisible = false">取消</el-button>
			<el-button type="danger" @click="confirmDelete"> 确认删除 </el-button>
		</template>
	</el-dialog>
</template>

<script setup>
	import { ref, reactive, onMounted, watch } from "vue";
	import { ElMessage } from "element-plus";
	import { Search, Edit, Delete, Plus } from "@element-plus/icons-vue";
	import { getStudentList, addStudent, updateStudent, deleteStudent } from "../api/student";
	import { getClassList } from "../api/class";
	import moment from "moment";

	// 数据声明
	const studentList = ref([]);
	const tableData = ref([]);
	const classList = ref([]);

	// 弹窗相关
	const dialogWidth = ref(600);
	const deleteDialogVisible = ref(false);
	const loading = ref(false);
	const dialogVisible = ref(false);
	const dialogType = ref("edit");

	// 删除需要的变量
	const deleteStudentId = ref("");
	const deleteStudentName = ref("");

	// 表单数据
	const formData = reactive({
		sid: "",
		sname: "",
		cid: "",
		gender: "",
		birth_date: "",
		address: "",
		parent_name: "",
		parent_contact: "",
	});

	// 搜索表单
	const searchForm = reactive({
		sid: "",
		sname: "",
		cid: "",
	});

	// 表单引用
	const formRef = ref(null);

	// 表单验证规则（修复prop不匹配）
	const formRules = reactive({
		sname: [
			{ required: true, message: "请输入姓名", trigger: "blur" },
			{ min: 2, max: 50, message: "姓名长度在 2 到 50 个字符", trigger: "blur" },
		],
		cid: [{ required: true, message: "请选择班级", trigger: "change" }],
		gender: [],
		birth_date: [],
		parent_contact: [
			{ min: 5, max: 20, message: "联系方式长度在 5 到 20 个字符", trigger: "blur" },
		],
	});

	// ✅ 核心：刷新学生列表（从接口重新拉取）
	const refreshStudentList = async () => {
		loading.value = true;
		try {
			studentList.value = await getStudentList();
			tableData.value = [...studentList.value];
		} catch (error) {
			ElMessage.error("数据刷新失败");
			console.error(error);
		} finally {
			loading.value = false;
		}
	};

	// 页面加载
	onMounted(async () => {
		loading.value = true;
		try {
			studentList.value = await getStudentList();
			classList.value = await getClassList();
			tableData.value = [...studentList.value];
		} catch (error) {
			ElMessage.error("数据加载失败");
			console.error(error);
		} finally {
			loading.value = false;
		}
	});

	// 新增学生
	const handleAdd = () => {
		dialogType.value = "add";
		// reactive正确重置方式
		Object.assign(formData, {
			sid: "",
			sname: "",
			cid: "",
			gender: "",
			birth_date: "",
			address: "",
			parent_name: "",
			parent_contact: "",
		});
		dialogVisible.value = true;
	};

	// 关闭弹窗重置校验
	const handleDialogClose = () => {
		dialogVisible.value = false;
		formRef.value?.resetFields();
	};

	// 重置搜索
	const resetSearch = () => {
		searchForm.sid = "";
		searchForm.sname = "";
		searchForm.cid = "";
		filterStudentList();
	};

	// 搜索
	const handleSearch = () => {
		filterStudentList();
	};

	// 编辑
	const handleEdit = (row) => {
		dialogType.value = "edit";
		Object.assign(formData, row);
		dialogVisible.value = true;
	};

	// 删除弹窗
	const handleDelete = (row) => {
		deleteDialogVisible.value = true;
		deleteStudentId.value = row.sid;
		deleteStudentName.value = row.sname;
	};

	// 确认删除
	const confirmDelete = async () => {
		try {
			await deleteStudent(deleteStudentId.value);
			deleteDialogVisible.value = false;
			// ✅ 删除成功刷新数据
			await refreshStudentList();
			ElMessage.success("删除成功");
		} catch (error) {
			ElMessage.error("删除失败");
			console.error(error);
		}
	};

	// 筛选
	const filterStudentList = () => {
		const { sid, sname, cid } = {
			sid: searchForm.sid?.trim() || "",
			sname: searchForm.sname?.trim() || "",
			cid: searchForm.cid || "",
		};

		if (!sid && !sname && !cid) {
			tableData.value = [...studentList.value];
			return;
		}

		tableData.value = studentList.value.filter((item) => {
			const matchSid = sid ? item.sid?.includes(sid) : true;
			const matchName = sname ? item.sname?.toLowerCase().includes(sname.toLowerCase()) : true;
			const matchCid = cid ? item.cid === cid : true;
			return matchSid && matchName && matchCid;
		});
	};

	// 提交新增/编辑
	const handleSubmit = async () => {
		const valid = await formRef.value?.validate();
		if (!valid) return;

		try {
			if (formData.birth_date) {
				formData.birth_date = moment(formData.birth_date).format("YYYY-MM-DD");
			}

			if (dialogType.value === "add") {
				await addStudent(formData);
				ElMessage.success("新增成功");
			} else {
				await updateStudent(formData);
				ElMessage.success("修改成功");
			}

			// ✅ 关闭弹窗并刷新
			dialogVisible.value = false;
			await refreshStudentList();

		} catch (error) {
			ElMessage.error("提交失败");
			console.error(error);
		}
	};

	// 搜索监听
	watch(
		[() => searchForm.sid, () => searchForm.sname, () => searchForm.cid],
		() => filterStudentList(),
		{ deep: true }
	);
</script>


<style scoped lang="scss">
	.student-info-container {
		padding: 20px;
		background: #f5f7fa;
		min-height: calc(100vh - 104px);
	}

	.search-area {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 20px 24px;
		background: #ffffff;
		border-radius: 12px;
		margin-bottom: 20px;
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
		border: 1px solid #e5e7eb;
	}

	.class-select {
		width: 220px;
	}

	.search-btn {
		background: linear-gradient(135deg, #4081ff 0%, #6253e1 100%) !important;
		border: none !important;
		color: #ffffff !important;
		padding: 10px 24px;
		border-radius: 8px;
		font-weight: 500;
		transition: all 0.25s ease;

		&:hover {
			transform: translateY(-1px);
			box-shadow: 0 4px 12px rgba(64, 129, 255, 0.4);
		}
	}

	.reset-btn {
		background: #ffffff !important;
		border: 1px solid #e2e8f0 !important;
		color: #64748b !important;
		padding: 10px 24px;
		border-radius: 8px;
		font-weight: 500;
		transition: all 0.25s ease;

		&:hover {
			background: #f8fafc !important;
			border-color: #cbd5e1 !important;
		}
	}

	.add-btn {
		background: linear-gradient(135deg, #10b981 0%, #059669 100%) !important;
		border: none !important;
		color: #ffffff !important;
		padding: 10px 24px;
		border-radius: 8px;
		font-weight: 500;
		transition: all 0.25s ease;

		&:hover {
			transform: translateY(-1px);
			box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
		}
	}

	.circle-btn {
		border-radius: 50% !important;
		width: 27px;
		height: 27px;
		padding: 0;
		margin-right: 8px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);

		&:hover {
			transform: scale(1.1);
			box-shadow: 0 4px 12px rgba(64, 129, 255, 0.3);
		}
	}

	.table-card {
		box-shadow: 0 6px 24px rgba(0, 0, 0, 0.05);
		border-radius: 16px;
	}

	.el-table {
		background: #ffffff;
		border-radius: 16px;
		margin: 0;
		overflow: hidden;
		box-shadow: 0 6px 24px rgba(0, 0, 0, 0.05);
		--el-table-row-height: 40px;

		&::before {
			height: 0;
		}

		.el-table__header-wrapper {
			background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
		}

		.el-table__header th {
			background: transparent !important;
			color: #334155;
			font-weight: 600;
			border-bottom: 2px solid #e2e8f0;
		}

		.el-table__row {
			transition: all 0.2s ease;
			line-height: 40px;

			&:hover {
				background: rgba(64, 129, 255, 0.04) !important;
			}

			&.current-row {
				background: rgba(64, 129, 255, 0.07) !important;
			}
		}

		.el-table__body tr:last-child td {
			border-bottom: none;
		}
	}

	.el-tag {
		border-radius: 20px;
		padding: 4px 12px;
		font-size: 13px;

		&.el-tag--primary {
			background: linear-gradient(135deg, #4081ff 0%, #60a5fa 100%);
			border: none;
			color: #ffffff;
		}

		&.el-tag--danger {
			background: linear-gradient(135deg, #f87171 0%, #fca5a5 100%);
			border: none;
			color: #ffffff;
		}
	}

	.pagination-container {
		height: 45px;
		line-height: 45px;
		margin-top: 15px;
		display: flex;
		justify-content: flex-end;
	}

	.student-form {
		padding-top: 10px;

		.form-info {
			color: #64748b;
			font-size: 12px;
			padding: 10px 0 0 120px;

			p {
				margin: 5px 0;
			}
		}
	}

	.delete-message {
		color: #64748b;
		line-height: 1.6;

		.highlight {
			color: #f87171;
			font-weight: 600;
		}
	}

	.scrollbar-demo-item {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 50px;
		margin: 10px;
		text-align: center;
		border-radius: 8px;
		background: linear-gradient(135deg, rgba(64, 129, 255, 0.08) 0%, rgba(98, 83, 225, 0.08) 100%);
		color: #4081ff;
	}

	.el-dialog {
		border-radius: 20px;
		overflow: hidden;
	}

	.el-dialog__header {
		background: linear-gradient(135deg, #4081ff 0%, #6253e1 100%);
		padding: 20px 24px;

		.el-dialog__title {
			color: #ffffff;
			font-size: 18px;
			font-weight: 600;
		}

		.el-dialog__close {
			color: rgba(255, 255, 255, 0.8);

			&:hover {
				color: #ffffff;
			}
		}
	}

	.el-form-item__label {
		color: #334155;
		font-weight: 500;
	}

	.el-input__wrapper,
	.el-select__wrapper {
		border-radius: 10px;
		border-color: #e2e8f0;
		transition: all 0.3s ease;

		&:focus-within {
			box-shadow: 0 0 0 3px rgba(64, 129, 255, 0.12);
			border-color: #4081ff;
		}
	}

	.el-button--primary {
		background: linear-gradient(135deg, #4081ff 0%, #6253e1 100%);
		border: none;
		transition: all 0.3s ease;

		&:hover {
			transform: translateY(-1px);
			box-shadow: 0 4px 15px rgba(64, 129, 255, 0.4);
		}
	}

	.el-button--danger {
		background: linear-gradient(135deg, #f87171 0%, #fb923c 100%);
		border: none;
	}

	.el-select-dropdown__item.selected {
		background: rgba(64, 129, 255, 0.1);
		color: #4081ff;
	}

	.el-pagination.is-background .el-pager li:not(.disabled).active {
		background: linear-gradient(135deg, #4081ff 0%, #6253e1 100%);
		border-color: transparent;
	}
</style>
