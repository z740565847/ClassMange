const seatModel = require("../model/seat");
const studentModel = require("../model/student");
const classesModel = require("../model/classes");

/**
 * 座位安排业务层
 */
class SeatService {
  // 1. 查询班级的座位安排
  async getByClass(cid) {
    if (!cid) {
      throw new Error("班级ID不能为空");
    }
    const seats = await seatModel.findByClass(cid);
    const config = await seatModel.findConfigByClass(cid);
    // 过滤掉配置记录（防止混入座位列表）
    const realSeats = seats.filter(s => s.sid !== '__config__');
    return { seats: realSeats, config };
  }

  // 2. 保存座位安排
  async saveArrangement(cid, seats, config) {
    if (!cid) {
      throw new Error("班级ID不能为空");
    }
    if (!seats || !Array.isArray(seats)) {
      throw new Error("座位数据格式错误");
    }

    // 校验班级是否存在
    const classExist = await classesModel.findById(cid);
    if (!classExist || classExist.length === 0) {
      throw new Error(`班级${cid}不存在`);
    }

    // 校验：同一个学生不能出现在多个座位
    const sidMap = new Map();
    for (const seat of seats) {
      if (seat.sid && seat.sid !== '__config__') {
        if (sidMap.has(seat.sid)) {
          const prev = sidMap.get(seat.sid);
          throw new Error(`学生 "${seat.sname || seat.sid}" 不能同时坐在第${prev.row}行第${prev.col}列和第${seat.row}行第${seat.col}列`);
        }
        sidMap.set(seat.sid, { row: seat.row, col: seat.col });
      }
    }

    // 删除旧的座位安排
    await seatModel.deleteByClass(cid);

    // 保存布局配置（作为特殊记录存储）
    if (config) {
      const now = new Date();
      await seatModel.batchInsert([{
        cid,
        sid: '__config__',
        row: 0,
        col: 0,
        created_at: now,
        config_json: JSON.stringify(config)
      }]);
    }

    // 插入新的座位安排（过滤掉配置记录）
    const realSeats = seats.filter(s => !(s.row === 0 && s.col === 0 && s.sid === '__config__'));
    if (realSeats.length > 0) {
      const now = new Date();
      const seatData = realSeats.map(s => ({
        cid,
        sid: s.sid,
        row: s.row,
        col: s.col,
        created_at: now
      }));
      await seatModel.batchInsert(seatData);
    }

    return { success: true };
  }

  // 3. 智能排座位算法
  async generateArrangement(cid, options = {}) {
    if (!cid) {
      throw new Error("班级ID不能为空");
    }

    const { rows = 6, cols = 8, strategy = 'random', keepFrontEmpty = 0 } = options;

    // 获取班级学生列表
    const students = await studentModel.findByClass(cid);
    if (!students || students.length === 0) {
      throw new Error("该班级没有学生");
    }

    // 去重：确保学生列表中没有重复的 sid
    const uniqueStudents = [];
    const seenSids = new Set();
    for (const s of students) {
      if (!seenSids.has(s.sid)) {
        seenSids.add(s.sid);
        uniqueStudents.push(s);
      }
    }

    // 获取学生成绩信息（如果有的话）
    const studentsWithScores = await this.getStudentsWithScores(cid, uniqueStudents);

    // 根据策略排序学生
    let sortedStudents = this.sortStudentsByStrategy(studentsWithScores, strategy);

    // 生成座位安排
    const seats = this.arrangeSeats(sortedStudents, rows, cols, keepFrontEmpty);

    return seats;
  }

  // 获取学生成绩信息
  async getStudentsWithScores(cid, students) {
    // 尝试获取学生成绩，如果没有成绩则返回基础信息
    try {
      const gradeModel = require("../model/grade");
      // 获取该班级所有学生的成绩（不指定考试ID，获取最新或平均成绩）
      const allGrades = await gradeModel.findAll();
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
          score: parseFloat(avgScore),
          hasGrade: !!scoreInfo
        };
      });
    } catch (error) {
      console.log('获取成绩失败，使用基础信息:', error.message);
      // 如果没有成绩表或查询失败，返回基础信息
      return students.map(student => ({
        ...student,
        score: 0,
        hasGrade: false
      }));
    }
  }

  // 根据策略排序学生
  sortStudentsByStrategy(students, strategy) {
    const sorted = [...students];
    
    switch (strategy) {
      case 'score_asc': // 成绩从低到高（让成绩差的坐前面）
        sorted.sort((a, b) => (a.score || 0) - (b.score || 0));
        break;
      case 'score_desc': // 成绩从高到低
        sorted.sort((a, b) => (b.score || 0) - (a.score || 0));
        break;
      case 'gender': // 按性别分组
        sorted.sort((a, b) => {
          if (a.gender === b.gender) return 0;
          return a.gender === '女' ? -1 : 1;
        });
        break;
      case 'interleave_gender': // 男女穿插
        const males = sorted.filter(s => s.gender === '男');
        const females = sorted.filter(s => s.gender === '女');
        const result = [];
        let i = 0, j = 0;
        while (i < males.length || j < females.length) {
          if (i < males.length) result.push(males[i++]);
          if (j < females.length) result.push(females[j++]);
        }
        return result;
      case 'random': // 随机
      default:
        // Fisher-Yates 洗牌算法
        for (let i = sorted.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
        }
        break;
    }
    
    return sorted;
  }

  // 安排座位
  arrangeSeats(students, rows, cols, keepFrontEmpty) {
    const seats = [];
    let studentIndex = 0;

    for (let row = 1; row <= rows; row++) {
      for (let col = 1; col <= cols; col++) {
        // 前排留空
        if (row <= keepFrontEmpty) {
          seats.push({
            row,
            col,
            sid: null,
            sname: null,
            gender: null,
            empty: true
          });
          continue;
        }

        if (studentIndex < students.length) {
          const student = students[studentIndex++];
          seats.push({
            row,
            col,
            sid: student.sid,
            sname: student.sname,
            gender: student.gender,
            score: student.score,
            empty: false
          });
        } else {
          // 空座位
          seats.push({
            row,
            col,
            sid: null,
            sname: null,
            gender: null,
            empty: true
          });
        }
      }
    }

    return seats;
  }

  // 4. 删除座位安排
  async deleteByClass(cid) {
    if (!cid) {
      throw new Error("班级ID不能为空");
    }
    return await seatModel.deleteByClass(cid);
  }
}

module.exports = new SeatService();
