var patternLevel = 'AB';
var patternAnswer = '';
var PATTERN_ITEMS = ['🍎', '🍌', '🍇', '🍉', '🍓', '🍑', '🍋'];

function setPatternLevel(level) {
  patternLevel = level;
  var tabs = document.querySelectorAll('#page-pattern .level-tab');
  tabs.forEach(function(tab) { tab.classList.remove('active'); });
  event.target.classList.add('active');
  newPatternQ();
}

function newPatternQ() {
  // 随机选出两到三种水果
  var items = PATTERN_ITEMS.slice().sort(function() { return 0.5 - Math.random(); }).slice(0, 3);
  var A = items[0], B = items[1], C = items[2];
  var sequence = [];

  if (patternLevel === 'AB') {
    sequence = [A, B, A, B, A]; // 答案应该是 B
    patternAnswer = B;
  } else if (patternLevel === 'ABC') {
    sequence = [A, B, C, A, B, C, A, B]; // 答案应该是 C
    patternAnswer = C;
  } else if (patternLevel === 'AABB') {
    sequence = [A, A, B, B, A, A, B]; // 答案应该是 B
    patternAnswer = B;
  }

  // 渲染序列，最后一个显示为问号
  var seqHtml = '<div style="display:flex; justify-content:center; gap:10px; font-size:40px;">';
  sequence.forEach(function(item) {
    seqHtml += '<span>' + item + '</span>';
  });
  seqHtml += '<span style="border-bottom: 3px solid #333; width: 40px; text-align: center;">?</span></div>';
  document.getElementById('pattern-sequence').innerHTML = seqHtml;

  // 渲染选项 (A, B, C)
  var grid = document.getElementById('pattern-choices');
  grid.innerHTML = '';
  grid.style.display = 'flex';
  grid.style.justifyContent = 'center';
  grid.style.gap = '20px';

  var options = (patternLevel === 'ABC') ? [A, B, C] : [A, B];
  options.sort(function() { return 0.5 - Math.random(); });

  options.forEach(function(opt) {
    var btn = document.createElement('button');
    btn.className = 'numpad-btn';
    btn.innerHTML = opt;
    btn.onclick = function() {
      var isCorrect = (opt === patternAnswer);
      showFeedback(isCorrect);
      if (isCorrect) { scores.pattern.c++; scores.pattern.s++; scores.pattern.t++; updateScore('pattern'); setTimeout(newPatternQ, 800); }
      else { scores.pattern.s = 0; scores.pattern.t++; updateScore('pattern'); }
    };
    grid.appendChild(btn);
  });
}