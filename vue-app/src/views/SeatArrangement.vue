<template>
  <div class="seat-arrangement">
    <!-- 统一工具栏：标题 + 班级选择 + 操作按钮 + 配置 -->
    <div class="toolbar">
      <div class="toolbar-left">
        <h2>智能排座位</h2>
        <el-select v-model="selectedClass" placeholder="选择班级" clearable style="width: 160px;">
          <el-option v-for="cls in classList" :key="cls.cid" :label="cls.cname" :value="cls.cid" />
        </el-select>
      </div>
      <div class="toolbar-center" v-if="selectedClass">
        <!-- 布局配置（未生成布局时显示） -->
        <template v-if="!layoutGenerated">
          <div class="config-group">
            <span class="config-label">行列</span>
            <el-input-number v-model="config.rows" :min="3" :max="12" :controls="false" style="width: 50px;" />
            <span class="config-sep">×</span>
            <el-input-number v-model="config.cols" :min="3" :max="12" :controls="false" style="width: 50px;" />
          </div>
          <el-divider direction="vertical" />
          <div class="config-group">
            <span class="config-label">讲台空行</span>
            <el-input-number v-model="config.keepFrontEmpty" :min="0" :max="3" :controls="false" style="width: 50px;" />
          </div>
          <el-divider direction="vertical" />
          <div class="config-group aisle-group">
            <span class="config-label">走道</span>
            <div class="aisle-tags">
              <el-tag
                v-for="col in availableAisleCols"
                :key="col"
                :type="config.aisleCols.includes(col) ? 'primary' : 'info'"
                effect="plain"
                class="aisle-tag"
                @click="toggleAisle(col)"
              >
                第{{ col }}列后
              </el-tag>
            </div>
          </div>
        </template>
        <!-- 填充配置（已生成布局时显示） -->
        <template v-else>
          <div class="config-group">
            <span class="config-label">填充策略</span>
            <el-select v-model="config.strategy" placeholder="选择策略" style="width: 140px;">
              <el-option label="随机排列" value="random" />
              <el-option label="成绩从低到高" value="score_asc" />
              <el-option label="成绩从高到低" value="score_desc" />
              <el-option label="按性别分组" value="gender" />
              <el-option label="男女穿插" value="interleave_gender" />
            </el-select>
          </div>
          <el-divider direction="vertical" />
          <div class="config-group">
            <span class="layout-info">{{ config.rows }}行 × {{ config.cols }}列</span>
            <span v-if="config.aisleCols.length" class="layout-info">走道: {{ config.aisleCols.map(c => '第'+c+'列后').join('、') }}</span>
          </div>
          <el-divider direction="vertical" />
          <el-button type="primary" plain size="small" @click="handleRegenerateLayout">
            <el-icon><Refresh /></el-icon>重新布局
          </el-button>
        </template>
      </div>
      <div class="toolbar-right" v-if="selectedClass">
        <el-button v-if="layoutGenerated" type="primary" @click="handleFill" :disabled="!selectedClass || !hasEmptySeats" :icon="UserFilled">
          填充学生
        </el-button>
        <el-button v-else type="primary" @click="handleGenerateLayout" :icon="Grid">
          生成布局
        </el-button>
        <el-button type="success" @click="handleSave" :disabled="!seats.length" :icon="Check">
          保存
        </el-button>
        <el-button @click="handleExport" :disabled="!seats.length" :icon="Download">
          导出
        </el-button>
        <el-button type="danger" @click="handleClear" :disabled="!seats.length" :icon="Delete">
          清空
        </el-button>
      </div>
    </div>

    <!-- 主内容区域：左右布局 -->
    <div class="main-content" v-if="selectedClass">
      <!-- 左侧：学生列表 -->
      <div class="student-panel">
        <div class="panel-header">
          <h3>学生列表</h3>
          <span class="panel-count">{{ allStudents.length }}人</span>
        </div>
        <div class="student-list" v-if="allStudents.length > 0">
          <div v-for="student in allStudents" :key="student.sid" class="student-item"
            :class="{
              'assigned': isAssigned(student.sid),
              'male': student.gender === '男',
              'female': student.gender === '女'
            }" 
            :draggable="!isAssigned(student.sid)"
            @dragstart="handleStudentDragStart($event, student)">
            <div class="student-info">
              <span class="student-name">{{ student.sname }}<{{ student.score || 0 }}></span>
            </div>
            <el-icon v-if="isAssigned(student.sid)" class="assigned-icon"><Check /></el-icon>
          </div>
        </div>
        <div v-else class="empty-students">
          <el-icon :size="32" color="#dcdfe6"><User /></el-icon>
          <p>暂无学生数据</p>
        </div>
      </div>

      <!-- 右侧：座位表区域 -->
      <div class="right-panel">
        <!-- 座位表 -->
        <div class="seat-container" v-loading="loading">
          <div v-if="seats.length === 0" class="empty-state">
            <el-icon :size="64" color="#dcdfe6">
              <Grid />
            </el-icon>
            <p>请先生成座位布局</p>
          </div>

          <div v-else ref="seatGridRef" class="seat-grid">
            <!-- 讲台 -->
            <div class="podium">讲 台</div>

            <!-- 座位表格 -->
            <div class="seat-table-wrapper">
              <div class="seat-table" :style="gridStyle">
                <template v-for="seat in displaySeats" :key="seat.key">
                  <div v-if="seat.isAisle" class="aisle-gap"></div>
                  <div v-else class="seat-cell" :class="{
                    'empty': seat.empty,
                    'male': seat.gender === '男',
                    'female': seat.gender === '女',
                    'dragging': draggedSeat && draggedSeat.row === seat.row && draggedSeat.col === seat.col,
                    'drag-over': dragOverSeat && dragOverSeat.row === seat.row && dragOverSeat.col === seat.col
                  }" draggable="true" @dragstart="handleDragStart($event, seat)"
                    @dragover="handleDragOver($event, seat)" @drop="handleDrop($event, seat)"
                    @dragend="handleDragEnd">
                    <template v-if="!seat.empty">
                      <div class="seat-name">{{ seat.sname }}</div>
                    </template>
                    <template v-else>
                      <div class="seat-empty">+</div>
                    </template>
                  </div>
                </template>
              </div>
            </div>


          </div>
        </div>
      </div>
    </div>

    <!-- 未选择班级时的提示 -->
    <div v-if="!selectedClass" class="no-class-tip">
      <el-icon :size="64" color="#dcdfe6"><School /></el-icon>
      <p>请选择班级开始排座位</p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { Refresh, Check, Download, Delete, Grid, UserFilled, User, School } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import html2canvas from 'html2canvas';
