var hundredMode = 'count';
var hundredTask = null;
var hundredTimer = null;

function openHundredModule(mode) {
  goTo('hundred');
  setHundredMode(mode || 'count');
}

function setHundredMode(mode) {
  hundredMode = mode;
  clearHundredTimer();
  newHundredTask();
}

function newHundredTask() {
  clearHundredTimer();

  if (hundredMode === 'count') {
    buildHundredCountTask();
  } else if (hundredMode === 'home') {
    buildHundredHomeTask();
  } else if (hundredMode === 'order') {
    buildHundredOrderTask();
  } else if (hundredMode === 'neighbor') {
    buildHundredNeighborTask();
  } else if (hundredMode === 'rowcol') {
    buildHundredRowColTask();
  } else if (hundredMode === 'arith') {
    buildHundredArithmeticTask();
  } else if (hundredMode === 'beforeafter') {
    buildHundredBeforeAfterTask();
  } else if (hundredMode === 'skip') {
    buildHundredSkipTask();
  }
}

function runHundredAction() {
  if (!hundredTask) return;
  if (hundredTask.mode === 'count') {
    playHundredCountDemo();
    return;
  }
  newHundredTask();
}

function clearHundredTimer() {
  if (hundredTimer) {
    clearInterval(hundredTimer);
    hundredTimer = null;
  }
}

function buildHundredCountTask() {
  var forward = Math.random() < 0.5;
  hundredTask = {
    mode: 'count',
    forward: forward,
    sequence: forward ? makeHundredRange(1, 100, 1) : makeHundredRange(100, 1, -1)
  };

  setHundredQuestion(
    forward ? '跟着百数板从 1 数到 100' : '跟着百数板从 100 倒着数到 1',
    forward ? '点击开始，数字会从左到右、从上到下依次亮起。' : '点击开始，数字会倒着高亮，帮助孩子建立倒数感。',
    '目标：认识数字顺序，边指边读，把数字和数量真正对应起来。',
    '同一行继续数是 +1，同一列继续数是 +10。'
  );
  renderHundredBoard({ active: [] });
  renderHundredOptions([]);
  setHundredAction('开始指读', true);
}

function playHundredCountDemo() {
  if (!hundredTask || hundredTask.mode !== 'count') return;
  clearHundredTimer();

  var idx = 0;
  setHundredAction('重新来一遍', true);
  renderHundredBoard({ active: [hundredTask.sequence[0]] });

  hundredTimer = setInterval(function() {
    var current = hundredTask.sequence[idx];
    renderHundredBoard({ active: [current] });
    idx++;
    if (idx >= hundredTask.sequence.length) {
      clearHundredTimer();
    }
  }, 90);
}

function buildHundredHomeTask() {
  var answer = randInt(1, 100);
  var options = buildOptionSet(answer, 4, function(existing) {
    var offset = randPick([-10, -1, 1, 10, -9, 9]);
    var value = answer + offset;
    if (value < 1 || value > 100 || existing.indexOf(value) !== -1) return null;
    return value;
  });

  hundredTask = {
    mode: 'choice',
    answer: answer,
    options: options
  };

  setHundredQuestion(
    '这个空格里应该住着几？',
    '观察前后、上下的数字关系，再帮数字回家。',
    '内容：数字回家，重点看左右相差 1、上下相差 10。',
    '先看左边和右边，再看上面和下面。'
  );
  renderHundredBoard({ hidden: [answer], focus: getCrossNeighbors(answer) });
  renderHundredOptions(options);
  setHundredAction('换一题', true);
}

function buildHundredOrderTask() {
  var numbers = [];
  while (numbers.length < 5) {
    var value = randInt(1, 100);
    if (numbers.indexOf(value) === -1) numbers.push(value);
  }
  var ordered = numbers.slice().sort(function(a, b) { return a - b; });

  hundredTask = {
    mode: 'order',
    order: ordered,
    chosen: [],
    options: shuffle(numbers.slice())
  };

  setHundredQuestion(
    '把这组数字按从小到大排一排',
    '每次点当前最小的那个数字，做完一整组才算过关。',
    '内容：数字摆放，先按顺序，再练习无序重排。',
    '可以先找十位数小的，再比较个位数。'
  );
  renderHundredBoard({ focus: ordered, current: [ordered[0]] });
  renderHundredOrderOptions();
  setHundredAction('换一组', true);
}

