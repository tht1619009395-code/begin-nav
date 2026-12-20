window.BEGIN_SEED_VERSION = 3;

window.BEGIN_CATEGORIES = [
  { id: 'favorites', name: '我的收藏' },
  { id: 'official', name: '同济校园' },
  { id: 'ai', name: 'AI 助手' },
  { id: 'study', name: '学术与网课' },
  { id: 'tools', name: '效率与选课' },
  { id: 'daily', name: '日常与影音' }
];

window.BEGIN_DEFAULT_FAVORITES = [
  '1sys', 'canvas', 'batchtj', 'space', 'chatgpt', 'deepseek', 'github', 'bilibili'
];

window.BEGIN_SEED = [
  // ── 同济校园（精选高频核心入口） ──────────────────────────────────
  { id: '1sys', title: '1系统教务', description: '选课、课表与成绩查询', url: 'https://1.tongji.edu.cn', icon: '🎓', category: 'official' },
  { id: 'canvas', title: 'Canvas 平台', description: '课程公告、课件与作业', url: 'https://canvas.tongji.edu.cn/', icon: '📘', category: 'official' },
  { id: 'batchtj', title: 'BatchTJ 签到', description: 'Canvas 课堂批量扫码签到', url: 'https://sign.muririn.cn/', icon: '✅', category: 'official' },
  { id: 'all-portal', title: '一网通办', description: '班车预约、办事与证明', url: 'https://all.tongji.edu.cn/', icon: '📋', category: 'official' },
  { id: 'space', title: '图书馆座位预约', description: '研习室与自习座位预约', url: 'https://space.tongji.edu.cn/h5/', icon: '🪑', category: 'official' },
  { id: 'library', title: '同济图书馆', description: '馆藏检索与校内数据库', url: 'https://www.lib.tongji.edu.cn/', icon: '📚', category: 'official' },
  { id: 'ecard', title: '校园一卡通', description: '余额查询、充值与账单', url: 'https://yikatong.tongji.edu.cn/', icon: '💳', category: 'official' },
  { id: 'power', title: '宿舍购电', description: '寝室电费在线充值', url: 'http://goudian.tongji.edu.cn/', icon: '⚡', category: 'official' },
  { id: 'mail', title: '同济邮箱', description: '学生教育邮箱', url: 'https://mail.tongji.edu.cn/', icon: '📧', category: 'official' },
  { id: 'yunpan', title: '同济云盘', description: '校内大文件与网盘存储', url: 'https://yunpan.tongji.edu.cn/', icon: '☁️', category: 'official' },
  { id: 'look', title: '智慧教学媒体', description: '课堂录播与回看复习', url: 'https://look.tongji.edu.cn', icon: '🎥', category: 'official' },
  { id: 'stadium', title: '体育场馆预约', description: '羽毛球、乒乓球与游泳馆', url: 'https://stadium.tongji.edu.cn', icon: '🏓', category: 'official' },
  { id: 'tjhq', title: '同济后勤', description: '宿舍报修与校园宽带', url: 'https://tjhq.tongji.edu.cn', icon: '🔧', category: 'official' },
  { id: 'itongjis', title: '第二课堂', description: '校园活动与劳动学时', url: 'https://itongjis.tongji.edu.cn/', icon: '🎡', category: 'official' },
  { id: 'rank', title: '自助查排名', description: '登录后再点一次直达', url: 'https://zzfw.tongji.edu.cn/wec-self-print-app-console/mobile.html#/mobile/orderDetail?id=1798312171055091713', icon: '🏆', category: 'official' },
  { id: 'software', title: '同济正版软件', description: 'MATLAB / Office / Windows', url: 'https://software.tongji.edu.cn/', icon: '💻', category: 'official' },
  { id: 'vpn', title: '同济 VPN', description: '校外访问校内教务与论文', url: 'https://nic.tongji.edu.cn/9006/list.htm', icon: '🔒', category: 'official' },
  { id: 'agi', title: '同济 AI 平台', description: '校内免费大模型服务', url: 'https://agi.tongji.edu.cn/', icon: '🧠', category: 'official' },

  // ── AI 助手（高频主力） ────────────────────────────────────────────
  { id: 'chatgpt', title: 'ChatGPT', description: 'OpenAI 全能对话助手', url: 'https://chatgpt.com/', icon: '💬', category: 'ai' },
  { id: 'gemini', title: 'Gemini', description: 'Google 多模态 AI 助手', url: 'https://gemini.google.com/', icon: '♊', category: 'ai' },
  { id: 'deepseek', title: 'DeepSeek', description: '深度求索推理与编程模型', url: 'https://chat.deepseek.com/', icon: '🐋', category: 'ai' },
  { id: 'claude', title: 'Claude', description: '长文本写作与代码专家', url: 'https://claude.ai/', icon: '✴️', category: 'ai' },
  { id: 'kimi', title: 'Kimi 智能助手', description: '长论文与 PDF 总结分析', url: 'https://kimi.moonshot.cn/', icon: '🌙', category: 'ai' },
  { id: 'doubao', title: '豆包 AI', description: '国内免梯语音与问答助手', url: 'https://www.doubao.com/', icon: '🫘', category: 'ai' },
  { id: 'gamma', title: 'Gamma PPT', description: 'AI 一键生成演示文稿', url: 'https://gamma.app', icon: '📊', category: 'ai' },
  { id: 'assistant', title: '卓越星感想助手', description: '同济 AI 平台专用智能体', url: 'https://agent.tongji.edu.cn/product/llm/chat/cs68u58q76vmvhitgtrg', icon: '✨', category: 'ai' },

  // ── 学术与网课 ─────────────────────────────────────────────────────
  { id: 'cnki', title: '中国知网 CNKI', description: '中文期刊与学位论文检索', url: 'https://www.cnki.net/', icon: '📑', category: 'study' },
  { id: 'scholar', title: 'Google 学术', description: '外文论文检索与引用', url: 'https://scholar.google.com/', icon: '🔎', category: 'study' },
  { id: 'overleaf', title: 'Overleaf', description: '在线 LaTeX 论文与报告排版', url: 'https://www.overleaf.com/', icon: '🍃', category: 'study' },
  { id: 'deepl', title: 'DeepL 翻译', description: '高精度学术英语翻译', url: 'https://www.deepl.com/translator', icon: '🌐', category: 'study' },
  { id: 'wolfram', title: 'WolframAlpha', description: '微积分与线性代数求解', url: 'https://www.wolframalpha.com/', icon: '📐', category: 'study' },
  { id: 'cet', title: '四六级成绩查询', description: 'CET-4 / CET-6 官方查分', url: 'https://cjcx.neea.edu.cn/html1/folder/21033/653-1.htm', icon: '📝', category: 'study' },
  { id: 'mooc', title: '中国大学 MOOC', description: '慕课网课与公开课', url: 'https://www.icourse163.org/', icon: '🎧', category: 'study' },
  { id: 'chaoxing', title: '超星学习通', description: '学习通网页版入口', url: 'https://www.chaoxing.com/', icon: '📕', category: 'study' },
  { id: 'zhihuishu', title: '智慧树', description: '智慧树在线课程平台', url: 'https://online.zhihuishu.com/onlineSchool/student/index', icon: '🌳', category: 'study' },
  { id: 'ketangpai', title: '课堂派', description: '课堂互动与作业提交', url: 'https://www.ketangpai.com/#/main', icon: '🧮', category: 'study' },

  // ── 效率与选课工具 ─────────────────────────────────────────────────
  { id: 'github', title: 'GitHub', description: '开源代码托管与项目检索', url: 'https://github.com/', icon: '🐙', category: 'tools' },
  { id: 'yourtj', title: 'YourTJ 社区', description: '同济学生交流与经验贴', url: 'https://f.yourtj.de/', icon: '🟠', category: 'tools' },
  { id: 'tongji-select', title: '通济选课', description: '同济课程筛选与评教参考', url: 'https://course.f1justin.com/', icon: '🐱', category: 'tools' },
  { id: 'schedule', title: '同济排课助手', description: '模拟选课与时间冲突检查', url: 'https://xk.xialing.icu/', icon: '🗓️', category: 'tools' },
  { id: 'stirling', title: 'Stirling PDF', description: '在线 PDF 合并、拆分与转换', url: 'https://pdf.is/?lang=zh_CN', icon: '📄', category: 'tools' },
  { id: 'photopea', title: 'Photopea', description: '免安装网页版 PS 修图', url: 'https://www.photopea.com', icon: '🎨', category: 'tools' },
  { id: 'excalidraw', title: 'Excalidraw', description: '极简手绘风格流程图白板', url: 'https://excalidraw.com/', icon: '✏️', category: 'tools' },
  { id: 'tinypng', title: 'TinyPNG', description: '无损智能图片在线压缩', url: 'https://tinypng.com/', icon: '🐼', category: 'tools' },
  { id: 'ocs', title: 'OCS 网课助手', description: '网课辅助脚本文档', url: 'https://docs.ocsjs.com', icon: '📖', category: 'tools' },
  { id: 'onetj', title: '一块钱第三方', description: '同济校园轻量网页工具', url: 'https://flowerblackg.github.io/onetj-webapp', icon: '🪙', category: 'tools' },

  // ── 日常与影音 ─────────────────────────────────────────────────────
  { id: 'bilibili', title: '哔哩哔哩', description: '学习教程、番剧与科技区', url: 'https://www.bilibili.com/', icon: '📺', category: 'daily' },
  { id: 'zhihu', title: '知乎', description: '专业问答与校园经验分享', url: 'https://www.zhihu.com/', icon: '💡', category: 'daily' },
  { id: 'xiaohongshu', title: '小红书', description: '生活攻略与数码好物', url: 'https://www.xiaohongshu.com/', icon: '📕', category: 'daily' },
  { id: 'weread', title: '微信读书', description: '网页版电子书阅读与笔记', url: 'https://weread.qq.com/', icon: '📖', category: 'daily' },
  { id: 'feishu', title: '飞书文档', description: '小组作业协作与在线文档', url: 'https://www.feishu.cn/', icon: '🕊️', category: 'daily' },
  { id: 'music163', title: '网易云音乐', description: '自习歌单与在线听歌', url: 'https://music.163.com/', icon: '🎵', category: 'daily' },
  { id: 'quark', title: '夸克网盘', description: '资料转存与云端下载', url: 'https://pan.quark.cn/', icon: '🌀', category: 'daily' },
  { id: 'baidupan', title: '百度网盘', description: '课程资料与压缩包分享', url: 'https://pan.baidu.com/', icon: '💾', category: 'daily' }
];