import { getSeatArrangement, generateSeats, saveSeats, deleteSeats } from '../api/seat';
import { getClassList } from '../api/class';
import { getStudentListByCid } from '../api/student';
import { getScoreList } from '../api/grades';

// 数据
const classList = ref([]);
const selectedClass = ref('');
const seats = ref([]);
const allStudents = ref([]);
const loading = ref(false);
const layoutGenerated = ref(false);

// 拖拽相关
const draggedSeat = ref(null);
const dragOverSeat = ref(null);
const draggedStudent = ref(null);
const seatGridRef = ref(null);

// 配置
const config = reactive({
  rows: 6,
  cols: 7,
  strategy: 'random',
  keepFrontEmpty: 0,
  aisleCols: []
});

// 计算属性
const selectedClassName = computed(() => {
  const cls = classList.value.find(c => c.cid === selectedClass.value);
  return cls ? cls.cname : '';
});

// 可用的走道列选项
const availableAisleCols = computed(() => {
  const cols = [];
  for (let i = 1; i < config.cols; i++) {
    cols.push(i);
  }
  return cols;
});

// 是否有空座位
const hasEmptySeats = computed(() => {
  return seats.value.some(s => s.empty);
});

// 计算网格列数（包含走道）
const totalGridCols = computed(() => {
  return config.cols + config.aisleCols.length;
});

const gridStyle = computed(() => ({
  gridTemplateColumns: `repeat(${totalGridCols.value}, 1fr)`,
  gridTemplateRows: `repeat(${config.rows}, 1fr)`
}));

// 带走道的座位数据
const displaySeats = computed(() => {
  if (!seats.value.length) return [];

  const result = [];
  // 去重并排序走道列，防止重复走道导致渲染异常
  const sortedAisles = [...new Set(config.aisleCols)].sort((a, b) => a - b);

  for (let row = 1; row <= config.rows; row++) {
    for (let col = 1; col <= config.cols; col++) {
      // 检查当前列前是否需要插入走道（每个走道只插入一次）
      for (const aisleCol of sortedAisles) {
        if (col === aisleCol + 1) {
          result.push({ isAisle: true, key: `aisle-${row}-${aisleCol}` });
          break;
        }
      }

      const seat = seats.value.find(s => s.row === row && s.col === col);
      if (seat) {
        result.push({ ...seat, key: `${seat.row}-${seat.col}` });
      }
    }
  }

  return result;
});