function buildHundredNeighborTask() {
  var target = randInt(12, 89);
  var directions = [
    { key: 'up', label: '上面的相邻数', delta: -10 },
    { key: 'down', label: '下面的相邻数', delta: 10 },
    { key: 'left', label: '左边的相邻数', delta: -1 },
    { key: 'right', label: '右边的相邻数', delta: 1 }
  ];
  directions = directions.filter(function(item) {
    if (item.key === 'left') return target % 10 !== 1;
    if (item.key === 'right') return target % 10 !== 0;
    return true;
  });

  var prompt = randPick(directions);
  var answer = target + prompt.delta;
  var options = buildOptionSet(answer, 4, function(existing) {
    var pool = getCrossNeighbors(target).concat([target - 11, target - 9, target + 9, target + 11]);
    pool = pool.filter(function(value) { return value >= 1 && value <= 100 && existing.indexOf(value) === -1; });
    return pool.length ? randPick(pool) : null;
  });

  hundredTask = {
    mode: 'choice',
    answer: answer,
    options: options
  };

  setHundredQuestion(
    target + ' 的' + prompt.label + '是几？',
    '多观察几次，孩子会慢慢发现横着变 1，竖着变 10。',
    '内容：认识相邻数，找上、下、左、右四个方向的邻居。',
    '例如 15 的上面是 5，下面是 25，左边是 14，右边是 16。'
  );
  renderHundredBoard({ anchor: [target], focus: getCrossNeighbors(target) });
  renderHundredOptions(options);
  setHundredAction('换一题', true);
}

function buildHundredRowColTask() {
  var target = randInt(1, 100);
  var askRow = Math.random() < 0.5;
  var answer;
  var options;
  var line;

  if (askRow) {
    var rowStart = Math.floor((target - 1) / 10) * 10 + 1;
    line = makeHundredRange(rowStart, rowStart + 9, 1);
    do {
      answer = rowStart + randInt(0, 9);
    } while (answer === target);
    options = buildOptionSet(answer, 4, function(existing) {
      var wrong = randInt(1, 100);
      if (line.indexOf(wrong) !== -1 || wrong === target || existing.indexOf(wrong) !== -1) return null;
      return wrong;
    });
    setHundredQuestion(
      '和 ' + target + ' 在同一行的是哪一个？',
      '同一行的数字从左到右通常依次加 1。',
      '内容：观察横向规律，发现一整行数字是连续的。',
      '同一行说明它们住在同一排。'
    );
  } else {
    var col = ((target - 1) % 10) + 1;
    line = [];
    var row = 0;
    for (row = 0; row < 10; row++) line.push(col + row * 10);
    do {
      answer = randPick(line);
    } while (answer === target);
    options = buildOptionSet(answer, 4, function(existing) {
      var wrong = randInt(1, 100);
      if (line.indexOf(wrong) !== -1 || wrong === target || existing.indexOf(wrong) !== -1) return null;
      return wrong;
    });
    setHundredQuestion(
      '和 ' + target + ' 在同一列的是哪一个？',
      '同一列的数字往下通常加 10，往上通常减 10。',
      '内容：观察纵向规律，理解列里的数字关系。',
      '同一列说明它们上下排成一条线。'
    );
  }

  hundredTask = {
    mode: 'choice',
    answer: answer,
    options: options
  };

  renderHundredBoard({ anchor: [target], line: line });
  renderHundredOptions(options);
  setHundredAction('换一题', true);
}

function buildHundredArithmeticTask() {
  var ops = [
    { label: '+', delta: 1, copy: '向右走 1 格' },
    { label: '-', delta: -1, copy: '向左走 1 格' },
    { label: '+', delta: 10, copy: '向下走 1 格' },
    { label: '-', delta: -10, copy: '向上走 1 格' }
  ];
  var op = randPick(ops);
  var start = pickStartForDelta(op.delta);
  var answer = start + op.delta;
  var path = [start, answer];
  var options = buildOptionSet(answer, 4, function(existing) {
    var value = start + randPick([-10, -1, 1, 10, -20, 20]);
    if (value < 1 || value > 100 || existing.indexOf(value) !== -1) return null;
    return value;
  });

  hundredTask = {
    mode: 'choice',
    answer: answer,
    options: options
  };

  setHundredQuestion(
    start + ' ' + op.label + ' ' + Math.abs(op.delta) + ' 等于几？',
    '先看起点，再在百数板上走一走，理解“加减”就是移动。',
    '内容：在百数板上做加减，左右理解加减 1，上下理解加减 10。',
    op.copy + '，答案就在停下来的位置。'
  );
  renderHundredBoard({ anchor: [start], path: [start] });
  renderHundredOptions(options);
  setHundredAction('换一题', true);
}

