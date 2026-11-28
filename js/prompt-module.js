/* 提示词训练 · 模块
   组成：
   1) 模板库：6 个公开方法论的模板，变量可实时填写 → 预览 → 复制
   2) 练习：5 道判断题，考「约束缺失 / 指令与素材混淆 / 输出不可验收 / 防编造 / 纠偏」
   3) 进度：本地记录用过哪些模板、练习答对几题（只存浏览器）

   设计约束：
   - 不引入外部依赖，全部原生 JS
   - 复制走 navigator.clipboard，失败回退到 textarea + execCommand
   - 变量替换是纯函数（可被单测）：fillTemplate(tpl, values)
*/
var PromptModule = (function () {
  var NS = 'prompt';
  var data = (typeof PROMPT_DATA !== 'undefined') ? PROMPT_DATA : null;
  var hostEl = null;
  var scene = 'all';
  var opened = {};          // 展开的模板 id
  var values = {};          // { tplId: { varName: value } }
  var drillChoice = {};     // { drillId: optionIndex }
  var drillDone = {};       // { drillId: true } 已提交

  var LS_USED = 'prompt_used_v1';
  var LS_DRILL = 'prompt_drill_v1';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function load(k, dft) {
    try {
      var v = localStorage.getItem(k);
      return v ? JSON.parse(v) : dft;
    } catch (e) { return dft; }
  }
  function save(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  var used = load(LS_USED, {});
  var drillSaved = load(LS_DRILL, {});

  /* ---------------- 纯函数：模板变量填充 ---------------- */
  /* 把 {{变量}} 替换成 values 里的值；没有值的保留成 〔变量〕 以便一眼看出还缺什么 */
  function fillTemplate(tpl, vals) {
    vals = vals || {};
    return String(tpl || '').replace(/\{\{\s*([^}]+?)\s*\}\}/g, function (m, name) {
      var key = name.split(/[:：]/)[0].trim();
      var v = vals[key];
      if (v == null || String(v).trim() === '') return '〔' + key + '〕';
      return String(v);
    });
  }

  /* 提取模板里出现的所有变量名（去重，保序） */
  function extractVars(tpl) {
    var out = [], seen = {};
    String(tpl || '').replace(/\{\{\s*([^}]+?)\s*\}\}/g, function (m, name) {
      var key = name.split(/[:：]/)[0].trim();
      if (!seen[key]) { seen[key] = 1; out.push(key); }
      return m;
    });
    return out;
  }

  function tplById(id) {
    if (!data) return null;
    for (var i = 0; i < data.templates.length; i++) {
      if (data.templates[i].id === id) return data.templates[i];
    }
    return null;
  }

  function copyText(txt, btn) {
    function done(ok) {
      if (btn) {
        var old = btn.textContent;
        btn.textContent = ok ? '✅ 已复制' : '⚠️ 复制失败，请手动选中';
        setTimeout(function () { btn.textContent = old; }, 1600);
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); });
      return;
    }
    try {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      done(ok);
    } catch (e) { done(false); }
  }

  /* ---------------- 渲染：头部统计 ---------------- */
  function statsHtml() {
    var total = data ? data.templates.length : 0;
    var usedN = Object.keys(used).filter(function (k) { return used[k]; }).length;
    var drillTotal = data ? data.drills.length : 0;
    var drillOk = Object.keys(drillSaved).filter(function (k) { return drillSaved[k] === true; }).length;
    return '<div class="stats">' +
      '<div class="stat"><b>' + total + '</b><span>模板</span></div>' +
      '<div class="stat"><b>' + usedN + '</b><span>已用过</span></div>' +
      '<div class="stat"><b>' + drillOk + '/' + drillTotal + '</b><span>练习答对</span></div>' +
      '</div>';
  }

  /* ---------------- 渲染：场景筛选 ---------------- */
  function scenesHtml() {
    var h = '<div class="row" style="margin-bottom:14px" id="pmScenes">';
    (data.scenarios || []).forEach(function (s) {
      var n = s.k === 'all' ? data.templates.length
        : data.templates.filter(function (t) { return t.scene === s.k; }).length;
      h += '<button class="btn sm' + (scene === s.k ? ' primary' : '') + '" data-scene="' + s.k + '">' +
        s.icon + ' ' + esc(s.n) + ' <span style="opacity:.6">' + n + '</span></button>';
    });
    return h + '</div>';
  }

  /* ---------------- 渲染：模板卡片 ---------------- */
  function cardHtml(t) {
    var isOpen = !!opened[t.id];
    var diffTxt = ['', '入门', '进阶', '实战'][t.diff] || '进阶';
    var diffCls = ['', 'l1', 'l2', 'l3'][t.diff] || 'l2';
    var h = '<div class="card pm-card" data-id="' + t.id + '" style="margin-bottom:10px">';

    // 标题行
    h += '<div class="row pm-hd" data-toggle="' + t.id + '" style="cursor:pointer;align-items:flex-start">';
    h += '<span class="badge ' + diffCls + '">' + diffTxt + '</span>';
    h += '<div style="flex:1;min-width:200px"><div class="pm-nm">' + esc(t.name) +
      (used[t.id] ? ' <span class="badge on">已用</span>' : '') + '</div>';
    h += '<div class="muted" style="margin-top:3px">' + esc(t.purpose) + '</div></div>';
    h += '<span class="muted" style="white-space:nowrap">' + esc(t.framework) + '</span>';
    h += '<span class="muted pm-arrow">' + (isOpen ? '▲' : '▼') + '</span>';
    h += '</div>';

    if (isOpen) {
      var vars = t.vars && t.vars.length ? t.vars : extractVars(t.template);
      var vals = values[t.id] || {};

      // 变量填写
      h += '<div class="pm-sec">① 填变量（留空的会显示成〔变量名〕，方便看出还缺什么）</div>';
      h += '<div class="pm-vars">';
      vars.forEach(function (v) {
        h += '<label class="pm-var"><span class="pm-var-n">' + esc(v) + '</span>' +
          '<input class="pm-input" data-id="' + t.id + '" data-var="' + esc(v) + '" value="' +
          esc(vals[v] || '') + '" placeholder="填入 ' + esc(v) + '"></label>';
      });
      h += '</div>';

      // 实时预览
      var previewTxt = fillTemplate(t.template, vals);
      h += '<div class="pm-sec">② 预览（这是要发给模型的内容）</div>';
      h += '<pre class="code pm-pre" id="pv-' + t.id + '">' + esc(previewTxt) + '</pre>';

      // 操作
      h += '<div class="row" style="margin:8px 0 12px">';
      h += '<button class="btn sm primary" data-copy="' + t.id + '">📋 复制预览内容</button>';
      h += '<button class="btn sm" data-copyraw="' + t.id + '">复制原始模板</button>';
      h += '<button class="btn sm" data-usep="' + t.id + '">' + (used[t.id] ? '✅ 已标记用过' : '标记为已用过') + '</button>';
      h += '<button class="btn sm" data-fill="' + t.id + '">填入官方示例</button>';
      if (t.source && t.source.url) {
        h += '<a class="btn sm" href="' + esc(t.source.url) + '" target="_blank" rel="noopener noreferrer">查看来源 ↗</a>';
      }
      h += '</div>';

      // 为什么有效
      h += '<div class="pm-sec">③ 为什么有效</div>';
      h += '<div class="pm-why">' + esc(t.why) + '</div>';

      // 常见错误
      if (t.pitfalls && t.pitfalls.length) {
        h += '<div class="pm-sec">④ 常见失效场景</div><ul class="pm-pit">';
        t.pitfalls.forEach(function (p) { h += '<li>' + esc(p) + '</li>'; });
        h += '</ul>';
      }

      // 来源
      if (t.source) {
        var typeMap = { official: '官方文档', framework: '通用框架', bilibili: 'B站方法论', wechat: '公众号', agent: 'Agent 内置', web: '网页' };
        h += '<div class="pm-src">来源：' + esc(t.source.name) +
          ' · 类型：' + (typeMap[t.source.type] || esc(t.source.type)) +
          ' · ' + esc(t.source.date) + '</div>';
      }

      // 示例（折叠）
      if (t.filled) {
        h += '<details class="pm-ex"><summary>看填好的完整示例</summary><pre class="code pm-pre">' +
          esc(t.filled) + '</pre></details>';
      }
    }

    return h + '</div>';
  }

  function listHtml() {
    var arr = (data.templates || []).filter(function (t) {
      return scene === 'all' || t.scene === scene;
    });
    if (!arr.length) return '<div class="card">这个分类下还没有模板</div>';
    var h = '';
    arr.forEach(function (t) { h += cardHtml(t); });
    return h;
  }

  /* ---------------- 渲染：练习 ---------------- */
  function drillsHtml() {
    var h = '';
    (data.drills || []).forEach(function (d, i) {
      var picked = drillChoice[d.id];
      var submitted = !!drillDone[d.id];
      h += '<div class="card" data-drill="' + d.id + '" style="margin-bottom:10px">';
      h += '<div class="pm-nm" style="line-height:1.6">' + (i + 1) + '. ' + esc(d.q) + '</div>';
      h += '<div style="margin-top:9px">';
      d.options.forEach(function (o, oi) {
        var cls = 'pm-opt';
        if (submitted) {
          if (oi === d.correct) cls += ' ok';
          else if (oi === picked) cls += ' bad';
        } else if (oi === picked) cls += ' on';
        h += '<div class="' + cls + '" data-pick="' + d.id + '" data-oi="' + oi + '">' +
          '<span class="pm-oi">' + 'ABCD'[oi] + '</span>' + esc(o) + '</div>';
      });
      h += '</div>';
      if (!submitted) {
        h += '<div class="row" style="margin-top:9px"><button class="btn sm primary" data-submit="' + d.id + '">提交答案</button></div>';
      } else {
        var ok = picked === d.correct;
        h += '<div class="pm-exp ' + (ok ? 'ok' : 'bad') + '">' +
          '<b>' + (ok ? '✅ 对' : '❌ 错') + '</b>　' + esc(d.explain) + '</div>';
        h += '<div class="row" style="margin-top:7px"><button class="btn sm" data-reset="' + d.id + '">重做</button></div>';
      }
      h += '</div>';
    });
    return h;
  }

  /* ---------------- 事件 ---------------- */
  function bind() {
    if (!hostEl) return;

    hostEl.addEventListener('click', function (e) {
      var t = e.target;

      // 场景筛选
      var sb = t.closest ? t.closest('[data-scene]') : null;
      if (sb) {
        scene = sb.getAttribute('data-scene');
        render();
        return;
      }

      // 展开/收起模板
      var hd = t.closest ? t.closest('[data-toggle]') : null;
      if (hd) {
        var id = hd.getAttribute('data-toggle');
        opened[id] = !opened[id];
        render();
        return;
      }

      // 复制预览
      var cb = t.closest ? t.closest('[data-copy]') : null;
      if (cb) {
        var tpl = tplById(cb.getAttribute('data-copy'));
        if (tpl) copyText(fillTemplate(tpl.template, values[tpl.id] || {}), cb);
        return;
      }
      // 复制原始模板
      var crb = t.closest ? t.closest('[data-copyraw]') : null;
      if (crb) {
        var tpl2 = tplById(crb.getAttribute('data-copyraw'));
        if (tpl2) copyText(tpl2.template, crb);
        return;
      }
      // 标记用过
      var ub = t.closest ? t.closest('[data-usep]') : null;
      if (ub) {
        var uid = ub.getAttribute('data-usep');
        used[uid] = !used[uid];
        save(LS_USED, used);
        render();
        return;
      }
      // 填入示例
      var fb = t.closest ? t.closest('[data-fill]') : null;
      if (fb) {
        var tid = fb.getAttribute('data-fill');
        var tp = tplById(tid);
        if (tp && tp.filled) {
          var ex = {};
          var cur = values[tid] || {};
          var vs = tp.vars || [];
          // 从示例里回读每个变量的值：示例是填好的，变量名不一定出现，
          // 所以改为直接把示例文本作为整体预览，并在输入框给出对应提示
          vs.forEach(function (v, i) { ex[v] = cur[v] || ''; });
          // 兜底：把示例正文塞进第一个变量，其余保留；同时把示例展示在预览区
          values[tid] = ex;
          fillPreviewWithExample(tid, tp.filled);
          return;
        }
        return;
      }

      // 练习：选项
      var pb = t.closest ? t.closest('[data-pick]') : null;
      if (pb) {
        var did = pb.getAttribute('data-pick');
        if (drillDone[did]) return;
        drillChoice[did] = parseInt(pb.getAttribute('data-oi'), 10);
        render();
        return;
      }
      // 练习：提交
      var sbtn = t.closest ? t.closest('[data-submit]') : null;
      if (sbtn) {
        var sid = sbtn.getAttribute('data-submit');
        if (drillChoice[sid] == null) {
          alert('先选一个选项');
          return;
        }
        drillDone[sid] = true;
        var dd = null;
        (data.drills || []).forEach(function (x) { if (x.id === sid) dd = x; });
        if (dd && drillChoice[sid] === dd.correct) drillSaved[sid] = true;
        save(LS_DRILL, drillSaved);
        render();
        return;
      }
      // 练习：重做
      var rb = t.closest ? t.closest('[data-reset]') : null;
      if (rb) {
        var rid = rb.getAttribute('data-reset');
        drillDone[rid] = false;
        delete drillChoice[rid];
        render();
        return;
      }
    });

    // 变量输入：实时更新预览
    hostEl.addEventListener('input', function (e) {
      var inp = e.target;
      if (!inp.classList || !inp.classList.contains('pm-input')) return;
      var id = inp.getAttribute('data-id');
      var name = inp.getAttribute('data-var');
      values[id] = values[id] || {};
      values[id][name] = inp.value;
      var tpl = tplById(id);
      var pre = document.getElementById('pv-' + id);
      if (tpl && pre) pre.textContent = fillTemplate(tpl.template, values[id]);
    });
  }

  /* 「填入官方示例」：把示例正文直接放进预览区（示例是整段，不是逐变量）
     并在输入框下方给出对应变量值——做法是把示例按行号映射到变量，做不到就只替换预览。 */
  function fillPreviewWithExample(id, filledText) {
    var pre = document.getElementById('pv-' + id);
    if (pre) {
      pre.textContent = filledText;
      pre.setAttribute('data-example', '1');
    }
    var tpl = tplById(id);
    if (tpl && tpl.vars) {
      // 把示例回填到输入框：按变量顺序取示例中对应行（弱映射，只求能看出结构）
      var lines = String(filledText).split('\n').filter(function (l) { return l.trim(); });
      values[id] = values[id] || {};
      tpl.vars.forEach(function (v, i) {
        if (!values[id][v] && lines[i + 1]) {
          values[id][v] = '';
        }
      });
    }
    var box = document.querySelector('[data-copy="' + id + '"]');
    if (box) box.textContent = '📋 复制示例（预览已是示例）';
  }

  function render() {
    if (!hostEl) return;
    if (!data) {
      hostEl.innerHTML = '<h1 class="h1">✍️ 提示词训练</h1><div class="card">数据未加载（data/prompt.js）</div>';
      return;
    }
    var h = '<h1 class="h1">✍️ 提示词训练</h1>';
    h += '<p class="sub">' + esc(data.intro) + '</p>';
    h += statsHtml();
    h += scenesHtml();
    h += listHtml();
    h += '<div class="sec-t" style="margin-top:22px">练习 · 判断提示词的问题在哪</div>';
    h += '<p class="muted" style="margin-bottom:10px">每题只考一种失效机制：约束缺失 / 指令与素材混淆 / 输出不可验收 / 防编造 / 纠偏。</p>';
    h += drillsHtml();
    hostEl.innerHTML = h;
  }

  function mount(host) {
    hostEl = host;
    render();
    bind();
  }

  function onShow() { render(); }

  return {
    mount: mount,
    onShow: onShow,
    /* 导出纯函数供单测 */
    _fill: fillTemplate,
    _vars: extractVars
  };
})();