// 判断学生是否已分配座位
const isAssigned = (sid) => {
  return seats.value.some(s => s.sid === sid);
};

// 切换走道
const toggleAisle = (col) => {
  const index = config.aisleCols.indexOf(col);
  if (index > -1) {
    config.aisleCols.splice(index, 1);
  } else {
    config.aisleCols.push(col);
  }
};

// 获取班级列表
const fetchClassList = async () => {
  try {
    classList.value = await getClassList();
  } catch (error) {
    ElMessage.error('获取班级列表失败');
  }
};

// 获取学生列表
const fetchStudents = async () => {
  if (!selectedClass.value) return;
  try {
    const students = await getStudentListByCid(selectedClass.value);
    // 去重：防止后端返回重复学生数据
    const uniqueStudents = [];
    const seenSids = new Set();
    for (const s of students || []) {
      if (!seenSids.has(s.sid)) {
        seenSids.add(s.sid);
        uniqueStudents.push(s);
      }
    }
    // 获取学生成绩信息
    const studentsWithScores = await getStudentsWithScores(uniqueStudents);
    allStudents.value = studentsWithScores;
  } catch (error) {
    ElMessage.error('获取学生列表失败');
  }
};

// 获取学生成绩信息
const getStudentsWithScores = async (students) => {
  if (!students || students.length === 0) return [];
  try {
    const allGrades = await getScoreList();
    const studentSids = students.map(s => s.sid);
    const grades = allGrades.filter(g => studentSids.includes(g.sid));
    
    // 计算每个学生的平均成绩（过滤掉 score 为 null 的记录）
    const studentScores = {};
    grades.forEach(g => {
      if (g.score === null || g.score === undefined || g.score === '') return;
      if (!studentScores[g.sid]) {
        studentScores[g.sid] = { total: 0, count: 0 };
      }
      studentScores[g.sid].total += parseFloat(g.score);
      studentScores[g.sid].count += 1;
    });
    
    return students.map(student => {
      const scoreInfo = studentScores[student.sid];
      const avgScore = scoreInfo ? (scoreInfo.total / scoreInfo.count).toFixed(1) : 0;
      return {
        ...student,
        score: parseFloat(avgScore)
      };
    });
  } catch (error) {
    console.log('获取成绩失败，使用基础信息:', error.message);
    return students.map(student => ({
      ...student,
      score: 0
    }));
  }
};

// 获取已保存的座位安排
const fetchSavedSeats = async () => {
  if (!selectedClass.value) return;
  try {
    loading.value = true;
    const result = await getSeatArrangement(selectedClass.value);
    // 兼容新旧接口：新接口返回 { seats, config }，旧接口返回数组
    const savedSeats = result.seats || result;
    const savedConfig = result.config || null;

    if (savedSeats && savedSeats.length > 0) {
      seats.value = savedSeats.map(s => ({
        row: s.row,
        col: s.col,
        sid: s.sid,
        sname: s.sname,
        gender: s.gender,
        score: s.score,
        empty: !s.sid
      }));
      const maxRow = Math.max(...savedSeats.map(s => s.row));
      const maxCol = Math.max(...savedSeats.map(s => s.col));
      config.rows = maxRow;
      config.cols = maxCol;

      // 恢复布局配置（aisleCols等）
      if (savedConfig) {
        if (savedConfig.aisleCols && Array.isArray(savedConfig.aisleCols)) {
          config.aisleCols = savedConfig.aisleCols;
        }
        if (savedConfig.strategy) {
          config.strategy = savedConfig.strategy;
        }
        if (savedConfig.keepFrontEmpty !== undefined) {
          config.keepFrontEmpty = savedConfig.keepFrontEmpty;
        }
      }

      layoutGenerated.value = true;

      // 用 allStudents 中的成绩数据补充座位中的 score
      if (allStudents.value.length > 0) {
        const studentScoreMap = {};
        allStudents.value.forEach(s => {
          if (s.sid && s.score !== undefined && s.score !== null) {
            studentScoreMap[s.sid] = s.score;
          }
        });
        seats.value = seats.value.map(seat => {
          if (seat.sid && studentScoreMap[seat.sid]) {
            return { ...seat, score: studentScoreMap[seat.sid] };
          }
          return seat;
        });
      }
    }
  } catch (error) {
    console.log('没有已保存的座位安排');
  } finally {
    loading.value = false;
  }
};

