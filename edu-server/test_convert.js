const { convertWordToPDF } = require('./utils/docConverter');
const path = require('path');

(async () => {
    console.log('开始测试 Word 转 PDF...\n');
    
    // 查找一个 Word 文件
    const fs = require('fs');
    const papersDir = path.join(__dirname, 'uploads', 'papers');
    
    if (!fs.existsSync(papersDir)) {
        console.log('papers 目录不存在');
        return;
    }
    
    const files = fs.readdirSync(papersDir);
    const docFiles = files.filter(f => f.endsWith('.docx') || f.endsWith('.doc'));
    
    if (docFiles.length === 0) {
        console.log('没有找到 Word 文件');
        return;
    }
    
    console.log('找到 Word 文件:', docFiles);
    
    // 测试第一个文件
    const testFile = path.join(papersDir, docFiles[0]);
    console.log('测试文件:', testFile);
    
    try {
        console.log('开始转换...');
        const outputPath = await convertWordToPDF(testFile);
        console.log('转换成功! 输出文件:', outputPath);
    } catch (error) {
        console.error('转换失败:', error.message);
        console.error('详细错误:', error);
    }
})();
