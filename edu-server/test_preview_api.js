const http = require('http');

// 测试 PDF 预览（直接访问）
const testPdfUrl = (url) => {
    return new Promise((resolve, reject) => {
        console.log('\n测试 PDF 访问:', url);
        
        const req = http.get(`http://127.0.0.1:8081${url}`, (res) => {
            console.log('状态码:', res.statusCode);
            console.log('Content-Type:', res.headers['content-type']);
            
            if (res.statusCode === 200 && res.headers['content-type']?.includes('pdf')) {
                console.log('✓ PDF 文件可正常访问!');
                resolve(true);
            } else {
                console.log('✗ PDF 文件无法访问');
                resolve(false);
            }
        });
        
        req.on('error', (err) => {
            console.log('请求失败:', err.message);
            resolve(false);
        });
    });
};

(async () => {
    // 测试各个 PDF 文件
    const pdfFiles = [
        '/api/uploads/papers/1779625029697-475227055-中考预测模拟卷.pdf',
        '/api/uploads/papers/1779624894915-313329669-2026年4月初中毕业年级模拟考试.pdf',
        '/api/uploads/papers/1779763806275-257395907-2026年三模.pdf',
    ];
    
    for (const url of pdfFiles) {
        await testPdfUrl(url);
    }
})();
