var stage3 = {
  module: 'ten-decompose',
  hint: true,
  tenArithMode: 'subtract',
  step: 0,
  input: '',
  answers: [],
  activeIds: [],
  data: {}
};

function openStage3Module(moduleName) {
  stage3.module = moduleName;
  stage3.step = 0;
  stage3.input = '';
  goTo('stage3');
  syncStage3Layout();
  newStage3Question();
}

function syncStage3Layout() {
  var showTabs = stage3.module === 'ten-arith';
  document.getElementById('stage3-tabs-card').style.display = showTabs ? 'block' : 'none';
  document.getElementById('stage3-input-card').style.display = showTabs ? 'none' : 'block';
  document.getElementById('stage3-equation-card').style.display = showTabs ? 'block' : 'none';
  syncHintSwitch('stage3-hint', stage3.hint);
  syncStage3TenArithTabs();
}

function syncStage3TenArithTabs() {
  var subtractTab = document.getElementById('stage3-tab-subtract');
  var addTab = document.getElementById('stage3-tab-add');
  if (!subtractTab || !addTab) return;
  subtractTab.classList.toggle('active', stage3.tenArithMode === 'subtract');
  addTab.classList.toggle('active', stage3.tenArithMode === 'add');
}

function setStage3TenArithMode(mode) {
  stage3.tenArithMode = mode;
  syncStage3TenArithTabs();
  newStage3Question();
}

function newStage3Question() {
  stage3.step = 0;
  stage3.input = '';

  if (stage3.module === 'ten-decompose') {
    buildStage3TenDecompose();
  } else if (stage3.module === 'ten-arith') {
    buildStage3TenArith();
  } else if (stage3.module === 'make-ten') {
    buildStage3MakeTen();
  } else if (stage3.module === 'balance-ten') {
    buildStage3BalanceTen();
  } else if (stage3.module === 'flat-ten') {
    buildStage3FlatTen();
  } else if (stage3.module === 'twenty-arith') {
    buildStage3TwentyArith();
  }

  syncHintSwitch('stage3-hint', stage3.hint);
  activateStage3Step();
}

function buildStage3TenDecompose() {
  var left = randomInt(1, 9);
  var right = 10 - left;

  stage3.data = { left: left, right: right };
  stage3.answers = [right];
  stage3.activeIds = ['stage3-decompose-answer'];

  document.getElementById('stage3-title').textContent = '10的分解';
  document.getElementById('stage3-equation-card').innerHTML = '';
  document.getElementById('stage3-board').innerHTML =
    '<div class="stage3-copy">口诀记忆：一九一九好朋友，二八二八手拉手，三七三七真亲密，四六四六一起走，五五凑成一双手。</div>' +
    (stage3.hint ? renderStage3TenDecomposeStrip(left, right) : '') +
    '<div class="stage3-tree-wrap">' +
      '<div class="tree-node stage3-ten-top">10</div>' +
      '<div class="tree-line stage3-line-left"></div>' +
      '<div class="tree-line stage3-line-right"></div>' +
      '<div class="tree-node small stage3-ten-left">' + left + '</div>' +
      '<div id="stage3-decompose-answer" class="tree-node answer small stage3-ten-right"></div>' +
    '</div>';
}

function buildStage3TenArith() {
  var num = randomInt(1, 9);
  var answer = stage3.tenArithMode === 'subtract' ? 10 - num : 10 + num;

  stage3.data = { num: num, answer: answer };
  stage3.answers = [answer];
  stage3.activeIds = ['stage3-answer-box'];

  document.getElementById('stage3-title').textContent = '10加减个位数';
  document.getElementById('stage3-board').innerHTML =
    '<div class="stage3-copy">' +
      (stage3.tenArithMode === 'subtract'
        ? '10减个位数，是后续学习破十法、平十法的重要基础。'
        : '10加个位数，是后续学习凑十法、整十计算的重要基础。') +
    '</div>' +
    (stage3.hint ? renderStage3TenArithStrip(num, stage3.tenArithMode) : '');

  document.getElementById('stage3-equation-card').innerHTML =
    '<div class="equation-row">' +
      '<div class="equation-box">10</div>' +
      '<div class="equation-operator">' + (stage3.tenArithMode === 'subtract' ? '-' : '+') + '</div>' +
      '<div class="equation-box">' + num + '</div>' +
      '<div class="equation-operator">=</div>' +
      '<div id="stage3-answer-box" class="equation-box answer"></div>' +
    '</div>';
}

