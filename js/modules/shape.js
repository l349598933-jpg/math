var shapeLevel = 'basic';
var shapeAnswer = '';

var SHAPE_DATA = {
  basic: [
    { id: 'circle', emoji: '🔴', name: '圆形' },
    { id: 'square', emoji: '🟦', name: '正方形' },
    { id: 'triangle', emoji: '🔺', name: '三角形' }
  ],
  advanced: [
    { id: 'star', emoji: '⭐', name: '星形' },
    { id: 'heart', emoji: '❤️', name: '心形' },
    { id: 'diamond', emoji: '♦️', name: '菱形' }
  ],
  realworld: [
    { id: 'ball', emoji: '⚽', name: '球' },
    { id: 'book', emoji: '📕', name: '书本' },
    { id: 'clock', emoji: '⏱️', name: '钟表' },
    { id: 'watermelon', emoji: '🍉', name: '西瓜' }
  ]
};

function setShapeLevel(level) {
  shapeLevel = level;
  var tabs = document.querySelectorAll('#page-shape .level-tab');
  tabs.forEach(function(tab) { tab.classList.remove('active'); });
  event.target.classList.add('active');
  newShapeQ();
}

function newShapeQ() {
  var pool = SHAPE_DATA[shapeLevel];
  // 随机挑一个作为正确答案
  var targetIdx = Math.floor(Math.random() * pool.length);
  var target = pool[targetIdx];
  shapeAnswer = target.id;

  // 顶部显示问题
  document.getElementById('shape-display').innerHTML = 
    '<div style="font-size: 24px; text-align: center; margin-top: 20px;">请找出 <b>' + target.name + '</b></div>';

  // 生成选项（这里为了简单，直接把当前难度下的所有图形都列出来，打乱顺序）
  var choices = pool.slice();
  choices.sort(function() { return 0.5 - Math.random(); }); // 简单洗牌

  var grid = document.getElementById('shape-choices');
  grid.innerHTML = '';
  grid.style.display = 'flex';
  grid.style.justifyContent = 'center';
  grid.style.gap = '20px';

  choices.forEach(function(item) {
    var btn = document.createElement('button');
    btn.className = 'numpad-btn'; // 复用已有的按钮样式
    btn.style.fontSize = '40px';
    btn.innerHTML = item.emoji;
    btn.onclick = function() {
      var isCorrect = (item.id === shapeAnswer);
      showFeedback(isCorrect);
      if (isCorrect) { scores.shape.c++; scores.shape.s++; scores.shape.t++; updateScore('shape'); setTimeout(newShapeQ, 800); }
      else { scores.shape.s = 0; scores.shape.t++; updateScore('shape'); }
    };
    grid.appendChild(btn);
  });
}