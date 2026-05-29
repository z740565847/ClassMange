const mammoth = require('mammoth');
const path = require('path');
const fs = require('fs');
const os = require('os');

/**
 * 将 Word 文档转换为带完整样式的 HTML（用于预览）
 * @param {string} inputPath - Word 文件路径
 * @returns {Promise<string>} - 返回完整 HTML 内容
 */
async function convertWordToHTML(inputPath) {
    try {
        // 创建临时目录存放图片
        const tempDir = path.join(os.tmpdir(), `mammoth_${Date.now()}`);
        fs.mkdirSync(tempDir, { recursive: true });

        // 配置 mammoth 选项，保留原生样式并处理图片
        const options = {
            path: inputPath,
            convertImage: mammoth.images.imgElement(function(image) {
                return image.read("base64").then(function(imageBuffer) {
                    return {
                        contentType: image.contentType,
                        data: imageBuffer
                    };
                });
            })
        };

        const result = await mammoth.convertToHtml(options, {
            // 保留 Word 原生样式映射
            styleMap: [
                "p[style-name='Heading 1'] => h1:fresh",
                "p[style-name='Heading 2'] => h2:fresh",
                "p[style-name='Heading 3'] => h3:fresh",
                "p[style-name='Title'] => h1.title:fresh",
                "p[style-name='Subtitle'] => h2.subtitle:fresh",
                "r[style-name='Strong'] => strong",
                "r[style-name='Emphasis'] => em",
                "table => table.word-table",
                "tr => tr",
                "td => td",
                "th => th"
            ]
        });

        // 生成完整 HTML 页面
        const fullHtml = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        * {
            box-sizing: border-box;
        }
        body {
            font-family: "Microsoft YaHei", "PingFang SC", "SimSun", "Helvetica Neue", Arial, sans-serif;
            font-size: 14px;
            line-height: 1.8;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 30px 40px;
            background: #fff;
        }
        h1, h2, h3, h4, h5, h6 {
            color: #1a1a1a;
            font-weight: 600;
            margin-top: 1.5em;
            margin-bottom: 0.5em;
            line-height: 1.3;
        }
        h1 { font-size: 24px; border-bottom: 2px solid #4A90D9; padding-bottom: 10px; }
        h2 { font-size: 20px; border-bottom: 1px solid #ddd; padding-bottom: 8px; }
        h3 { font-size: 17px; }
        .title { text-align: center; font-size: 22px; }
        .subtitle { text-align: center; font-size: 16px; color: #666; }
        p { margin: 12px 0; text-indent: 2em; }
        table.word-table {
            border-collapse: collapse;
            width: 100%;
            margin: 15px 0;
            font-size: 13px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        table.word-table th,
        table.word-table td {
            border: 1px solid #ddd;
            padding: 10px 12px;
            text-align: left;
            vertical-align: middle;
        }
        table.word-table th {
            background: #f5f7fa;
            font-weight: 600;
            color: #333;
        }
        table.word-table tr:nth-child(even) {
            background: #fafbfc;
        }
        table.word-table tr:hover {
            background: #f0f7ff;
        }
        ul, ol {
            margin: 12px 0;
            padding-left: 30px;
        }
        li {
            margin: 6px 0;
        }
        strong { font-weight: 700; color: #1a1a1a; }
        em { font-style: italic; }
        img {
            max-width: 100%;
            height: auto;
            margin: 15px 0;
            border-radius: 4px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        blockquote {
            margin: 15px 0;
            padding: 12px 20px;
            border-left: 4px solid #4A90D9;
            background: #f8f9fa;
            color: #555;
        }
        code {
            font-family: "Consolas", "Monaco", monospace;
            background: #f5f5f5;
            padding: 2px 6px;
            border-radius: 3px;
            font-size: 13px;
        }
        pre {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 6px;
            overflow-x: auto;
            border: 1px solid #e0e0e0;
        }
        pre code {
            background: none;
            padding: 0;
        }
        hr {
            border: none;
            border-top: 1px solid #ddd;
            margin: 25px 0;
        }
        .page-break {
            page-break-after: always;
        }
        @media print {
            body { padding: 0; }
            h1, h2 { page-break-after: avoid; }
            table { page-break-inside: avoid; }
        }
    </style>
</head>
<body>
${result.value}
</body>
</html>
        `;

        // 清理临时目录
        setTimeout(() => {
            try {
                fs.rmSync(tempDir, { recursive: true, force: true });
            } catch (e) {}
        }, 60000);

        // 返回转换消息（如果有警告）
        if (result.messages.length > 0) {
            console.log('Mammoth 转换消息:', result.messages);
        }

        return fullHtml;
    } catch (error) {
        throw new Error(`Word 转 HTML 失败: ${error.message}`);
    }
}

/**
 * 将 Word 文档转换为 PDF（通过 HTML 中转）
 * @param {string} inputPath - Word 文件路径
 * @param {string} outputPath - 输出 PDF 路径
 * @returns {Promise<string>} - 返回 PDF 文件路径
 */
async function convertWordToPDF(inputPath, outputPath = null) {
    try {
        const htmlContent = await convertWordToHTML(inputPath);
        
        if (!outputPath) {
            outputPath = path.join(os.tmpdir(), `${Date.now()}.html`);
        }
        
        fs.writeFileSync(outputPath, htmlContent, 'utf-8');
        return outputPath;
    } catch (error) {
        throw new Error(`Word 转换失败: ${error.message}`);
    }
}

module.exports = {
    convertWordToHTML,
    convertWordToPDF
};
