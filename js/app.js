/* 应用入口：路由 + 首页 + 模块导航 + 自检 */
/* ===== 主题（与个人网站共用 localStorage 键：theme / themeColor）===== */
function toggleTheme(){
  var h=document.documentElement;
  var isDark=h.getAttribute('data-theme')==='dark';
  var next=isDark?'light':'dark';
  h.setAttribute('data-theme',next);
  var btn=document.getElementById('themeToggle');
  if(btn) btn.textContent=next==='dark'?'☀️':'🌙';
  try{ localStorage.setItem('theme',next); }catch(e){}
}
function setColorTheme(name){
  document.documentElement.setAttribute('data-theme-color',name);
  try{ localStorage.setItem('themeColor',name); }catch(e){}
  var dots=document.querySelectorAll('.theme-dot');
  Array.prototype.forEach.call(dots,function(d){
    d.classList.toggle('active', d.classList.contains(name));
  });
}
function zh_initThemeUI(){
  var isDark=document.documentElement.getAttribute('data-theme')==='dark';
  var btn=document.getElementById('themeToggle');
  if(btn) btn.textContent=isDark?'☀️':'🌙';
  var box=document.getElementById('themeDots');
  if(!box) return;
  var colors=['indigo','ocean','emerald','rose','amber','slate'];
  var names={indigo:'靛蓝',ocean:'深海蓝',emerald:'墨绿金',rose:'玫瑰金',amber:'琥珀暖',slate:'石墨灰'};
  var cur=document.documentElement.getAttribute('data-theme-color')||'indigo';
  box.innerHTML=colors.map(function(c){
    return '<span class="theme-dot '+c+(c===cur?' active':'')+'" title="'+names[c]+'" onclick="setColorTheme(\''+c+'\')"></span>';
  }).join('');
}