function buildStage3MakeTen() {
  var right = randomInt(6, 9);
  var partToTen = 10 - right;
  var left = randomInt(partToTen + 1, 9);
  var remain = left - partToTen;
  var answer = left + right;

  stage3.data = {
    left: left,
    right: right,
    partToTen: partToTen,
    remain: remain,
    answer: answer
  };
  stage3.answers = [partToTen, remain, answer];
  stage3.activeIds = ['stage3-make-bridge', 'stage3-make-rest', 'stage3-make-result'];

  document.getElementById('stage3-title').textContent = '凑十法练习';
  document.getElementById('stage3-equation-card').innerHTML = '';
  document.getElementById('stage3-board').innerHTML =
    (stage3.hint ? renderStage3DoubleTenFrame(left, right, 'circle') : '') +
    '<div class="stage3-strategy-board">' +
      '<div class="equation-row stage3-inline-equation">' +
        '<div class="equation-box">' + left + '</div>' +
        '<div class="equation-operator">+</div>' +
        '<div class="equation-box">' + right + '</div>' +
        '<div class="equation-operator">=</div>' +
        '<div id="stage3-make-result" class="equation-box answer stage3-inline-answer"></div>' +
      '</div>' +
      '<div class="stage3-map stage3-map-make">' +
        '<div class="tree-node small stage3-make-left">' + left + '</div>' +
        '<div class="tree-line stage3-make-line-left"></div>' +
        '<div class="tree-line stage3-make-line-right"></div>' +
        '<div id="stage3-make-rest" class="tree-node answer small stage3-make-rest"></div>' +
        '<div id="stage3-make-bridge" class="tree-node answer small stage3-make-bridge"></div>' +
        '<div class="tree-node small stage3-make-ten">10</div>' +
        '<div class="tree-line stage3-make-line-down"></div>' +
      '</div>' +
    '</div>';
}

function buildStage3BalanceTen() {
  var minuend = randomInt(11, 19);
  var partToTen = minuend - 10;
  var subtrahend = randomInt(partToTen + 1, 9);
  var remain = subtrahend - partToTen;
  var answer = minuend - subtrahend;

  stage3.data = {
    minuend: minuend,
    subtrahend: subtrahend,
    partToTen: partToTen,
    remain: remain,
    answer: answer
  };
  stage3.answers = [partToTen, remain, answer];
  stage3.activeIds = ['stage3-balance-bridge', 'stage3-balance-rest', 'stage3-balance-result'];

  document.getElementById('stage3-title').textContent = '平十法练习';
  document.getElementById('stage3-equation-card').innerHTML = '';
  document.getElementById('stage3-board').innerHTML =
    (stage3.hint ? renderStage3MinuendFrame(minuend) : '') +
    '<div class="stage3-strategy-board">' +
      '<div class="equation-row stage3-inline-equation">' +
        '<div class="equation-box">' + minuend + '</div>' +
        '<div class="equation-operator">-</div>' +
        '<div class="equation-box">' + subtrahend + '</div>' +
        '<div class="equation-operator">=</div>' +
        '<div id="stage3-balance-result" class="equation-box answer stage3-inline-answer"></div>' +
      '</div>' +
      '<div class="stage3-map stage3-map-balance">' +
        '<div class="tree-node small stage3-balance-top-left">' + minuend + '</div>' +
        '<div class="tree-node small stage3-balance-top-right">' + subtrahend + '</div>' +
        '<div class="tree-node small stage3-balance-ten">10</div>' +
        '<div id="stage3-balance-bridge" class="tree-node answer small stage3-balance-bridge"></div>' +
        '<div id="stage3-balance-rest" class="tree-node answer small stage3-balance-rest"></div>' +
        '<div class="tree-line stage3-balance-line-main"></div>' +
        '<div class="tree-line stage3-balance-line-left"></div>' +
        '<div class="tree-line stage3-balance-line-right"></div>' +
      '</div>' +
    '</div>';
}

