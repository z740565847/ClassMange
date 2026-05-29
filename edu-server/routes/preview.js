const express = require("express");
const router = express.Router();
const asyncHandler = require("../core/asyncHandler");
const { convertWordToHTML } = require("../utils/docConverter");
const path = require("path");
const fs = require("fs").promises;

// Word 转 HTML 预览
router.post(
    "/convert",
    asyncHandler(async (req, res) => {
        const { url } = req.body;

        if (!url) {
            return res.fail("请提供文件 URL", 400, 400);
        }

        // 构建完整文件路径
        let filePath;

        if (url.startsWith("http")) {
            // 如果是完整 URL，下载文件到临时目录
            const https = require("https");
            const http = require("http");
            const { URL } = require("url");
            const os = require("os");
            const parsedUrl = new URL(url);

            filePath = path.join(os.tmpdir(), `preview_${Date.now()}.docx`);

            await new Promise((resolve, reject) => {
                const protocol = parsedUrl.protocol === "https:" ? https : http;
                const file = require("fs").createWriteStream(filePath);

                protocol.get(parsedUrl.href, (response) => {
                    response.pipe(file);
                    file.on("finish", () => {
                        file.close();
                        resolve();
                    });
                }).on("error", (err) => {
                    require("fs").unlinkSync(filePath);
                    reject(err);
                });
            });
        } else {
            // 相对路径
            filePath = path.join(__dirname, "../../", url.replace("/api/", ""));
        }

        // 检查文件是否存在
        try {
            await fs.access(filePath);
        } catch {
            return res.fail("文件不存在", 404, 404);
        }

        // 检查文件类型
        const ext = path.extname(filePath).toLowerCase();
        if (![".doc", ".docx"].includes(ext)) {
            return res.fail("只支持 Word 文档转换", 400, 400);
        }

        // 转换为 HTML
        try {
            const htmlContent = await convertWordToHTML(filePath);

            // 返回 HTML 路径
            res.success({
                htmlUrl: `/api/preview/html/${path.basename(filePath, path.extname(filePath))}.html`,
                htmlContent: htmlContent
            }, "转换成功");
        } catch (error) {
            return res.fail(`转换失败: ${error.message}`, 500, 500);
        }
    })
);

// 提供临时 HTML 文件访问
router.get("/html/:filename", async (req, res) => {
    const os = require("os");
    const filename = req.params.filename;
    const filePath = path.join(os.tmpdir(), filename);

    try {
        await fs.access(filePath);
        const htmlContent = await fs.readFile(filePath, 'utf8');

        // 生成完整 HTML 页面
        const fullHtml = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body {
            font-family: "Microsoft YaHei", "SimSun", sans-serif;
            font-size: 14px;
            line-height: 1.8;
            padding: 20px;
            max-width: 100%;
            overflow-x: auto;
        }
        table {
            border-collapse: collapse;
            width: 100%;
            margin: 10px 0;
        }
        th, td {
            border: 1px solid #ddd;
            padding: 8px;
            text-align: left;
        }
        th {
            background-color: #f5f5f5;
        }
        img {
            max-width: 100%;
            height: auto;
        }
    </style>
</head>
<body>
${htmlContent}
</body>
</html>
        `;

        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.send(fullHtml);

        // 延迟删除临时文件
        setTimeout(async () => {
            try {
                await fs.unlink(filePath);
            } catch { /* ignore */ }
        }, 60000);
    } catch {
        res.status(404).send("文件不存在或已过期");
    }
});

module.exports = router;
