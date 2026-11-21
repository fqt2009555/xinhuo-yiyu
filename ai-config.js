/* GitHub Pages 干净版配置（方案C：借用 WorkBuddy 后台实现实时 AI）
 * ------------------------------------------------------------------
 * FORCE_LOCAL=false + mode='openai' → ai-openai-bridge.js 接管，
 * 跨域请求部署在 WorkBuddy 服务器上的 /api/ask（server.js 持阿里云百炼 Key 转发，
 * 把 SSE 流透传回来）。评委打开 GitHub 版链接即可零登录实时问答。
 * 断网 / 后台异常时 index.html 自动回落本地健康知识库（院史 + 科普）。
 *
 * 注：GitHub 版仍是纯静态页，密钥不在本前端，浏览器源码与网络请求都拿不到。
 * 后台路径 /api/ask 由 server.js 处理并带 CORS 头，sharecode 仅为平台页面访问凭证。
 */
window.AI_CONFIG = {
  FORCE_LOCAL: false,           // 方案C：关闭本地降级，走跨域后台实时 AI
  mode: "openai",               // 由 ai-openai-bridge.js 伪装 WorkBuddyCloud
  endpoint: "https://xinhuo-medical-demo.app.workbuddy.host/api/ask?sharecode=YB2YFHASRG",
  openaiModel: "qwen-flash",    // 与后台 server.js 的 LLM.model 对齐（速度优先）
  oauthRelayBaseUrl: "",
  publishableKey: ""
};
