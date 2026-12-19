/* 钟锐的训练场 · 仅使用本地数据，只有主动点开资料才访问外部网站。 */
var Studio = (function(D){
'use strict';
const $ = s=>document.querySelector(s);
const esc = s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const get=k=>TP.getNote('studio',k), set=(k,v)=>TP.setNote('studio',k,String(v));
const num=x=>String(x).padStart(2,'0'), pct=(v,n=1)=>(v>0?'+':'')+v.toFixed(n)+'%';
const link=(s,name,cl='')=>'<a class="'+cl+'" href="#/'+s+'">'+esc(name)+'</a>';
const external=(k,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(D.urls[k])+'">'+esc(label)+' ↗</a>';
const refs=s=>s.split(';').map(r=>external(...r.split('|'))).join('');
const ref=s=>link(...s.split('|'),'zr-link');
const tag=t=>'<div class="zr-eyebrow">'+esc(t)+'</div>';
const block=(t,p)=>'<div class="zr-point"><b>'+esc(t)+'</b><p>'+esc(p)+'</p></div>';
const tabs=(id,options)=>'<div class="zr-tabs" id="'+id+'">'+options.map((s,i)=>'<button type="button" aria-pressed="'+(!i)+'">'+s+'</button>').join('')+'</div>';
function toggle(id,fn){let btns=Array.from(document.querySelectorAll('#'+id+' button'));btns.forEach((b,i)=>b.onclick=()=>{btns.forEach(v=>v.setAttribute('aria-pressed',b===v));fn(i)})}
const cases=D.cases, iv=D.interviews, qs=D.quick;
const topics=[['数据分析','sq py'],['经营与增长','biz ch ex'],['AI 应用','at pr'],['思维与判断','st lo sy'],['金融基础','fin'],['日常与沟通','re he'],['按需查阅','tax ins']];
const expansions={st04:'interview/dedup|两个端都涨，总量怎么跌了',sq04:'python/c07|用 pandas 检查合并',st01:'interview/ai|怎样查严重误报',pr03:'interview/ai|AI 评测',py05:'interview/python|排查两份报表',sq06:'interview/streak|连续登录七天',biz02:'interview/gmv|电商销售额下滑',biz04:'interview/subsidy|预算分配',fin01:'economy/stock|用今年的指数练习',fin05:'economy/fund|基金持仓重合',ex04:'interview/ad|广告试验',sy03:'economy/house|全国和三城房价',sy01:'economy/credit|贷款是怎样变化的',ch02:'lab/lab01|渠道质量',lo02:'economy/trade|补贴与增量',pr04:'interview/gmv|字段缺失时如何回答',at05:'economy/ai|比较合格成本'};
const units=()=>AcademyModule._courses().flatMap(c=>c.units.map(u=>({id:u.id,name:qs[u.id][0],group:c.name,extra:[u.title,u.goal,...(ACADEMY.units.find(v=>v.id===u.id)?.concepts||[])].join(' ')})));
const paths=[
 ['01','数据分析','客户从哪里流失？','academy/sq04|连接与去重','sql/q18|SQL 留存','python/c11|Python 复算','interview/python|排查差异'],
 ['02','金融与宏观','一笔钱如何流动？','economy/house|住房','economy/rent|租金','economy/credit|银行','economy/consumer|消费','economy/stock|股票','economy/fund|基金'],
 ['03','经营与增长','补贴真的带来新客吗？','economy/trade|政策','academy/ch04|增量','interview/subsidy|预算','lab/lab02|渠道取舍'],
 ['04','AI 应用','模型投入值得吗？','economy/ai|成本','academy/pr03|验收','interview/ai|产品改进','workflow|工作流'],
 ['05','思维与表达','我的解释还有漏洞吗？','academy/st04|分群','academy/lo04|反例','interview/dau|归因','speech|口述'],
 ['06','行业与职业','换行业，哪些能力能带走？','economy/car|制造','economy/logistics|物流','economy/cash|财报','career|选岗']
];
function boot(){
 const b=$('#zrMenu');b.onclick=()=>{let open=document.body.classList.toggle('zr-open');b.setAttribute('aria-expanded',String(open));b.textContent=open?'收起 ×':'导航 ☰'};
 $('#side').addEventListener('click',e=>{if(e.target.closest('a')&&document.body.classList.contains('zr-open'))b.click()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('zr-open'))b.click()});
}
function before(host){if(document.body.classList.contains('zr-open'))$('#zrMenu').click();host.removeAttribute('style');}
function mobilePick(host){
 host.querySelectorAll('.qlist').forEach(list=>{
  if(!list.querySelector('.qitem'))return;
  let box=document.createElement('select');box.className='zr-mobile-pick';box.setAttribute('aria-label','切换练习');
  const draw=()=>{
   if(!list.isConnected)return;
   const items=[...list.querySelectorAll('.qitem')];
   box.replaceChildren(...items.map((el,i)=>new Option(el.innerText.trim().replace(/\s+/g,' ')||el.textContent.trim(),i,false,el.classList.contains('on'))));
   box.onchange=()=>items[+box.value]?.click();
  };
  list.before(box);draw();
  new MutationObserver(draw).observe(list,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
 });
}
function after(host,k,id){
 if(k==='academy'||k==='study')$('.side-group a[href="#/academy"]').classList.add('on');
 if(id&&/^[a-z0-9]+$/.test(id)){
  if(k==='study'&&qs[id])AcademyModule.open(id);
  if(k==='sql'&&SQL_QUESTIONS.some(q=>q.id===id))SQLModule.select(id);
  if(k==='lab'&&LAB_QUESTIONS.some(q=>q.id===id))LabModule.select(id);
  if(k==='python'&&PY_CASES.some(q=>q.id===id))PyCaseModule.select(id);
 }
 if(['sql','python','lab'].includes(k))mobilePick(host);
 if(['sql','lab','python','metrics','abtest','case','aipm','workflow','study','predict','plan','radar'].includes(k)){
  let rel={sql:'interview/retention|面试 · 留存 SQL',lab:'interview/gmv|面试 · 销售下滑',python:'interview/python|面试 · 留存排错',metrics:'interview/dau|面试 · 活跃下跌',abtest:'interview/ad|面试 · 广告实验',case:'interview/gmv|面试 · 经营拆解',aipm:'interview/ai|面试 · AI 业务',workflow:'interview/model|面试 · 模型选择',predict:'economy|回看行业证据',plan:'home|按问题选学习路径',radar:'career|对照职业方向'}[k];
  let last=get('last'),ret=target(last);
  if(rel)host.insertAdjacentHTML('afterbegin','<div class="zr-back">'+(ret?link(last,'← '+ret):link('home','← 首页'))+ref(rel)+'</div>');
 }
}
function target(route){
 let [k,id]=route.split('/');
 if(k==='academy'&&Object.hasOwn(qs,id))return qs[id][0];
 if(k==='economy')return cases.find(c=>c.id===id)?.name;
 if(k==='interview')return iv.find(c=>c.id===id)?.title;
}
function remember(k,id){set('last',k+'/'+id);set(k,id)}
function home(h){
 let r=get('last'),t=target(r),due=Predict.stats(Predict.load()).due;
 let top=iv.find(v=>v.id===get('interview'))||iv[0];
 h.innerHTML=`<div class="zr zr-home"><div class="zr-strip">${tag('今日学习')}<span>${link('predict',due?'有 '+due+' 条判断待核对':'预测日志 ↗')}</span></div>
 <div class="zr-resume">${link(t?r:'academy/st04',t?'继续阅读　'+t:'从这里开始　两个渠道，谁的转化更好？')}<a href="#/academy">全部课程 →</a></div>
 <div class="zr-leadgrid"><a class="zr-feature" href="#/economy/house">${tag('金融与行业　/　2018 — 2026')}<h1>从 2018 年到现在，<br>房价走到了哪里？</h1><p>把全国走势和广州、深圳、赣州放在一起看，再聊聊租金。</p>${preview()}<div class="zr-footline"><span>70 城等权 · 较 2018.11</span><strong>看走势与政策　→</strong></div></a>
 <div class="zr-pair"><a href="#/interview/${top.id}" class="zr-card">${tag('大厂面试　/　'+top.company)}<h2>${esc(top.title)}</h2><p>${esc(top.ask)}</p><strong>练一次回答　→</strong></a>
 <a href="#/economy/stock" class="zr-card">${tag('市场观察　/　2026.12.18')}<h2>A 股今年跌了多少？</h2><p>三条指数，三个答案。再把盈利、估值与政策放回同一条时间线。</p><strong>拆开指数看看　→</strong></a></div></div>
 <div class="zr-strip zr-hd"><h2>按问题学</h2><span>每一步都可以单独打开</span></div><div class="zr-paths">${paths.map(([n,name,q,...steps])=>`<section class="zr-card">${tag(n+'　'+name)}<h3>${q}</h3><div class="zr-trail">${steps.map(ref).join('<i>›</i>')}</div></section>`).join('')}</div>
 <div class="zr-strip zr-hd"><h2>政策观察</h2><span>资料截至 ${D.asof}</span></div>${policyList(3)}
 <div class="zr-strip zr-hd"><h2>专项与工具</h2></div><div class="zr-tools">${[...document.querySelectorAll('.side-group a')].slice(1).map(a=>link(a.hash.slice(2),a.textContent)).join('')}</div></div>`;
}
function shell(h,mode,title,items,cur,render){
 let economy=mode==='economy',academy=mode==='academy',current=items.indexOf(cur),group=academy?cur.group:economy?cur.group:cur.theme;
 let list=items.map((v,i)=>({...v,n:i+1,bucket:academy?v.group:economy?v.group:v.theme,title:academy||economy?v.name:v.title}));
 let groups=Array.from(new Set(list.map(v=>v.bucket)));
 let menu=`<div class="zr-index"><div class="zr-topline"><b>${title}</b><span>${list.length} ${academy?'节':economy?'个案例':'题'}</span></div><input id="zrFind" type="search" aria-label="搜索${title}" placeholder="${academy?'搜课程、概念、编号':economy?'搜行业、现象或政策':'搜公司或技能'}"><div id="zrOptions"></div></div>`;
 h.innerHTML=`<div class="zr zr-grid"><details id="zrShelf"><summary>${title}　·　${esc(group)} <span>换${academy?'课':economy?'案例':'题'}　⌄</span></summary>${menu}</details>
 <article class="zr-story">${render(cur,current)}<div class="zr-bottom">${current?link(mode+'/'+items[current-1].id,'← 上一'+(academy?'节':economy?'篇':'题')):link('home','← 首页')}${current<list.length-1?link(mode+'/'+items[current+1].id,'接着看　'+list[current+1].title+' →','zr-action'):link('home','回到学习路径 →','zr-action')}</div></article></div>`;
 let side=$('#zrShelf'),mq=matchMedia('(min-width: 1090px)');side.open=mq.matches;
 const adapt=()=>{if(side.isConnected)side.open=mq.matches;else mq.removeEventListener('change',adapt)};
 if(shell.unbind)shell.unbind();shell.unbind=()=>mq.removeEventListener('change',adapt);mq.addEventListener('change',adapt);
 function populate(){
  let q=$('#zrFind').value.trim().toLowerCase();
  let draw=g=>{
    let xs=list.filter(v=>v.bucket===g&&(!q||JSON.stringify(v).toLowerCase().includes(q)||academy&&qs[v.id].join().toLowerCase().includes(q)));
    if(!xs.length)return '';
    return `<details class="zr-group" ${!academy||g===group||q?'open':''}><summary>${esc(g)} <small>${xs.length}</small></summary>${xs.map(v=>`<a ${cur.id===v.id?'aria-current="page"':''} href="#/${mode}/${v.id}"><small>${academy?(TP.getNote('academy',v.id+'_learned')?'✓':v.id.slice(-2)):num(v.n)}</small><span>${esc(v.title)}${mode==='interview'?'<em>'+v.company+' · '+v.post+'</em>':''}</span></a>`).join('')}</details>`
  };
  $('#zrOptions').innerHTML=(academy?topics.map(([n,p])=>{let out=groups.filter(g=>p.split(' ').includes(list.find(v=>v.bucket===g).id.slice(0,-2))).map(draw).join('');return out?'<div class="zr-label">'+n+'</div>'+out:''}).join(''):groups.map(draw).join(''))||'<p>没有匹配，换个关键词试试。</p>';
  if(academy)$('#zrOptions').insertAdjacentHTML('beforeend',link('study/'+cur.id,'完整讲义与全局索引 ↗','zr-link'));
  let sel=$('#zrOptions [aria-current]');if(!q&&sel&&mq.matches)$('#zrOptions').scrollTop=Math.max(0,sel.offsetTop-130);
 }
 populate();$('#zrFind').oninput=populate;
 side.addEventListener('click',e=>{if(!mq.matches&&e.target.closest('a'))side.open=false});
 remember(mode,cur.id);
}
function reader(h,id){
 let all=units().sort((a,b)=>topics.findIndex(v=>v[1].split(' ').includes(a.id.slice(0,-2)))-topics.findIndex(v=>v[1].split(' ').includes(b.id.slice(0,-2))));
 let u=all.find(v=>v.id===(id||get('academy')))||all.find(v=>v.id==='st04');
 shell(h,'academy','学习学院',all,u,v=>{
  let [name,core,eg]=qs[v.id],a=v.id.slice(0,-2),ex=expansions[v.id]||({fin:'economy/credit|用真实金融数据串起来',st:'interview/dau|排查活跃下滑',ex:'interview/ad|读一个商业实验',ch:'interview/growth|做一次客户分层',biz:'interview/profit|经营分析面试',py:'python/c07|Python 合并案例',sq:'sql/q14|去写 SQL',sy:'economy/logistics|物流与经营',re:'speech|表达训练',at:'economy/ai|AI 成本分析',pr:'interview/ai|面试中的 AI 案例',lo:'interview/dedup|找一个反例'})[a];
  return `<div class="zr-strip">${tag('学习学院　/　'+v.group)}<span>${v.id.toUpperCase()}</span></div><h1>${name}</h1><div class="zr-idea">${core}</div>
  <section class="zr-slab">${tag('例题')}<p>${eg}</p>${v.id==='fin09'?external('sf26','顺丰控股三季报'):''}${kitBox(({st04:'simpson',st01:'alarm',at05:'cost',fin06:'pe',fin05:'fund',py05:'dup',sq04:'orders',ch02:'unit'})[v.id])}</section>
  <div class="zr-buttons"><button class="zr-action" id="zrRead"></button>${link('study/'+v.id,'完整讲义与选做练习','zr-plain')}</div>
  ${ex?'<div class="zr-extend">'+tag('在这里用一次')+ref(ex)+'</div>':''}
  ${['tax','ins','he'].includes(a)?'<small>按需查阅。原讲义中的时点规则与示例仅供学习，具体决定请核对当期官方说明或咨询专业人员。</small>':''}
  <details class="zr-more"><summary>我想留一句笔记</summary>${note('read-'+v.id,'换个场景，我会怎么判断？')}</details>`
 });
 const btn=$('#zrRead'),already=()=>TP.getNote('academy',u.id+'_learned')==='1';
 function paint(){btn.textContent=already()?'✓ 已学习　撤回':'标记已学习';let active=$('#zrOptions [aria-current] small');if(active)active.textContent=already()?'✓':u.id.slice(-2)}
 paint();btn.onclick=()=>{TP.setNote('academy',u.id+'_learned',already()?'':'1');paint();TP.exportSummary()};bindNotes();wireKit()
}
function note(k,txt){return `<label class="zr-note">${esc(txt)}<textarea data-store="${k}" rows="3" placeholder="在这里写下想法…">${esc(get(k))}</textarea><small>仅保存在当前浏览器</small></label>`}
function bindNotes(){document.querySelectorAll('[data-store]').forEach(e=>e.oninput=()=>{set(e.dataset.store,e.value);if(e.nextElementSibling?.tagName==='SMALL')e.nextElementSibling.textContent=get(e.dataset.store)===e.value?'已保存到当前浏览器':'未能保存，请复制到本地'})}
function bars(title,rows,unit='%'){
 const max=Math.max(1,...rows.map(r=>Math.abs(r[1]))),neg=rows.some(r=>r[1]<0),pos=rows.some(r=>r[1]>0),zero=neg?(pos?50:100):0;
 return `<div class="zr-bars"><b>${title}</b>${rows.map(([l,n])=>{let w=Math.abs(n)/max*(pos&&neg?48:98);return `<div><span>${l}</span><div class="zr-track"><i style="width:${w}%;left:${n<0?zero-w:zero}%" class="${n<0?'down':''}"></i><u style="left:${zero}%"></u></div><strong>${n>0&&unit==='%'?'+':''}${n}${unit}</strong></div>`}).join('')}</div>`
}
const kits={
 rent:['新增可出租房源（套）',0,45,22,1,x=>['新增租约 15 套','空置房'+(x>15?'增加 '+(x-15)+' 套':x===15?'不变':'减少 '+(15-x)+' 套'),'承接上例，期初空置 20 套，60 户续租不变，期末空置 '+(20+x-15)+' 套。假设没有其他变动，空房减少时租金才更可能有上行压力。此处不能推出涨幅。']],
 mort:['贷款本金（万元）',20,150,100,5,x=>{const pay=p=>x*10000*(p/1200)/(1-(1+p/1200)**-360);return ['2.85% 月供约 '+pay(2.85).toFixed(0)+' 元','2.60% 约 '+pay(2.6).toFixed(0)+' 元','举例按等额本息 30 年、利率全期固定，每月差约 '+(pay(2.85)-pay(2.6)).toFixed(0)+' 元。不代表实际可贷额度。']}],
 loan:['本月新放贷款（万元）',0,150,80,5,x=>['还本 95 万元','净变化 '+(x-95)+' 万元','假定不计其他调整。净减少也可以有新放款。']],
 basket:['汽油占原预算（%）',0,35,10,1,x=>['多花 '+(40*x*.237).toFixed(1)+' 元','总支出涨 '+(.237*x).toFixed(2)+'%','固定 4000 元购物篮，只调整汽油价格。']],
 discount:['合资格手机优惠后价格（元）',1000,7000,4000,100,x=>{let n=x>6000?0:Math.min(.15*x,500);return ['补贴 '+n+' 元','到手 '+(x-n)+' 元','按 2026 年这项规则演算，超过 6000 元不在该价格范围内。']}],
 share:['新能源产量（万辆）',100,260,208.7,.1,x=>['占总量 '+(x/309.7*100).toFixed(1)+'%','其余 '+(309.7-x).toFixed(1)+' 万辆','模拟总量固定在 309.7 万辆，只改变结构。']],
 mix:['高价快递占比（%）',0,100,30,5,x=>['普通件 5 元','平均 '+(5+x*.05).toFixed(2)+' 元','模拟高价件固定 10 元，改变结构就能改变平均值。']],
 cash:['本期收款（万元）',0,100,0,5,x=>['应收 '+(100-x)+' 万','现金净变动 '+(x-75)+' 万','已支付 75 万元采购款。毛利始终 25 万。']],
 pe:['市场给出的市盈率（倍）',5,25,10,1,x=>['对应价格 '+(x*1.2).toFixed(2)+' 元','较原来 '+pct((x*1.2/15-1)*100),'假设每股盈利从 1 元升到 1.2 元，原价 15 元。']],
 fund:['基金 A 的配置比例（%）',0,100,50,5,x=>['基金 B 占 '+(100-x)+'%','合计持有甲 '+(10+.2*x).toFixed(1)+'%','假设 A 持有甲 30%，B 持有甲 10%。']],
 cost:['人工时薪（元）',0,180,60,5,x=>['甲 '+((24+x*.75)/90).toFixed(2)+' 元/条','乙 '+((8+80*x/60)/88).toFixed(2)+' 元/条','甲调用 24 元、复核 45 分、合格 90 条。乙为 8 元、80 分与 88 条。先检查严重错误，再比较每条合格成本。']],
 simpson:['两边按同一新客占比比较（%）',0,100,75,5,x=>['新渠道 '+(5+.15*x).toFixed(2)+'%','旧渠道 '+(4+.11*x).toFixed(2)+'%','这是相同构成下的估算，仍不能直接证明因果。']],
 alarm:['一万台中的故障数',100,2000,100,100,x=>['真报 '+x*.99,'误报 '+((10000-x)*.01).toFixed(0),'告警中真故障约占 '+(99*x/(98*x+10000)*100).toFixed(1)+'%。']],
 dup:['同一人额外登录次数',0,20,1,1,x=>['按行 '+((53+x)/194*100).toFixed(2)+'%','按人 27.32%','正确分子是 53 个不同的人。']],
 orders:['已有买家追加订单',0,20,0,1,x=>['连接后 '+(637+x)+' 行','买家 122 人','追加订单不改变下单人数。']],
 unit:['乙的留存率（%）',5,100,25,5,x=>['甲 20 元/人','乙 '+(800/x).toFixed(2)+' 元/人','获取单价 8 元，留存多少才能比甲便宜？']]
};
function kitBox(id){if(!kits[id])return '';let [l,a,b,v,step]=kits[id];return `<div class="zr-kit" data-kit="${id}">${tag('动手算　·　模拟')}<label for="zrR">${l} <output id="zrNum">${v}</output></label><input type="range" min="${a}" max="${b}" value="${v}" step="${step}" id="zrR"><div id="zrK" aria-live="polite"></div></div>`}
function wireKit(){let r=$('#zrR');if(!r)return;let k=r.closest('[data-kit]').dataset.kit;let draw=()=>{let [a,b,c]=kits[k][5](+r.value);$('#zrNum').textContent=r.value;$('#zrK').innerHTML=`<div><b>${a}</b><b>${b}</b></div><small>${c}</small>`};r.oninput=draw;draw()}

const cities=['广州','深圳','赣州','70 城等权'];
function series(type,base=0) {
 const rows=D.history.map(v=>[v[0]]);
 for(let col=1+type*4;col<=4+type*4;col++){
  let n=100;let path=D.history.map((v,i)=>{if(i)n*=v[col]/100;return n});
  let ref=base==='peak'?Math.max(...path):path[base];
  path.forEach((p,i)=>rows[i].push(p/ref*100));
 }
 return rows
}
function lineSvg(data,mini=false,pick=0){
 const names=mini?['新房','二手房']:cities, W=mini?440:620,H=mini?141:229,left=mini?22:50,right=W-(mini?22:28),
  low=Math.floor(Math.min(...data.flatMap(r=>r.slice(1)))/10)*10,
  high=Math.ceil(Math.max(...data.flatMap(r=>r.slice(1)))/10)*10,
  x=i=>left+(right-left)*i/(data.length-1),y=v=>14+(H-51)*(high-v)/(high-low||1);
 let g='';
 for(let v=low;v<=high;v+=10){
  g+=`<path d="M${left} ${y(v)}H${right}" stroke="currentColor" opacity="${v===100?.42:.12}" stroke-dasharray="${v===100?'5 3':'0'}"/>`;
  if(!mini)g+=`<text x="0" y="${y(v)+5}">${v}</text>`
 }
 for(let c=1;c<=names.length;c++){
  if(pick&&pick!==c&&c!==4)continue;
  g+=`<polyline class="zr-c${c}" fill="none" stroke-width="${c===4?3:3.8}" stroke-linecap="round" stroke-linejoin="round" points="${data.map((r,i)=>x(i)+','+y(r[c])).join(' ')}"/>`;
  data.forEach((r,i)=>{g+=`<circle cx="${x(i)}" cy="${y(r[c])}" r="${i===data.length-1?4.8:3.3}" class="zr-c${c}" stroke-width="2.2" fill="var(--card)"><title>${r[0]} 年 11 月 · ${names[c-1]} ${r[c].toFixed(2)}</title></circle>`})
 }
 data.forEach(([d],i)=>{if(i%2===0)g+=`<text x="${x(i)}" y="${H-6}" text-anchor="middle">${d}</text>`});
 return `<svg role="img" aria-label="${mini?'70 城新房与二手房':'广州、深圳、赣州与 70 城'}年度走势，每年 11 月取样" viewBox="0 0 ${W} ${H}" class="zr-chart">${g}</svg>`
}
function preview(){
 let n=series(1),s=series(0);
 return `<div class="zr-minichart"><div class="zr-legend"><span>新房　${pct(n.at(-1)[4]-100)}</span><span>二手房　${pct(s.at(-1)[4]-100)}</span></div>${lineSvg(s.map((r,i)=>[r[0],n[i][4],r[4]]),true)}</div>`
}
function national(rent){
 let rows=D.country,price=r=>Math.round(r[2]/r[1]*10000), val=r=>rent?r[3]:price(r),top=Math.max(...rows.map(r=>Math.abs(val(r))));
 let graph=`<div class="zr-yearbars ${rent?'zr-rents':''}">${rows.map(r=>`<div><div><i style="height:${Math.abs(val(r))/top*(rent?66:100)}%;${rent?(val(r)<0?'top:68%;background:var(--zr-warm)':'bottom:32%'):''}"></i></div><b>${rent?pct(r[3]):price(r)}</b><time>${r[0]}</time></div>`).join('')}</div>`;
 return `<div class="zr-figure"><b>${rent?'全国租赁房房租 · 每年 11 月同比':'全国新建商品住宅 · 成交均价估算'}</b><small>${rent?'国家统计局 CPI 分项，比较去年同月。':'每年 1–11 月累计，元/平方米。下方可看量、价与原表。'}</small>${graph}
 <p>${rent?'2026 年前 11 个月，全国新建商品住宅销售面积同比下降 15.0%。11 月的全国房租也比去年同期低 0.5%。可以排除“新房少卖就一定涨租”，但两项指标都没有告诉我们到底增加了多少租客。':'2025 到 2026 年，这个均价从 10,029 升到 10,117 元。同期 70 城新房等权指数在 11 月同比下降约 2.5%。累计与单月、成交面积权重与城市等权都会造成差异。'}</p>
 <details class="zr-more"><summary>逐年核对${rent?'房租和新房成交面积':'销售面积与金额'}</summary><div class="zr-table">
 <table><thead><tr><th>年份</th><th>万㎡</th>${rent?'<th>房租同比</th><th>来源</th>':'<th>亿元</th><th>元/㎡</th>'}</tr></thead><tbody>${rows.map(r=>`<tr><td>${external('nt'+r[0],r[0])}</td><td>${r[1]}</td>${rent?`<td>${pct(r[3])}</td><td>${external('rc'+r[0],'CPI')}</td>`:`<td>${r[2]}</td><td>${price(r)}</td>`}</tr>`).join('')}</tbody></table></div>
 <p>年份链接是国家统计局每年 1–11 月房地产开发和销售表。面积和金额取商品房销售中“其中住宅”两行，均价 = 亿元 ÷ 万平方米 × 10,000。各年用当期公布值，统计范围变化时，官方同比按可比口径另算。</p></details>
 ${rent?'':`<details class="zr-more"><summary>为什么均价上涨，我家的房子却在降价？</summary><p>假设两个区域每平方米卖 1 万、3 万。上期各卖一半，均价 2 万。本期各跌 10%，但高价区占成交面积的 80%，混合均价变成 2.34 万。每个区域都跌，合起来却涨。这个例子仅演示成交结构的作用。</p>${ref('academy/st04|用新老客转化率再算一次')}</details>`}</div>`
}
function rentPanel(){
 return national(true)+`<details class="zr-more" open><summary>广州、深圳和赣州，租房体感一样吗？</summary>
 <p>中国房价行情 · 2026 年 11 月住宅样本</p><table><thead><tr><th>城市</th><th>元/月/㎡</th><th>月变化</th></tr></thead><tbody>${D.rents.map(([s,p,d,k])=>`<tr><td>${external(k,s)}</td><td>${p.toFixed(2)}</td><td>${pct(d,2)}</td></tr>`).join('')}</tbody></table>
 <p>同一个广州，中指研究院显示月租下降，中国房价行情的样本均值却上升。两家取样房源、户型和计算方式可能不同。用它们决定是否续租前，先比较同一小区同类房的实际签约价。</p><small>两省榜单是动态页面，以上保留 11 月读数。平台均值不能代表全市合同价。赣州蓉江新区的保障房评估标准也不能直接和它相比。</small></details>`
}
function historyBox(){
 return `<div class="zr-figure"><div class="zr-strip"><b>住宅价格指数</b>${tabs('zrType',['新房','二手房'])}</div>
 <div class="zr-legend" id="zrCities">${cities.map((s,i)=>i===3?'<span>70 城等权</span>':`<button aria-pressed="false">${s}</button>`).join('')}<small>每年 11 月 · 起点 = 100</small></div>
 <div id="zrHistory"></div><div class="zr-strip zr-base"><span>比较起点</span>${tabs('zrBase',['2018 年','2021 年','样本高点'])}</div>
 <div id="zrDelta" aria-live="polite"></div><small>点城市名可单独对照，再点恢复。全国参考取 70 城市辖区，城市等权估算，未覆盖县镇。下方另列全国新房成交均价。</small>
 <details class="zr-more"><summary>每年 11 月同比与计算方法</summary><p>每年取国家统计局表 1 新建商品住宅、表 2 二手住宅。同比指数 97.7 即比去年同月低 2.3%。先把 2018 年 11 月设为 100，逐年乘以当年同比指数 ÷ 100。70 城每年先平均同比指数，再连乘。</p><div id="zrRaw" class="zr-table"></div>
 <p>样本高点按各自九个 11 月选取。基期调整、取整和样本变化都会带来误差。折线连接采样点，不能读成逐月变化。二手房缺少同口径全国成交均价，保留样本走势。</p><div class="zr-sources">${external('ph4.1','编制方法')}<a href="data/住宅价格同比指数.csv" download>下载 70 城明细 ↓</a></div></details></div>
 <div class="zr-strip zr-rentlink">${link('economy/rent','买房的人少了，租金会不会涨？　→')}</div>${national(false)}`
}
function wireHistory(){
 let type=1,start=0,pick=0;
 const buttons=[...document.querySelectorAll('#zrCities button')];
 function draw(){
  let data=series(type,start),initial=series(type);
  $('#zrHistory').innerHTML=lineSvg(data,false,pick);
  buttons.forEach((b,i)=>{b.classList.toggle('muted',!!pick&&i+1!==pick);b.setAttribute('aria-pressed',String(i+1===pick))});
  $('#zrDelta').innerHTML='<div class="zr-comparison">'+cities.map((s,i)=>{
   let peak=initial.reduce((a,b)=>a[i+1]>=b[i+1]?a:b)[0],d=data.at(-1)[i+1]-100;
   if(pick&&i!==3&&i+1!==pick)return '';
   return `<div>${s}　<strong>${pct(d)}</strong><small>较 ${start==='peak'?peak+' 年样本高点':data[start][0]+' 年 11 月'}</small></div>`
  }).join('')+'</div>';
  $('#zrRaw').innerHTML=`<table><thead><tr><th>原表</th><th>广州</th><th>深圳</th><th>赣州</th><th>70 城</th></tr></thead><tbody>${D.history.map(r=>`<tr><td>${external('hh'+r[0],r[0])}</td>${r.slice(1+4*type,5+4*type).map(x=>'<td>'+pct(x-100)+'</td>').join('')}</tr>`).join('')}</tbody></table>`
 }
 buttons.forEach((b,i)=>b.onclick=()=>{pick=pick===i+1?0:i+1;draw()});
 toggle('zrType',n=>{type=1-n;draw()});toggle('zrBase',n=>{start=[0,3,'peak'][n];draw()});draw();
 toggle('zrPeriod',n=>{$('#zrShort').innerHTML=bars(cases[0].chart,cases[0].values.map(r=>[r[0],r[n+1]]))})
}


const updates=[
 ['2026.12.09–10','中央经济工作会议','留意 2027 年金融支持与服务消费。会议部署不能用于解释此前的 11 月数据。','pt17','consumer'],
 ['2026.11.27','资本市场长期资金','从引导入市到实际买入有时间差。用指数、持仓和资金流交叉核对。','pt13','stock'],
 ['2026.01.01','消费品补贴与税收变化','分清补贴让人提前买、换得更好，还是多买了。','pt10','trade'],
 ['2025.09.15','住房租赁条例','观察闲置房源是否真正进入出租市场。','rcD','rent'],
 ['2025.08.26','人工智能+','先区分政策目标、个人使用和企业付费。','pol4','ai'],
 ['2025.06.01','企业回款规则','从验收到收款，把每段等待分别量出来。','pol6.1','cash'],
 ['2024.11','降低物流成本','读懂全国费用率后，换到单一客户算毛利。','pt3','logistics']
];
function policyList(n){return '<div class="zr-news">'+updates.slice(0,n).map(([date,t,s,url,to])=>`<div><time>${date}</time><div>${link('economy/'+to,t+'　→')}<small>${s}</small></div>${external(url,'原文')}</div>`).join('')+'</div>'}
const predictions={
rent:'下期国家统计局 CPI 表中，租赁房房租同比是否大于 0？',
house:'下一期国家统计局 70 城月报中，广州二手住宅环比指数是否小于 100？',credit:'下一期央行金融统计中，住户中长期贷款当月净增是否为正？',consumer:'下一期全国月报的核心 CPI 同比是否仍高于总体 CPI？',trade:'下一期可比月报中，通讯器材类零售额同比是否仍高于家电及音像类？',car:'下期全国规上工业月报中，新能源汽车产量同比是否仍高于汽车总产量同比？',logistics:'广东下一期累计快递收入同比增速是否仍高于累计件量增速？',cash:'下期全国规上工业企业应收账款平均回收期是否仍高于上年同期？',stock:'从今天收盘起至验证日或之前最近交易日，沪深 300 的价格回报是否高于上证指数？',fund:'下次披露时，我选的两只基金前十大持仓是否有至少 3 家重合？请补充产品与报告期。',ai:'未来四周，我核实的广深 AI 运营职位中是否至少有 3 个明确要求上线后评测？'};
function forecast(v){
 return `<details class="zr-more"><summary>写下判断，到期用数据验证</summary><p>${v.test}</p><form id="zrPredict"><label>可判定的问题<textarea required name="q" rows="3">${esc(predictions[v.id])}</textarea></label><div class="zr-predict"><label>我认为会发生（%）<input type="number" min="0" max="100" name="p" required></label><label>回看日<input type="date" required name="d"></label></div><button class="zr-action">加入预测日志</button> ${link('predict','打开日志 →')}<p role="status" id="zrResult"></p></form><small>写清指标、区间与数据源。若发布推迟或口径改变，先保留未判定。</small></details>`
}
function economy(h,id){
 let c=cases.find(v=>v.id===(id||get('economy')))||cases[0];
 shell(h,'economy','金融与行业',cases,c,(v,i)=>`<div class="zr-strip">${tag(num(i+1)+'　/　'+v.group)}<span>资料 ${D.asof}</span></div>
 <h1>${v.title}</h1><p class="zr-intro">${v.key}</p>
 ${!i?historyBox():''}
 ${!i?'<details class="zr-more" id="zrRecent"><summary>拉近到 2026 年 11 月，看新房和二手房</summary>'+tabs('zrPeriod',['环比','同比']):''}
 <div class="zr-figure"><div id="zrShort">${bars(v.chart,v.values,v.id==='credit'?' 万亿':v.id==='ai'?' 元':'%')}</div><small>${v.caption}</small></div>${!i?'</details>':''}
 ${v.id==='rent'?rentPanel():''}
 <div class="zr-chain">${v.chain.map(s=>'<span>'+s+'</span>').join('<i>→</i>')}</div>
 <div class="zr-idea">${v.example}</div>${v.id==="rent"?kitBox(v.kit):""}
 <h2>政策什么时候起作用？</h2>
 <ol class="zr-timeline">${v.dates.map(([d,n,p,s])=>`<li><time>${d}</time><div><b>${n}</b><p>${p} ${external(s,'来源')}</p></div></li>`).join('')}</ol>
 ${block('一种解释',v.why)}${block('再换个角度',v.other)}${v.id==='rent'?'':kitBox(v.kit)}
 <div class="zr-slab">${tag('什么证据会改变判断')}<p>${v.test}</p>${forecast(v)}</div>
 <div class="zr-extend">${tag('用到工作里')}<p>${v.job}</p>${ref(v.ref)}</div>
 <div class="zr-sources">${refs(v.src)}</div><small>数据为注明时点的资料快照。政策按当时文件讲解，模拟值用于理解机制，不构成投资建议。</small>
 <details class="zr-more"><summary>跨行业政策时间线</summary>${policyList()}</details>`);
 if(c.id==='house')wireHistory();wireKit();
 $('#zrPredict').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target),res=Predict.add('【'+c.name+'】'+f.get('q').trim(),Number(f.get('p')),f.get('d'));$('#zrResult').textContent=res.ok?'已写入预测日志。到期后可回看。':res.error;if(res.ok)e.target.querySelector('button').disabled=true}
}
function sqlRun(){
 let run=$('#zrRun');if(!run)return;
 run.onclick=async()=>{let out=$('#zrOut');run.disabled=true;out.textContent='载入本地数据…';try{
 await SQLRunner.init();let r=SQLRunner.run($('#zrSql').value);
 if(r.blocked||!r.cols.length){out.textContent=r.reason||'没有返回结果。';return}
 out.innerHTML=`<small>共 ${r.rows.length} 行 · 最多预览 40 行</small><table><thead><tr>${r.cols.map(k=>'<th>'+esc(k)+'</th>').join('')}</tr></thead><tbody>${r.rows.slice(0,40).map(row=>'<tr>'+row.map(v=>'<td>'+esc(v??'NULL')+'</td>').join('')+'</tr>').join('')}</tbody></table>`
 }catch(e){out.textContent=e.message}finally{run.disabled=false}}
}
function interview(h,id){
 let cur=iv.find(v=>v.id===(id||get('interview')))||iv[0];
 shell(h,'interview','大厂面试',iv,cur,v=>`<div class="zr-strip">${tag(v.company+'　/　'+v.post)}<span>${v.theme}</span></div>
 <h1>${v.title}</h1><p class="zr-intro">${v.original}</p>
 <div class="zr-original">${external(v.src,'牛客 · '+v.kind)}<small>${v.date}　·　考点转述，未经企业确认</small></div>
 <div class="zr-slab">${tag('模拟面试　·　改编题')}<h3>${v.ask}</h3>${note('answer-'+v.id,'我的回答（选填）')}
 <div class="zr-buttons"><button class="zr-action" id="zrAns">查看参考思路</button><button id="zrClock" class="zr-plain">练习口述 90 秒</button></div></div>
 <div id="zrAnswer" hidden>${v.steps.map((p,i)=>block(['先确认','再推理','作决定'][i],p)).join('')}
 ${v.lang==='SQL'?`<div class="zr-slab">${tag('在原数据集上运行　·　SQLite')}<textarea spellcheck="false" id="zrSql" aria-label="SQL 参考查询">${esc(v.code)}</textarea><button class="zr-action" id="zrRun">运行查询</button><div class="zr-table" role="status" id="zrOut"></div></div>`:v.code?`<p>参考代码 · 复用原训练场数据表，在本地 Python 中运行</p><pre>${esc(v.code)}</pre>`:''}
 <details class="zr-more"><summary>追问　${v.probe}</summary><p>${v.extra}</p></details>
 <div class="zr-slab">${tag('回看自己的回答')}<div class="zr-check">${v.checks.map((t,i)=>`<label><input type="checkbox" data-item="${i}" ${get('iv-'+v.id+i)==='1'?'checked':''}>${t}</label>`).join('')}</div></div></div>
 <div class="zr-extend">${tag('接着练')}${ref(v.ref)}</div><small>原帖只用于说明考点出处。题干情境、示例数据、解题步骤和追问均为训练场改编。面经有年份和轮次差异，不能据此推断当前题库。</small>`);
 bindNotes();sqlRun();
 let a=$('#zrAns'),panel=$('#zrAnswer');a.onclick=()=>{panel.hidden=!panel.hidden;a.textContent=panel.hidden?'查看参考思路':'收起答案';if(!panel.hidden)panel.scrollIntoView({block:'nearest'})};
 document.querySelectorAll('[data-item]').forEach(el=>el.onchange=()=>set('iv-'+cur.id+el.dataset.item,el.checked?'1':'0'));
 let clock=$('#zrClock'),timer;
 clock.onclick=()=>{if(timer){clearInterval(timer);timer=null;clock.textContent='重新计时 90 秒';return}
 let end=Date.now()+90000;function tick(){let n=Math.ceil((end-Date.now())/1000);clock.textContent='停止　'+n+' 秒';if(n<=0||!clock.isConnected){clearInterval(timer);clock.textContent='时间到 · 再来一次';timer=null}}
 tick();timer=setInterval(tick,300)}
}
function career(h){
 const criteria=[['基本条件','固定收入、通勤与出差是否能长期接受？'],['客户与预算','即使明年预算缩紧，哪项业务仍有客户需要？'],['岗位连续性','为什么现在招聘？项目停了以后我会负责什么？'],['业务决策','上一次分析改变了哪个动作？由谁执行？'],['AI 实践','能否接触获准样本，亲自试点、评测与复盘？'],['前三个月','考核的起点、目标与配合资源分别是什么？'],['能力积累','一年后，能讲清哪个项目是自己独立负责的吗？']];
 const levels=['待确认','有依据','有风险'];
 const col=n=>`<section class="zr-card">${tag('机会 '+(n+1))}<input type="text" aria-label="机会${n+1}名称" data-store="job${n}" value="${esc(get('job'+n))}" placeholder="输入岗位与团队">${criteria.map(([k,q],i)=>`<div class="zr-rating"><div><b>${k}</b><small>${q}</small></div><select aria-label="岗位${n+1} ${k}" id="rating${n}${i}">${levels.map((l,j)=>'<option '+(+get('rating'+n+i)===j?'selected':'')+' value="'+j+'">'+l+'</option>').join('')}</select></div>`).join('')}<div id="ask${n}" class="zr-idea"></div>${note('memo'+n,'面试原话与日期')}</section>`;
 h.innerHTML=`<div class="zr">${tag('职业判断　/　广深与大湾区')}<h1>哪份工作值得长期投入？</h1><p class="zr-intro">比较客户经营、渠道策略和 AI 应用机会。把有依据的条件和还要问的事分开。</p><details class="zr-more zr-guide"><summary>选方向时，怎样同时保留稳定性和 AI 经验？</summary>
 <p>先用做过的经营分析、用户增长争取业务责任，再确认能否实际拿到合规数据、参与自动化并验证效果。面试时问最近一次分析怎样改变了决策，谁愿意继续为这项工作付钱。</p>
 <div class="zr-options">${block('广州、佛山、东莞 · 制造和服务','看经销商经营、售后复购、供应链效率。追问交付周期、毛利和回款。业务需求长期存在，也可能遇上价格战和预算收缩。')}
 ${block('深圳、广州 · 科技与互联网','了解企业服务、商家经营和 AI 应用。让对方讲一项试点怎样进入常规预算，再问续费率、支持成本和自己的决策权限。')}
 ${block('银行或支付团队 · 客户经营','从渠道转化、留存和客户分层切入。核对直签或外包、数据权限与合规流程。团队能否改变服务流程，比岗位名称更值得问。')}</div>
 <div class="zr-buttons">${ref('economy/cash|查回款')}${ref('economy/ai|查 AI 成本')}${ref('interview/growth|讲清转型')}</div>
 <small>这是筛选方向的假设。具体机会要看预算、团队和合同，不能由行业名推断个人留任概率。</small></details>
 <details class="zr-more zr-guide"><summary>做一个面试时能演示的项目　·　AI 经营周报</summary>
 <p>选一个问题，比如新渠道花费更低，是否应增加预算？用训练库按渠道计算新增、次日回访和付费。记录统计窗口，分别用 SQL 和 Python 对齐人数。</p>
 <p>只给模型汇总表，请它写一页建议，每个结论注明分子、分母和时间窗。另开一轮要求它从财务负责人和渠道经理的角度各找一处漏洞。用原数据核对，保留一条你主动否定的 AI 建议。</p>
 <p>加入重复登录、空渠道、月底不满一天三种测试。对照纯人工版，记录总耗时、错误数和复核成本。最后展示查询、纠错前后和一条停止加预算的条件，注明模拟数据。</p>
 <div class="zr-buttons">${ref('sql/q18|查留存')}${ref('python/c11|复算')}${ref('interview/ai|设计评测')}${ref('workflow|搭工作流')}</div>
 ${note('proof','我的判断、证据和推翻它的条件')}</details>
 <div class="zr-compare">${col(0)+col(1)}</div>
 <section class="zr-card">${note('decision','我的决定与回看时间')}<div class="zr-buttons"><button id="zrExport" class="zr-action">导出面试问题</button>${link('interview/growth','练习如何讲行业迁移 →')}${link('radar','回到能力雷达 →')}</div></section>
 <div class="zr-strip zr-hd"><h2>用业务证据选团队</h2></div>${paths[5].slice(3,-1).map(ref).join('　')}<p>读一份季报，准备一个能验证岗位稳定性的问题。例如签单增长时，谁负责坏账、履约和客户续约？</p></div>`;
 bindNotes();let report='';
 function recalc(){report='岗位比较与面试问题\n';for(let n of [0,1]){
  report+='\n'+(get('job'+n)||('机会 '+(n+1)))+'\n';
  let list=criteria.map(([k,q],i)=>{let el=$('#rating'+n+i),v=+el.value;el.dataset.rating=v;report+=k+'　'+levels[v]+'　'+q+'\n';return v});
  let next=list.includes(2)?list.indexOf(2):list.indexOf(0);$('#ask'+n).textContent=next<0?'再核对一次书面条件和试用期目标。':'优先核实　'+criteria[next][1];report+='记录　'+get('memo'+n)+'\n';
 }}
 document.querySelectorAll('[data-store],.zr-rating select').forEach(el=>el.addEventListener('change',()=>{if(el.matches('.zr-rating select'))set(el.id,el.value);recalc()}));recalc();
 $('#zrExport').onclick=()=>{recalc();let a=document.createElement('a');a.download='岗位比较与面试问题.txt';a.href=URL.createObjectURL(new Blob(['\ufeff',report+'\n我的决定　'+get('decision')],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
}
return {boot,before,after,home,reader,interview,economy,career};
})(StudyData);