// 生成空座位布局
const handleGenerateLayout = () => {
  if (!selectedClass.value) {
    ElMessage.warning('请先选择班级');
    return;
  }

  const newSeats = [];

  for (let row = 1; row <= config.rows; row++) {
    for (let col = 1; col <= config.cols; col++) {
      if (row <= config.keepFrontEmpty) {
        newSeats.push({
          row,
          col,
          sid: null,
          sname: null,
          gender: null,
          score: null,
          empty: true
        });
        continue;
      }

      newSeats.push({
        row,
        col,
        sid: null,
        sname: null,
        gender: null,
        score: null,
        empty: true
      });
    }
  }

  seats.value = newSeats;
  layoutGenerated.value = true;
  ElMessage.success('座位布局生成成功，请点击"填充学生"');
};

// 重新生成布局
const handleRegenerateLayout = () => {
  layoutGenerated.value = false;
  seats.value = [];
};

// 填充学生
const handleFill = async () => {
  if (!selectedClass.value) {
    ElMessage.warning('请先选择班级');
    return;
  }

  try {
    loading.value = true;
    const result = await generateSeats(selectedClass.value, {
      rows: config.rows,
      cols: config.cols,
      strategy: config.strategy,
      keepFrontEmpty: config.keepFrontEmpty
    });

    // 创建新的座位数组，完全重新生成，避免任何历史数据污染
    const filledSeats = [];
    const assignedSids = new Set();
    
    for (let row = 1; row <= config.rows; row++) {
      for (let col = 1; col <= config.cols; col++) {
        // 前排留空
        if (row <= config.keepFrontEmpty) {
          filledSeats.push({
            row,
            col,
            sid: null,
            sname: null,
            gender: null,
            score: null,
            empty: true
          });
          continue;
        }

        // 从后端结果中查找该位置的学生
        const r = result.find(item => item.row === row && item.col === col && !item.empty);
        const sid = r && r.sid ? String(r.sid) : null;
        
        if (sid && !assignedSids.has(sid)) {
          assignedSids.add(sid);
          filledSeats.push({
            row,
            col,
            sid: r.sid,
            sname: r.sname,
            gender: r.gender,
            score: r.score,
            empty: false
          });
        } else {
          filledSeats.push({
            row,
            col,
            sid: null,
            sname: null,
            gender: null,
            score: null,
            empty: true
          });
        }
      }
    }

    seats.value = filledSeats;
    ElMessage.success('学生填充成功');
  } catch (error) {
    ElMessage.error(error.message || '填充学生失败');
  } finally {
    loading.value = false;
  }
};

// 保存座位
const handleSave = async () => {
  if (!selectedClass.value || !seats.value.length) return;

  try {
    const layoutConfig = {
      rows: config.rows,
      cols: config.cols,
      strategy: config.strategy,
      keepFrontEmpty: config.keepFrontEmpty,
      aisleCols: config.aisleCols
    };
    await saveSeats(selectedClass.value, seats.value, layoutConfig);
    ElMessage.success('座位安排保存成功');
  } catch (error) {
    ElMessage.error('保存失败');
  }
};

// 清空座位
const handleClear = async () => {
  try {
    await ElMessageBox.confirm('确定要清空当前座位安排吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });

    if (selectedClass.value) {
      await deleteSeats(selectedClass.value);
    }
    seats.value = [];
    layoutGenerated.value = false;
    ElMessage.success('已清空');
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('清空失败');
    }
  }
};

// 导出座位表
const handleExport = async () => {
  if (!seats.value.length) return;

  const className = classList.value.find(c => c.cid === selectedClass.value)?.cname || '';

  if (!seatGridRef.value) {
    ElMessage.warning('座位区域未准备好');
    return;
  }

  try {
    ElMessage.info('正在生成图片...');
    const canvas = await html2canvas(seatGridRef.value, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
      logging: false
    });

    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `${className}_座位表.png`;
    link.click();

    ElMessage.success('图片导出成功');
  } catch (error) {
    console.error('导出图片失败:', error);
    ElMessage.error('导出图片失败');
  }
};

// 拖拽处理
const handleDragStart = (event, seat) => {
  if (seat.empty) {
    event.preventDefault();
    return;
  }
  draggedSeat.value = seat;
  event.dataTransfer.effectAllowed = 'move';
};