function buildStage3FlatTen() {
  var minuend = randomInt(11, 18);
  var minuendUnits = minuend - 10;
  var subtrahend = randomInt(minuendUnits + 1, 9);
  var part1 = minuendUnits;
  var part2 = subtrahend - part1;
  var answer = minuend - subtrahend;

  stage3.data = {
    minuend: minuend,
    subtrahend: subtrahend,
    part1: part1,
    part2: part2,
    answer: answer
  };
  stage3.answers = [part1, part2, answer];
  stage3.activeIds = ['stage3-flat-part1', 'stage3-flat-part2', 'stage3-flat-result'];

  document.getElementById('stage3-title').textContent = '平十法练习';
  document.getElementById('stage3-equation-card').innerHTML = '';
  document.getElementById('stage3-board').innerHTML =
    (stage3.hint ? renderStage3MinuendFrame(minuend) : '') +
    '<div class="stage3-strategy-board">' +
      '<div class="equation-row stage3-inline-equation" style="margin-bottom:15px;">' +
        '<div class="equation-box">' + minuend + '</div>' +
        '<div class="equation-operator">-</div>' +
        '<div class="equation-box">' + subtrahend + '</div>' +
        '<div class="equation-operator">=</div>' +
        '<div id="stage3-flat-result" class="equation-box answer stage3-inline-answer"></div>' +
      '</div>' +
      '<div style="display:flex; flex-direction:column; align-items:center; gap:8px; background:#fff; padding:15px; border-radius:15px; box-shadow:0 2px 10px rgba(0,0,0,0.05);">' +
         '<div class="equation-row" style="transform:scale(0.85); transform-origin:center;">' +
            '<div style="width:75px; font-size:1.1rem; color:#888; text-align:right; margin-right:10px;">&#10112; 分拆</div>' +
            '<div class="equation-box">' + subtrahend + '</div>' +
            '<div class="equation-operator">=</div>' +
            '<div id="stage3-flat-part1" class="equation-box answer"></div>' +
            '<div class="equation-operator">+</div>' +
            '<div id="stage3-flat-part2" class="equation-box answer"></div>' +
         '</div>' +
         '<div class="equation-row" style="transform:scale(0.85); transform-origin:center;">' +
            '<div style="width:75px; font-size:1.1rem; color:#888; text-align:right; margin-right:10px;">&#10113; 平十</div>' +
            '<div class="equation-box">' + minuend + '</div>' +
            '<div class="equation-operator">-</div>' +
            '<div class="equation-box" style="border:2px dashed #ccc; background:#f9f9f9; color:#999;">' + part1 + '</div>' +
            '<div class="equation-operator">=</div>' +
            '<div class="equation-box" style="background:#ffd166; color:#fff; border-color:#ffd166;">10</div>' +
         '</div>' +
         '<div class="equation-row" style="transform:scale(0.85); transform-origin:center;">' +
            '<div style="width:75px; font-size:1.1rem; color:#888; text-align:right; margin-right:10px;">&#10114; 结果</div>' +
            '<div class="equation-box" style="background:#ffd166; color:#fff; border-color:#ffd166;">10</div>' +
            '<div class="equation-operator">-</div>' +
            '<div class="equation-box" style="border:2px dashed #ccc; background:#f9f9f9; color:#999;">' + part2 + '</div>' +
            '<div class="equation-operator">=</div>' +
            '<div class="equation-box" style="border:2px dashed #ccc; background:#f9f9f9; color:#999;">' + answer + '</div>' +
         '</div>' +
      '</div>' +
    '</div>';
}