function buildHundredBeforeAfterTask() {
  var crossTen = Math.random() < 0.6;
  var start;
  var step;
  var after;
  var answer;
  var path = [];

  if (crossTen) {
    after = Math.random() < 0.5;
    step = randPick([1, 2, 3]);
    start = after ? randPick([8, 9, 18, 19, 28, 29, 38, 39, 48, 49, 58, 59, 68, 69, 78, 79, 88, 89])
      : randPick([11, 12, 21, 22, 31, 32, 41, 42, 51, 52, 61, 62, 71, 72, 81, 82, 91, 92]);
  } else {
    after = Math.random() < 0.5;
    step = randPick([1, 2, 3, 4]);
    start = after ? randInt(1, 96) : randInt(5, 100);
  }

  answer = after ? start + step : start - step;
  if (answer < 1 || answer > 100) return buildHundredBeforeAfterTask();

  var current = start;
  path.push(current);
  while (current !== answer) {
    current += after ? 1 : -1;
    path.push(current);
  }

  hundredTask = {
    mode: 'choice',
    answer: answer,
    options: buildOptionSet(answer, 4, function(existing) {
      var value = start + randPick([-10, -1, 1, 10, -step, step]);
      if (value < 1 || value > 100 || existing.indexOf(value) !== -1) return null;
      return value;
    })
  };

  setHundredQuestion(
    start + (after ? ' 后面第 ' : ' 前面第 ') + step + ' 个数是几？',
    crossTen ? '这题会跨过整十，留意 9 到 10、19 到 20 这类变化。' : '先找到起点，再一格一格往前或往后数。',
    '内容：前后数与跨十数，帮助孩子理解数字顺序和大小变化。',
    after ? '往后数就是越来越大。' : '往前数就是越来越小。'
  );
  renderHundredBoard({ anchor: [start], path: path.slice(0, path.length - 1) });
  renderHundredOptions(hundredTask.options);
  setHundredAction('换一题', true);
}

function buildHundredSkipTask() {
  var step = randPick([2, 5, 10]);
  var start = step === 10 ? randPick([10, 20, 30]) : randInt(1, step);
  var sequence = [];
  var i;
  for (i = 0; i < 5; i++) sequence.push(start + i * step);
  sequence = sequence.filter(function(value) { return value <= 100; });
  if (sequence.length < 4) return buildHundredSkipTask();

  var missIdx = randInt(1, sequence.length - 2);
  var answer = sequence[missIdx];
  var shown = sequence.slice();
  shown[missIdx] = null;

  hundredTask = {
    mode: 'choice',
    answer: answer,
    options: buildOptionSet(answer, 4, function(existing) {
      var value = answer + randPick([-step, step, -1, 1, -10, 10]);
      if (value < 1 || value > 100 || existing.indexOf(value) !== -1) return null;
      return value;
    })
  };

  setHundredQuestion(
    '按 ' + step + ' 个跳着数，空格里应该是几？',
    '跳着数能帮助孩子建立 2、5、10 的节奏感，也是在为乘法做准备。',
    '内容：跳着数，练习 2 个跳、5 个跳、10 个跳。',
    '先读一读序列，再在百数板上找这些落点。'
  );
  renderHundredBoard({ path: sequence.filter(function(value) { return value !== answer; }), hidden: [answer] });
  renderHundredOptions(hundredTask.options, shown);
  setHundredAction('换一题', true);
}

function pickStartForDelta(delta) {
  if (delta === 1) return randInt(1, 99);
  if (delta === -1) return randInt(2, 100);
  if (delta === 10) return randInt(1, 90);
  return randInt(11, 100);
}

function renderHundredOrderOptions() {
  var wrap = document.getElementById('hundred-options');
  if (!wrap || !hundredTask) return;

  var prompt = document.createElement('div');
  prompt.className = 'hundred-sequence';
  prompt.innerHTML = hundredTask.order.map(function(value, idx) {
    var done = hundredTask.chosen.indexOf(value) !== -1;
    var current = idx === hundredTask.chosen.length;
    return '<span class="hundred-sequence-chip' + (done ? ' done' : '') + (current ? ' current' : '') + '">' + value + '</span>';
  }).join('');
  wrap.innerHTML = '';
  wrap.appendChild(prompt);

  hundredTask.options.forEach(function(value) {
    var btn = document.createElement('button');
    btn.className = 'hundred-option-btn';
    if (hundredTask.chosen.indexOf(value) !== -1) btn.className += ' done';
    btn.textContent = value;
    btn.disabled = hundredTask.chosen.indexOf(value) !== -1;
    btn.onclick = function() { chooseHundredOrder(value); };
    wrap.appendChild(btn);
  });
}

