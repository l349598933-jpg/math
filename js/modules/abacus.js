var ABACUS_MODES = [
  { key: 'count', label: '正数倒数' },
  { key: 'recognize', label: '一眼识数' },
  { key: 'nextprev', label: '接着数' },
  { key: 'decompose', label: '数的分解' },
  { key: 'compose', label: '数的合成' },
  { key: 'beforeafter', label: '找序数' },
  { key: 'skip', label: '群计数' },
  { key: 'add', label: '算盘加法' },
  { key: 'subtract', label: '算盘减法' },
  { key: 'mental', label: '听算报数' }
];

var abacusMode = 'count';
var abacusTask = null;
var abacusDigits = [0, 0, 0];
var abacusDemoTimer = null;

function openAbacusModule(mode) {
  goTo('abacus');
  setAbacusMode(mode || 'count');
}

function initAbacus() {
  renderAbacusModes();
  if (!abacusTask) newAbacusTask();
}

function setAbacusMode(mode) {
  abacusMode = mode || 'count';
  clearAbacusDemo();
  renderAbacusModes();
  newAbacusTask();
}

function renderAbacusModes() {
  var wrap = document.getElementById('abacus-modes');
  if (!wrap) return;

  wrap.innerHTML = ABACUS_MODES.map(function(item) {
    return '<button class="abacus-mode-btn' + (item.key === abacusMode ? ' active' : '') + '" type="button" onclick="setAbacusMode(\'' + item.key + '\')">' + item.label + '</button>';
  }).join('');
}

function newAbacusTask() {
  clearAbacusDemo();

  if (abacusMode === 'count') {
    buildAbacusCountTask();
  } else if (abacusMode === 'recognize') {
    buildAbacusRecognizeTask();
  } else if (abacusMode === 'nextprev') {
    buildAbacusNextPrevTask();
  } else if (abacusMode === 'decompose') {
    buildAbacusDecomposeTask();
  } else if (abacusMode === 'compose') {
    buildAbacusComposeTask();
  } else if (abacusMode === 'beforeafter') {
    buildAbacusBeforeAfterTask();
  } else if (abacusMode === 'skip') {
    buildAbacusSkipTask();
  } else if (abacusMode === 'add') {
    buildAbacusArithmeticTask('add');
  } else if (abacusMode === 'subtract') {
    buildAbacusArithmeticTask('subtract');
  } else if (abacusMode === 'mental') {
    buildAbacusMentalTask();
  }
}

function runAbacusAction() {
  if (!abacusTask) return;
  if (abacusTask.mode === 'count') {
    playAbacusCountDemo();
    return;
  }
  newAbacusTask();
}

function resetAbacusBoard() {
  if (!abacusTask) return;
  if (typeof abacusTask.resetValue === 'number') {
    setAbacusNumber(abacusTask.resetValue);
    renderAbacusBoard();
  }
}

function clearAbacusDemo() {
  if (abacusDemoTimer) {
    clearInterval(abacusDemoTimer);
    abacusDemoTimer = null;
  }
}

function buildAbacusCountTask() {
  var forward = Math.random() < 0.5;
  var sequence = [];
  var start = forward ? 1 : 10;
  var end = forward ? 10 : 1;
  var step = forward ? 1 : -1;
  var value = start;

  while (forward ? value <= end : value >= end) {
    sequence.push(value);
    value += step;
  }

  abacusTask = {
    mode: 'count',
    sequence: sequence,
    resetValue: 0,
    interactive: false
  };

  setAbacusNumber(0);
  setAbacusQuestion(
    forward ? '跟着算盘从 1 正着数到 10' : '跟着算盘从 10 倒着数到 1',
    forward ? '点击开始，算盘会按顺序演示 1 到 10。' : '点击开始，算盘会倒着演示 10 到 1。',
    '要求开口数和手口一致，边看边读，慢慢建立顺数和倒数感。',
    '个位拨珠最适合练习 1 到 10 的顺数和倒数。'
  );
  renderAbacusSequence(sequence.map(function() { return null; }));
  renderAbacusBoard();
  renderAbacusOptions([]);
  setAbacusAction('开始演示', true);
  setAbacusResetVisible(false);
}

