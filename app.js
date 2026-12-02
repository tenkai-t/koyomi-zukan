(() => {
  const d=Zukan, main=document.querySelector('main'), nav=document.querySelector('nav');
  const mod=(n,m)=>((n%m)+m)%m;
  const ruby=(name,read)=>`<ruby>${name}<rt>${read}</rt></ruby>`;
  const esc=(s)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const chapters=d.topics.map(t=>t[0]);
  const seasonNames=['春','夏','秋','冬'];
  const nowYear=Number(new Intl.DateTimeFormat('en',{timeZone:'Asia/Tokyo',year:'numeric'}).format(new Date()));
  const pageSource=(key)=>`<details class="refs"><summary>この章の出典</summary><ul>${d.sources[key].map(([name,url])=>`<li><a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a></li>`).join('')}</ul></details>`;
  const glossary=[
    ...d.terms.map((q,i)=>[...q.slice(0,2),'二十四節気',`seasons/t-${i}`]),
    ...d.moons.map((q,i)=>[...q.slice(0,2),'月の呼び名',`moon/m-${i}`]),
    ...d.phases.map((q,i)=>[...q.slice(0,2),'月の満ち欠け',`moon/p-${i}`]),
    ...d.roku.map((q,i)=>[...q.slice(0,2),'六曜',`rokuyo/r-${i}`]),
    ...d.gua.map((q,i)=>[q[1],q[2],'八卦（'+q[3]+'）',`trigrams/g-${i}`]),
    ...d.stems.map((n,i)=>[n,d.stemRead[i],'十干','eto/stems']),
    ...d.branches.map((n,i)=>[n,d.branchRead[i]+' '+d.animals[i],'十二支','eto/branches']),
    ['相生','そうせい','陰陽五行','gogyo/relations'],['相剋','そうこく','陰陽五行','gogyo/relations'],
    ...d.topics.map(t=>[t[1],t[2],'章',t[0]]),
  ];
  function home() {
    return `<section class="hero"><div class="shell hero-body"><div class="hero-copy">
      <p class="kicker"><i></i> 季節と月、暦のことば</p>
      <h1>こよみ図鑑</h1>
      <p class="hero-text">季節の移ろいと、月の満ち欠け。<br>空と暮らしを結ぶ、六つの題材をひもときます。</p>
      <a class="pill strong" href="#seasons">二十四節気を読む</a>
      </div></div></section>
      <section class="shell welcome" aria-labelledby="topics-title">
        <div class="home-head"><div><h2 id="topics-title">学ぶ題材を選ぶ</h2><p>読み方、意味、仕組みを図と例で確かめる。</p></div>
        <div class="search"><label class="sr" for="glossary">ことばを検索</label><input id="glossary" type="search" placeholder="ことばを検索（例：啓蟄、上弦）" autocomplete="off" aria-controls="matches"><div id="matches" hidden></div></div></div>
        <div class="topics">${d.topics.map(([key,title,read,sub,icon])=>`<a href="#${key}" class="topic ${key}"><span class="topic-icon" aria-hidden="true">${icon}</span><span><strong>${title}</strong><small>${sub}</small></span></a>`).join('')}</div>
      </section>`;
  }
  function heading(key, intro) {
    const [,name,read,,icon]=d.topics.find(t=>t[0]===key);
    return `<header class="chapter-head ${key}"><div class="shell"><a href="#" class="back">図鑑トップ</a><div class="chapter-title"><div><p class="reading">${read}</p><h1>${name}</h1></div><span class="topic-icon" aria-hidden="true">${icon}</span></div><p>${intro}</p></div></header>`;
  }
  function page(key,intro,body) {
    const i=chapters.indexOf(key);
    const next=d.topics[(i+1)%chapters.length];
    return `${heading(key,intro)}<div class="shell chapter-body">${body}${pageSource(key)}<div class="next"><a class="pill" href="#">題材を選ぶ</a><a class="pill strong" href="#${next[0]}">次に読む　${next[1]}</a></div></div>`;
  }
  const btn=(label,attrs,cls='')=>`<button type="button" class="${cls}" ${attrs}>${label}</button>`;
  function termCards() {
    return seasonNames.map((q,g)=>`<section data-season-group="${g}" class="season-group"><h3><span>${q}</span> ${d.terms[g*6][0]}から${d.terms[g*6+5][0]}まで</h3><div class="learning-grid">${d.terms.slice(g*6,g*6+6).map(([name,read,date,desc],i)=>`<article class="learn-card" id="t-${g*6+i}"><p class="date-tag">${date}ごろ</p><h4>${ruby(name,read)}</h4><p>${desc}</p><small>太陽黄経 ${(315+(g*6+i)*15)%360}° ｜ ${i%2?'中気':'節'}</small></article>`).join('')}</div></section>`).join('');
  }
  function seasons() {
    return page('seasons','太陽の見かけの動きを目印にして、一年を24に区切ったものです。立春・立夏・立秋・立冬から、それぞれ六つの節気が続きます。',`
      <aside class="callout"><strong>暦の季節はいつ始まる？</strong><p>立春は2月ごろ、立秋は8月ごろです。暦にある季節の区切りは、気温や草木の変化と時期がずれることがあります。下の日付は新暦の目安で、年によって前後します。</p></aside>
      <div class="section-head"><h2>24の節気を読む</h2><div class="filters" aria-label="表示する季節">${['すべて',...seasonNames].map((n,i)=>btn(n,`data-season="${i-1}" aria-pressed="${i===0}"`)).join('')}</div></div>
      ${termCards()}`);
  }
  function phaseFace(i,large=false) {
    const angle=i*Math.PI/4;
    const lit=Math.round((1-Math.cos(angle))*50);
    if(i===0||i===4)return `<span class="phase-face ${i===4?'full':''} ${large?'large':''}" aria-hidden="true"></span>`;
    const side=i<4?1:-1;
    const points=[];
    for(let step=0;step<=24;step++){
      const a=Math.PI*step/24, y=50-50*Math.cos(a), x=50+side*50*Math.sin(a);
      points.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
    }
    for(let step=24;step>=0;step--){
      const a=Math.PI*step/24, y=50-50*Math.cos(a), x=50+side*50*Math.sin(a)*Math.cos(angle);
      points.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
    }
    return `<span class="phase-face ${large?'large':''}" aria-hidden="true" data-lit="${lit}"><span style="clip-path:polygon(${points.join(',')})"></span></span>`;
  }
  function moon() {
    return page('moon','月は太陽の光を受けています。月が地球の周りを回ると、明るい面の見える範囲が変わります。これが満ち欠けです。',`
      <h2>月の形を動かして見る</h2>
      <div class="moon-lab">
        <div class="moon-display" id="moon-display" aria-live="polite"></div>
        <div class="moon-controls"><label for="moon-range">満ち欠けを進める</label><input type="range" id="moon-range" min="0" max="7" value="0"><div class="moon-steps">${d.phases.map(([n],i)=>btn(phaseFace(i),`data-phase="${i}" aria-label="${n}" aria-pressed="${i===0}"`)).join('')}</div><p class="fine">北半球での見え方を模式化しています。月の傾きや、昇る時刻は観察する日・場所で変わります。</p></div>
      </div>
      <div class="definition-grid">${d.phases.map(([n,r,h],i)=>`<article class="compact-entry" id="p-${i}">${phaseFace(i)}<div><h3>${ruby(n,r)}</h3><p>${h}</p></div></article>`).join('')}</div>
      <h2 class="major">日にちと時刻で呼ぶ月</h2><p class="intro">旧暦の月は新月（朔）を含む日から始まります。十五夜や十六夜は、そこから数えた日付の呼び名です。月の形や月齢は年や月によって少しずつ違います。</p>
      <div class="learning-grid moon-names">${d.moons.map(([n,r,when,desc],i)=>`<article class="learn-card" id="m-${i}"><p class="date-tag">${when}</p><h3>${ruby(n,r)}</h3><p>${desc}</p></article>`).join('')}</div>
      <aside class="callout"><strong>十五夜と満月を比べる</strong><p>2026年は9月25日が中秋の名月、9月26日が十六夜、天文学上の満月は9月27日です。この例では十六夜の夜も、満月の瞬間より前です。</p></aside>`);
  }
  function eto() {
    return page('eto','十干と十二支を、一つずつ同時に進めて組み合わせます。最初の「甲子」に戻るまでに、60通りの組み合わせができます。',`
      <div class="etolab interactive"><div><h2>西暦の年から調べる</h2><p class="fine">年の区切りは新暦1月1日です。立春や旧正月を区切りにする考え方もあります。</p><form id="year-form"><label for="year">西暦</label><input type="number" id="year" min="1" max="9999" required value="${nowYear}"><button class="pill strong">調べる</button></form></div><output id="eto-result" aria-live="polite"></output></div>
      <h2 id="stems" class="major">十干の10文字</h2><p class="intro">木・火・土・金・水それぞれに、陽の「兄（え）」と陰の「弟（と）」を組み合わせて読む方法があります。</p>
      <div class="symbols">${d.stems.map((s,i)=>`<div><strong>${ruby(s,d.stemRead[i])}</strong><small>${d.elements[Math.floor(i/2)]}・${i%2?'陰':'陽'}</small></div>`).join('')}</div>
      <h2 id="branches" class="major">十二支の12文字</h2><p class="intro">年のほか、月・日・時刻や方角を表すのにも使われました。日本では、それぞれになじみのある動物が結び付けられています。</p>
      <div class="symbols">${d.branches.map((s,i)=>`<div><strong>${ruby(s,d.branchRead[i])}</strong><small>${d.animals[i]}</small></div>`).join('')}</div>
      <h2 class="major">六十干支の一覧</h2><p class="intro">60年で干支が一巡することから、満60歳のお祝いを還暦と呼びます。</p>
      <ol class="cycle">${Array.from({length:60},(_,i)=>`<li><small>${i+1}</small><b>${d.stems[i%10]}${d.branches[i%12]}</b></li>`).join('')}</ol>`);
  }
  function taiji() {
    return `<figure class="taiji-figure">
      <svg viewBox="0 0 160 160" role="img" aria-labelledby="taiji-title">
        <title id="taiji-title">太極図。白い陽の中に黒い点、黒い陰の中に白い点がある円</title>
        <circle cx="80" cy="80" r="76" fill="#253743"/>
        <path d="M80 4 A76 76 0 0 0 80 156 A38 38 0 0 1 80 80 A38 38 0 0 0 80 4 Z" fill="#fffdf5"/>
        <circle cx="80" cy="42" r="9" fill="#253743"/>
        <circle cx="80" cy="118" r="9" fill="#fffdf5"/>
        <circle cx="80" cy="80" r="76" fill="none" stroke="#253743" stroke-width="2"/>
      </svg>
      <figcaption><strong>${ruby('太極図','たいきょくず')}</strong><p>白は${ruby('陽','よう')}、黒は${ruby('陰','いん')}を表します。白と黒の中に反対の色の点があり、陰と陽がたがいに関わり、移り変わるという考え方を表しています。</p></figcaption>
    </figure>`;
  }
  function elementDiagram() {
    const nodes=[[180,34],[315,132],[263,291],[97,291],[45,132]];
    function arrows(order,style) {
      return order.map((from,i)=>{
        const [x,y]=nodes[from], [u,v]=nodes[order[(i+1)%order.length]];
        const distance=Math.hypot(u-x,v-y);
        const dx=(u-x)/distance, dy=(v-y)/distance;
        return `<line x1="${x+29*dx}" y1="${y+29*dy}" x2="${u-32*dx}" y2="${v-32*dy}" class="${style}" marker-end="url(#${style}-tip)"/>`;
      }).join('');
    }
    return `<figure class="element-figure">
      <svg class="element-diagram" viewBox="0 0 360 327" role="img" aria-labelledby="element-title element-desc">
        <title id="element-title">五行の相生と相剋</title>
        <desc id="element-desc">外側の実線は木から火、土、金、水を経て木へ向かう相生。内側の破線は木から土、水、火、金を経て木へ向かう相剋。</desc>
        <defs>
          <marker id="produce-tip" viewBox="0 0 8 8" refX="7.5" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#955033"/></marker>
          <marker id="control-tip" viewBox="0 0 8 8" refX="7.5" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#356779"/></marker>
        </defs>
        ${arrows([0,1,2,3,4],'produce')}${arrows([0,2,4,1,3],'control')}
        ${nodes.map(([x,y],i)=>`<g class="element-node e-${i}"><circle cx="${x}" cy="${y}" r="24"/><text x="${x}" y="${y}" dy=".35em" text-anchor="middle">${d.elements[i]}</text></g>`).join('')}
      </svg>
      <figcaption><span><i class="line-key produce" aria-hidden="true"></i>外側の実線　${ruby('相生','そうせい')}</span><span><i class="line-key control" aria-hidden="true"></i>内側の破線　${ruby('相剋','そうこく')}</span></figcaption>
    </figure>`;
  }
  function gogyo() {
    const orders=[d.elements,[...'木土水火金']];
    return page('gogyo','東アジアの伝統思想で、自然や暮らしの変化を考えるために用いられてきた見方です。',`
      <h2>陰と陽</h2>${taiji()}<div class="duo"><article class="learn-card"><h3>陰（いん）</h3><p>夜・日陰・静けさなどに重ねて語られる側面です。易の図では、途中で切れた線に表します。</p><span class="yao yin" aria-hidden="true"></span></article><article class="learn-card"><h3>陽（よう）</h3><p>昼・日なた・動きなどに重ねて語られる側面です。易の図では、つながった線に表します。</p><span class="yao yang" aria-hidden="true"></span></article></div><p class="intro">昼が夜へ移るように、陰と陽は対になり、関係の中で移り変わります。</p>
      <h2 class="major">五つのはたらき</h2><div class="elements">${d.elements.map((e,i)=>`<article class="learn-card e-${i}"><h3>${e}</h3><p>${d.elementNotes[i]}</p></article>`).join('')}</div>
      <h2 id="relations" class="major">相生と相剋</h2>${elementDiagram()}<div class="duo relation-cards">${orders.map((list,i)=>`<article class="learn-card"><h3>${i?ruby('相剋','そうこく'):ruby('相生','そうせい')}</h3><p>${i?'一つのはたらきが、別のはたらきを抑えると考える関係です。例として、水が火を消すことが挙げられます。':'一つのはたらきが、次のはたらきを生み助けると考える関係です。例として、木が火の燃料になることが挙げられます。'}</p><p class="relation">${[...list,list[0]].map(e=>`<b class="e-${d.elements.indexOf(e)}">${e}</b>`).join('<span aria-hidden="true">→</span>')}</p></article>`).join('')}</div>`);
  }
  function line(bit){return `<span class="yao ${bit==='1'?'yang':'yin'}" aria-hidden="true"></span>`;}
  function figure(bits){return `<span class="figure" role="img" aria-label="下から${[...bits].map(b=>b==='1'?'陽':'陰').join('・')}">${[...bits].reverse().map(line).join('')}</span>`;}
  function trigrams() {
    return page('trigrams','『易』では、切れた「陰」の線と、つながった「陽」の線を3本重ねます。2種類の線を下から三段組み合わせると、八つの卦ができます。',`
      <div class="interactive trigram-lab"><div><h2>線を切り替えて八卦を作る</h2><p>下から「初爻・二爻・三爻」。線を押すと、陰と陽が入れ替わります。</p><div id="gua-controls"></div></div><div id="gua-result" aria-live="polite"></div></div>
      <h2 class="major">八つの卦と自然の象徴</h2>
      <div class="learning-grid">${d.gua.map(([bits,n,r,s,h],i)=>`<article class="learn-card gua-card" id="g-${i}">${figure(bits)}<div><h3>${ruby(n,r)}・${s}</h3><p>${h}</p></div></article>`).join('')}</div>
      <aside class="callout"><strong>八卦と六十四卦</strong><p>八卦は3本の線でできた八つの基本の形です。二つの卦を上下に組み合わせた6本の形は、8×8で64通りあります。</p></aside>`);
  }
  const dateInJapan = () => new Intl.DateTimeFormat('sv-SE',{
    timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit',
  }).format(new Date());
  const sequence=(length,start=1)=>Array.from({length},(_,i)=>i+start);
  const options=(numbers,unit,active)=>numbers.map(n=>`<option value="${n}" ${n===active?'selected':''}>${n}${unit}</option>`).join('');
  function rokuyoSearch() {
    const startYear=Number(LunarCalendar.first.slice(0,4));
    const endYear=Number(LunarCalendar.last.slice(0,4));
    const today=dateInJapan();
    const initial=today<LunarCalendar.first?LunarCalendar.first:today>LunarCalendar.last?LunarCalendar.last:today;
    const [year,month,day]=initial.split('-').map(Number);
    return `<section class="interactive roku-search" aria-labelledby="roku-search-title"><div>
      <h2 id="roku-search-title">西暦の日付で六曜を調べる</h2>
      <p class="fine">${startYear}年1月1日〜${endYear}年12月31日（日本時間）。</p>
      <form id="roku-search-form">
        <div class="roku-inputs">
          <label><span>年</span><input type="number" id="solar-year" min="${startYear}" max="${endYear}" value="${year}" required inputmode="numeric"></label>
          <label><span>月</span><select id="solar-month">${options(sequence(12),'月',month)}</select></label>
          <label><span>日</span><select id="solar-day">${options(sequence(new Date(Date.UTC(year,month,0)).getUTCDate()),'日',day)}</select></label>
        </div>
        <div class="roku-search-actions"><button class="pill strong">調べる</button><button type="button" class="pill" data-roku-today ${LunarCalendar.find(today)?'':'disabled'}>今日の日付</button></div>
      </form>
      <details class="roku-method"><summary>旧暦の計算方法</summary>
        <p class="fine">2010〜2027年は国立天文台の暦要項を使用。2028年とそのほかの期間は、日本時間での朔と中気をもとにした参考値です。2033年は閏11月を採用しています。</p>
      </details>
    </div><output id="solar-roku-result" aria-live="polite"></output></section>`;
  }
  function drawSolarRoku() {
    const year=Number(document.querySelector('#solar-year').value);
    const month=Number(document.querySelector('#solar-month').value);
    const day=Number(document.querySelector('#solar-day').value);
    const iso=[year,month,day].map(n=>String(n).padStart(2,'0')).join('-');
    const out=document.querySelector('#solar-roku-result');
    const result=LunarCalendar.find(iso);
    if(!result){out.textContent='検索できる範囲の日付を選んでください。';return;}
    const [name,read]=d.roku[result.rokuyo];
    out.innerHTML=`<span>新暦 ${year}年${month}月${day}日</span><b>${ruby(name,read)}</b><span>旧暦 ${result.year}年${result.leap?`${ruby('閏','うるう')}`:''}${result.month}月${result.day}日</span>`;
  }
  function updateSolarDays(preferred) {
    const yearField=document.querySelector('#solar-year');
    const year=Number(yearField.value);
    const month=Number(document.querySelector('#solar-month').value);
    const day=document.querySelector('#solar-day');
    if(!yearField.validity.valid)return;
    const count=new Date(Date.UTC(year,month,0)).getUTCDate();
    const selected=Math.min(preferred??Number(day.value),count);
    if(day.options.length!==count)day.innerHTML=options(sequence(count),'日',selected);
    else day.value=selected;
  }
  function rokuyo() {
    return page('rokuyo','六曜は、日本で日取りを選ぶときに使われてきた六つの呼び名です。時代や地域によって意味の捉え方には幅があります。',`
      ${rokuyoSearch()}
      <h2 class="major">六つの名前と日取りの慣習</h2><div class="learning-grid">${d.roku.map(([n,r,h],i)=>`<article id="r-${i}" class="learn-card"><p class="date-tag">旧暦${i+1}月と${i+7}月の1日</p><h3>${ruby(n,r)}</h3><p>${h}</p></article>`).join('')}</div>
      <aside class="callout"><strong>旧暦の月が替わるとき</strong><p>同じ旧暦の月では、先勝・友引・先負・仏滅・大安・赤口の順に繰り返します。次の月の1日は、月ごとに決まった六曜から始まります。</p></aside>
      <div class="interactive roku-lab"><div><h2>旧暦の日で六曜を確かめる</h2><p class="fine">旧暦の月と日を選ぶ練習です。実際の月には、29日で終わるものと30日まであるものがあります。</p><div class="roku-inputs"><label>月 <select id="roku-month">${Array.from({length:12},(_,i)=>`<option value="${i+1}">${i+1}月</option>`).join('')}</select></label><label>日 <select id="roku-day">${Array.from({length:30},(_,i)=>`<option value="${i+1}">${i+1}日</option>`).join('')}</select></label></div></div><output id="roku-result" aria-live="polite"></output></div>`);
  }
  function sources() {
    return `<div class="shell sources-page"><p><a href="#" class="back">図鑑トップ</a></p><h1>出典一覧</h1>${d.topics.map(([key,name])=>`<section><h2>${name}</h2><ul>${d.sources[key].map(([name,url])=>`<li><a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a></li>`).join('')}</ul></section>`).join('')}</div>`;
  }
  const views={seasons,moon,eto,gogyo,trigrams,rokuyo,sources};
  let phase=0,bits='111',route='';
  function drawMoon(i){
    phase=i;
    const [n,r,h]=d.phases[i];
    document.querySelector('#moon-display').innerHTML=`${phaseFace(i,true)}<div><h3>${ruby(n,r)}</h3><p>${h}</p></div>`;
    document.querySelector('#moon-range').value=i;
    document.querySelector('#moon-range').setAttribute('aria-valuetext',n);
    document.querySelectorAll('[data-phase]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.phase)===i)));
  }
  function drawGua() {
    const match=d.gua.find(q=>q[0]===bits);
    document.querySelector('#gua-controls').innerHTML=[2,1,0].map((i)=>btn(`<span>${ruby(['初爻','二爻','三爻'][i],['しょこう','にこう','さんこう'][i])}（${['下','中','上'][i]}）</span>${line(bits[i])}<b>${bits[i]==='1'?ruby('陽','よう'):ruby('陰','いん')}</b>`,`data-bit="${i}"`,'line-control')).join('');
    document.querySelector('#gua-result').innerHTML=`${figure(bits)}<strong>${ruby(match[1],match[2])}・${match[3]==='沢'?ruby('沢','さわ'):match[3]}</strong>`;
  }
  function drawYear(y) {
    const i=mod(y-1984,60);
    document.querySelector('#eto-result').innerHTML=`<b>${d.stems[i%10]}${d.branches[i%12]}</b><span>${y}年・${d.animals[i%12]}年</span><span>${d.stemRead[i%10]} ＋ ${d.branchRead[i%12]}</span>`;
  }
  function drawRoku(){
    const m=Number(document.querySelector('#roku-month').value), day=Number(document.querySelector('#roku-day').value);
    const [name,read]=d.roku[mod(m+day-2,6)];
    document.querySelector('#roku-result').innerHTML=`<span>旧暦 ${m}月${day}日</span><b>${ruby(name,read)}</b>`;
  }
  const readingEntries = {
    '陰陽五行思想':'いんようごぎょうしそう','二十四節気':'にじゅうしせっき',
    '十干十二支':'じっかんじゅうにし','六十干支':'ろくじっかんし',
    '六十四卦':'ろくじゅうしか','太陽黄経':'たいようこうけい',
    '太陰太陽暦':'たいいんたいようれき','グレゴリオ暦':'ぐれごりおれき','太極図':'たいきょくず',
    '初爻':'しょこう','二爻':'にこう','三爻':'さんこう','東アジア':'ひがしあじあ',
    '北半球':'きたはんきゅう','南半球':'みなみはんきゅう','中秋の名月':'ちゅうしゅうのめいげつ',
    '十干':'じっかん','十二支':'じゅうにし','陰陽':'いんよう','五行':'ごぎょう','八卦':'はっけ','六曜':'ろくよう',
    '新暦':'しんれき','旧暦':'きゅうれき','西暦':'せいれき','節気':'せっき','中気':'ちゅうき','干支':'えと',
    '相生':'そうせい','相剋':'そうこく','還暦':'かんれき','閏月':'うるうづき','推算':'すいさん',
    '満月':'まんげつ','月齢':'げつれい','十五夜':'じゅうごや','十六夜':'いざよい',
    '先勝':'せんしょう','友引':'ともびき','先負':'せんぷ','仏滅':'ぶつめつ','大安':'たいあん','赤口':'しゃっこう',
    '慣習':'かんしゅう','象徴':'しょうちょう','葬儀':'そうぎ','婚礼':'こんれい','穀物':'こくもつ',
    '標高':'ひょうこう','公転':'こうてん','祈願':'きがん','日没':'にちぼつ','五穀':'ごこく',
    '日陰':'ひかげ','陰暦':'いんれき','冬至':'とうじ','立春':'りっしゅん','沢':'さわ','朔':'さく','卦':'か','易':'えき','陰':'いん','陽':'よう',
  };
  const readingPattern=new RegExp(Object.keys(readingEntries).sort((a,b)=>b.length-a.length).join('|'),'g');
  function annotate(root) {
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const changes=[];
    for(let node=walker.nextNode();node;node=walker.nextNode()){
      if(node.parentElement.closest('ruby,svg,select,output,.reading,.refs,.chapter-title,.topic-icon,.date-tag,.back,.next,[aria-hidden]'))continue;
      const matches=[...node.data.matchAll(readingPattern)];
      if(matches.length)changes.push([node,matches]);
    }
    for(const [node,matches] of changes){
      const fragment=document.createDocumentFragment();
      let start=0;
      for(const {0:word,index} of matches){
        const tag=document.createElement('ruby');
        const rt=document.createElement('rt');
        rt.textContent=readingEntries[word];
        tag.append(word,rt);
        fragment.append(node.data.slice(start,index),tag);
        start=index+word.length;
      }
      fragment.append(node.data.slice(start));
      node.replaceWith(fragment);
    }
  }
  function render(){
    const [path,id]=location.hash.slice(1).split('/');
    route=Object.hasOwn(views,path)?path:'';
    nav.innerHTML=d.topics.map(([key,name])=>`<a href="#${key}" ${key===route?'aria-current="page"':''}>${name}</a>`).join('');
    main.innerHTML=route?views[route]():home();
    document.title=route&&route!=='sources'?d.topics.find(t=>t[0]===route)[1]+'｜こよみ図鑑':route==='sources'?'出典一覧｜こよみ図鑑':'こよみ図鑑｜季節と月、暦のことば';
    if(route==='moon')drawMoon(phase);
    if(route==='trigrams')drawGua();
    if(route==='eto')drawYear(nowYear);
    if(route==='rokuyo'){drawRoku();drawSolarRoku();}
    if(chapters.includes(route))annotate(main);
    const target=id?document.getElementById(id):null;
    if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start'});}
    else window.scrollTo(0,0);
  }
  function normalize(s){return s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));}
  main.addEventListener('input',ev=>{
    if(ev.target.id==='moon-range')drawMoon(Number(ev.target.value));
    if(ev.target.id==='solar-year')updateSolarDays();
    if(ev.target.id!=='glossary')return;
    const q=normalize(ev.target.value.trim()), out=document.querySelector('#matches');
    out.hidden=!q;
    if(!q)return;
    const found=glossary.filter(e=>normalize(e.slice(0,3).join(' ')).includes(q));
    out.innerHTML=found.length?`<ul>${found.slice(0,24).map(([n,r,g,href])=>`<li><a href="#${href}"><strong>${esc(n)}</strong><small>${esc(r)}・${esc(g)}</small></a></li>`).join('')}</ul>`:'<p>該当することばがありません。</p>';
  });
  main.addEventListener('submit',e=>{
    if(e.target.id==='roku-search-form'){e.preventDefault();updateSolarDays();drawSolarRoku();return;}
    if(e.target.id!=='year-form')return;
    e.preventDefault();
    const field=document.querySelector('#year');
    if(field.checkValidity())drawYear(Number(field.value));
  });
  main.addEventListener('change',e=>{
    if(['roku-month','roku-day'].includes(e.target.id))drawRoku();
    if(['solar-year','solar-month'].includes(e.target.id))updateSolarDays();
  });
  main.addEventListener('click',e=>{
    const tool=e.target.closest('button');
    if(!tool)return;
    const t=tool.dataset;
    if('rokuToday' in t){
      const [year,month,day]=dateInJapan().split('-').map(Number);
      document.querySelector('#solar-year').value=year;
      document.querySelector('#solar-month').value=month;
      updateSolarDays(day);
      drawSolarRoku();
    }
    if('season' in t){
      document.querySelectorAll('[data-season]').forEach(b=>b.setAttribute('aria-pressed',String(b===tool)));
      document.querySelectorAll('[data-season-group]').forEach(g=>{g.hidden=t.season!=='-1'&&t.season!==g.dataset.seasonGroup;});
    }
    if('phase' in t)drawMoon(Number(t.phase));
    if('bit' in t){
      const i=Number(t.bit);
      bits=bits.slice(0,i)+(bits[i]==='1'?'0':'1')+bits.slice(i+1);
      drawGua();
      document.querySelector(`[data-bit="${i}"]`).focus({preventScroll:true});
    }
  });
  document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();main.focus();main.scrollIntoView();});
  window.addEventListener('hashchange',render);
  render();
})();