function chooseHundredOrder(value) {
  if (!hundredTask || hundredTask.mode !== 'order') return;

  var expected = hundredTask.order[hundredTask.chosen.length];
  if (value === expected) {
    hundredTask.chosen.push(value);
    if (hundredTask.chosen.length >= hundredTask.order.length) {
      scores.hundred.c++;
      scores.hundred.s++;
      scores.hundred.t++;
      updateScore('hundred');
      showFeedback(true);
      setTimeout(newHundredTask, 800);
    } else {
      renderHundredBoard({
        focus: hundredTask.order,
        current: [hundredTask.order[hundredTask.chosen.length]],
        path: hundredTask.chosen
      });
      renderHundredOrderOptions();
    }
  } else {
    scores.hundred.s = 0;
    scores.hundred.t++;
    updateScore('hundred');
    showFeedback(false);
    setTimeout(newHundredTask, 800);
  }
}

function chooseHundredOption(value) {
  if (!hundredTask || hundredTask.mode !== 'choice') return;

  var correct = value === hundredTask.answer;
  if (correct) {
    scores.hundred.c++;
    scores.hundred.s++;
    scores.hundred.t++;
    updateScore('hundred');
    showFeedback(true);
  } else {
    scores.hundred.s = 0;
    scores.hundred.t++;
    updateScore('hundred');
    showFeedback(false);
  }
  setTimeout(newHundredTask, 800);
}

function renderHundredOptions(options, sequence) {
  var wrap = document.getElementById('hundred-options');
  if (!wrap) return;
  wrap.innerHTML = '';

  if (sequence && sequence.length) {
    var seq = document.createElement('div');
    seq.className = 'hundred-sequence';
    seq.innerHTML = sequence.map(function(value) {
      return '<span class="hundred-sequence-chip' + (value === null ? ' missing' : '') + '">' + (value === null ? '?' : value) + '</span>';
    }).join('');
    wrap.appendChild(seq);
  }

  options.forEach(function(value) {
    var btn = document.createElement('button');
    btn.className = 'hundred-option-btn';
    btn.textContent = value;
    btn.onclick = function() { chooseHundredOption(value); };
    wrap.appendChild(btn);
  });
}

function renderHundredBoard(config) {
  var board = document.getElementById('hundred-board');
  if (!board) return;

  config = config || {};
  var active = config.active || [];
  var focus = config.focus || [];
  var anchor = config.anchor || [];
  var answer = config.answer || [];
  var path = config.path || [];
  var hidden = config.hidden || [];
  var line = config.line || [];
  var current = config.current || [];

  var html = '';
  var num;
  for (num = 1; num <= 100; num++) {
    var cls = 'hundred-cell';
    if (line.indexOf(num) !== -1) cls += ' line';
    if (path.indexOf(num) !== -1) cls += ' path';
    if (focus.indexOf(num) !== -1) cls += ' focus';
    if (anchor.indexOf(num) !== -1) cls += ' anchor';
    if (answer.indexOf(num) !== -1) cls += ' answer';
    if (current.indexOf(num) !== -1) cls += ' current';
    if (active.indexOf(num) !== -1) cls += ' active';
    if (hidden.indexOf(num) !== -1) cls += ' hidden';
    html += '<div class="' + cls + '">' + (hidden.indexOf(num) !== -1 ? '?' : num) + '</div>';
  }
  board.innerHTML = html;
}

function setHundredQuestion(title, subcopy, helper, legend) {
  var titleEl = document.getElementById('hundred-question');
  var subEl = document.getElementById('hundred-subcopy');
  var helperEl = document.getElementById('hundred-helper');
  var legendEl = document.getElementById('hundred-legend');
  if (titleEl) titleEl.textContent = title;
  if (subEl) subEl.textContent = subcopy;
  if (helperEl) helperEl.textContent = helper;
  if (legendEl) legendEl.textContent = legend;
}

function setHundredAction(label, visible) {
  var btn = document.getElementById('hundred-action-btn');
  if (!btn) return;
  btn.textContent = label;
  btn.style.display = visible ? 'inline-flex' : 'none';
}

function makeHundredRange(start, end, step) {
  var result = [];
  var value = start;
  if (step > 0) {
    while (value <= end) {
      result.push(value);
      value += step;
    }
  } else {
    while (value >= end) {
      result.push(value);
      value += step;
    }
  }
  return result;
}

function getCrossNeighbors(value) {
  var list = [];
  if (value > 10) list.push(value - 10);
  if (value <= 90) list.push(value + 10);
  if (value % 10 !== 1) list.push(value - 1);
  if (value % 10 !== 0) list.push(value + 1);
  return list;
}

function buildOptionSet(answer, size, producer) {
  var result = [answer];
  var tries = 0;
  while (result.length < size) {
    var next = producer(result);
    if (next !== null && next !== undefined && result.indexOf(next) === -1) result.push(next);
    tries++;
    if (tries > 60) break;
  }
  while (result.length < size) {
    var fallback = randInt(1, 100);
    if (result.indexOf(fallback) === -1) result.push(fallback);
  }
  return shuffle(result);
}

function shuffle(arr) {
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

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randPick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
