<template>
    <div class="score-management">
        <!-- 操作栏 -->
        <div class="operation-bar">
            <h2>成绩管理</h2>
            <div class="operation-controls">
                <!-- 考试筛选 -->
                <el-select v-model="examFilter" placeholder="选择考试" clearable style="width: 180px; margin-right: 10px"
                    @change="handleFilterChange">
                    <el-option v-for="exam in examList" :key="exam.id" :label="exam.content" :value="exam.id" />
                </el-select>

                <!-- 搜索框 -->
                <el-input v-model="searchKeyword" placeholder="搜索学生姓名/学号" prefix-icon="Search"
                    style="width: 260px; margin-right: 10px" @input="handleSearch" />

                <!-- 新增按钮 -->
                <el-button type="primary" @click="handleAddScore">
                    <el-icon>
                        <Plus />
                    </el-icon>录入成绩
                </el-button>
            </div>
        </div>

        <!-- 统计信息 -->
        <el-card v-if="scoreStore.stats" class="stats-card">
            <el-row :gutter="20">
                <el-col :span="4">
                    <div class="stat-item">平均分: {{ scoreStore.stats.average }}</div>
                </el-col>
                <el-col :span="4">
                    <div class="stat-item">最高分: {{ scoreStore.stats.max }}</div>
                </el-col>
                <el-col :span="4">
                    <div class="stat-item">最低分: {{ scoreStore.stats.min }}</div>
                </el-col>
                <el-col :span="4">
                    <div class="stat-item">及格率: {{ scoreStore.stats.passRate }}%</div>
                </el-col>
                <el-col :span="4">
                    <div class="stat-item">优秀率: {{ scoreStore.stats.excellentRate }}%</div>
                </el-col>
            </el-row>
        </el-card>

        <!-- 成绩表格 -->
        <el-table :data="scoreStore.scoreList" border style="width: 100%; margin-top: 15px"
            v-loading="scoreStore.loading">
            <el-table-column prop="studentNo" label="学号" width="120" />
            <el-table-column prop="studentName" label="学生姓名" width="120" />
            <el-table-column prop="examContent" label="考试名称" width="180" />
            <el-table-column prop="score" label="分数" width="100" />
            <el-table-column prop="rank" label="排名" width="100" />
            <el-table-column prop="remark" label="备注" min-width="200" />
            <el-table-column label="操作" width="180">
                <template #default="scope">
                    <el-button type="text" @click="handleEditScore(scope.row)" size="small">编辑</el-button>
                    <el-button type="text" text-color="#ff4d4f" @click="handleDeleteScore(scope.row.id)"
                        size="small">删除</el-button>
                </template>
            </el-table-column>
        </el-table>

        <!-- 分页 -->
        <el-pagination v-if="scoreStore.total > 0" :current-page="scoreStore.page" :page-size="scoreStore.pageSize"
            :total="scoreStore.total" style="margin-top: 15px; text-align: right" @current-change="handlePageChange"
            @size-change="handleSizeChange" />

        <!-- 新增/编辑对话框 -->
        <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px" @close="resetForm">
            <el-form ref="scoreFormRef" :model="scoreForm" :rules="formRules" label-width="120px">
                <el-form-item label="学生" prop="studentId">
                    <el-select v-model="scoreForm.studentId" placeholder="选择学生">
                        <el-option v-for="student in studentList" :key="student.id" :label="student.name"
                            :value="student.id" />
                    </el-select>
                </el-form-item>
                <el-form-item label="考试" prop="examId">
                    <el-select v-model="scoreForm.examId" placeholder="选择考试">
                        <el-option v-for="exam in examList" :key="exam.id" :label="exam.content" :value="exam.id" />
                    </el-select>
                </el-form-item>
                <el-form-item label="分数" prop="score">
                    <el-input v-model.number="scoreForm.score" type="number" placeholder="输入分数" />
                </el-form-item>
                <el-form-item label="排名" prop="rank">
                    <el-input v-model.number="scoreForm.rank" type="number" placeholder="输入排名" />
                </el-form-item>
                <el-form-item label="备注">
                    <el-input v-model="scoreForm.remark" type="textarea" rows="3" placeholder="输入备注信息" />
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" @click="handleSaveScore">保存</el-button>
            </template>
        </el-dialog>

        <!-- 删除确认框 -->
        <el-dialog v-model="deleteDialogVisible" title="确认删除" width="300px" :show-close="false">
            <p>确定要删除这条成绩记录吗？</p>
            <template #footer>
                <el-button @click="deleteDialogVisible = false">取消</el-button>
                <el-button type="primary" text-color="#fff" background="#ff4d4f" @click="confirmDelete">确认删除</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup>
    import { ref, watch, onMounted, computed } from 'vue';
    import { Plus, Search } from '@element-plus/icons-vue';

    // 筛选与搜索
    const examFilter = ref('');
    const searchKeyword = ref('');

    // 对话框状态
    const dialogVisible = ref(false);
    const deleteDialogVisible = ref(false);
    const dialogTitle = ref('录入成绩');
    const currentScoreId = ref(null);

    // 表单数据
    const scoreForm = ref({
        studentId: '',
        examId: '',
        score: null,
        rank: null,
        remark: ''
    });

    // 表单验证规则
    const formRules = ref({
        studentId: [{ required: true, message: '请选择学生', trigger: 'change' }],
        examId: [{ required: true, message: '请选择考试', trigger: 'change' }],
        score: [{ required: true, message: '请输入分数', trigger: 'blur' }]
    });

    // 下拉列表数据
    const examList = computed(() => examStore.examList);
    const studentList = computed(() => studentStore.studentList);

    // 初始化
    onMounted(() => {
        // 加载当前班级的考试和学生数据
        if (currentClass.value) {
            examStore.fetchExamListByClass(currentClass.value);
            studentStore.fetchStudentList({ classId: currentClass.value });
        }
    });

    // 监听班级变化
    watch(currentClass, (newClassId) => {
        if (newClassId) {
            examStore.fetchExamListByClass(newClassId);
            studentStore.fetchStudentList({ classId: newClassId });
            fetchScoreList();
        }
    }, { immediate: true });

    // 获取成绩列表
    const fetchScoreList = async () => {
        if (!currentClass.value) return;
        await scoreStore.fetchScoreList(currentClass.value, {
            examId: examFilter.value,
            keyword: searchKeyword.value,
            page: scoreStore.page,
            pageSize: scoreStore.pageSize
        });

        // 获取统计数据（如果选择了考试）
        if (examFilter.value) {
            await scoreStore.fetchScoreStats(currentClass.value, examFilter.value);
        } else {
            scoreStore.stats = null;
        }
    };

    // 分页处理
    const handlePageChange = (page) => {
        scoreStore.page = page;
        fetchScoreList();
    };

    const handleSizeChange = (size) => {
        scoreStore.pageSize = size;
        fetchScoreList();
    };

    // 筛选与搜索
    const handleFilterChange = () => {
        scoreStore.page = 1;
        fetchScoreList();
    };

    const handleSearch = () => {
        scoreStore.page = 1;
        fetchScoreList();
    };

    // 新增成绩
    const handleAddScore = () => {
        dialogTitle.value = '录入成绩';
        currentScoreId.value = null;
        resetForm();
        dialogVisible.value = true;
    };

    // 编辑成绩
    const handleEditScore = (row) => {
        dialogTitle.value = '编辑成绩';
        currentScoreId.value = row.id;
        scoreForm.value = { ...row };
        dialogVisible.value = true;
    };

    // 删除成绩
    const handleDeleteScore = (id) => {
        currentScoreId.value = id;
        deleteDialogVisible.value = true;
    };

    const confirmDelete = async () => {
        await scoreStore.deleteScore(currentScoreId.value, currentClass.value);
        deleteDialogVisible.value = false;
    };

    // 保存成绩
    const handleSaveScore = async () => {
        const valid = await scoreFormRef.value.validate();
        if (!valid) return;

        const formData = {
            ...scoreForm.value,
            classId: currentClass.value
        };

        if (currentScoreId.value) {
            await scoreStore.updateScore(formData);
        } else {
            await scoreStore.addScore(formData);
        }
        dialogVisible.value = false;
    };

    // 重置表单
    const resetForm = () => {
        scoreForm.value = {
            studentId: '',
            examId: '',
            score: null,
            rank: null,
            remark: ''
        };
        scoreFormRef.value?.resetFields();
    };

    // 表单引用
    const scoreFormRef = ref(null);
</script>

<style scoped>
    .score-management {
        padding: 20px;
        background-color: #f5f7fa;
        min-height: calc(100vh - 104px);
    }

    .operation-bar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        padding: 20px 24px;
        background: #ffffff;
        border-radius: 12px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
        border: 1px solid #e5e7eb;
    }

    .operation-bar h2 {
        font-size: 18px;
        font-weight: 600;
        color: #1f2937;
        margin: 0;
    }

    .operation-controls {
        display: flex;
        align-items: center;
        gap: 12px;
    }

    .stats-card {
        margin-bottom: 20px;
        padding: 20px;
        background: #ffffff;
        border-radius: 12px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
        border: 1px solid #e5e7eb;
    }

    .stat-item {
        text-align: center;
        padding: 12px 0;
        border-right: 1px solid #e2e8f0;
        transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);

        &:hover {
            background: rgba(64, 129, 255, 0.05);
            transform: translateY(-2px);
        }

        &:last-child {
            border-right: none;
        }

        div:first-child {
            font-size: 13px;
            color: #64748b;
            margin-bottom: 4px;
        }

        div:last-child {
            font-size: 24px;
            font-weight: 700;
            color: #1f2937;
        }
    }
</style>