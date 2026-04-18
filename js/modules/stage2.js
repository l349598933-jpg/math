var stage2Arithmetic = {
  mode: 'add',
  limit: 10,
  left: 0,
  right: 0,
  answer: 0,
  input: '',
  hint: true,
  step: 'observe',
  story: null
};

var stage2Tree = {
  mode: 'compose',
  limit: 5,
  total: 0,
  left: 0,
  right: 0,
  answer: 0,
  input: '',
  hint: true,
  shape: 'circle'
};

function openStage2Arithmetic(mode, limit) {
  stage2Arithmetic.mode = mode;
  stage2Arithmetic.limit = limit;
  goTo('stage2-arith');
  newStage2ArithmeticQuestion();
}

function newStage2ArithmeticQuestion() {
  var max = stage2Arithmetic.limit;
  var left;
  var right;

  if (stage2Arithmetic.mode === 'add') {
    left = randomInt(1, max - 1);
    right = randomInt(1, max - left);
    stage2Arithmetic.answer = left + right;
  } else {
    left = randomInt(2, max);
    right = randomInt(1, left - 1);
    stage2Arithmetic.answer = left - right;
  }

  stage2Arithmetic.left = left;
  stage2Arithmetic.right = right;
  stage2Arithmetic.input = '';
  stage2Arithmetic.step = 'observe';
  stage2Arithmetic.story = randomStage2Story();

  document.getElementById('stage2-arith-title').textContent =
    max + '以内的' + (stage2Arithmetic.mode === 'add' ? '加法' : '减法');
  document.getElementById('stage2-left-value').textContent = left;
  document.getElementById('stage2-right-value').textContent = right;
  document.getElementById('stage2-operator').textContent = stage2Arithmetic.mode === 'add' ? '+' : '−';
  resetAnswerBox('stage2-answer-box');
  renderStage2ArithmeticBoard();
  syncStage2ArithmeticStory();
  syncHintSwitch('stage2-arith-hint', stage2Arithmetic.hint);
}

function renderStage2ArithmeticBoard() {
  var board = document.getElementById('stage2-arith-board');
  var totalCells = stage2Arithmetic.limit;
  var html = '<div class="ten-frame">';
  var i;
  var visibleStep = stage2Arithmetic.hint ? stage2Arithmetic.step : 'answer';

  for (i = 0; i < totalCells; i++) {
    var cls = 'ten-cell empty';
    var content = '';
    if (stage2Arithmetic.hint) {
      if (stage2Arithmetic.mode === 'add') {
        if (visibleStep === 'observe' && i < stage2Arithmetic.left) {
          cls = 'ten-cell';
          content = '<span class="peach">🍑</span>';
        } else if (visibleStep === 'animate' && i < stage2Arithmetic.left) {
          cls = 'ten-cell merge-target';
          content = '<span class="peach">🍑</span>';
        } else if ((visibleStep === 'animate' || visibleStep === 'answer') && i < stage2Arithmetic.left + stage2Arithmetic.right) {
          cls = 'ten-cell green';
          content = '<span class="peach">🍑</span>';
        }
      } else {
        if (visibleStep === 'observe' && i < stage2Arithmetic.left) {
          cls = 'ten-cell';
          content = '<span class="peach">🍑</span>';
        } else if (visibleStep === 'animate' && i < stage2Arithmetic.left - stage2Arithmetic.right) {
          cls = 'ten-cell';
          content = '<span class="peach">🍑</span>';
        } else if (visibleStep === 'animate' && i < stage2Arithmetic.left) {
          cls = 'ten-cell green crossed';
          content = '<span class="peach">🍑</span>';
        } else if (visibleStep === 'answer' && i < stage2Arithmetic.left - stage2Arithmetic.right) {
          cls = 'ten-cell';
          content = '<span class="peach">🍑</span>';
        } else if (visibleStep === 'answer' && i < stage2Arithmetic.left) {
          cls = 'ten-cell faded';
          content = '<span class="peach">🍑</span>';
        }
      }
    } else if (i < stage2Arithmetic.left) {
      cls = 'ten-cell hidden-fill';
    }
    html += '<div class="' + cls + '">' + content + '</div>';
  }

  html += '</div>';
  board.innerHTML = html;
  syncStage2ActionButton();
}

function toggleStage2ArithmeticHint() {
  stage2Arithmetic.hint = !stage2Arithmetic.hint;
  if (!stage2Arithmetic.hint) stage2Arithmetic.step = 'answer';
  if (stage2Arithmetic.hint && stage2Arithmetic.step === 'answer') stage2Arithmetic.step = 'observe';
  syncHintSwitch('stage2-arith-hint', stage2Arithmetic.hint);
  renderStage2ArithmeticBoard();
  syncStage2ArithmeticStory();
}