function buildStage3TwentyArith() {
  var isAdd = Math.random() > 0.5;
  var left, right, answer;

  if (isAdd) {
    answer = randomInt(11, 20);
    left = randomInt(2, answer - 2);
    right = answer - left;
  } else {
    left = randomInt(11, 20);
    right = randomInt(2, left - 1);
    answer = left - right;
  }

  stage3.data = { left: left, right: right, answer: answer, isAdd: isAdd };
  stage3.answers = [answer];
  stage3.activeIds = ['stage3-twenty-result'];

  var operator = isAdd ? '+' : '-';
  var hintHtml = '';

  if (stage3.hint) {
    hintHtml = isAdd ? renderStage3TwentyHintAdd(left, right) : renderStage3TwentyHintSub(left, right);
  }

  document.getElementById('stage3-title').textContent = '20以内加减法';
  document.getElementById('stage3-equation-card').innerHTML = '';
  document.getElementById('stage3-board').innerHTML =
    hintHtml +
    '<div class="stage3-strategy-board" style="margin-top:20px;">' +
      '<div class="equation-row stage3-inline-equation">' +
        '<div class="equation-box">' + left + '</div>' +
        '<div class="equation-operator">' + operator + '</div>' +
        '<div class="equation-box">' + right + '</div>' +
        '<div class="equation-operator">=</div>' +
        '<div id="stage3-twenty-result" class="equation-box answer stage3-inline-answer"></div>' +
      '</div>' +
    '</div>';
}

function renderStage3TenDecomposeStrip(left, right) {
  var html = '<div class="stage3-strip">';
  var i;
  for (i = 0; i < 10; i++) {
    html += '<div class="stage3-strip-cell ' + (i < left ? 'green-bg' : 'orange-bg') + '">' +
      '<span class="shape triangle ' + (i < left ? 'red' : 'green') + '"></span>' +
    '</div>';
  }
  html += '</div>';
  return html;
}

function renderStage3TenArithStrip(num, mode) {
  var html = '<div class="stage3-strip">';
  var i;
  for (i = 0; i < 10; i++) {
    var color = 'green';
    if (mode === 'subtract' && i < num) color = 'red';
    if (mode === 'add' && i >= 10 - num) color = 'orange';
    html += '<div class="stage3-strip-cell ' + (i < 5 ? 'green-bg' : 'orange-bg') + '">' +
      '<span class="stage3-dot ' + color + '"></span>' +
    '</div>';
  }
  html += '</div>';
  return html;
}

function renderStage3DoubleTenFrame(topCount, bottomCount, shapeType) {
  var html = '<div class="stage3-double-frame">';
  var i;

  html += '<div class="stage3-frame-row">';
  for (i = 0; i < 10; i++) {
    html += '<div class="stage3-strip-cell ' + (i < 5 ? 'green-bg' : 'orange-bg') + '">' +
      (i < topCount ? renderStage3FrameShape(shapeType, 'red') : '') +
    '</div>';
  }
  html += '</div>';

  html += '<div class="stage3-frame-row">';
  for (i = 0; i < 10; i++) {
    html += '<div class="stage3-strip-cell ' + (i < 5 ? 'green-bg' : 'orange-bg') + '">' +
      (i < bottomCount ? renderStage3FrameShape(shapeType, 'green') : '') +
    '</div>';
  }
  html += '</div></div>';

  return html;
}

function renderStage3MinuendFrame(minuend) {
  var html = '<div class="stage3-double-frame"><div class="stage3-frame-row">';
  var i;
  for (i = 0; i < 10; i++) {
    html += '<div class="stage3-strip-cell ' + (i < 5 ? 'green-bg' : 'orange-bg') + '">' +
      renderStage3FrameShape('diamond', 'green') +
    '</div>';
  }
  html += '</div><div class="stage3-frame-row">';
  for (i = 0; i < 10; i++) {
    html += '<div class="stage3-strip-cell ' + (i < 5 ? 'green-bg' : 'orange-bg') + '">' +
      (i < minuend - 10 ? renderStage3FrameShape('diamond', 'green') : '') +
    '</div>';
  }
  html += '</div></div>';
  return html;
}