const handleDragOver = (event, seat) => {
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
  dragOverSeat.value = seat;
};

// 清空座位数据
const clearSeat = (seat) => {
  seat.sid = null;
  seat.sname = null;
  seat.gender = null;
  seat.score = null;
  seat.empty = true;
};

// 复制学生数据到座位
const assignStudentToSeat = (seat, student) => {
  seat.sid = student.sid;
  seat.sname = student.sname;
  seat.gender = student.gender;
  seat.score = student.score || 0;
  seat.empty = false;
};

const handleDrop = (event, targetSeat) => {
  event.preventDefault();

  // 获取目标座位在 seats 数组中的实际引用
  const target = seats.value.find(s => s.row === targetSeat.row && s.col === targetSeat.col);
  if (!target) {
    dragOverSeat.value = null;
    draggedStudent.value = null;
    draggedSeat.value = null;
    return;
  }

  if (draggedStudent.value) {
    // ===== 场景1：从学生列表拖拽到座位 =====

    // 防止一个学生被分配到多个座位
    const alreadyAssigned = seats.value.some(s => s.sid === draggedStudent.value.sid && !s.empty);
    if (alreadyAssigned) {
      ElMessage.warning(`学生 "${draggedStudent.value.sname}" 已经有一个座位了`);
      draggedStudent.value = null;
      dragOverSeat.value = null;
      return;
    }

    if (!target.empty) {
      // 目标座位已有学生：阻止放置
      ElMessage.warning(`该座位已有学生 "${target.sname}"，无法放置`);
      draggedStudent.value = null;
      dragOverSeat.value = null;
      return;
    }

    // 目标座位为空：放置学生
    assignStudentToSeat(target, draggedStudent.value);
    draggedStudent.value = null;

  } else if (draggedSeat.value) {
    // ===== 场景2：从座位拖拽到座位 =====

    if (draggedSeat.value.row === target.row && draggedSeat.value.col === target.col) {
      dragOverSeat.value = null;
      draggedSeat.value = null;
      return;
    }

    const source = seats.value.find(s => s.row === draggedSeat.value.row && s.col === draggedSeat.value.col);
    if (!source) {
      dragOverSeat.value = null;
      draggedSeat.value = null;
      return;
    }

    if (target.empty) {
      // 目标为空：移动学生
      assignStudentToSeat(target, source);
      clearSeat(source);
    } else {
      // 目标已有学生：交换两个学生
      const tempSid = source.sid;
      const tempSname = source.sname;
      const tempGender = source.gender;
      const tempScore = source.score;
      const tempEmpty = source.empty;

      source.sid = target.sid;
      source.sname = target.sname;
      source.gender = target.gender;
      source.score = target.score;
      source.empty = target.empty;

      target.sid = tempSid;
      target.sname = tempSname;
      target.gender = tempGender;
      target.score = tempScore;
      target.empty = tempEmpty;
    }
  }

  dragOverSeat.value = null;
  draggedSeat.value = null;
};

const handleDragEnd = () => {
  draggedSeat.value = null;
  dragOverSeat.value = null;
  draggedStudent.value = null;
};

const handleStudentDragStart = (event, student) => {
  // 已分配的学生不允许拖拽
  if (isAssigned(student.sid)) {
    event.preventDefault();
    return;
  }
  draggedStudent.value = student;
  event.dataTransfer.effectAllowed = 'move';
};

watch(selectedClass, async () => {
  if (selectedClass.value) {
    await fetchStudents();
    await fetchSavedSeats();
  } else {
    seats.value = [];
    allStudents.value = [];
    layoutGenerated.value = false;
  }
});

onMounted(() => {
  fetchClassList();
});
</script>

<style scoped lang="scss">
.seat-arrangement {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 104px);
  overflow-x: hidden;
}