function playAbacusCountDemo() {
  if (!abacusTask || abacusTask.mode !== 'count') return;

  var idx = 0;
  setAbacusAction('重新演示', true);
  renderAbacusSequence(abacusTask.sequence.map(function(_, i) {
    return i === 0 ? abacusTask.sequence[i] : null;
  }));

  abacusDemoTimer = setInterval(function() {
    var current = abacusTask.sequence[idx];
    setAbacusNumber(current);
    renderAbacusBoard();
    renderAbacusSequence(abacusTask.sequence.map(function(num, i) {
      return i <= idx ? num : null;
    }), idx);
    idx++;
    if (idx >= abacusTask.sequence.length) clearAbacusDemo();
  }, 650);
}

function buildAbacusRecognizeTask() {
  var max = abacusPick([10, 20, 100]);
  var answer = abacusRandInt(1, max);
  var options = buildAbacusOptions(answer, 4, function(existing) {
    var delta = abacusPick([-10, -5, -2, -1, 1, 2, 5, 10]);
    var next = answer + delta;
    if (next < 0 || next > max || existing.indexOf(next) !== -1) return null;
    return next;
  }, max);

  abacusTask = {
    mode: 'choice',
    answer: answer,
    resetValue: answer,
    interactive: false
  };

  setAbacusNumber(answer);
  setAbacusQuestion(
    '一眼识数：算盘上表示的是几？',
    '从小范围开始，再慢慢过渡到 20 以内和 100 以内。',
    '先说“上珠有没有靠梁，下珠有几颗靠梁”，再读出数字。',
    '上珠记 5，下珠每颗记 1，合起来就是这一档的数字。'
  );
  renderAbacusSequence(['范围', '1-' + max]);
  renderAbacusBoard();
  renderAbacusOptions(options);
  setAbacusAction('换一题', true);
  setAbacusResetVisible(false);
}

function buildAbacusNextPrevTask() {
  var start = abacusRandInt(3, 97);
  var steps = abacusPick([1, 2, 3]);
  var forward = Math.random() < 0.5;
  var answer = start + (forward ? steps : -steps);
  var sequence = [start];
  var i;

  for (i = 1; i <= steps; i++) sequence.push(forward ? start + i : start - i);

  abacusTask = {
    mode: 'choice',
    answer: answer,
    resetValue: start,
    interactive: false
  };

  setAbacusNumber(start);
  setAbacusQuestion(
    forward ? start + ' 后面第 ' + steps + ' 个数是几？' : start + ' 前面第 ' + steps + ' 个数是几？',
    '先把起点读出来，再一个一个接着数或往前数。',
    '这是“任意一个数接着数”的练习，重点是顺着数、倒着数都要稳。',
    forward ? '接着数会越来越大。' : '往前数会越来越小。'
  );
  renderAbacusSequence(sequence.map(function(value, idx) {
    return idx === sequence.length - 1 ? '?' : value;
  }));
  renderAbacusBoard();
  renderAbacusOptions(buildAbacusOptions(answer, 4, function(existing) {
    var next = answer + abacusPick([-10, -2, -1, 1, 2, 10]);
    if (next < 0 || next > 100 || existing.indexOf(next) !== -1) return null;
    return next;
  }, 100));
  setAbacusAction('换一题', true);
  setAbacusResetVisible(false);
}

function buildAbacusDecomposeTask() {
  var total = abacusRandInt(2, 10);
  var part = abacusRandInt(1, total - 1);
  var answer = total - part;

  abacusTask = {
    mode: 'choice',
    answer: answer,
    resetValue: total,
    interactive: false
  };

  setAbacusNumber(total);
  setAbacusQuestion(
    total + ' 可以分成 ' + part + ' 和几？',
    '看着算盘总数，说出还能分成几和几。',
    '做完 10 的分解后，再迁移到 2 到 9 的任意一个数。',
    '“总数不变，分法不同”是分解练习的核心。'
  );
  renderAbacusSequence([total, part, '?']);
  renderAbacusBoard();
  renderAbacusOptions(buildAbacusOptions(answer, 4, function(existing) {
    var next = answer + abacusPick([-3, -2, -1, 1, 2, 3]);
    if (next < 0 || next > 10 || existing.indexOf(next) !== -1) return null;
    return next;
  }, 10));
  setAbacusAction('换一题', true);
  setAbacusResetVisible(false);
}

