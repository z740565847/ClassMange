import axios from "axios";
import { ElMessage, ElLoading } from "element-plus";
import router from "../router";

// 检测是否在 Electron 环境中
const isElectron = window && window.process && window.process.type;

// 根据环境设置不同的 baseURL
const baseURL = isElectron 
	? "http://localhost:3000"  // Electron 环境使用本地后端
	: "http://127.0.0.1:8081/api";  // 开发环境使用代理

// 创建axios实例
const request = axios.create({
	baseURL: baseURL,
	timeout: 3000, // 超时时间10秒
	headers: {
		"Content-Type": "application/json;charset=utf-8",
	},
});

// 加载动画实例
let loadingInstance = null;

// 请求拦截器
request.interceptors.request.use(
	config => {
		// 显示加载动画（非get请求默认显示）
		if (config.method?.toUpperCase() !== "GET" && !config.hideLoading) {
			loadingInstance = ElLoading.service({
				lock: true,
				text: "处理中...",
				background: "rgba(255, 255, 255, 0.7)",
			});
		}

		// 添加认证token（从localStorage获取，实际项目可从Pinia store获取）
		const token = localStorage.getItem("authToken");
		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}

		return config;
	},
	error => {
		// 清除加载动画
		if (loadingInstance) {
			loadingInstance.close();
		}
		handleError(error);
		return Promise.reject(error);
	},
);

// 响应拦截器
request.interceptors.response.use(
	response => {
		// 清除加载动画
		if (loadingInstance) {
			loadingInstance.close();
		}

		const { data, config } = response;

		// 自定义业务状态码处理（根据后端实际约定调整）
		if (data.code === 200) {
			// 成功状态：返回数据主体
			return data.data;
		} else {
			// 业务错误：显示错误信息
			ElMessage.error(data.msg || "操作失败");
			return Promise.reject(new Error(data.msg || "请求异常"));
		}
	},
	error => {
		// 清除加载动画
		if (loadingInstance) {
			loadingInstance.close();
		}

		// 处理HTTP错误
		handleError(error);
		return Promise.reject(error);
	},
);

// 错误处理函数
const handleError = error => {
	let errorMsg = "网络异常，请稍后重试";

	if (error.response) {
		const { status, data } = error.response;
		switch (status) {
			case 401:
				errorMsg = "登录已过期，请重新登录";
				localStorage.removeItem("authToken");
				router.push("/login"); // 直接使用导入的 router 实例
				break;
			case 403:
				errorMsg = "没有权限执行该操作";
				break;
			case 404:
				errorMsg = "请求的资源不存在";
				break;
			case 500:
				errorMsg = "服务器内部错误";
				break;
			default:
				errorMsg = data?.msg || `请求错误（${status}）`;
		}
	} else if (error.request) {
		// 无响应（网络错误）
		errorMsg = "请求超时，请检查网络";
	}

	// 显示错误信息
	ElMessage.error(errorMsg);
};

// 封装常用请求方法
const api = {
	/**
	 * GET请求
	 * @param {string} url - 请求地址
	 * @param {object} params - 请求参数
	 * @param {object} config - 额外配置
	 * @returns {Promise}
	 */
	get: (url, params = {}, config = {}) => {
		return request({
			url,
			method: "get",
			params,
			...config,
		});
	},

	/**
	 * POST请求
	 * @param {string} url - 请求地址
	 * @param {object} data - 请求数据
	 * @param {object} config - 额外配置
	 * @returns {Promise}
	 */
	post: (url, data = {}, config = {}) => {
		return request({
			url,
			method: "post",
			data,
			...config,
		});
	},

	/**
	 * PUT请求
	 * @param {string} url - 请求地址
	 * @param {object} data - 请求数据
	 * @param {object} config - 额外配置
	 * @returns {Promise}
	 */
	put: (url, data = {}, config = {}) => {
		return request({
			url,
			method: "put",
			data,
			...config,
		});
	},

	/**
	 * DELETE请求
	 * @param {string} url - 请求地址
	 * @param {object} params - 请求参数
	 * @param {object} config - 额外配置
	 * @returns {Promise}
	 */
	delete: (url, params = {}, config = {}) => {
		return request({
			url,
			method: "delete",
			params,
			...config,
		});
	},

	/**
	 * 上传文件
	 * @param {string} url - 请求地址
	 * @param {FormData} formData - 表单数据（包含文件）
	 * @param {object} config - 额外配置
	 * @returns {Promise}
	 */
	upload: (url, formData, config = {}) => {
		return request({
			url,
			method: "post",
			data: formData,
			headers: { "Content-Type": "multipart/form-data" },
			...config,
		});
	},
};

export default api;
