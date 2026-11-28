# -*- coding: utf-8 -*-
"""把「提示词训练」模块接入训练平台：CSS 变量/.m15/.pm-* + 侧栏 + 路由 + 首页卡片"""
import io, sys, os
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

BASE = r'C:\Users\ZR\Desktop\钟锐的训练场'


def rd(p):
    return open(os.path.join(BASE, p), encoding='utf-8', newline='').read()


def wr(p, t):
    open(os.path.join(BASE, p), 'w', encoding='utf-8', newline='').write(t)


def rep(t, old, new, label, path_label=''):
    if old not in t:
        raise SystemExit('❌ 未匹配：%s %s' % (label, path_label))
    if t.count(old) != 1:
        raise SystemExit('❌ 匹配 %d 次（应唯一）：%s' % (t.count(old), label))
    print('  ✅ ' + label)
    return t.replace(old, new, 1)


CRLF = '\r\n'

# ============================================================
# 1) style.css
# ============================================================
css = rd('css/style.css')

# 1.1 亮色主题变量
css = rep(css,
          '--m14:#0d9488;--m14b:#2dd4bf;--m14l:#f0fdfa;' + CRLF,
          '--m14:#0d9488;--m14b:#2dd4bf;--m14l:#f0fdfa;' + CRLF +
          '--m15:#b45309;--m15b:#f59e0b;--m15l:#fffbeb;' + CRLF,
          '亮色: 新增 --m15')

# 1.2 暗色主题变量
css = rep(css,
          '--m14:#2dd4bf;--m14b:#5eead4;--m14l:#0b2a28;' + CRLF,
          '--m14:#2dd4bf;--m14b:#5eead4;--m14l:#0b2a28;' + CRLF +
          '--m15:#fbbf24;--m15b:#fcd34d;--m15l:#2a1f0b;' + CRLF,
          '暗色: 新增 --m15')

# 1.3 .m15 作用域
css = rep(css,
          '.m14{--mc:var(--m14);--mcb:var(--m14b);--mcl:var(--m14l)}' + CRLF,
          '.m14{--mc:var(--m14);--mcb:var(--m14b);--mcl:var(--m14l)}' + CRLF +
          '.m15{--mc:var(--m15);--mcb:var(--m15b);--mcl:var(--m15l)}' + CRLF,
          '新增 .m15 作用域')

# 1.4 .pm-* 样式（追加到文件末尾）
PM_CSS = '''
/* ---------- 提示词训练 ---------- */
.pm-card{padding:13px 15px}
.pm-card .pm-hd:hover .pm-nm{color:var(--mc,var(--accent))}
.pm-nm{font-size:14px;font-weight:800;color:var(--text);line-height:1.55}
.pm-arrow{font-size:11px}
.pm-sec{font-size:12px;font-weight:800;color:var(--text2);margin:13px 0 6px;letter-spacing:.2px}
.pm-vars{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}
.pm-var{display:flex;flex-direction:column;gap:3px}
.pm-var-n{font-size:11.5px;color:var(--text3);font-family:var(--mono)}
.pm-input{width:100%;padding:6px 9px;border:1px solid var(--border);border-radius:7px;background:var(--bg);color:var(--text);font-size:12.5px;font-family:inherit}
.pm-input:focus{outline:none;border-color:var(--mc,var(--accent))}
.pm-pre{white-space:pre-wrap;word-break:break-word;max-height:340px;overflow:auto;margin:0;font-size:12px;line-height:1.75}
.pm-why{font-size:12.5px;color:var(--text2);line-height:1.85;background:var(--bg2);border-left:3px solid var(--mc,var(--accent));border-radius:6px;padding:9px 12px}
.pm-pit{margin:0;padding-left:18px;font-size:12.5px;color:var(--text2);line-height:1.85}
.pm-pit li{margin:2px 0}
.pm-src{margin-top:11px;padding-top:8px;border-top:1px dashed var(--border);font-size:11.5px;color:var(--text3);line-height:1.7}
.pm-ex{margin-top:9px}
.pm-ex summary{font-size:12px;color:var(--mc,var(--accent));cursor:pointer;padding:3px 0}
.pm-opt{display:flex;gap:8px;align-items:flex-start;padding:8px 11px;margin-bottom:6px;border:1px solid var(--border);border-radius:8px;background:var(--bg);font-size:12.5px;color:var(--text2);cursor:pointer;line-height:1.6;transition:.14s}
.pm-opt:hover{border-color:var(--mc,var(--accent));background:var(--mcl,var(--accent-light))}
.pm-opt.on{border-color:var(--mc,var(--accent));background:var(--mcl,var(--accent-light));color:var(--text)}
.pm-opt.ok{border-color:var(--green);background:rgba(5,150,105,.09);color:var(--text)}
.pm-opt.bad{border-color:var(--red);background:rgba(220,38,38,.08);color:var(--text)}
.pm-oi{flex:0 0 auto;width:17px;height:17px;border-radius:5px;background:var(--bg2);font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;color:var(--text3);margin-top:1px}
.pm-exp{margin-top:10px;padding:9px 12px;border-radius:8px;font-size:12.5px;line-height:1.85}
.pm-exp.ok{background:rgba(5,150,105,.08);border-left:3px solid var(--green);color:var(--text2)}
.pm-exp.bad{background:rgba(220,38,38,.07);border-left:3px solid var(--red);color:var(--text2)}
@media(max-width:640px){.pm-vars{grid-template-columns:1fr}}
'''
if '.pm-card{' not in css:
    if not css.endswith(CRLF):
        css += CRLF
    css += PM_CSS.replace('\n', CRLF)
    print('  ✅ 追加 .pm-* 样式')
