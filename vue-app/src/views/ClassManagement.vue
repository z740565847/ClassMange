<template>
    <div class="class-management">
        <div class="operation-bar">
            <h2>班级管理</h2>
            <el-button type="primary" @click="handleAddClass">
                <el-icon>
                    <Plus />
                </el-icon>新增班级
            </el-button>
        </div>

        <!-- 班级列表表格 -->
        <el-table :data="classList" border style="width: 100%; margin-top: 15px" v-loading="loading">
            <el-table-column prop="cid" label="班级ID" />
            <el-table-column prop="cname" label="班级名称" />
            <el-table-column label="操作" width="180">
                <template #default="scope">
                    <el-button type="text" @click="handleEditClass(scope.row)" size="small">编辑</el-button>
                    <el-button type="text" text-color="#ff4d4f" @click="handleDeleteClass(scope.row.cid)"
                        size="small">删除</el-button>
                </template>
            </el-table-column>
        </el-table>

        <!-- 新增/编辑班级对话框 -->
        <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px" @close="resetForm">
            <el-form ref="classFormRef" :model="classForm" :rules="formRules" label-width="120px">
                <el-form-item label="班级ID" prop="cid">
                    <el-input v-model="classForm.cid" placeholder="例如：c2505" :disabled="isEditMode" />
                </el-form-item>
                <el-form-item label="班级名称" prop="cname">
                    <el-input v-model="classForm.cname" placeholder="例如：2025级5班" />
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" @click="handleSaveClass">保存</el-button>
            </template>
        </el-dialog>

        <!-- 删除确认框 -->
        <el-dialog v-model="deleteDialogVisible" title="确认删除" width="300px" :show-close="false">
            <p>确定要删除该班级吗？删除后相关数据可能受影响</p>
            <template #footer>
                <el-button @click="deleteDialogVisible = false">取消</el-button>
                <el-button type="primary" text-color="#fff" background="#ff4d4f" @click="confirmDelete">确认删除</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { Plus } from '@element-plus/icons-vue';
import { getClassList, addClass, updateClass, deleteClass } from '../api/class';
import { ElMessage, ElMessageBox } from 'element-plus';

// 响应式数据
const classList = ref([]);
const loading = ref(false);
const dialogVisible = ref(false);
const deleteDialogVisible = ref(false);
const dialogTitle = ref('');
const isEditMode = ref(false);
const currentClassId = ref(null);
const classFormRef = ref(null);

// 表单数据
const classForm = ref({
    cid: '',
    cname: ''
});

// 表单验证规则
const formRules = ref({
    cid: [{ required: true, message: '请输入班级ID', trigger: 'blur' },
          { pattern: /^c\d+$/, message: '班级ID格式错误，必须以c开头后跟数字（如：c2505）', trigger: 'blur' }],
    cname: [{ required: true, message: '请输入班级名称', trigger: 'blur' }]
});

// 获取班级列表
const fetchClassList = async () => {
    loading.value = true;
    try {
        classList.value = await getClassList();
    } catch (error) {
        console.error('获取班级列表失败:', error);
        ElMessage.error('获取班级列表失败');
    } finally {
        loading.value = false;
    }
};

// 新增班级
const handleAddClass = () => {
    dialogTitle.value = '新增班级';
    isEditMode.value = false;
    currentClassId.value = null;
    resetForm();
    dialogVisible.value = true;
};

// 编辑班级
const handleEditClass = (row) => {
    dialogTitle.value = '编辑班级';
    isEditMode.value = true;
    currentClassId.value = row.cid;
    classForm.value = { ...row };
    dialogVisible.value = true;
};

// 删除相关
const handleDeleteClass = (cid) => {
    currentClassId.value = cid;
    deleteDialogVisible.value = true;
};

const confirmDelete = async () => {
    try {
        await deleteClass(currentClassId.value);
        classList.value = classList.value.filter(item => item.cid !== currentClassId.value);
        ElMessage.success('删除成功');
    } catch (error) {
        console.error('删除班级失败:', error);
        ElMessage.error('删除失败');
    } finally {
        deleteDialogVisible.value = false;
    }
};

// 保存班级信息
const handleSaveClass = async () => {
    const valid = await classFormRef.value.validate();
    if (!valid) return;

    try {
        if (isEditMode.value) {
            // 编辑
            await updateClass(classForm.value);
            const index = classList.value.findIndex(item => item.cid === currentClassId.value);
            if (index !== -1) {
                classList.value[index] = { ...classForm.value };
            }
            ElMessage.success('修改成功');
        } else {
            // 新增
            const result = await addClass(classForm.value);
            classList.value.unshift(result);
            ElMessage.success('新增成功');
        }
        dialogVisible.value = false;
    } catch (error) {
        console.error('保存班级失败:', error);
        ElMessage.error('保存失败');
    }
};

// 重置表单
const resetForm = () => {
    classForm.value = { cid: '', cname: '' };
    classFormRef.value?.resetFields();
};

// 页面挂载时获取班级列表
onMounted(() => {
    fetchClassList();
});
</script>

<style scoped>
.class-management {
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
</style>