function buildAbacusComposeTask() {
  var left = abacusRandInt(1, 9);
  var answer = 10 - left;

  abacusTask = {
    mode: 'choice',
    answer: answer,
    resetValue: left,
    interactive: false
  };

  setAbacusNumber(left);
  setAbacusQuestion(
    left + ' 再合成几就到 10？',
    '一边看算盘一边说“' + left + ' 和几合起来是 10”。',
    '这组题重点练“凑 10”，为之后的加减计算做准备。',
    '个位不够 10 时，想想还差几颗。'
  );
  renderAbacusSequence([left, '+', '?', '=', 10]);
  renderAbacusBoard();
  renderAbacusOptions(buildAbacusOptions(answer, 4, function(existing) {
    var next = answer + abacusPick([-3, -2, -1, 1, 2, 3]);
    if (next < 0 || next > 9 || existing.indexOf(next) !== -1) return null;
    return next;
  }, 9));
  setAbacusAction('换一题', true);
  setAbacusResetVisible(false);
}

function buildAbacusBeforeAfterTask() {
  var base = abacusRandInt(10, 999);
  var after = Math.random() < 0.5;
  var answer = after ? base + 1 : base - 1;
  if (answer < 0 || answer > 999) return buildAbacusBeforeAfterTask();

  abacusTask = {
    mode: 'choice',
    answer: answer,
    resetValue: base,
    interactive: false
  };

  setAbacusNumber(base);
  setAbacusQuestion(
    '请问 ' + base + (after ? ' 后面' : ' 前面') + ' 是多少？',
    '把眼前这个数拨清楚，再说出它前后的相邻数。',
    '找序数可以从 13、29 这种容易跨十的数字开始慢慢熟悉。',
    '后面是加 1，前面是减 1。'
  );
  renderAbacusSequence(after ? [base, '?'] : ['?', base]);
  renderAbacusBoard();
  renderAbacusOptions(buildAbacusOptions(answer, 4, function(existing) {
    var next = answer + abacusPick([-10, -2, -1, 1, 2, 10]);
    if (next < 0 || next > 999 || existing.indexOf(next) !== -1) return null;
    return next;
  }, 999));
  setAbacusAction('换一题', true);
  setAbacusResetVisible(false);
}

function buildAbacusSkipTask() {
  var step = abacusPick([2, 3, 4, 5]);
  var start = step * abacusRandInt(1, 3);
  var sequence = [];
  var i;

  for (i = 0; i < 4; i++) sequence.push(start + i * step);

  var missIdx = abacusRandInt(1, 2);
  var answer = sequence[missIdx];
  var shown = sequence.slice();
  shown[missIdx] = '?';

  abacusTask = {
    mode: 'choice',
    answer: answer,
    resetValue: start,
    interactive: false
  };

  setAbacusNumber(start);
  setAbacusQuestion(
    '按 ' + step + ' 个 ' + step + ' 个地数，空格里是几？',
    '把群计数读出节奏感：' + step + '、' + step + '、' + step + '……',
    '可以配合 2 个 2 个数、3 个 3 个数、4 个 4 个数、5 个 5 个数练。',
    '群计数能帮助孩子为乘法和整组感做准备。'
  );
  renderAbacusSequence(shown);
  renderAbacusBoard();
  renderAbacusOptions(buildAbacusOptions(answer, 4, function(existing) {
    var next = answer + abacusPick([-step, -1, 1, step, step * 2]);
    if (next < 0 || next > 100 || existing.indexOf(next) !== -1) return null;
    return next;
  }, 100));
  setAbacusAction('换一题', true);
  setAbacusResetVisible(false);
}

