var numobjMin=1,numobjMax=10;

function initNumobj(){
  var g=document.getElementById('numobj-grid');
  g.innerHTML='';
  var min=numobjMin,max=numobjMax;
  for(var i=min;i<=max;i++){
    (function(n){
      var btn=document.createElement('div');
      btn.className='num-cell';
      btn.textContent=n;
      btn.onclick=function(){showNumobj(n);};
      g.appendChild(btn);
    })(i);
  }
  showNumobj(3);
}
function showNumobj(n){
  var d=document.getElementById('numobj-display');
  var animal=ANIMALS[n%ANIMALS.length];
  var html='';
  for(var i=0;i<n;i++) html+='<span class="animal-emoji">'+animal+'</span>';
  d.innerHTML=html;
}
function setNumobjRange(el,mn,mx){
  numobjMin=mn;numobjMax=mx;
  document.querySelectorAll('.numobj-tab-btn').forEach(function(b){b.classList.remove('active');});
  el.classList.add('active');
  initNumobj();
}