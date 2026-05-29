import request from "../utils/request";
import axios from "axios";

/**
 * 获取试卷列表
 */
export const getPaperList = () => {
	return request.get("/papers");
};

/**
 * 根据ID获取试卷
 */
export const getPaperById = (pid) => {
	return request.get(`/papers/${pid}`);
};

/**
 * 新增试卷
 */
export const addPaper = (data) => {
	return request.post("/papers", data);
};

/**
 * 更新试卷
 */
export const updatePaper = (pid, data) => {
	return request.put(`/papers/${pid}`, data);
};

/**
 * 删除试卷
 */
export const deletePaper = (pid) => {
	return request.delete(`/papers/${pid}`);
};

/**
 * 上传试卷文件
 */
export const uploadPaperFile = (pid, file) => {
	const isElectron = window && window.process && window.process.type;
	const baseURL = isElectron ? "http://localhost:3000" : "http://127.0.0.1:8081/api";

	const formData = new FormData();
	formData.append("file", file);

	return axios.post(`${baseURL}/papers/${pid}/paper`, formData, {
		headers: { "Content-Type": "multipart/form-data" },
	});
};

/**
 * 上传答题卡文件
 */
export const uploadAnswerFile = (pid, file) => {
	const isElectron = window && window.process && window.process.type;
	const baseURL = isElectron ? "http://localhost:3000" : "http://127.0.0.1:8081/api";

	const formData = new FormData();
	formData.append("file", file);

	return axios.post(`${baseURL}/papers/${pid}/answer`, formData, {
		headers: { "Content-Type": "multipart/form-data" },
	});
};

/**
 * 删除试卷文件
 */
export const deletePaperFile = (pid) => {
	return request.delete(`/papers/${pid}/paper`);
};

/**
 * 删除答题卡文件
 */
export const deleteAnswerFile = (pid) => {
	return request.delete(`/papers/${pid}/answer`);
};

/**
 * 上传答案文件
 */
export const uploadSolutionFile = (pid, file) => {
	const isElectron = window && window.process && window.process.type;
	const baseURL = isElectron ? "http://localhost:3000" : "http://127.0.0.1:8081/api";

	const formData = new FormData();
	formData.append("file", file);

	return axios.post(`${baseURL}/papers/${pid}/solution`, formData, {
		headers: { "Content-Type": "multipart/form-data" },
	});
};

/**
 * 删除答案文件
 */
export const deleteSolutionFile = (pid) => {
	return request.delete(`/papers/${pid}/solution`);
};

/**
 * 获取文件预览URL
 */
export const getPaperPreviewUrl = (url) => {
	if (!url) return null;
	const isElectron = window && window.process && window.process.type;
	const baseURL = isElectron ? "http://localhost:3000" : "http://127.0.0.1:8081";
	return `${baseURL}${url}`;
};

/**
 * Word 转 PDF 预览
 */
export const convertWordToPDF = (url) => {
	return request.post("/preview/convert", { url });
};

/**
 * 获取文件下载URL
 */
export const getPaperDownloadUrl = (url) => {
	if (!url) return null;
	const isElectron = window && window.process && window.process.type;
	const baseURL = isElectron ? "http://localhost:3000" : "http://127.0.0.1:8081";
	// 将 /api/uploads/papers/xxx 转换为 /api/download/papers/xxx
	const downloadUrl = url.replace("/api/uploads/papers/", "/api/download/papers/");
	return `${baseURL}${downloadUrl}`;
};

/**
 * 获取试卷分析数据
 */
export const getAnalysisByPid = (pid) => {
	return request.get(`/analysis/${pid}`);
};

/**
 * 上传试卷分析 Excel
 */
export const uploadAnalysisFile = (pid, file) => {
	const isElectron = window && window.process && window.process.type;
	const baseURL = isElectron ? "http://localhost:3000" : "http://127.0.0.1:8081/api";

	const formData = new FormData();
	formData.append("file", file);

	return axios.post(`${baseURL}/analysis/${pid}`, formData, {
		headers: { "Content-Type": "multipart/form-data" },
	});
};

/**
 * 删除试卷分析数据
 */
export const deleteAnalysis = (pid) => {
	return request.delete(`/analysis/${pid}`);
};

/**
 * 更新某条分析数据
 */
export const updateAnalysisItem = (pid, serialNo, content) => {
	return request.put(`/analysis/${pid}/${serialNo}`, { content });
};
