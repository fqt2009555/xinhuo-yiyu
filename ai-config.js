/* GitHub Pages 干净版配置（v6.84 起：关闭实时 AI，纯本地知识库）
 * ------------------------------------------------------------------
 * FORCE_LOCAL=true → 不加载任何云 SDK、不发任何模型请求，
 * 问答全部由内联在 index.html 里的 486 篇科普 + 院史库作答。
 * 效果：这一版零后端、零密钥、零 token 成本，也不需要分享码。
 *
 * 为什么关掉：GitHub 版是可公开传播的镜像，让它替 AI 版分担 token
 * 没有收益（钱记在同一本账上），却多了一条跨域依赖和一份被刷的风险。
 * AI 版（WorkBuddy 托管）仍保留实时大模型，两边链接都在。
 *
 * 需要恢复实时 AI 时：把 FORCE_LOCAL 改回 false，并把 endpoint 填回
 * AI 版（preview/ai-config.js）同款地址，即该版域名下的 /api/ask。
 * 注意：改回后本页会跨域依赖 AI 版后台，后台不可用时自动回落本地知识库。
 */
window.AI_CONFIG = {
  FORCE_LOCAL: true,            // v6.84：GitHub 版强制本地知识库，不调用任何模型
  mode: "openai",               // 保留给桥接层判断；FORCE_LOCAL 为真时桥接不会被调用
  endpoint: "",                 // 已清空：本版不存在任何模型端点
  openaiModel: "",              // 同上，避免误判为可用模型
  oauthRelayBaseUrl: "",
  publishableKey: ""
};
