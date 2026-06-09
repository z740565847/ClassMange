<template>
  <div class="nav-container">
    
    <el-menu class="nav-menu" router :default-active="$route.matched[0]?.path || $route.path">
      <el-menu-item index="/student">
        <el-icon class="menu-icon">
          <User />
        </el-icon>
        <span>学生信息</span>
      </el-menu-item>
      <el-menu-item index="/exam">
        <el-icon class="menu-icon">
          <Document />
        </el-icon>
        <span>考试信息</span>
      </el-menu-item>
      <el-menu-item index="/paper">
        <el-icon class="menu-icon">
          <Notebook />
        </el-icon>
        <span>试卷管理</span>
      </el-menu-item>
      <el-menu-item index="/analysis">
        <el-icon class="menu-icon">
          <ChatDotRound />
        </el-icon>
        <span>成绩分析</span>
      </el-menu-item>
      <el-menu-item index="/comparison">
        <el-icon class="menu-icon">
          <DataLine />
        </el-icon>
        <span>试卷对比分析</span>
      </el-menu-item>
      <el-menu-item index="/class">
        <el-icon class="menu-icon">
          <EditPen />
        </el-icon>
        <span>班级管理</span>
      </el-menu-item>
      <el-menu-item index="/seat">
        <el-icon class="menu-icon">
          <Grid />
        </el-icon>
        <span>排座位</span>
      </el-menu-item>
    </el-menu>
  </div>
</template>

<script setup>
  import { User, Document, ChatDotRound, EditPen, Notebook, DataLine, Grid } from '@element-plus/icons-vue';
</script>

<style scoped>
  .nav-container {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: linear-gradient(180deg, #1e3a5f 0%, #2d3748 100%);
    width: 200px;
    position: relative;
    z-index: 50;
  }

  .nav-header {
    padding: 20px 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    margin-bottom: 10px;
  }

  .nav-logo {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  .logo-icon {
    font-size: 28px;
    color: #4081ff;
  }

  .logo-text {
    font-size: 18px;
    font-weight: 600;
    color: #ffffff;
  }

  .nav-menu {
    border-right: none;
    background: transparent;
    flex: 1;
    padding: 0 10px;
    margin-top: 10px;
  }

  .menu-icon {
    font-size: 18px;
    color: #a0aec0;
  }

  :deep(.el-menu-item) {
    color: #a0aec0;
    height: 48px;
    line-height: 48px;
    margin-bottom: 4px;
    border-radius: 8px;
    transition: all 0.3s ease;

    &:hover {
      background: rgba(64, 129, 255, 0.15) !important;
      color: #ffffff;
    }

    &.is-active {
      background: linear-gradient(135deg, rgba(64, 129, 255, 0.3) 0%, rgba(98, 83, 225, 0.3) 100%) !important;
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(64, 129, 255, 0.2);

      .menu-icon {
        color: #4081ff;
      }
    }
  }

  :deep(.el-menu-item span) {
    font-size: 14px;
  }

  :deep(.el-menu-item-icon) {
    margin-right: 12px;
  }
</style>