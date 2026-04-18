var fillLevel = 'bronze';
var fillLevels = {
  bronze: { max: 5, len: 3 },
  silver: { max: 10, len: 4 },
  plat: { max: 20, len: 5 },
  diamond: { max: 50, len: 6 },
  king: { max: 100, len: 6 }
};
var fillSeq = [];
var fillBlanks = [];
var fillInputs = [];
var fillCurrentBlank = 0;

function setFillLevel(el, lv) {
  fillLevel = lv;
  document.querySelectorAll('#page-fill .level-tab').forEach(function (btn) {
    btn.classList.remove('active');
  });
  el.classList.add('active');
  newFillQ();
}

function newFillQ() {
  var cfg = fillLevels[fillLevel];
  var start = Math.floor(Math.random() * (cfg.max - cfg.len)) + 1;
  fillSeq = [];
  for (var i = 0; i < cfg.len; i++) fillSeq.push(start + i);

  fillBlanks = [];
  while (fillBlanks.length < Math.min(2, Math.floor(cfg.len / 2))) {
    var idx = Math.floor(Math.random() * cfg.len);
    if (fillBlanks.indexOf(idx) < 0) fillBlanks.push(idx);
  }
  fillBlanks.sort();
  fillInputs = new Array(fillBlanks.length).fill(null);
  fillCurrentBlank = 0;
  renderFillSeq();
  renderFillChoices(cfg.max);
}

function renderFillSeq() {
  var container = document.getElementById('fill-sequence');
  container.innerHTML = '';

  fillSeq.forEach(function (n, i) {
    var isBlank = fillBlanks.indexOf(i) >= 0;
    var blankIndex = fillBlanks.indexOf(i);
    var box = document.createElement('div');
    box.className = 'fill-box';

    if (isBlank) {
      box.style.background = fillInputs[blankIndex] !== null ? '#ffe0b2' : '#e8f5e9';
      box.style.color = '#ff7f2e';
      box.textContent = fillInputs[blankIndex] !== null ? fillInputs[blankIndex] : '';
    } else {
      box.style.background = '#f5f5f5';
      box.style.color = '#666';
      box.textContent = n;
    }

    container.appendChild(box);
  });
}

function renderFillChoices(max) {
  var choices = fillBlanks.map(function (idx) {
    return fillSeq[idx];
  });

  while (choices.length < 4) {
    var num = 1 + Math.floor(Math.random() * max);
    if (choices.indexOf(num) < 0) choices.push(num);
  }

  choices.sort(function () {
    return Math.random() - 0.5;
  });

  var container = document.getElementById('fill-choices');
  container.innerHTML = '';

  choices.forEach(function (n) {
    var span = document.createElement('span');
    span.className = 'num-char';
    span.textContent = n;
    span.onclick = function () {
      fillPick(n);
    };
    container.appendChild(span);
  });
}

function fillPick(n) {
  if (fillCurrentBlank >= fillBlanks.length) return;

  fillInputs[fillCurrentBlank] = n;
  fillCurrentBlank++;
  renderFillSeq();

  if (fillCurrentBlank >= fillBlanks.length) {
    var correct = fillBlanks.every(function (blankPos, idx) {
      return fillInputs[idx] === fillSeq[blankPos];
    });

    scores.fill.t++;
    if (correct) {
      scores.fill.c++;
      scores.fill.s++;
    } else {
      scores.fill.s = 0;
    }

    updateScore('fill');
    showFeedback(correct);
    setTimeout(function () {
      newFillQ();
    }, 800);
  }
}

function fillClear() {
  fillCurrentBlank = 0;
  fillInputs = new Array(fillBlanks.length).fill(null);
  renderFillSeq();
}
