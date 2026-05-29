const classesModel = require("../model/classes");

/**
 * 班级业务层
 */
class ClassesService {
	// 1. 查询所有班级
	async list() {
		return await classesModel.findAll();
	}

	// 2. 根据班级ID查询
	async getById(cid) {
		if (!cid) {
			throw new Error("班级ID不能为空");
		}
		const cls = await classesModel.findById(cid);
		if (!cls || cls.length === 0) {
			throw new Error(`班级${cid}不存在`);
		}
		return cls[0];
	}

	// 3. 新增班级
	async create(classesData) {
		const { cid, cname } = classesData;

		// 业务校验
		if (!cid || !cname) {
			throw new Error("班级ID、班级名称不能为空");
		}
		if (!/^c\d+$/.test(cid)) {
			throw new Error("班级ID格式错误，必须以c开头后跟数字（如：c2505）");
		}

		// 校验班级ID是否重复
		const existClass = await classesModel.findById(cid);
		if (existClass && existClass.length > 0) {
			throw new Error(`班级${cid}已存在`);
		}

		// 校验班级名称是否重复
		const existClassName = await classesModel.findByName(cname);
		if (existClassName && existClassName.length > 0) {
			throw new Error(`班级名称${cname}已存在`);
		}

		return await classesModel.create({ cid, cname });
	}

	// 4. 更新班级信息
	async update(cid, classesData) {
		if (!cid) {
			throw new Error("班级ID不能为空");
		}

		// 校验班级是否存在
		await this.getById(cid);

		// 若更新班级名称，校验名称是否重复
		if (classesData.cname) {
			const existClassName = await classesModel.findByName(classesData.cname);
			if (existClassName && existClassName.length > 0 && existClassName[0].cid !== cid) {
				throw new Error(`班级名称${classesData.cname}已存在`);
			}
		}

		return await classesModel.update(cid, classesData);
	}

	// 5. 删除班级
	async delete(cid) {
		if (!cid) {
			throw new Error("班级ID不能为空");
		}

		// 校验班级是否存在
		await this.getById(cid);

		return await classesModel.delete(cid);
	}

	// 6. 根据班级名称查询
	async getByName(cname) {
		if (!cname) {
			throw new Error("班级名称不能为空");
		}
		return await classesModel.findByName(cname);
	}
}

module.exports = new ClassesService();
