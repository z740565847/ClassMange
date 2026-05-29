const BaseDB = require("../core/db");

class ComparisonModel extends BaseDB {
	constructor() {
		super("comparison", "cid");
	}
}

module.exports = new ComparisonModel();