var App = (function () {

  /* 能力模型：策略运营 + AI 产品 两个方向的能力要求（目标等级 1-5） */
  var ABILITY = [
    { n:'SQL 数据提取',      why:'两个方向的硬门槛，面试第一关；不会 SQL 基本过不了简历筛', target:5, hard:true,  radarId:'sql',      mod:'SQL 训练场',    r:'#/sql' },
    { n:'数据分析与问题拆解', why:'从"取数"到"给出结论"的核心能力，决定你是执行还是分析',   target:5, hard:true,  radarId:'analysis', mod:'数据集实验室 + Python 案例', r:'#/lab' },
    { n:'AI / LLM / Agent 理解', why:'AI 产品岗硬性要求；运营岗也越来越多要求"懂 AI 提效"', target:5, hard:true,  radarId:'ai',       mod:'AI 产品经理 · AI Agent', r:'#/aipm' },
    { n:'AI 提升运营效率',    why:'能落地自动化才算真懂；面试要讲出"我做过、省了多少时间"', target:4, hard:true,  radarId:'aieff',    mod:'AI Agent 实操',  r:'#/agent' },
    { n:'量化拆解 · 系统思考', why:'把模糊现象拆成可验证假设——Case 面试的核心考察点',      target:4, hard:true,  radarId:'think',    mod:'Case 拆解训练',  r:'#/case' },
    { n:'实验分析 (A/B)',    why:'增长岗必备；AI 功能上线也要靠实验验证，不会就无法做决策', target:4, hard:false, radarId:'ab',       mod:'实验分析训练',   r:'#/abtest' },
    { n:'指标体系设计',       why:'产品与运营都要"定义成功"；指标体系是数据驱动的前提',     target:4, hard:false, radarId:'metric',   mod:'指标设计工坊',   r:'#/metrics' },
    { n:'PRD 与需求表达',     why:'运营转产品的最大短板；不会写 PRD 就无法独立负责需求',     target:4, hard:true,  radarId:null,       mod:'AI 产品经理 · PRD 工坊', r:'#/aipm' },
    { n:'运营 SOP / 工作流设计', why:'把一次性方案变成可复用流程，是"资深"与"执行"的分界',   target:3, hard:false, radarId:'sop',      mod:'Case 拆解训练',  r:'#/case' },
    { n:'方法论沉淀',         why:'面试时最能体现成长性；也能让团队复制你的打法',           target:3, hard:false, radarId:'method',   mod:'能力雷达',       r:'#/radar' }
  ];

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------- 首页 ---------- */
  function renderHome(host) { Studio.home(host); }

  function renderSoon(host, name) {
    host.innerHTML = '<div class="h1"><span class="grad">' + esc(name || '该模块') + '</span></div>' +
      '<div class="sub">规划中 · 按阶段实施</div>' +
      '<div class="card"><div style="font-size:13px;line-height:1.9;color:var(--txt2)">' +
      '这个模块还没开发。当前已上线的是 <b style="color:var(--cy)">阶段 1 · SQL 训练场</b>。<br>' +
      '先把 SQL 练到至少 L1-L3 全通（尤其是业务场景题），再上后面的模块效果更好。</div>' +
      '<div style="margin-top:12px"><a class="btn primary" href="#/sql">▶ 去练 SQL</a> <a class="btn ghost" href="#/home">返回首页</a></div></div>';
  }

  /* ---------- 路由 ---------- */
  var ROUTES = {
    '#/home': function (host) { renderHome(host); },
    '#/plan': function (host) { PlanModule.mount(host); },
    '#/sql': function (host) { SQLModule.mount(host); },
    '#/data': function (host) { DataModule.mount(host); },
    '#/python': function (host) { PyCaseModule.mount(host); },
    '#/aipm': function (host) { AipmModule.mount(host); },
    '#/lab': function (host) { LabModule.mount(host); },
    '#/metrics': function (host) {
      QuizModule.mount(host, { ns: 'metrics', type: 'multi', title: '指标设计工坊', suffix: '用户增长',
        sub: '给业务场景 → 从候选指标里挑出该纳入指标体系的 · 自动判分 · 含虚荣指标陷阱',
        data: METRICS_QUIZZES, meta: METRICS_META });
    },
    '#/abtest': function (host) {
      QuizModule.mount(host, { ns: 'abtest', type: 'single', title: '实验分析训练', suffix: 'A/B 判读',
        sub: '给实验数据 → 判断能不能上线 / 下一步做什么 · 自动判分 · 每题一个真实高频错误',
        data: ABTEST_QUIZZES, meta: ABTEST_META });
    },
    '#/case': function (host) { CaseModule.mount(host); },
  '#/workflow': function (host) { WorkflowModule.mount(host); },
  '#/speech': function (host) { SpeechModule.mount(host); },
  '#/prompt': function (host) { PromptModule.mount(host); },
    '#/academy': Studio.reader,
    '#/study': function(host){AcademyModule.mount(host);},
    '#/economy': Studio.economy,
    '#/interview': Studio.interview,
    '#/career': Studio.career,
'#/predict': function (host) { Predict.mount(host); },
    '#/agent': function (host) { AgentModule.mount(host); },
    '#/radar': function (host) { RadarModule.mount(host); }
  };

  /* 路由 → 模块配色作用域（让每个模块的主标题/强调色不同） */
  var MOD_CLASS = {
    '#/plan': 'm0', '#/sql': 'm1', '#/lab': 'm2', '#/metrics': 'm3', '#/abtest': 'm4',
    '#/case': 'm5', '#/agent': 'm6', '#/radar': 'm7',
    '#/python': 'm8', '#/data': 'm9', '#/aipm': 'm10', '#/workflow': 'm11', '#/speech': 'm12', '#/study': 'm13', '#/predict': 'm14', '#/prompt': 'm15'
  };

  function nav() {
    var parts = location.hash.split('/'), id = parts[2] || '';
    var hash = parts.slice(0,2).join('/') || '#/home';
    if (!ROUTES[hash]) hash = '#/home';
    var host = document.getElementById('view');
    if (!host) return;
    host.className = 'fadein' + (MOD_CLASS[hash] ? ' ' + MOD_CLASS[hash] : '');
    document.body.dataset.page = hash.slice(2);
    Studio.before(host);
    ROUTES[hash](host,id);
    Studio.after(host,hash.slice(2),id);
    Array.prototype.forEach.call(document.querySelectorAll('.side-group a[href^="#/"]'), function (a) {
      a.classList.toggle('on', a.getAttribute('href') === (hash === '#/study' ? '#/academy' : hash));
    });
    if (hash === '#/plan') { try { PlanModule.onShow(); } catch (e) {} }
    if (hash === '#/sql') { try { SQLModule.onShow(); } catch (e) {} }
    if (hash === '#/lab') { try { LabModule.onShow(); } catch (e) {} }
    if (hash === '#/metrics' || hash === '#/abtest') { try { QuizModule.onShow(); } catch (e) {} }
    if (hash === '#/case') { try { CaseModule.onShow(); } catch (e) {} }
    if (hash === '#/agent') { try { AgentModule.onShow(); } catch (e) {} }
  if (hash === '#/workflow') { try { WorkflowModule.onShow(); } catch (e) {} }
  if (hash === '#/speech') { try { SpeechModule.onShow(); } catch (e) {} }
  if (hash === '#/prompt') { try { PromptModule.onShow(); } catch (e) {} }
  if (hash === '#/study') { try { AcademyModule.onShow(); } catch (e) {} }
    if (hash === '#/radar') { try { RadarModule.onShow(); } catch (e) {} }
    if (hash === '#/python') { try { PyCaseModule.onShow(); } catch (e) {} }
    if (hash === '#/data') { try { DataModule.onShow(); } catch (e) {} }
    if (hash === '#/aipm') { try { AipmModule.onShow(); } catch (e) {} }
    /* 同步导出进度摘要（供同源的个人网站读取） */
    try { TP.exportSummary(); } catch (e) {}
    window.scrollTo(0, 0);
  }

  /* ---------- 自检（部署验证用：?selftest=1）---------- */
  function selfTest() {
    var box = document.createElement('div');
    box.id = 'selftestOut';
    box.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(box);
    SQLRunner.init(function () {}).then(function () {
      var res = SQLRunner.selfTest(SQL_QUESTIONS);
      var lab = SQLRunner.selfTestLab(LAB_QUESTIONS);
      var all = res.concat(lab);
      var pass = all.filter(function (r) { return r.ok; }).length;
      var lines = all.map(function (r) { return (r.ok ? 'PASS' : 'FAIL') + ' ' + r.id + ' rows=' + r.rows + ' cols=' + r.cols + (r.err ? ' err=' + r.err : ''); });
      box.textContent = 'SELFTEST_RESULT ' + pass + '/' + all.length + ' (SQL ' + res.filter(function(r){return r.ok;}).length + '/' + res.length + ', LAB ' + lab.filter(function(r){return r.ok;}).length + '/' + lab.length + ')\n' + lines.join('\n');
      document.title = 'SELFTEST ' + pass + '/' + all.length;
      if (window.console) console.log(box.textContent);
    }).catch(function (e) {
      box.textContent = 'SELFTEST_RESULT 0 ERROR ' + (e.message || e);
      document.title = 'SELFTEST ERROR';
    });
  }

  /* ---------- 启动 ---------- */
  function boot() {
    zh_initThemeUI();
    Studio.boot();
    window.addEventListener('hashchange', nav);
    nav();
    if (/[?&]selftest=1/.test(location.search)) selfTest();
  }

  return { boot: boot, soon: function (n) { location.hash = '#/home'; setTimeout(function () { renderSoon(document.getElementById('view'), n); }, 30); }, ABILITY: ABILITY };
})();

document.addEventListener('DOMContentLoaded', App.boot);

/* 侧边栏折叠（状态存 localStorage，刷新后保持） */
(function () {
  function applyFold(v) {
    var side = document.getElementById('side');
    var btn = document.getElementById('sideFold');
    if (!side) return;
    side.classList.toggle('folded', !!v);
    if (btn) btn.textContent = v ? '›' : '‹';
    try { localStorage.setItem('tp_side_folded', v ? '1' : '0'); } catch (e) {}
  }
  function init() {
    var btn = document.getElementById('sideFold');
    if (!btn) return;
    var saved = null;
    try { saved = localStorage.getItem('tp_side_folded'); } catch (e) {}
    if (saved === '1') applyFold(true);
    btn.onclick = function () {
      var side = document.getElementById('side');
      applyFold(!(side && side.classList.contains('folded')));
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