function buildAbacusArithmeticTask(kind) {
  var left = kind === 'add' ? abacusRandInt(1, 40) : abacusRandInt(6, 40);
  var right = kind === 'add' ? abacusRandInt(1, 19) : abacusRandInt(1, Math.min(19, left));
  var answer = kind === 'add' ? left + right : left - right;

  abacusTask = {
    mode: 'submit',
    answer: answer,
    resetValue: left,
    interactive: true,
    promptValue: left
  };

  setAbacusNumber(left);
  setAbacusQuestion(
    '请在算盘上拨一拨：' + left + (kind === 'add' ? ' + ' : ' - ') + right + ' = ?',
    kind === 'add' ? '孩子先拨出第一个数，再继续往上加。' : '孩子先拨出第一个数，再一步一步往下减。',
    kind === 'add' ? '这是“妈妈出题，孩子拨珠计算”的加法练习。' : '这是“妈妈出题，孩子拨珠计算”的减法练习。',
    '算完后点击“我拨好了”，系统会按算盘当前结果判定。'
  );
  renderAbacusSequence([left, kind === 'add' ? '+' : '-', right, '=', '?']);
  renderAbacusBoard();
  renderAbacusOptions(['我拨好了'], 'submit');
  setAbacusAction('换一题', true);
  setAbacusResetVisible(true);
}

function buildAbacusMentalTask() {
  var values = [];
  var i;
  for (i = 0; i < 3; i++) values.push(abacusRandInt(1, 9));
  var answer = values[0] + values[1] + values[2];

  abacusTask = {
    mode: 'choice',
    answer: answer,
    resetValue: 0,
    interactive: false
  };

  setAbacusNumber(0);
  setAbacusQuestion(
    '听算报数：听完这串数字，想一想一共是多少？',
    '可以把它当作“口头报数”，一边听一边想，不一定马上动手拨。',
    '先从 3 个个位数开始，建立心里计算过程。',
    '也可以让家长读数字，孩子看题面后再报结果。'
  );
  renderAbacusSequence(values.concat(['=','?']));
  renderAbacusBoard();
  renderAbacusOptions(buildAbacusOptions(answer, 4, function(existing) {
    var next = answer + abacusPick([-5, -3, -2, 2, 3, 5]);
    if (next < 0 || next > 27 || existing.indexOf(next) !== -1) return null;
    return next;
  }, 27));
  setAbacusAction('换一题', true);
  setAbacusResetVisible(false);
}

function renderAbacusBoard() {
  var board = document.getElementById('abacus-board');
  if (!board) return;

  var places = ['百', '十', '个'];
  var html = '<div class="abacus-frame">';
  var i;
  for (i = 0; i < 3; i++) {
    html += renderAbacusRod(i, places[i], abacusDigits[i], !!(abacusTask && abacusTask.interactive));
  }
  html += '</div>';

  if (abacusTask && abacusTask.interactive) {
    html += '<div class="abacus-answer-row"><div class="abacus-value">当前：' + getAbacusNumber() + '</div></div>';
  }

  board.innerHTML = html;
}

function renderAbacusRod(index, label, value, interactive) {
  var upperActive = value >= 5;
  var lowerCount = value % 5;
  var html = '<div class="abacus-rod">';
  var j;

  html += '<button type="button" class="abacus-bead upper' + (upperActive ? ' active' : '') + (interactive ? ' interactive' : '') + '"'
    + (interactive ? ' onclick="abacusToggleUpper(' + index + ')"' : '')
    + '></button>';

  for (j = 4; j >= 1; j--) {
    html += '<button type="button" class="abacus-bead lower-' + j + (lowerCount >= j ? ' active' : '') + (interactive ? ' interactive' : '') + '"'
      + (interactive ? ' onclick="abacusSetLower(' + index + ',' + j + ')"' : '')
      + '></button>';
  }

  html += '<div class="abacus-place">' + label + '</div></div>';
  return html;
}

function renderAbacusSequence(items, currentIdx) {
  var wrap = document.getElementById('abacus-sequence');
  if (!wrap) return;
  if (!items || !items.length) {
    wrap.innerHTML = '';
    return;
  }

  wrap.innerHTML = items.map(function(item, idx) {
    var value = item === null ? '?' : item;
    var cls = 'abacus-sequence-chip';
    if (typeof currentIdx === 'number' && idx === currentIdx) cls += ' answer';
    if (value === '?') cls += ' missing';
    return '<span class="' + cls + '">' + value + '</span>';
  }).join('');
}

