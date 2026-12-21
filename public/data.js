window.BEGIN_SEED_VERSION = 4;

window.BEGIN_CATEGORIES = [
  { id: 'favorites', name: '我的收藏' },
  { id: 'official', name: '同济校园' },
  { id: 'ai', name: 'AI 助手' },
  { id: 'study', name: '学术与网课' },
  { id: 'daily', name: '开发与日常' }
];

window.BEGIN_DEFAULT_FAVORITES = [
  '1sys', 'canvas', 'batchtj', 'gaoshu', 'chatgpt', 'deepseek', 'github', 'bilibili'
];

window.BEGIN_SEED = [
  // ── 同济校园（精选高频 9 项） ──────────────────────────────────────
  { id: '1sys', title: '1系统教务', description: '选课、课表与成绩查询', url: 'https://1.tongji.edu.cn', icon: '🎓', category: 'official' },
  { id: 'canvas', title: 'Canvas 平台', description: '课程公告、课件与作业', url: 'https://canvas.tongji.edu.cn/', icon: '📘', category: 'official' },
  { id: 'batchtj', title: 'BatchTJ 签到', description: 'Canvas 课堂批量扫码签到', url: 'https://sign.muririn.cn/', icon: '✅', category: 'official' },
  { id: 'gaoshu', title: '高数同步课堂', description: '同济高等数学同步课程', url: 'https://gaoshutongbu.tongji.edu.cn/index.htm', icon: '🔢', category: 'official' },
  { id: 'look', title: '智慧教学媒体', description: '课堂录播与回看复习', url: 'https://look.tongji.edu.cn', icon: '🎥', category: 'official' },
  { id: 'mail', title: '同济邮箱', description: '学生教育邮箱', url: 'https://mail.tongji.edu.cn/', icon: '📧', category: 'official' },
  { id: 'yunpan', title: '同济云盘', description: '校内大文件与网盘存储', url: 'https://yunpan.tongji.edu.cn/', icon: '☁️', category: 'official' },
  { id: 'software', title: '同济正版软件', description: 'MATLAB / Office / Windows', url: 'https://software.tongji.edu.cn/', icon: '💻', category: 'official' },
  { id: 'agi', title: '同济 AI 平台', description: '校内免费大模型服务', url: 'https://agi.tongji.edu.cn/', icon: '🧠', category: 'official' },

  // ── AI 助手（精选主力 5 项） ───────────────────────────────────────
  { id: 'chatgpt', title: 'ChatGPT', description: 'OpenAI 全能对话助手', url: 'https://chatgpt.com/', icon: '💬', category: 'ai' },
  { id: 'gemini', title: 'Gemini', description: 'Google 多模态 AI 助手', url: 'https://gemini.google.com/', icon: '♊', category: 'ai' },
  { id: 'deepseek', title: 'DeepSeek', description: '深度求索推理与编程模型', url: 'https://chat.deepseek.com/', icon: '🐋', category: 'ai' },
  { id: 'kimi', title: 'Kimi 智能助手', description: '长论文与 PDF 总结分析', url: 'https://kimi.moonshot.cn/', icon: '🌙', category: 'ai' },
  { id: 'doubao', title: '豆包 AI', description: '国内免梯语音与问答助手', url: 'https://www.doubao.com/', icon: '🫘', category: 'ai' },

  // ── 学术与网课（11 项） ────────────────────────────────────────────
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
  { id: 'ocs', title: 'OCS 网课助手', description: '网课辅助脚本文档', url: 'https://docs.ocsjs.com', icon: '📖', category: 'study' },

  // ── 开发与日常（4 项） ─────────────────────────────────────────────
  { id: 'github', title: 'GitHub', description: '开源代码托管与项目检索', url: 'https://github.com/', icon: '🐙', category: 'daily' },
  { id: 'bilibili', title: '哔哩哔哩', description: '学习教程、番剧与科技区', url: 'https://www.bilibili.com/', icon: '📺', category: 'daily' },
  { id: 'zhihu', title: '知乎', description: '专业问答与校园经验分享', url: 'https://www.zhihu.com/', icon: '💡', category: 'daily' },
  { id: 'xiaohongshu', title: '小红书', description: '生活攻略与数码好物', url: 'https://www.xiaohongshu.com/', icon: '📕', category: 'daily' }
];
