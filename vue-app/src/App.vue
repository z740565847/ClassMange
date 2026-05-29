<template>
	<el-container class="full-container">
		<!-- 侧边栏：固定不动 -->
		<el-aside class="aside"><NavMenu /></el-aside>

		<!-- 主内容区：固定大小，内容超出滚动 -->
		<el-main class="main">
			<div class="main-content">
				<router-view />
			</div>
		</el-main>
	</el-container>
</template>

<script setup lang="js">
import NavMenu from "./components/NavMenu.vue";
</script>

<style lang="scss" scoped>
.full-container {
	width: 100vw;
	height: 100vh;
	overflow: hidden;
	display: flex;
	background: #f5f7fa;

	.aside {
		width: 200px;
		height: 100%;
		flex-shrink: 0;
		position: relative;
		z-index: 50;
	}

	.main {
		flex: 1;
		height: 100%;
		background: #f5f7fa;
		overflow: hidden;

		.main-content {
			width: 100%;
			height: 100%;
			overflow: auto;
			padding: 20px;
			box-sizing: border-box;
		}
	}
}

:deep(.el-header),
:deep(.el-aside),
:deep(.el-main) {
	padding: 0;
	margin: 0;
	border: none;
}

:deep(.el-card) {
	border-radius: 12px;
	box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
	border: none;
	overflow: hidden;
}

:deep(.el-button--primary) {
	background: linear-gradient(135deg, #4081ff 0%, #6253e1 100%);
	border: none;
	border-radius: 8px;
	padding: 8px 20px;
	font-weight: 500;
	transition: all 0.3s ease;

	&:hover {
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(64, 129, 255, 0.4);
	}
}

:deep(.el-button--default) {
	border-radius: 8px;
	padding: 8px 20px;
	font-weight: 500;
}

:deep(.el-input__wrapper),
:deep(.el-select__wrapper) {
	border-radius: 8px;
	transition: all 0.3s ease;

	&:focus-within {
		box-shadow: 0 0 0 2px rgba(64, 129, 255, 0.1);
	}
}

:deep(.el-table) {
	border-radius: 12px;
	overflow: hidden;
	box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
	border: 1px solid #e5e7eb;
}

:deep(.el-table th) {
	background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
	font-weight: 600;
	color: #374151;
	border-bottom: 2px solid #e2e8f0;
}

:deep(.el-table td) {
	border-bottom: 1px solid #f1f5f9;
}

:deep(.el-table tr:hover) {
	background: rgba(64, 129, 255, 0.05);
}

:deep(.el-table__row) {
	transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

:deep(.el-table__row:hover) {
	transform: scale(1.002);
}

:deep(.el-table__body tr:last-child td) {
	border-bottom: none;
}

:deep(.el-dialog) {
	border-radius: 16px;
	overflow: hidden;
}

:deep(.el-dialog__header) {
	padding: 16px 20px;
}

:deep(.el-dialog__title) {
	font-size: 16px;
	font-weight: 600;
	color: #1f2937;
}
</style>