function playStage2ArithmeticAction() {
  if (!stage2Arithmetic.hint) return;
  if (stage2Arithmetic.step === 'observe') {
    stage2Arithmetic.step = 'animate';
  } else if (stage2Arithmetic.step === 'animate') {
    stage2Arithmetic.step = 'answer';
  } else {
    return;
  }
  renderStage2ArithmeticBoard();
  syncStage2ArithmeticStory();
}

function syncStage2ArithmeticStory() {
  var storyCopy = document.getElementById('stage2-story-copy');
  var stepCopy = document.getElementById('stage2-step-copy');
  if (!storyCopy || !stepCopy || !stage2Arithmetic.story) return;

  if (stage2Arithmetic.mode === 'add') {
    storyCopy.textContent =
      stage2Arithmetic.story.owner + '有 ' + stage2Arithmetic.left + ' 个' + stage2Arithmetic.story.item +
      '，又拿来了 ' + stage2Arithmetic.right + ' 个' + stage2Arithmetic.story.item + '。';
  } else {
    storyCopy.textContent =
      stage2Arithmetic.story.owner + '先准备了 ' + stage2Arithmetic.left + ' 个' + stage2Arithmetic.story.item +
      '，拿走了 ' + stage2Arithmetic.right + ' 个。';
  }

  if (!stage2Arithmetic.hint) {
    stepCopy.textContent = '提示已关闭，直接根据算式说出答案。';
    syncStage2ActionButton();
    return;
  }

  if (stage2Arithmetic.step === 'observe') {
    stepCopy.textContent = stage2Arithmetic.mode === 'add'
      ? '先观察两边分别有多少，准备把它们合起来。'
      : '先观察一开始有多少，再看看要拿走几个。';
  } else if (stage2Arithmetic.step === 'animate') {
    stepCopy.textContent = stage2Arithmetic.mode === 'add'
      ? '现在它们已经合在一起了，数一数合起来有几个。'
      : '拿走的部分已经划掉了，看看还剩下几个。';
  } else {
    stepCopy.textContent = '看着过程说答案，再在下面输入结果。';
  }
  syncStage2ActionButton();
}

function syncStage2ActionButton() {
  var btn = document.getElementById('stage2-action-btn');
  if (!btn) return;
  if (!stage2Arithmetic.hint) {
    btn.disabled = true;
    btn.textContent = '已隐藏提示';
    return;
  }
  btn.disabled = false;
  if (stage2Arithmetic.step === 'observe') {
    btn.textContent = stage2Arithmetic.mode === 'add' ? '合起来看看' : '拿走看看';
  } else if (stage2Arithmetic.step === 'animate') {
    btn.textContent = '我知道了';
  } else {
    btn.disabled = true;
    btn.textContent = '请填写答案';
  }
}

function stage2InputDigit(num) {
  if (stage2Arithmetic.input.length >= 2) return;
  stage2Arithmetic.input += String(num);
  var answerBox = document.getElementById('stage2-answer-box');
  answerBox.textContent = stage2Arithmetic.input;

  var value = parseInt(stage2Arithmetic.input, 10);
  if (value === stage2Arithmetic.answer) {
    answerBox.className = 'equation-box answer correct';
    showFeedback(true);
    setTimeout(newStage2ArithmeticQuestion, 700);
  } else if (value > stage2Arithmetic.answer || stage2Arithmetic.input.length >= String(stage2Arithmetic.answer).length) {
    answerBox.className = 'equation-box answer wrong';
    showFeedback(false);
    setTimeout(function () {
      stage2ClearInput();
    }, 700);
  }
}

function stage2ClearInput() {
  stage2Arithmetic.input = '';
  resetAnswerBox('stage2-answer-box');
}

function openStage2Tree(mode, limit) {
  stage2Tree.mode = mode;
  stage2Tree.limit = limit || stage2Tree.limit;
  goTo('stage2-tree');
  syncTreeTabs();
  newStage2TreeQuestion();
}

function setStage2TreeLimit(limit) {
  stage2Tree.limit = limit;
  syncTreeTabs();
  newStage2TreeQuestion();
}

function syncTreeTabs() {
  document.getElementById('stage2-tree-tab-5').classList.toggle('active', stage2Tree.limit === 5);
  document.getElementById('stage2-tree-tab-10').classList.toggle('active', stage2Tree.limit === 10);
}