else:
    print('  ⏭ .pm-* 已存在，跳过')

wr('css/style.css', css)

# ============================================================
# 2) index.html —— 侧栏 + 脚本
# ============================================================
ix = rd('index.html')
ix = rep(ix,
         '      <a href="#/aipm">AI 产品经理</a>' + CRLF,
         '      <a href="#/aipm">AI 产品经理</a>' + CRLF +
         '      <a href="#/prompt">提示词训练</a>' + CRLF,
         '侧栏：AI 专题 → 提示词训练')
ix = rep(ix,
         '  <script src="data/speech.js?v=v8"></script>' + CRLF,
         '  <script src="data/speech.js?v=v8"></script>' + CRLF +
         '  <script src="data/prompt.js?v=v8"></script>' + CRLF,
         '引入 data/prompt.js')
ix = rep(ix,
         '  <script src="js/speech-module.js?v=v8"></script>' + CRLF,
         '  <script src="js/speech-module.js?v=v8"></script>' + CRLF +
         '  <script src="js/prompt-module.js?v=v8"></script>' + CRLF,
         '引入 js/prompt-module.js')
wr('index.html', ix)

# ============================================================
# 3) app.js —— 路由 / 配色 / onShow / 首页卡片
# ============================================================
ap = rd('js/app.js')
ap = rep(ap,
         "  '#/speech': function (host) { SpeechModule.mount(host); }," + CRLF,
         "  '#/speech': function (host) { SpeechModule.mount(host); }," + CRLF +
         "  '#/prompt': function (host) { PromptModule.mount(host); }," + CRLF,
         "ROUTES 新增 #/prompt")
ap = rep(ap,
         "'#/academy': 'm13', '#/predict': 'm14'" + CRLF,
         "'#/academy': 'm13', '#/predict': 'm14', '#/prompt': 'm15'" + CRLF,
         "MOD_CLASS 新增 m15")
ap = rep(ap,
         "  if (hash === '#/speech') { try { SpeechModule.onShow(); } catch (e) {} }" + CRLF,
         "  if (hash === '#/speech') { try { SpeechModule.onShow(); } catch (e) {} }" + CRLF +
         "  if (hash === '#/prompt') { try { PromptModule.onShow(); } catch (e) {} }" + CRLF,
         "onShow 新增 prompt")

CARD = ("    { m: 15, icon: '✍️', t: '提示词训练', d: "
        "'6 个公开方法论的提示词模板（CO-STAR / CRISPE / RTF / 决策矩阵 / 三部分法）+ "
        "变量实时填写与一键复制 + 5 道失效机制判断练习 · 每个模板标注来源与失效条件', "
        "r: '#/prompt', ready: true, hot: true }," + CRLF)
ap = rep(ap,
         "      r: '#/predict', ready: true }," + CRLF + "  ];",
         "      r: '#/predict', ready: true }," + CRLF + CARD + "  ];",
         "首页模块卡片新增提示词训练")
wr('js/app.js', ap)

# ============================================================
# 4) prompt-module.js —— 统计卡用 b/span（与 .stat 的实际结构一致）
# ============================================================
pm = rd('js/prompt-module.js')
pairs = [
    ("'<div class=\"stat\"><div class=\"n\">' + total + '</div><div class=\"lb\">模板</div></div>'",
     "'<div class=\"stat\"><b>' + total + '</b><span>模板</span></div>'"),
    ("'<div class=\"stat em\"><div class=\"n\">' + usedN + '</div><div class=\"lb\">已用过</div></div>'",
     "'<div class=\"stat\"><b>' + usedN + '</b><span>已用过</span></div>'"),
    ("'<div class=\"stat cy\"><div class=\"n\">' + drillOk + '/' + drillTotal + '</div><div class=\"lb\">练习答对</div></div>'",
     "'<div class=\"stat\"><b>' + drillOk + '/' + drillTotal + '</b><span>练习答对</span></div>'"),
]
for a, b in pairs:
    if a in pm:
        pm = pm.replace(a, b, 1)
        print('  ✅ 统计卡结构改为 <b>/<span>')
    else:
        print('  ⚠️ 统计卡未匹配：' + a[:50])
wr('js/prompt-module.js', pm)

print('')
print('✅ 接入完成')
