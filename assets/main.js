(function(){
  // תפריט נייד
  var btn=document.querySelector('.menu-btn'),nav=document.getElementById('mainnav');
  if(btn&&nav){btn.addEventListener('click',function(){var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o?'true':'false');});}
  // תתי־תפריטים: נפתחים בלחיצה, נסגרים ב-Escape או בלחיצה בחוץ
  var subs=document.querySelectorAll('.has-sub');
  function closeAll(except){subs.forEach(function(li){if(li!==except){li.classList.remove('open');var b=li.querySelector('button');if(b){b.setAttribute('aria-expanded','false');}}});}
  subs.forEach(function(li){var b=li.querySelector('button');if(!b){return;}
    b.addEventListener('click',function(e){e.stopPropagation();var o=!li.classList.contains('open');closeAll(li);li.classList.toggle('open',o);b.setAttribute('aria-expanded',o?'true':'false');});});
  document.addEventListener('click',function(e){if(!e.target.closest('.has-sub')){closeAll(null);}});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){var open=document.querySelector('.has-sub.open');closeAll(null);if(open){var b=open.querySelector('button');if(b){b.focus();}}
    if(nav&&nav.classList.contains('open')){nav.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.focus();}}});
  // שליחת טפסים דרך FormSubmit. הודעת הצלחה מוצגת רק אחרי אישור מהשרת.
  var FS_URL='https://formsubmit.co/ajax/475b3f586f0f0b23b7e3ad938a823eb4';
  document.querySelectorAll('form[data-lead]').forEach(function(f){
    var err=f.querySelector('.form-err'),ok=f.parentNode.querySelector('.form-ok');
    f.addEventListener('submit',function(e){e.preventDefault();
      if(!f.checkValidity()){f.reportValidity();return;}
      var hp=f.querySelector('[name="_honey"]');if(hp&&hp.value){return;}
      var data={};new FormData(f).forEach(function(v,k){if(k!=='_honey'&&v!==''&&typeof v==='string'){data[k]=v;}});
      data._subject=f.getAttribute('data-subject')||'פנייה חדשה – סקר אנרגיה';
      data._cc='info@razore.co.il';data._template='table';data._captcha='false';data['עמוד']=location.href;
      var b=f.querySelector('button[type="submit"]');if(b){b.disabled=true;b.setAttribute('aria-busy','true');}
      if(err){err.hidden=true;}
      fetch(FS_URL,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)})
        .then(function(r){if(!r.ok){throw new Error('HTTP '+r.status);}return r.json().catch(function(){return {};});})
        .then(function(j){if(j&&(j.success===false||j.success==='false')){throw new Error('rejected');}
          if(b){b.removeAttribute('aria-busy');}
          f.querySelectorAll('input,select,textarea,button').forEach(function(x){x.disabled=true;});
          if(ok){ok.classList.add('show');ok.focus();}})
        .catch(function(){if(b){b.disabled=false;b.removeAttribute('aria-busy');}if(err){err.hidden=false;err.focus();}});
    });
  });

  // מילוי שדה ההקשר מפרמטר ctx בכתובת
  try{var q=new URLSearchParams(location.search).get('ctx');if(q){document.querySelectorAll('[data-ctx]').forEach(function(i){i.value=q.slice(0,160);});}}catch(e){}
  // מצגות: חיצים, Home/End, הדפסה מציגה את כל השקפים
  var deck=document.getElementById('deck');
  if(deck){var sl=deck.querySelectorAll('.slide'),cur=0,cnt=deck.querySelector('.count'),pv=deck.querySelector('[data-prev]'),nx=deck.querySelector('[data-next]');
    var go=function(i){cur=Math.max(0,Math.min(sl.length-1,i));sl.forEach(function(s,j){s.hidden=j!==cur;});cnt.textContent='שקף '+(cur+1)+' מתוך '+sl.length;pv.disabled=cur===0;nx.disabled=cur===sl.length-1;};
    pv.addEventListener('click',function(){go(cur-1);});nx.addEventListener('click',function(){go(cur+1);});
    document.addEventListener('keydown',function(e){if(/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName||'')&&e.target!==pv&&e.target!==nx){return;}
      if(e.key==='ArrowLeft'||e.key==='PageDown'){e.preventDefault();go(cur+1);}else if(e.key==='ArrowRight'||e.key==='PageUp'){e.preventDefault();go(cur-1);}
      else if(e.key==='Home'){e.preventDefault();go(0);}else if(e.key==='End'){e.preventDefault();go(sl.length-1);}});
    window.addEventListener('beforeprint',function(){sl.forEach(function(s){s.hidden=false;});});window.addEventListener('afterprint',function(){go(cur);});
    go(0);}
  var printBtns=document.querySelectorAll('[data-print]');printBtns.forEach(function(b){b.addEventListener('click',function(){window.print();});});
  // ===== כלים =====
  function num(id){var el=document.getElementById(id);if(!el){return 0;}var v=parseFloat(String(el.value).replace(/,/g,''));return isFinite(v)&&v>0?v:0;}
  function fmt(x,d){return Number(x).toLocaleString('he-IL',{maximumFractionDigits:d===undefined?0:d,minimumFractionDigits:0});}
  function out(id,h,warn){var o=document.getElementById(id);o.innerHTML=h;o.classList.toggle('warn',!!warn);o.setAttribute('tabindex','-1');o.focus();}
  function on(id,fn){var f=document.getElementById(id);if(f){f.addEventListener('submit',function(e){e.preventDefault();fn();});}}
  // 1. האם אני חייב – מקדמי מחשבון משרד האנרגיה
  on('t-oblig',function(){
    var F={el:[0.00026,0.00021],ng:[0.0252,0.0252],dsl:[0.000859,0.000859],gas:[0.000792,0.000792],lpg:[0.00113,0.00113],maz:[0.959922,0.959922],coal:[0.590379,0.590379],ker:[0.000855,0.000855]};
    var ids={el:'o-el',ng:'o-ng',dsl:'o-dsl',gas:'o-gas',lpg:'o-lpg',maz:'o-maz',coal:'o-coal',ker:'o-ker'};
    var rep=0,sur=0;Object.keys(F).forEach(function(k){var v=num(ids[k]);rep+=v*F[k][0];sur+=v*F[k][1];});
    var stat=document.getElementById('o-stat').checked,ch=document.getElementById('o-chill').checked,pu=num('o-pump'),bo=document.getElementById('o-boil').checked,he=document.getElementById('o-heat').checked;
    var L=[];
    L.push('<li><b>צריכה שנתית מחושבת לצורך דיווח וממונה אנרגיה:</b> '+fmt(rep,1)+' טש״ן (טון שווה ערך נפט).</li>');
    L.push('<li><b>צריכה שנתית מחושבת לצורך סקר תקופתי:</b> '+fmt(sur,1)+' טש״ן.</li>');
    var any=false;
    if(rep>=300||stat){any=true;L.push('<li>נראה שחלה עליכם <b>חובת דיווח צריכה שנתי</b> ו<b>מינוי ממונה אנרגיה</b>'+(stat&&rep<300?' (בשל היותכם תאגיד שהוקם בחוק; חובת ממונה תלויה בסף הצריכה – יש לבדוק)':'')+'.</li>');}
    if(sur>1250){any=true;L.push('<li>נראה שחלה עליכם <b>חובת סקר לאיתור הפוטנציאל לשימור אנרגיה</b> אחת ל-4.5 שנים.</li>');}
    else if(sur>1000){L.push('<li>אתם קרובים לסף הסקר (1,250 טש״ן). שינוי בייצור או בשעות הפעילות עלול להעביר אתכם את הסף.</li>');}
    if(ch){any=true;L.push('<li>מערכת קירור מים (צ׳ילרים) בהספק כולל של 100 טון קירור ומעלה: <b>בדיקת נצילות</b> אחת ל-3 שנים.</li>');}
    if(pu>=150000){any=true;L.push('<li>מערכות שאיבה בצריכה של 150,000 קוט״ש בשנה ומעלה: <b>בדיקת נצילות</b> אחת ל-30 חודשים או אחרי 7,500 שעות פעולה, המאוחר מביניהם.</li>');}
    if(bo){any=true;L.push('<li>דוד קיטור: <b>בדיקת נצילות</b> אחת ל-12 חודשים.</li>');}
    if(he){any=true;L.push('<li>מתקן שריפה (מחמם) בהספק מעל 580 קילוואט: <b>בדיקת נצילות</b> אחת ל-14 חודשים.</li>');}
    if(!any){L.push('<li>לפי הנתונים שהזנתם לא זוהתה חובה לפי הספים שפורסמו. כדאי לבדוק שוב אם הצריכה משתנה, ולוודא מול משרד האנרגיה.</li>');}
    out('o-res','<h3>תוצאה אינדיקטיבית</h3><ul>'+L.join('')+'</ul><p><a class="btn btn-primary" href="../contact.html?ctx='+encodeURIComponent('בדיקת חובה – '+fmt(rep,0)+' טש״ן')+'#lead">לבדיקת חובה חינם עם מומחה</a></p>',!any);
  });
  // 2. דירוג אנרגטי לפי טבלת מדריך ת״י 5282
  var TH={a:[35,30,25,20,10,0],b:[35,30,25,20,10,0],c:[40,34,27,20,10,0],d:[29,26,23,20,10,0]};
  var GR=[['A+',5],['A',4],['B',3],['C',2],['D',1],['E',0]];
  function gradeOf(z,p){var t=TH[z];for(var i=0;i<t.length;i++){if(p>=t[i]){return GR[i];}}return['F',-1];}
  function gradeFromScore(s){var r=[['A+',4.5],['A',3.5],['B',2.5],['C',1.5],['D',0.5],['E',-0.5]];for(var i=0;i<r.length;i++){if(s>r[i][1]){return r[i][0];}}return'F';}
  var addU=document.getElementById('r-add');
  if(addU){addU.addEventListener('click',function(){var box=document.getElementById('r-units'),n=box.querySelectorAll('.layer').length+1;var d=document.createElement('div');d.className='layer';
    d.innerHTML='<div><label for="r-p'+n+'">שיפור יחידה '+n+' לעומת ייחוס (%)</label><input id="r-p'+n+'" type="number" step="0.1" inputmode="decimal"></div><div><label for="r-a'+n+'">שטח (מ״ר)</label><input id="r-a'+n+'" type="number" step="0.1" min="0" inputmode="decimal"></div>';box.appendChild(d);d.querySelector('input').focus();});}
  on('t-rating',function(){var z=document.getElementById('r-zone').value,rows=document.querySelectorAll('#r-units .layer'),sw=0,sa=0,L=[];
    rows.forEach(function(r,i){var p=parseFloat(r.querySelectorAll('input')[0].value),ar=parseFloat(r.querySelectorAll('input')[1].value);if(!isFinite(p)){return;}if(!isFinite(ar)||ar<=0){ar=1;}var g=gradeOf(z,p);sw+=g[1]*ar;sa+=ar;L.push('<li>יחידה '+(i+1)+': שיפור '+fmt(p,1)+'% ← דירוג <b dir="ltr">'+g[0]+'</b> (ניקוד '+g[1]+')</li>');});
    if(!sa){out('r-res','<p>יש להזין לפחות יחידה אחת עם אחוז שיפור.</p>',true);return;}
    var bonus=parseFloat(document.getElementById('r-bonus').value)||0,s=sw/sa+bonus;
    out('r-res','<h3>דירוג משוער</h3><ul>'+L.join('')+'</ul><p>ממוצע משוקלל לפי שטח'+(bonus?' כולל תוספת אוורור טבעי '+bonus:'')+': <b>'+fmt(s,2)+'</b></p><p class="big" dir="ltr">'+gradeFromScore(s)+'</p><p class="fine">הדירוג הסופי נקבע רק בסימולציה לפי ת״י 5282 ובאישור מכון התעדה.</p>');});
  // 3. התנגדות תרמית
  var addL=document.getElementById('u-add');
  if(addL){addL.addEventListener('click',function(){var box=document.getElementById('u-layers'),n=box.querySelectorAll('.layer').length+1;var d=document.createElement('div');d.className='layer';
    d.innerHTML='<div><label for="u-n'+n+'">שכבה '+n+'</label><input id="u-n'+n+'" type="text"></div><div><label for="u-d'+n+'">עובי (ס״מ)</label><input id="u-d'+n+'" type="number" step="0.1" min="0" inputmode="decimal"></div><div><label for="u-l'+n+'">מוליכות λ (W/mK)</label><input id="u-l'+n+'" type="number" step="0.001" min="0" inputmode="decimal"></div>';box.appendChild(d);d.querySelector('input').focus();});}
  on('t-u',function(){var rows=document.querySelectorAll('#u-layers .layer'),r=0,L=[],bad=false;
    rows.forEach(function(row,i){var ins=row.querySelectorAll('input'),d=parseFloat(ins[1].value),l=parseFloat(ins[2].value);if(!isFinite(d)&&!isFinite(l)){return;}if(!(d>0&&l>0)){bad=true;return;}var ri=(d/100)/l;r+=ri;L.push('<li>'+(ins[0].value?ins[0].value.replace(/[<>&"]/g,''):'שכבה '+(i+1))+': r = '+fmt(ri,3)+' m²K/W</li>');});
    if(bad||!r){out('u-res','<p>יש להזין עובי ומוליכות חיוביים לכל שכבה שמולאה.</p>',true);return;}
    var rsi=parseFloat(document.getElementById('u-rsi').value),rse=parseFloat(document.getElementById('u-rse').value);if(!isFinite(rsi)){rsi=0;}if(!isFinite(rse)){rse=0;}
    var R=r+rsi+rse,U=1/R;
    out('u-res','<h3>תוצאה</h3><ul>'+L.join('')+'</ul><p>התנגדות תרמית אופיינית של החתך (סכום השכבות): <b>r = '+fmt(r,3)+' m²K/W</b></p><p>התנגדות כוללת כולל התנגדויות פני שטח: R = '+fmt(R,3)+' m²K/W</p><p class="big">U ≈ '+fmt(U,3)+' W/m²K</p><p class="fine">את התוצאה יש להשוות לערכי המינימום בטבלה 1 בת״י 1045-1 לפי אזור האקלים וסוג האלמנט. החישוב אינו כולל גשרים תרמיים.</p>');});
  // 4. פוטנציאל סולארי
  on('t-pv',function(){var A=num('p-area'),cov=parseFloat(document.getElementById('p-h').value),y=num('p-yield')||1700,use=document.getElementById('p-use').value;
    if(!A){out('p-res','<p>יש להזין שטח גג.</p>',true);return;}
    var eff=A*cov,kwp=eff/8,e1=kwp*y,e25=0;for(var i=0;i<25;i++){e25+=e1*Math.pow(1-0.005,i);}
    var ob='';if(use==='nonres'){ob=A>250?'<p><b>חובת התקנה לפי תקנות בנייה בת קיימה (מ-11.12.2025):</b> בבניין שאינו למגורים עם גג מעל 250 מ״ר, ההספק המינימלי הוא הקטן מבין 15 קילו־וולט־אמפר לבין שטח הגג חלקי 20: <b>'+fmt(Math.min(15,A/20),1)+' kVA</b>.</p>':'<p>גג של עד 250 מ״ר בבניין שאינו למגורים אינו בתחולת חובת ההתקנה לפי מצגת מינהל התכנון. יש לאמת מול הוועדה.</p>';}
    else if(use==='house'){ob=A>100?'<p><b>חובת התקנה:</b> ביחידת דיור צמודת קרקע עם גג מעל 100 מ״ר, ההספק המינימלי הוא 5 קילו־וולט־אמפר.</p>':'<p>גג של עד 100 מ״ר ביחידה צמודת קרקע אינו בתחולת חובת ההתקנה.</p>';}
    else{ob='<p>בבנייני מגורים שאינם צמודי קרקע התקנות מחייבות הכנות להתקנה עתידית. תוכניות ועדות מקומיות עשויות לדרוש יותר.</p>';}
    out('p-res','<h3>הערכה אינדיקטיבית</h3><ul><li>שטח אפקטיבי לכיסוי ('+Math.round(cov*100)+'%): '+fmt(eff)+' מ״ר</li><li>הספק משוער: <b>'+fmt(kwp,1)+' kWp</b> (1 kWp לכל 8 מ״ר)</li><li>ייצור בשנה הראשונה: <b>'+fmt(e1)+' קוט״ש</b></li><li>ייצור מצטבר ל-25 שנה עם דעיכה של 0.5% בשנה: '+fmt(e25)+' קוט״ש</li></ul>'+ob+'<p class="fine">ההערכה לא מתחשבת בהצללה, במתקנים על הגג, בכיוון ובזווית. אלה נבדקים בסקר.</p>');});
  // 5. מחשבון חיסכון
  on('t-sav',function(){var k=num('s-kwh'),t=num('s-tar'),p=parseFloat(document.getElementById('s-pct').value),c=num('s-cost'),f=document.getElementById('s-factor').value;
    if(!k||!(p>0&&p<=100)){out('s-res','<p>יש להזין צריכה שנתית ואחוז חיסכון בין 0 ל-100, לפי הערכה של מהנדס או נתון יצרן.</p>',true);return;}
    var sk=k*p/100,toe=sk*(f==='survey'?0.00021:0.00026),co2=sk*(f==='survey'?0.0004702:0.0005821),h='<h3>תוצאה לפי ההנחות שהזנתם</h3><ul><li>חיסכון שנתי באנרגיה: <b>'+fmt(sk)+' קוט״ש</b></li><li>בטש״ן: '+fmt(toe,2)+'</li><li>הפחתת פליטות משוערת: '+fmt(co2,1)+' טון CO₂ בשנה</li>';
    if(t){var sh=sk*t;h+='<li>חיסכון כספי שנתי: <b>'+fmt(sh)+' ₪</b></li>';if(c){h+='<li>החזר השקעה פשוט: '+fmt(c/sh,1)+' שנים</li>';}}
    h+='</ul><p class="fine">התוצאה תלויה כולה בהנחות שהזנתם. אחוז החיסכון בפועל נקבע רק אחרי מדידה וניתוח בסקר.</p>';out('s-res',h);});
  // 6. מחולל רשימת תיוג ושלבים
  on('t-check',function(){var st=document.getElementById('c-stage').value,dt=document.getElementById('c-date').value,X=window.CHECK_DATA||{},d=X[st];if(!d){return;}
    var h='<h3>'+d.t+'</h3><h4>רשימת תיוג</h4><ul class="checklist">'+d.c.map(function(x){return'<li>'+x+'</li>';}).join('')+'</ul><h4>סדר השלבים</h4><ol>'+d.s.map(function(x){return'<li>'+x+'</li>';}).join('')+'</ol>';
    if(dt){h+='<p>מועד היעד שהזנתם: <b>'+new Date(dt).toLocaleDateString('he-IL')+'</b>. כדאי לפתוח את התיאום עם יועץ האנרגיה לפני תחילת שלב התכנון, כדי שיהיה זמן לסבב הערות.</p>';}
    h+='<p><button type="button" class="btn btn-ghost" data-print2>הדפסה או שמירה כ-PDF</button></p>';out('c-res',h);var pb=document.querySelector('[data-print2]');if(pb){pb.addEventListener('click',function(){window.print();});}});
})();
