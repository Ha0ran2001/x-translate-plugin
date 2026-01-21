// background.js

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'translate') {
        translateText(request.text)
            .then(result => sendResponse({ translatedText: result }))
            .catch(error => {
                console.error('Background translation error:', error);
                sendResponse({ error: error.message });
            });
        return true; // 保持消息通道开启以进行异步响应
    }
});

async function translateText(text) {
    // 使用 Google Translate 的免费接口 (client=gtx)
    // sl=auto (源语言自动检测)
    // tl=zh-CN (目标语言简体中文)
    // dt=t (返回翻译文本)
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh-CN&dt=t&q=${encodeURIComponent(text)}`;
    
    try {
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // 解析返回结果
        // data[0] 是一个数组，包含翻译的段落
        // 每个段落结构通常为 [translated_text, source_text, ...]
        if (data && data[0]) {
            // 将所有段落的翻译结果拼接起来
            return data[0].map(item => item[0]).join('');
        } else {
            throw new Error('Invalid response format from Google Translate');
        }
    } catch (error) {
        console.error('Translation failed:', error);
        throw error;
    }
}
