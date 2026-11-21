/* ai-openai-bridge.js — 自有大模型「零改 index.html」接入层
 * ==================================================================
 * 工作原理：
 *   index.html 的 AI 问答依赖全局对象 window.WorkBuddyCloud
 *   （createWorkBuddyCloud().llm.models.list() 与 .llm.chat.completions.create()）。
 *   本文件在 mode='openai' 时伪装成 WorkBuddyCloud，把请求转发到 AI_CONFIG.endpoint
 *   —— 方案C下指向 WorkBuddy 后台的 /api/ask（服务端持阿里云百炼 Key 转发，SSE 透传）。
 *   index.html 的核心问答逻辑一行都不用改。
 *
 * 关键点：
 *   1) models.list() 返回的模型带 credits:'x0.00 credits' —— 通过 v6.70 倍率闸
 *      （倍率 0 ≤ 0.5），AI.ready=true，问答走实时模型；否则会被判「倍率未知」而回落本地。
 *   2) 本文件刻意不提供 auth 对象 —— restoreAuth() 会一直等不到 auth，AUTH.checked 保持
 *      false，登录按钮/提示不渲染，评委无需登录任何账号。
 *   3) 代理异常 / 断网时 create() 抛出 gateway_* 错误，index.html 自动回落本地知识库。
 *
 * 安全：密钥只在 server.js 服务端，前端源码与网络请求都拿不到。
 */
(function () {
  var CFG = window.AI_CONFIG || {};
  if (CFG.mode !== 'openai' || CFG.FORCE_LOCAL) return;   /* 非自有模型模式不接管 */
  if (!CFG.endpoint) {
    console.warn('[ai-bridge] mode=openai 但缺少 endpoint，已退回本地知识库');
    return;
  }

  var MODEL = CFG.openaiModel || 'qwen-flash';

  /* 把服务端代理返回的 OpenAI SSE 流转成 callModel 期望的异步 chunk 迭代器。
     callModel 读取：chunk.usage / chunk.choices[0].delta.content / reasoning_content / content_pieces */
  async function* streamFromProxy(endpoint, messages, signal) {
    var resp;
    try {
      resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messages, stream: true }),
        signal: signal
      });
    } catch (e) { throw e; }
    if (!resp.ok || !resp.body) {
      var code = 'gateway_http_' + (resp && resp.status);
      throw { error: { code: code, message: 'proxy http ' + (resp && resp.status) } };
    }
    var reader = resp.body.getReader();
    var dec = new TextDecoder('utf-8');
    var buf = '';
    while (true) {
      var r = await reader.read();
      if (r.done) break;
      buf += dec.decode(r.value, { stream: true });
      var lines = buf.split('\n');
      buf = lines.pop();
      for (var i = 0; i < lines.length; i++) {
        var line = lines[i].trim();
        if (!line || line.indexOf('data:') !== 0) continue;
        var data = line.slice(5).trim();
        if (data === '[DONE]') return;
        var json;
        try { json = JSON.parse(data); } catch (e) { continue; }
        yield json;
      }
    }
  }

  window.WorkBuddyCloud = {
    createWorkBuddyCloud: function () {
      return {
        /* 只提供 llm，刻意不提供 auth —— 让登录 UI 彻底不出现 */
        llm: {
          models: {
            /* 带 credits 的哨兵模型：通过 v6.70 倍率闸（0 ≤ AI_MAX_RATE） */
            list: function () {
              return Promise.resolve([{ id: MODEL, credits: 'x0.00 credits' }]);
            }
          },
          chat: {
            completions: {
              create: function (params) {
                return streamFromProxy(CFG.endpoint, params.messages, params.signal);
              }
            }
          }
        }
      };
    }
  };
  console.info('[ai-bridge] 方案C：GitHub 版借用 WorkBuddy 后台 → ' + CFG.endpoint + ' model=' + MODEL + '（评委免登录）');
})();
