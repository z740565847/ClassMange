const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");

// RFC 5987 编码文件名（支持中文）
const encodeRFC5987 = (str) => {
    return encodeURIComponent(str)
        .replace(/['()]/g, escape)
        .replace(/\*/g, '%2A')
        .replace(/%(?![0-9A-Fa-f]{2})/g, '%25');
};

// 文件下载路由
router.get("/papers/:filename", (req, res) => {
    const filename = req.params.filename;
    // 处理中文文件名（URL解码）
    const decodedFilename = decodeURIComponent(filename);
    const filePath = path.join(__dirname, "../uploads/papers", decodedFilename);
    
    // 检查文件是否存在
    if (!fs.existsSync(filePath)) {
        return res.status(404).json({ code: 404, msg: "文件不存在" });
    }
    
    // 获取文件信息
    const stats = fs.statSync(filePath);
    const ext = path.extname(decodedFilename).toLowerCase();
    
    // 设置 MIME 类型
    const mimeTypes = {
        '.pdf': 'application/pdf',
        '.doc': 'application/msword',
        '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    };
    const contentType = mimeTypes[ext] || 'application/octet-stream';
    
    // 设置响应头（强制下载，支持中文文件名）
    res.setHeader('Content-Type', contentType);
    // RFC 5987 编码，兼容中文文件名
    const encodedFilename = encodeRFC5987(decodedFilename);
    res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodedFilename}`);
    res.setHeader('Content-Length', stats.size);
    
    // 发送文件
    res.sendFile(filePath);
});

module.exports = router;