/* 统一工具栏 */
.toolbar {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
  padding: 12px 20px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  border: 1px solid #e5e7eb;
  flex-wrap: wrap;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.toolbar-left h2 {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  white-space: nowrap;
}

.toolbar-center {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  flex-wrap: wrap;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

/* 主内容区域 - 左右布局 */
.main-content {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  overflow: hidden;
}

/* 左侧学生面板 */
.student-panel {
  width: 240px;
  min-width: 240px;
  max-height: calc(100vh - 220px);
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  border: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.student-panel .panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e5e7eb;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
}

.student-panel .panel-header h3 {
  margin: 0;
  font-size: 15px;
  color: #1f2937;
  font-weight: 600;
}

.panel-count {
  font-size: 12px;
  color: #6b7280;
  background: #e5e7eb;
  padding: 2px 8px;
  border-radius: 10px;
}

.student-list {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.student-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  margin-bottom: 8px;
  border-radius: 8px;
  cursor: move;
  transition: all 0.2s ease;
  border: 1px solid transparent;
  background: #ffffff;
}

.student-item:hover {
  transform: translateX(2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.student-item.male {
  background: linear-gradient(135deg, #eff6ff 0%, #f0f9ff 100%);
  border: 2px solid #3b82f6;
}

.student-item.female {
  background: linear-gradient(135deg, #fdf2f8 0%, #fdf4ff 100%);
  border: 2px solid #ef4444;
}

.student-item.assigned {
  opacity: 0.6;
  background: #f3f4f6;
}

.student-item.assigned.male {
  border: 2px solid #3b82f6;
}

.student-item.assigned.female {
  border: 2px solid #ef4444;
}

.student-item.assigned .student-name {
  text-decoration: line-through;
  color: #9ca3af;
}

.student-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.student-name {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.assigned-icon {
  color: #10b981;
  font-size: 16px;
}

.empty-students {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: #9ca3af;
}

.empty-students p {
  margin-top: 8px;
  font-size: 13px;
}

/* 右侧面板 */
.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 座位容器 */
.seat-container {
  flex: 1;
  background: #ffffff;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  border: 1px solid #e5e7eb;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  min-height: 400px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #909399;
}

.empty-state p {
  margin-top: 16px;
  font-size: 14px;
}

.no-class-tip {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  border: 1px solid #e5e7eb;
  color: #909399;
}

.no-class-tip p {
  margin-top: 16px;
  font-size: 14px;
}

/* 座位网格 */
.seat-grid {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  padding-top: 20px;
}

/* 讲台 */
.podium {
  width: 280px;
  height: 48px;
  background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  margin-bottom: 24px;
  font-weight: 600;
  font-size: 18px;
  letter-spacing: 10px;
  box-shadow: 0 8px 20px rgba(124, 58, 237, 0.3);
}

/* 座位表格 */
.seat-table-wrapper {
  background: #f8fafc;
  border-radius: 16px;
  padding: 24px;
  border: 1px solid #e2e8f0;
  overflow-x: auto;
  max-width: 100%;
}

.seat-table {
  display: grid;
  gap: 12px;
}

/* 座位卡片 */
.seat-cell {
  width: 100%;
  min-width: 90px;
  max-width: 120px;
  height: 45px;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: move;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  border: 2px solid transparent;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.seat-cell:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.seat-cell.empty {
  background: #f1f5f9;
  border: 2px dashed #cbd5e1;
  cursor: default;
}

.seat-cell.empty:hover {
  transform: none;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.seat-cell.male {
  background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
  border-color: #93c5fd;
}

.seat-cell.female {
  background: linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%);
  border-color: #f9a8d4;
}

.seat-cell.dragging {
  opacity: 0.4;
  transform: scale(1.05);
}

.seat-cell.drag-over {
  border-color: #3b82f6;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15);
}

/* 姓名 */
.seat-name {
  font-weight: 600;
  font-size: 14px;
  color: #1f2937;
  margin-bottom: 3px;
}

/* 分数 */
.seat-score {
  font-size: 11px;
  color: #6b7280;
  background: rgba(0, 0, 0, 0.04);
  padding: 2px 6px;
  border-radius: 10px;
}

/* 空座位 */
.seat-empty {
  color: #cbd5e1;
  font-size: 18px;
  font-weight: 300;
}

/* 走道 - 仅保留间距 */
.aisle-gap {
  width: 4px;
}

.config-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.config-label {
  font-size: 13px;
  color: #6b7280;
  font-weight: 500;
}

.config-sep {
  font-size: 14px;
  color: #9ca3af;
}

.layout-info {
  font-size: 13px;
  color: #374151;
  font-weight: 500;
  background: rgba(255, 255, 255, 0.6);
  padding: 4px 10px;
  border-radius: 6px;
}

/* 走道标签组 */
.aisle-group {
  flex: 1;
  min-width: 200px;
}

.aisle-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.aisle-tag {
  cursor: pointer;
  transition: all 0.2s ease;
}

.aisle-tag:hover {
  transform: scale(1.05);
}
</style>