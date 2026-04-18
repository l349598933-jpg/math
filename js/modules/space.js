var spaceLevel = 'updown';
var spaceAnswer = '';

var SPACE_TARGETS = [
  { emoji: '🍎', name: '苹果' },
  { emoji: '⚽', name: '足球' },
  { emoji: '🚗', name: '小车' },
  { emoji: '🐥', name: '小鸡' }
];

var SPACE_REFS = [
  { emoji: '📦', name: '盒子' },
  { emoji: '🏠', name: '房子' },
  { emoji: '🌳', name: '大树' }
];

function setSpaceLevel(level) {
  spaceLevel = level;
  var tabs = document.querySelectorAll('#page-space .level-tab');
  tabs.forEach(function(tab) { tab.classList.remove('active'); });
  if(event && event.target) event.target.classList.add('active');
  newSpaceQ();
}

function newSpaceQ() {
  // 随机抽取参照物和目标物
  var targetObj = SPACE_TARGETS[Math.floor(Math.random() * SPACE_TARGETS.length)];
  var refObj = SPACE_REFS[Math.floor(Math.random() * SPACE_REFS.length)];
  
  var t = targetObj.emoji;
  var r = refObj.emoji;
  var qData = [];

  // 根据不同难度生成带有 CSS 排版的图案选项
  if (spaceLevel === 'updown') {
    qData = [
      { id: 'up', name: '上面', render: '<div style="display:flex;flex-direction:column;align-items:center;line-height:1.2;"><span style="font-size:45px;">' + t + '</span><span style="font-size:45px;">' + r + '</span></div>' },
      { id: 'down', name: '下面', render: '<div style="display:flex;flex-direction:column;align-items:center;line-height:1.2;"><span style="font-size:45px;">' + r + '</span><span style="font-size:45px;">' + t + '</span></div>' }
    ];
  } else if (spaceLevel === 'inout') {
    qData = [
      { id: 'in', name: '里面', render: '<div style="position:relative;width:60px;height:60px;margin:0 auto;"><span style="font-size:55px;position:absolute;left:0;top:0;">' + r + '</span><span style="font-size:25px;position:absolute;left:15px;top:20px;">' + t + '</span></div>' },
      { id: 'out', name: '外面', render: '<div style="display:flex;align-items:flex-end;justify-content:center;gap:5px;"><span style="font-size:45px;">' + r + '</span><span style="font-size:30px;">' + t + '</span></div>' }
    ];
  } else if (spaceLevel === 'leftright') {
    qData = [
      { id: 'left', name: '左边', render: '<div style="display:flex;align-items:center;justify-content:center;"><span style="font-size:45px;">' + t + '</span><span style="font-size:45px;">' + r + '</span></div>' },
      { id: 'right', name: '右边', render: '<div style="display:flex;align-items:center;justify-content:center;"><span style="font-size:45px;">' + r + '</span><span style="font-size:45px;">' + t + '</span></div>' }
    ];
  }

  // 随机挑一个作为这题的正确答案
  var ansObj = qData[Math.floor(Math.random() * qData.length)];
  spaceAnswer = ansObj.id;

  // 更新标题问题
  document.getElementById('space-question').innerHTML = '请找出在 <b>' + refObj.name + '<span style="color:#ff7f2e;">' + ansObj.name + '</span></b> 的' + targetObj.name;

  // 选项打乱顺序后渲染
  var choices = qData.slice().sort(function() { return 0.5 - Math.random(); });
  var grid = document.getElementById('space-choices');
  grid.innerHTML = '';
  grid.style.display = 'flex';
  grid.style.justifyContent = 'center';
  grid.style.gap = '30px';

  choices.forEach(function(c) {
    var btn = document.createElement('button');
    btn.className = 'numpad-btn'; // 复用现有的数字键盘按钮样式
    btn.style.width = '120px';
    btn.style.height = '120px';
    btn.innerHTML = c.render;
    btn.onclick = function() {
      var correct = (c.id === spaceAnswer);
      showFeedback(correct);
      if (correct) { scores.space.c++; scores.space.s++; scores.space.t++; updateScore('space'); setTimeout(newSpaceQ, 800); }
      else { scores.space.s = 0; scores.space.t++; updateScore('space'); }
    };
    grid.appendChild(btn);
  });
}