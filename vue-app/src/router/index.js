import { createRouter, createWebHashHistory } from "vue-router";

const routes = [
	{
		path: "/",
		redirect: "/student", // 根路由重定向到学生信息页面
	},
	{
		path: "/student",
		name: "Student", // 唯一名称
		component: () => import("../views/StudentInfo.vue"),
	},
	{
		path: "/exam",
		name: "Exam",
		component: () => import("../views/ExamInfo.vue"),
		children: [
			{
				path: "list/:examId/:classId/:content", // 二级路由 /exam/list/1
				name: "StudentList",
				component: () => import("../views/StudentList.vue"),
			},
		],
	},
	{
		path: "/paper",
		name: "Paper",
		component: () => import("../views/PaperManagement.vue"),
		meta: { title: "试卷管理" },
	},
	{
		path: "/class",
		name: "Class",
		component: () => import("../views/ClassManagement.vue"),
	},
	{
		path: "/score",
		name: "Score",
		component: () => import("../views/ScoreManagement.vue"),
		meta: { title: "成绩管理" },
	},
	{
		path: "/analysis",
		name: "Analysis",
		component: () => import("../views/Analysis.vue"),
		meta: { title: "成绩分析" },
	},
	{
		path: "/comparison",
		name: "Comparison",
		component: () => import("../views/PaperComparison.vue"),
		meta: { title: "试卷对比分析" },
	},
	{
		path: "/seat",
		name: "Seat",
		component: () => import("../views/SeatArrangement.vue"),
		meta: { title: "排座位" },
	},
];

const router = createRouter({
	history: createWebHashHistory(),
	routes,
});

export default router;
