<template>
    <el-header class="header-container">
        <div class="title">学生管理系统</div>
    </el-header>
</template>

<script setup>
    import { onMounted } from 'vue'; // 新增：导入onMounted

    // 新增：组件挂载时获取班级列表
    onMounted(() => {

    });

    // 处理班级切换
    const handleClassChange = (classId) => {

    };
</script>

<style scoped>
    .header-container {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0 20px;
        background-color: #409eff;
        color: white;
        height: 60px;
    }

    .title {
        font-size: 18px;
        font-weight: bold;
    }

    .class-selector {
        cursor: pointer;
    }

    .current-class {
        display: flex;
        align-items: center;
        gap: 5px;
    }

    .icon-arrow {
        font-size: 14px;
    }
</style>