function newStage2TreeQuestion() {
  stage2Tree.total = randomInt(2, stage2Tree.limit);
  stage2Tree.left = randomInt(1, stage2Tree.total - 1);
  stage2Tree.right = stage2Tree.total - stage2Tree.left;
  stage2Tree.answer = stage2Tree.mode === 'compose' ? stage2Tree.total : stage2Tree.right;
  stage2Tree.input = '';
  stage2Tree.shape = ['circle', 'triangle', 'square'][Math.floor(Math.random() * 3)];

  document.getElementById('stage2-tree-title').textContent = stage2Tree.mode === 'compose' ? '数的合成' : '数的分解';
  syncHintSwitch('stage2-tree-hint', stage2Tree.hint);
  renderStage2TreeBoard();
}

function renderStage2TreeBoard() {
  var board = document.getElementById('stage2-tree-board');
  var shapeRow = '';

  if (stage2Tree.hint) {
    if (stage2Tree.mode === 'compose') {
      shapeRow =
        '<div class="tree-shape-row">' +
        '<div class="shape-cluster">' + renderShapes(stage2Tree.left, 'red', stage2Tree.shape) + '</div>' +
        '<div class="shape-cluster">' + renderShapes(stage2Tree.right, 'green', stage2Tree.shape) + '</div>' +
        '</div>';
    } else {
      shapeRow =
        '<div class="tree-shape-row">' +
        '<div class="shape-cluster">' +
        renderShapes(stage2Tree.left, 'red', stage2Tree.shape) +
        renderShapes(stage2Tree.right, 'green', stage2Tree.shape) +
        '</div>' +
        '</div>';
    }
  } else {
    shapeRow = '<div class="tree-shape-row"></div>';
  }

  var html = shapeRow;
  if (stage2Tree.mode === 'compose') {
    html +=
      '<div class="tree-node small tree-compose-left">' + stage2Tree.left + '</div>' +
      '<div class="tree-node small tree-compose-right">' + stage2Tree.right + '</div>' +
      '<div class="tree-line compose-left"></div>' +
      '<div class="tree-line compose-right"></div>' +
      '<div id="stage2-tree-answer-box" class="tree-node answer tree-compose-bottom"></div>';
  } else {
    html +=
      '<div class="tree-node tree-decompose-top">' + stage2Tree.total + '</div>' +
      '<div class="tree-line decompose-left"></div>' +
      '<div class="tree-line decompose-right"></div>' +
      '<div class="tree-node small tree-decompose-left">' + stage2Tree.left + '</div>' +
      '<div id="stage2-tree-answer-box" class="tree-node answer small tree-decompose-right"></div>';
  }

  board.innerHTML = html;
  resetTreeAnswerBox();
}

function toggleStage2TreeHint() {
  stage2Tree.hint = !stage2Tree.hint;
  syncHintSwitch('stage2-tree-hint', stage2Tree.hint);
  renderStage2TreeBoard();
}

function stage2TreeInputDigit(num) {
  if (stage2Tree.input.length >= 2) return;
  stage2Tree.input += String(num);
  var box = document.getElementById('stage2-tree-answer-box');
  box.textContent = stage2Tree.input;

  var value = parseInt(stage2Tree.input, 10);
  if (value === stage2Tree.answer) {
    box.className = box.className.replace(' wrong', '').replace(' correct', '') + ' correct';
    showFeedback(true);
    setTimeout(newStage2TreeQuestion, 700);
  } else if (value > stage2Tree.answer || stage2Tree.input.length >= String(stage2Tree.answer).length) {
    box.className = box.className.replace(' wrong', '').replace(' correct', '') + ' wrong';
    showFeedback(false);
    setTimeout(function () {
      stage2TreeClearInput();
    }, 700);
  }
}

function stage2TreeClearInput() {
  stage2Tree.input = '';
  resetTreeAnswerBox();
}

function resetAnswerBox(id) {
  var box = document.getElementById(id);
  box.textContent = '';
  box.className = 'equation-box answer';
}

function resetTreeAnswerBox() {
  var box = document.getElementById('stage2-tree-answer-box');
  if (!box) return;
  box.textContent = '';
  box.className = box.className.replace(' wrong', '').replace(' correct', '');
}

function syncHintSwitch(id, on) {
  var button = document.getElementById(id);
  if (!button) return;
  button.classList.toggle('off', !on);
  button.classList.toggle('on', on);
}

function renderShapes(count, color, shape) {
  var html = '';
  for (var i = 0; i < count; i++) {
    html += '<span class="shape ' + shape + ' ' + color + '"></span>';
  }
  return html;
}

function randomInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function randomStage2Story() {
  var stories = [
    { owner: '妈妈', item: '苹果' },
    { owner: '宝宝', item: '橘子' },
    { owner: '老师', item: '小花' },
    { owner: '小熊', item: '气球' }
  ];
  return stories[Math.floor(Math.random() * stories.length)];
}
