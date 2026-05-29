<template>
    <div class="analysis-container">
        <div class="right-panel">
            <div class="filter-bar">
                <select v-model="selectedClass" class="class-select" @change="handleClassChange">
                    <option value="">选择班级</option>
                    <option v-for="cls in classList" :key="cls.cid" :value="cls.cid">
                        {{ cls.cname }}
                    </option>
                </select>
                <select v-model="selectedStudentId" class="student-select" @change="handleStudentChange">
                    <option value="">选择学生</option>
                    <option v-for="student in filteredStudents" :key="student.sid" :value="student.sid">
                        {{ student.sname }}
                    </option>
                </select>
            </div>
            <h2 class="panel-title">
                {{ selectedStudent?.sname || '请选择学生' }}的考试成绩趋势
            </h2>
            <div class="chart-wrapper" v-if="selectedStudent">
                <div class="chart-container">
                    <svg :width="chartWidth" :height="chartHeight">
                        <defs>
                            <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" style="stop-color:#4A90D9;stop-opacity:1" />
                                <stop offset="100%" style="stop-color:#67C23A;stop-opacity:1" />
                            </linearGradient>
                            <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" style="stop-color:#4A90D9;stop-opacity:0.3" />
                                <stop offset="100%" style="stop-color:#4A90D9;stop-opacity:0" />
                            </linearGradient>
                        </defs>
                        <g class="grid-lines">
                            <line v-for="i in 5" :key="'h' + i" :x1="padding"
                                :y1="padding + (chartInnerHeight / 4) * (i - 1)" :x2="chartWidth - padding"
                                :y2="padding + (chartInnerHeight / 4) * (i - 1)" stroke="#eee" stroke-width="1" />
                            <line v-for="i in 5" :key="'v' + i" :x1="padding + (chartInnerWidth / 4) * (i - 1)"
                                :y1="padding" :x2="padding + (chartInnerWidth / 4) * (i - 1)" :y2="chartHeight - padding"
                                stroke="#eee" stroke-width="1" />
                        </g>
                        <path :d="areaPath" fill="url(#areaGradient)" />
                        <path :d="linePath" fill="none" stroke="url(#lineGradient)" stroke-width="3" stroke-linecap="round"
                            stroke-linejoin="round" />
                        <g class="data-points">
                            <g v-for="(point, index) in chartPoints" :key="'g' + index" style="cursor: pointer;">
                                <circle :cx="point.x" :cy="point.y"
                                    r="6" fill="#fff" stroke="#4A90D9" stroke-width="2" class="data-point"
                                    :class="{ active: tooltip.visible && tooltip.exam === (chartExamData[index].pname || chartExamData[index].ekind) }" />
                                <circle :cx="point.x" :cy="point.y"
                                    r="3" fill="#4A90D9" class="data-point-fill" />
                                <circle :cx="point.x" :cy="point.y"
                                    r="12" fill="transparent"
                                    @click="toggleTooltip(point.x, point.y, chartExamData[index].score, chartExamData[index].pname || chartExamData[index].ekind)" />
                            </g>
                        </g>
                        <g class="x-labels">
                            <text v-for="(item, index) in chartExamData" :key="'l' + index" :x="getXPosition(index)"
                                :y="chartHeight - 15" text-anchor="middle" fill="#666" font-size="11">
                                {{ formatDate(item.date) }}
                            </text>
                        </g>
                        <g class="y-labels">
                            <text v-for="i in 5" :key="'y' + i" :x="padding - 10"
                                :y="padding + (chartInnerHeight / 4) * (i - 1) + 4" text-anchor="end" fill="#999"
                                font-size="11">
                                {{ Math.round(maxScore - ((maxScore - minScore) / 4) * (i - 1)) }}
                            </text>
                        </g>
                    </svg>
                </div>
                <div v-if="tooltip.visible" class="chart-tooltip"
                    :style="{ left: tooltip.x + 'px', top: tooltip.y + 'px' }">
                    <div class="tooltip-content">
                        <div class="tooltip-exam">{{ tooltip.exam }}</div>
                        <div class="tooltip-score">{{ tooltip.score }}分</div>
                    </div>
                </div>
            </div>
            <div class="empty-state" v-else>
                <div class="empty-icon">📊</div>
                <p>请选择班级和学生查看成绩趋势</p>
            </div>
            <div class="details-wrapper" v-if="selectedStudent">
                <div class="stats-row">
                    <div class="stat-item">
                        <span class="stat-label">考试次数</span>
                        <span class="stat-value">{{ chartExamData.length }}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">平均分</span>
                        <span class="stat-value">{{ averageScore.toFixed(1) }}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">最高分</span>
                        <span class="stat-value highlight">{{ displayMaxScore }}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">最低分</span>
                        <span class="stat-value">{{ displayMinScore }}</span>
                    </div>
                </div>
                <div class="exam-details" v-if="studentExamData.length > 0">
                    <h3 class="details-title">考试详情</h3>
                    <div class="details-list">
                        <div v-for="(exam, index) in studentExamData" :key="index" class="details-item">
                            <div class="exam-info">
                                <span class="exam-date">{{ formatDate(exam.date) }}</span>
                                <span class="exam-name">{{ exam.pname || exam.ekind }}</span>
                            </div>
                            <div class="exam-score" :class="getScoreClass(exam.score)">
                                {{ exam.score !== null && exam.score !== undefined ? exam.score : '缺考' }}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
    import { ref, computed, onMounted } from 'vue'
    import { getScoreList } from '../api/grades'
    import { getExamList } from '../api/exam'
    import { getStudentList } from '../api/student'
    import { getClassList } from '../api/class'
    import {useRouter} from 'vue-router'
    const router = useRouter()


    const selectedClass = ref('c2305')
    const selectedStudentId = ref('')
    const selectedStudent = ref(null)
    const classList = ref([])
    const studentList = ref([])
    const scoreList = ref([])
    const examList = ref([])

    const chartWidth = ref(1200)
    const chartHeight = ref(300)
    const padding = ref(50)

    const tooltip = ref({
        visible: false,
        x: 0,
        y: 0,
        score: 0,
        exam: ''
    })

    const fetchData = async () => {
        classList.value = await getClassList()
        studentList.value = await getStudentList()
        scoreList.value = await getScoreList()
        examList.value = await getExamList()

        if (selectedClass.value) {
            const firstStudent = filteredStudents.value[0]
            if (firstStudent) {
                selectedStudent.value = firstStudent
            }
        }
    }

    const filteredStudents = computed(() => {
        if (!selectedClass.value) return studentList.value
        return studentList.value.filter(s => s.cid === selectedClass.value)
    })

    const studentExamData = computed(() => {
        if (!selectedStudent.value) return []

        const classExams = examList.value.filter(e => e.cid === selectedStudent.value.cid)
        const studentScores = scoreList.value.filter(s => s.sid === selectedStudent.value.sid)

        const result = classExams.map(exam => {
            const score = studentScores.find(s => s.eid === exam.eid)
            return {
                ...exam,
                score: score?.score
            }
        })

        return result.sort((a, b) => new Date(a.date) - new Date(b.date))
    })

    const chartExamData = computed(() => {
        return studentExamData.value.filter(item => item.score !== null && item.score !== undefined)
    })

    const chartInnerHeight = computed(() => chartHeight.value - padding.value * 2)
    const chartInnerWidth = computed(() => chartWidth.value - padding.value * 2)

    const displayMaxScore = computed(() => {
        if (chartExamData.value.length === 0) return 0
        return Math.max(...chartExamData.value.map(e => e.score))
    })

    const displayMinScore = computed(() => {
        if (chartExamData.value.length === 0) return 0
        return Math.min(...chartExamData.value.map(e => e.score))
    })

    const maxScore = computed(() => {
        if (chartExamData.value.length === 0) return 120
        return Math.max(...chartExamData.value.map(e => e.score), 120)
    })

    const minScore = computed(() => {
        if (chartExamData.value.length === 0) return 50
        return Math.min(...chartExamData.value.map(e => e.score), 60) - 10
    })

    const chartPoints = computed(() => {
        if (chartExamData.value.length === 0) return []

        const range = maxScore.value - minScore.value
        return chartExamData.value.map((item, index) => ({
            x: padding.value + (chartInnerWidth.value / Math.max(chartExamData.value.length - 1, 1)) * index,
            y: padding.value + chartInnerHeight.value - ((item.score - minScore.value) / range) * chartInnerHeight.value
        }))
    })

    const linePath = computed(() => {
        if (chartPoints.value.length === 0) return ''
        return chartPoints.value.reduce((path, point, index) => {
            return path + (index === 0 ? `M ${point.x} ${point.y}` : ` L ${point.x} ${point.y}`)
        }, '')
    })

    const areaPath = computed(() => {
        if (chartPoints.value.length === 0) return ''
        const points = chartPoints.value
        const baseY = padding.value + chartInnerHeight.value
        let path = `M ${points[0].x} ${baseY}`
        points.forEach(point => {
            path += ` L ${point.x} ${point.y}`
        })
        path += ` L ${points[points.length - 1].x} ${baseY} Z`
        return path
    })

    const averageScore = computed(() => {
        if (chartExamData.value.length === 0) return 0
        return chartExamData.value.reduce((sum, e) => sum + e.score, 0) / chartExamData.value.length
    })

    const handleClassChange = () => {
        selectedStudent.value = null
        selectedStudentId.value = ''
        if (selectedClass.value) {
            const firstStudent = filteredStudents.value[0]
            if (firstStudent) {
                selectedStudentId.value = firstStudent.sid
                selectedStudent.value = firstStudent
            }
        }
    }

    const handleStudentChange = () => {
        if (selectedStudentId.value) {
            selectedStudent.value = studentList.value.find(s => s.sid === selectedStudentId.value) || null
        } else {
            selectedStudent.value = null
        }
    }

    const toggleTooltip = (x, y, score, exam) => {
        if (tooltip.value.visible && tooltip.value.score === score && tooltip.value.exam === exam) {
            tooltip.value.visible = false
        } else {
            tooltip.value = {
                visible: true,
                x: x + 15,
                y: y - 50,
                score,
                exam
            }
        }
    }

    const getLatestScore = (sid) => {
        const studentScores = scoreList.value.filter(s => s.sid === sid)
        if (studentScores.length === 0) return null

        const latestScore = studentScores.reduce((latest, score) => {
            const exam = examList.value.find(e => e.eid === score.eid)
            const latestExam = examList.value.find(e => e.eid === latest.eid)
            if (!exam || !latestExam) return latest
            return new Date(exam.date) > new Date(latestExam.date) ? score : latest
        })

        return latestScore?.score || null
    }

    const getScoreClass = (score) => {
        const rate = (score / 120) * 100
        if (rate >= 90) return 'excellent'
        if (rate >= 75) return 'good'
        if (rate >= 60) return 'pass'
        return 'fail'
    }

    const getXPosition = (index) => {
        return padding.value + (chartInnerWidth.value / Math.max(chartExamData.value.length - 1, 1)) * index
    }

    const formatDate = (dateStr) => {
        const date = new Date(dateStr)
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${month}-${day}`
    }

    const goBack = () => {
        window.history.back()
    }

    const goToExamInfo = () => {
        router.replace('/exam')
    }

    onMounted(() => {
        fetchData()
    })
</script>

<style scoped>
    .analysis-container {
        padding: 20px;
        background: #f5f7fa;
        min-height: calc(100vh - 104px);
        box-sizing: border-box;
    }

    .right-panel {
        background: #fff;
        border-radius: 12px;
        padding: 20px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        box-sizing: border-box;
        border: 1px solid #e5e7eb;
    }

    .filter-bar {
        display: flex;
        gap: 12px;
        margin-bottom: 20px;
    }

    .panel-title {
        font-size: 20px;
        font-weight: 600;
        color: #333;
        margin: 0;
    }

    .nav-btn {
        padding: 6px 12px;
        background: #4A90D9;
        border: none;
        border-radius: 6px;
        font-size: 13px;
        color: #fff;
        cursor: pointer;
        transition: all 0.2s ease;
    }

    .nav-btn:hover {
        background: #357ABD;
        transform: translateY(-1px);
    }

    .filter-bar {
        margin-bottom: 20px;
    }

    .class-select {
        width: 120px;
        flex-shrink: 0;
        padding: 6px 10px;
        border: 1px solid #e0e0e0;
        border-radius: 6px;
        font-size: 13px;
        background: #fff;
        cursor: pointer;
        transition: all 0.2s ease;
    }

    .student-select {
        width: 160px;
        flex-shrink: 0;
        padding: 6px 10px;
        border: 1px solid #e0e0e0;
        border-radius: 6px;
        font-size: 13px;
        background: #fff;
        cursor: pointer;
        transition: all 0.2s ease;
    }

    .class-select:focus,
    .student-select:focus {
        outline: none;
        border-color: #4A90D9;
        box-shadow: 0 0 0 2px rgba(74, 144, 217, 0.2);
    }

    .chart-wrapper {
        flex-shrink: 0;
        overflow-x: auto;
        margin: 0 -20px;
        padding: 10px 20px;
        border-bottom: 1px solid #f0f0f0;
        position: relative;
    }

    .chart-container {
        display: flex;
        justify-content: center;
        padding: 10px 0;
        min-width: min-content;
    }

    .empty-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 60px 0;
        color: #999;
        flex: 1;
    }

    .empty-icon {
        font-size: 48px;
        margin-bottom: 16px;
    }

    .data-point {
        cursor: pointer;
        transition: all 0.2s ease;
    }

    .data-point:hover {
        r: 10;
    }

    .stats-row {
        display: flex;
        gap: 16px;
        flex-wrap: wrap;
    }

    .stat-item {
        flex: 1;
        min-width: 120px;
        text-align: center;
        padding: 12px;
        background: #f8f9fa;
        border-radius: 10px;
    }

    .stat-label {
        display: block;
        font-size: 13px;
        color: #888;
        margin-bottom: 4px;
    }

    .stat-value {
        display: block;
        font-size: 22px;
        font-weight: 700;
        color: #333;
    }

    .stat-value.highlight {
        color: #67C23A;
    }

    .chart-tooltip {
        position: absolute;
        background: rgba(0, 0, 0, 0.85);
        color: #fff;
        padding: 8px 12px;
        border-radius: 6px;
        font-size: 13px;
        pointer-events: none;
        z-index: 100;
        white-space: nowrap;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
    }

    .tooltip-content {
        display: flex;
        flex-direction: column;
        gap: 4px;
    }

    .tooltip-exam {
        font-size: 12px;
        opacity: 0.8;
    }

    .tooltip-score {
        font-size: 16px;
        font-weight: 600;
        color: #4CAF50;
    }

    .data-point-hit {
        cursor: pointer;
    }

    .details-wrapper {
        flex: 1;
        overflow-y: auto;
        margin: 0 -20px;
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 16px;
    }

    .exam-details {
        flex: 1;
        display: flex;
        flex-direction: column;
    }

    .details-title {
        font-size: 16px;
        font-weight: 600;
        color: #333;
        margin: 0 0 16px 0;
        flex-shrink: 0;
    }

    .details-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    .details-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px 14px;
        background: #f8f9fa;
        border-radius: 8px;
    }

    .exam-info {
        display: flex;
        flex-direction: column;
        gap: 2px;
        align-items: flex-start;
    }

    .exam-date {
        font-size: 12px;
        color: #999;
    }

    .exam-name {
        font-size: 14px;
        color: #333;
        text-align: left;
    }

    .exam-score {
        font-size: 18px;
        font-weight: 700;
        padding: 4px 12px;
        border-radius: 12px;
    }

    .exam-score.excellent {
        color: #67C23A;
        background: #e8f5e9;
    }

    .exam-score.good {
        color: #4A90D9;
        background: #e3f2fd;
    }

    .exam-score.pass {
        color: #E6A23C;
        background: #fef9c3;
    }

    .exam-score.fail {
        color: #F56C6C;
        background: #fee2e2;
    }
</style>