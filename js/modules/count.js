var countMin=1,countMax=5,countMode='',countAnswer=0,countStr='';
var countPlayMode='input';
var countTapItems=[];
var countTapProgress=0;

function setCountLevel(el,mn,mx,mode){
  countMin=mn;countMax=mx;countMode=mode||'';
  document.querySelectorAll('#count-level-tabs .level-tab').forEach(function(b){b.classList.remove('active');});
  el.classList.add('active');
  newCountQ();
}
function setCountPlayMode(mode, el){
  countPlayMode=mode;
  document.querySelectorAll('.count-mode-tabs .level-tab').forEach(function(tab){tab.classList.remove('active');});
  if(el) el.classList.add('active');
  syncCountModeUI();
  newCountQ();
}
function syncCountModeUI(){
  var label=document.getElementById('count-answer-label');
  var numpad=document.getElementById('count-numpad');
  var helper=document.getElementById('count-helper-copy');
  if(!label||!numpad||!helper) return;
  if(countPlayMode==='tap'){
    label.textContent='数到了';
    numpad.style.display='none';
    helper.textContent='点一个数一个，点过的会留下数字提示。';
  } else {
    label.textContent='答案';
    numpad.style.display='grid';
    helper.textContent='先看看一共有多少个，再输入答案。';
  }
}
function newCountQ(){
  var n=countMin+Math.floor(Math.random()*(countMax-countMin+1));
  countAnswer=n;countStr='';
  countTapProgress=0;
  countTapItems=[];
  var box=document.getElementById('count-answer-box');
  box.textContent='';box.className='answer-box';
  var d=document.getElementById('count-display');
  var animal=ANIMALS[Math.floor(Math.random()*ANIMALS.length)];
  var html='';
  if(countPlayMode==='tap'){
    countTapItems=buildCountTapItems(n,animal);
    html='<div class="count-tap-progress">请按顺序点一点 <b>'+countTapProgress+'</b><span>一共有 '+n+' 个</span></div>';
    html+='<div class="count-tap-scene">';
    countTapItems.forEach(function(item){
      html+='<span id="'+item.id+'" class="animal-emoji tap-item count-tap-item" style="left:'+item.x+'%;top:'+item.y+'%;" onclick="countTapItem(\''+item.id+'\')">'+animal+'</span>';
    });
    html+='</div>';
    d.innerHTML=html;
    return;
  }
  if(countMode==='group2'||countMode==='group5'||countMode==='group10'){
    var gsize=countMode==='group2'?2:countMode==='group5'?5:10;
    var rows=Math.ceil(n/gsize);
    for(var r=0;r<rows;r++){
      html+='<div style="display:flex;gap:6px;margin:2px 0;">';
      for(var c=0;c<gsize&&(r*gsize+c)<n;c++) html+='<span style="font-size:28px;">'+animal+'</span>';
      html+='</div>';
    }
  } else {
    var positions=[];
    for(var i=0;i<n;i++){
      var x=10+Math.random()*80,y=10+Math.random()*80;
      positions.push({x:x,y:y});
    }
    html='<div style="position:relative;width:100%;height:160px;">';
    positions.forEach(function(p){
      html+='<span style="position:absolute;left:'+p.x+'%;top:'+p.y+'%;font-size:32px;transform:translate(-50%,-50%)">'+animal+'</span>';
    });
    html+='</div>';
  }
  d.innerHTML=html;
}
function buildCountTapItems(n,animal){
  var layouts={
    1:[[50,50]],
    2:[[32,50],[68,50]],
    3:[[50,32],[32,68],[68,68]],
    4:[[32,34],[68,34],[32,68],[68,68]],
    5:[[50,24],[28,50],[72,50],[36,76],[64,76]],
    6:[[26,30],[50,30],[74,30],[26,70],[50,70],[74,70]],
    7:[[24,28],[50,24],[76,28],[30,52],[70,52],[38,76],[62,76]],
    8:[[24,28],[50,24],[76,28],[24,52],[76,52],[30,76],[50,72],[70,76]],
    9:[[22,26],[50,24],[78,26],[26,50],[50,50],[74,50],[30,74],[50,76],[70,74]],
    10:[[20,26],[40,24],[60,24],[80,26],[24,50],[44,50],[64,50],[80,50],[34,76],[66,76]]
  };
  return (layouts[n]||layouts[10]).slice(0,n).map(function(pos,idx){
    return {id:'count-tap-'+idx,emoji:animal,x:pos[0],y:pos[1],counted:false};
  });
}
function countTapItem(id){
  if(countPlayMode!=='tap') return;
  var item=null;
  for(var i=0;i<countTapItems.length;i++){
    if(countTapItems[i].id===id){ item=countTapItems[i]; break; }
  }
  if(!item) return;
  var el=document.getElementById(id);
  if(!el) return;
  if(item.counted){
    el.classList.remove('repeat-hit');
    void el.offsetWidth;
    el.classList.add('repeat-hit');
    return;
  }

  item.counted=true;
  countTapProgress++;
  el.classList.add('counted');
  el.innerHTML=item.emoji+'<span class="count-tap-item-badge">'+countTapProgress+'</span>';

  var box=document.getElementById('count-answer-box');
  box.textContent=String(countTapProgress);
  updateCountTapHeader();

  if(countTapProgress>=countAnswer){
    box.className='answer-box correct';
    scores.count.c++;scores.count.s++;scores.count.t++;
    updateScore('count');showFeedback(true);
    setTimeout(newCountQ,800);
  }
}
function updateCountTapHeader(){
  var progress=document.querySelector('#count-display .count-tap-progress b');
  if(progress) progress.textContent=countTapProgress;
}
function countInput(n){
  if(countPlayMode!=='input') return;
  if(countStr.length>=3)return;
  countStr+=n;
  var box=document.getElementById('count-answer-box');
  box.textContent=countStr;
  if(parseInt(countStr)===countAnswer){
    box.className='answer-box correct';
    scores.count.c++;scores.count.s++;scores.count.t++;
    updateScore('count');showFeedback(true);
    setTimeout(newCountQ,800);
  } else if(countStr.length>=3||parseInt(countStr)>countAnswer){
    box.className='answer-box wrong';
    scores.count.s=0;scores.count.t++;
    updateScore('count');showFeedback(false);
    setTimeout(function(){countStr='';box.textContent='';box.className='answer-box';},800);
  }
}
function countClear(){countStr='';document.getElementById('count-answer-box').textContent='';document.getElementById('count-answer-box').className='answer-box';}