function renderStage3FrameShape(type, color) {
  if (type === 'circle') {
    return '<span class="stage3-dot ' + color + '"></span>';
  }
  if (type === 'diamond') {
    return '<span class="stage3-diamond ' + color + '"></span>';
  }
  return '<span class="shape triangle ' + color + '"></span>';
}

function renderStage3TwentyHintAdd(left, right) {
  var html = '<div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center; padding:10px; margin-bottom:10px;">';
  var i;
  for (i = 0; i < left; i++) {
    html += '<div style="width:20px; height:20px; border-radius:50%; background-color:#ff6b6b;"></div>';
  }
  html += '<div style="width:2px; height:20px; background-color:#ccc; margin:0 5px;"></div>';
  for (i = 0; i < right; i++) {
    html += '<div style="width:20px; height:20px; border-radius:50%; background-color:#4ecdc4;"></div>';
  }
  html += '</div>';
  return html;
}

function renderStage3TwentyHintSub(minuend, subtrahend) {
  var html = '<div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center; padding:10px; margin-bottom:10px;">';
  var i;
  for (i = 0; i < minuend; i++) {
    if (i >= minuend - subtrahend) {
      html += '<div style="width:20px; height:20px; border-radius:50%; background-color:#ff6b6b; position:relative;">' +
              '<div style="position:absolute; top:50%; left:-4px; right:-4px; height:2px; background:#333; transform:rotate(45deg);"></div>' +
              '<div style="position:absolute; top:50%; left:-4px; right:-4px; height:2px; background:#333; transform:rotate(-45deg);"></div>' +
              '</div>';
    } else {
      html += '<div style="width:20px; height:20px; border-radius:50%; background-color:#ff6b6b;"></div>';
    }
  }
  html += '</div>';
  return html;
}

function toggleStage3Hint() {
  stage3.hint = !stage3.hint;
  syncHintSwitch('stage3-hint', stage3.hint);
  newStage3Question();
}

function activateStage3Step() {
  stage3.input = '';
  syncStage3AnswerBoxes();
}

function syncStage3AnswerBoxes() {
  var i;
  for (i = 0; i < stage3.activeIds.length; i++) {
    var box = document.getElementById(stage3.activeIds[i]);
    if (!box) continue;
    box.className = box.className.replace(' correct', '').replace(' wrong', '').replace(' stage3-active', '');
    if (i === stage3.step) {
      box.className += ' stage3-active';
    }
  }
}

function stage3InputDigit(num) {
  if (stage3.step >= stage3.answers.length) return;

  var expected = stage3.answers[stage3.step];
  var box = document.getElementById(stage3.activeIds[stage3.step]);
  if (!box) return;

  if (stage3.input.length >= String(expected).length) return;
  stage3.input += String(num);
  box.textContent = stage3.input;

  var value = parseInt(stage3.input, 10);
  if (value === expected && stage3.input.length === String(expected).length) {
    box.className = box.className.replace(' wrong', '').replace(' correct', '') + ' correct';
    showFeedback(true);
    setTimeout(function () {
      stage3.step += 1;
      if (stage3.step >= stage3.answers.length) {
        newStage3Question();
      } else {
        activateStage3Step();
      }
    }, 500);
  } else if (value > expected || stage3.input.length >= String(expected).length) {
    box.className = box.className.replace(' wrong', '').replace(' correct', '') + ' wrong';
    showFeedback(false);
    setTimeout(function () {
      stage3ClearInput();
    }, 600);
  }
}

function stage3ClearInput() {
  stage3.input = '';
  var box = document.getElementById(stage3.activeIds[stage3.step]);
  if (!box) return;
  box.textContent = '';
  box.className = box.className.replace(' wrong', '').replace(' correct', '');
  syncStage3AnswerBoxes();
}