function renderAbacusOptions(options, type) {
  var wrap = document.getElementById('abacus-options');
  if (!wrap) return;
  wrap.innerHTML = '';

  if (!options || !options.length) return;

  if (type === 'submit') {
    var btn = document.createElement('button');
    btn.className = 'abacus-option-btn secondary';
    btn.textContent = options[0];
    btn.onclick = submitAbacusTask;
    wrap.appendChild(btn);
    return;
  }

  options.forEach(function(value) {
    var btn = document.createElement('button');
    btn.className = 'abacus-option-btn';
    btn.textContent = value;
    btn.onclick = function() { chooseAbacusOption(value); };
    wrap.appendChild(btn);
  });
}

function chooseAbacusOption(value) {
  if (!abacusTask) return;
  var ok = value === abacusTask.answer;

  if (ok) {
    scores.abacus.c++;
    scores.abacus.s++;
    scores.abacus.t++;
    updateScore('abacus');
    showFeedback(true);
  } else {
    scores.abacus.s = 0;
    scores.abacus.t++;
    updateScore('abacus');
    showFeedback(false);
  }

  setTimeout(newAbacusTask, 800);
}

function submitAbacusTask() {
  if (!abacusTask || abacusTask.mode !== 'submit') return;

  var ok = getAbacusNumber() === abacusTask.answer;
  if (ok) {
    scores.abacus.c++;
    scores.abacus.s++;
    scores.abacus.t++;
    updateScore('abacus');
    showFeedback(true);
    setTimeout(newAbacusTask, 800);
    return;
  }

  scores.abacus.s = 0;
  scores.abacus.t++;
  updateScore('abacus');
  showFeedback(false);
}

function abacusToggleUpper(index) {
  if (!abacusTask || !abacusTask.interactive) return;
  var value = abacusDigits[index];
  abacusDigits[index] = value >= 5 ? value - 5 : value + 5;
  renderAbacusBoard();
}

function abacusSetLower(index, bead) {
  if (!abacusTask || !abacusTask.interactive) return;
  var hasUpper = abacusDigits[index] >= 5 ? 5 : 0;
  var lower = abacusDigits[index] % 5;
  abacusDigits[index] = hasUpper + (lower >= bead ? bead - 1 : bead);
  renderAbacusBoard();
}

function setAbacusNumber(num) {
  var safe = Math.max(0, Math.min(999, num));
  abacusDigits[0] = Math.floor(safe / 100);
  abacusDigits[1] = Math.floor(safe / 10) % 10;
  abacusDigits[2] = safe % 10;
}

function getAbacusNumber() {
  return abacusDigits[0] * 100 + abacusDigits[1] * 10 + abacusDigits[2];
}

function setAbacusQuestion(title, subcopy, helper, legend) {
  var titleEl = document.getElementById('abacus-question');
  var subEl = document.getElementById('abacus-subcopy');
  var helperEl = document.getElementById('abacus-helper');
  var legendEl = document.getElementById('abacus-legend');
  if (titleEl) titleEl.textContent = title;
  if (subEl) subEl.textContent = subcopy;
  if (helperEl) helperEl.textContent = helper;
  if (legendEl) legendEl.textContent = legend;
}

function setAbacusAction(label, visible) {
  var btn = document.getElementById('abacus-action-btn');
  if (!btn) return;
  btn.textContent = label;
  btn.style.display = visible ? 'inline-flex' : 'none';
}

function setAbacusResetVisible(visible) {
  var btn = document.getElementById('abacus-reset-btn');
  if (!btn) return;
  btn.style.display = visible ? 'inline-flex' : 'none';
}

function buildAbacusOptions(answer, size, producer, maxFallback) {
  var result = [answer];
  var tries = 0;

  while (result.length < size && tries < 80) {
    var next = producer(result);
    if (next !== null && next !== undefined && result.indexOf(next) === -1) result.push(next);
    tries++;
  }

  while (result.length < size) {
    var fallback = abacusRandInt(0, typeof maxFallback === 'number' ? maxFallback : 100);
    if (result.indexOf(fallback) === -1) result.push(fallback);
  }

  return abacusShuffle(result);
}

function abacusShuffle(arr) {
  var copy = arr.slice();
  var i;
  for (i = copy.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function abacusRandInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function abacusPick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
