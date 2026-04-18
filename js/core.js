var currentPage = 'home';
var ANIMALS = ['🐰', '🐶', '🐱', '🐼', '🐸', '🦊', '🐵', '🐯', '🐮', '🦁', '🐷', '🐻', '🐤', '🐹', '🐧', '🐨'];
var scores = {
  count: { c: 0, s: 0, t: 0 },
  cmp: { c: 0, s: 0, t: 0 },
  fill: { c: 0, s: 0, t: 0 },
  shape: { c: 0, s: 0, t: 0 },
  pattern: { c: 0, s: 0, t: 0 },
  classify: { c: 0, s: 0, t: 0 },
  space: { c: 0, s: 0, t: 0 },
  order: { c: 0, s: 0, t: 0 },
  hundred: { c: 0, s: 0, t: 0 },
  abacus: { c: 0, s: 0, t: 0 },
  estimate: { c: 0, s: 0, t: 0 },
  ordinal: { c: 0, s: 0, t: 0 },
  maketen: { c: 0, s: 0, t: 0 }
};

window.pageInitializers = window.pageInitializers || {};

function setNodeText(selector, text) {
  var el = document.querySelector(selector);
  if (el) el.textContent = text;
}

function setNodeHTML(selector, html) {
  var el = document.querySelector(selector);
  if (el) el.innerHTML = html;
}

function setNodeTexts(selector, texts) {
  var nodes = document.querySelectorAll(selector);
  for (var i = 0; i < nodes.length && i < texts.length; i++) {
    nodes[i].textContent = texts[i];
  }
}

function setScoreLabel(id, label) {
  var el = document.getElementById(id);
  if (!el || !el.parentElement) return;
  var value = el.textContent;
  el.parentElement.innerHTML = '<b id="' + id + '">' + value + '</b>' + label;
}

function repairStaticText() {
  var navTitles = {
    '#page-numobj .nav-title': '数物对应',
    '#page-count .nav-title': '数一数',
    '#page-compare .nav-title': '数字大小',
    '#page-fill .nav-title': '数字填空',
    '#stage2-arith-title': '10 以内的加法',
    '#stage2-tree-title': '数的合成',
    '#stage3-title': '10 的分解',
    '#time-title': '认识时间',
    '#money-title': '认识人民币',
    '#page-shape .nav-title': '认识图形',
    '#page-pattern .nav-title': '找规律',
    '#page-classify .nav-title': '学会分类',
    '#page-space .nav-title': '空间方位',
    '#page-order .nav-title': '排排序',
    '#page-hundred .nav-title': '百数板',
    '#page-abacus .nav-title': '算盘'
  };
  Object.keys(navTitles).forEach(function (selector) {
    setNodeText(selector, navTitles[selector]);
  });

  [
    ['numobj-correct', '答对'],
    ['numobj-streak', '连对'],
    ['numobj-total', '总题'],
    ['count-correct', '答对'],
    ['count-streak', '连对'],
    ['count-total', '总题'],
    ['cmp-correct', '答对'],
    ['cmp-streak', '连对'],
    ['cmp-total', '总题'],
    ['fill-correct', '答对'],
    ['fill-streak', '连对'],
    ['fill-total', '总题'],
    ['money-correct', '答对'],
    ['money-streak', '连对'],
    ['money-total', '总题'],
    ['shape-correct', '答对'],
    ['shape-streak', '连对'],
    ['shape-total', '总题'],
    ['pattern-correct', '答对'],
    ['pattern-streak', '连对'],
    ['pattern-total', '总题'],
    ['classify-correct', '答对'],
    ['classify-streak', '连对'],
    ['classify-total', '总题'],
    ['space-correct', '答对'],
    ['space-streak', '连对'],
    ['space-total', '总题'],
    ['order-correct', '答对'],
    ['order-streak', '连对'],
    ['order-total', '总题'],
    ['hundred-correct', '答对'],
    ['hundred-streak', '连对'],
    ['hundred-total', '总题'],
    ['abacus-correct', '答对'],
    ['abacus-streak', '连对'],
    ['abacus-total', '总题']
  ].forEach(function (entry) {
    setScoreLabel(entry[0], entry[1]);
  });

  setNodeText('#page-numobj .helper-copy', '点击数字，看看对应数量的图形，帮助孩子建立“数”和“量”的联系。');
  setNodeText('#count-answer-label', '答案');
  setNodeTexts('#page-count .count-mode-tabs .level-tab', ['看图数数', '点一点数']);
  setNodeTexts('#count-level-tabs .level-tab', ['入门', '简单', '2 个一组', '5 个一组', '10 个一组']);
  setNodeText('#page-count .clear-btn', '清空');
  setNodeText('#count-helper-copy', '先看看一共有多少个，再输入答案。');

  setNodeTexts('#page-compare .level-tabs .level-tab', ['青铜', '白银', '钻石', '王者']);
  setNodeTexts('#page-fill .level-tabs .level-tab', ['青铜', '白银', '铂金', '钻石', '王者']);
  setNodeText('#page-fill .fill-clear', '清空');

  setNodeTexts('#page-shape .level-tabs .level-tab', ['基础图形', '进阶图形', '生活物品']);
  setNodeTexts('#page-classify .level-tabs .level-tab', ['按颜色', '按形状', '按种类']);
  setNodeText('#page-classify .helper-copy', '请先点击物品，再点击对应的框框进行分类。');
  setNodeTexts('#page-space .level-tabs .level-tab', ['上下', '里外', '左右']);
  setNodeText('#order-question', '请从小到大排序');
  setNodeTexts('#page-order .level-tabs .level-tab', ['比大小', '比长短', '比高矮']);

  setNodeText('#hundred-question', '跟着百数板从 1 数到 100');
  setNodeText('#hundred-subcopy', '点击开始，数字会按顺序亮起来，适合边指边读。');
  setNodeText('#hundred-action-btn', '开始练习');
  setNodeText('#hundred-legend', '同一行通常相差 1，同一列通常相差 10。');
  setNodeText('#hundred-helper', '先观察位置，再说出答案，帮助孩子把“数、位、关系”连起来。');

  setNodeText('#abacus-question', '看一看算盘上表示的是几？');
  setNodeText('#abacus-subcopy', '先说珠子的状态，再读出数字，把“珠”“数”“位值”连起来。');
  setNodeText('#abacus-action-btn', '换一题');
  setNodeText('#abacus-reset-btn', '算盘清零');
  setNodeText('#abacus-legend', '上珠靠梁记 5，下珠每颗记 1。');
  setNodeText('#abacus-helper', '引导孩子一边拨珠一边说：这是几、怎么拨、还能怎么数。');

  setNodeTexts('.stage2-hint-label', ['提示开关', '提示开关', '提示开关']);
  setNodeTexts('#page-stage2-tree .stage2-level-tab', ['5 以内', '10 以内']);
  setNodeText('#page-stage2-arith .stage2-clear', '清空');
  setNodeText('#page-stage2-tree .stage2-clear', '清空');
  setNodeText('#page-stage3 #stage3-tab-subtract', '10 减个位数');
  setNodeText('#page-stage3 #stage3-tab-add', '10 加个位数');
  setNodeText('#page-stage3 #stage3-input-card .stage2-clear', '清空');

  setNodeText('#time-hour-box', '时');
  setNodeText('#time-minute-box', '分');
  setNodeTexts('.time-mode-tab', ['整点', '半点', '大格时间', '随机时间']);
  setNodeText('#page-time .time-clear', '清空');
  setNodeHTML('#page-time .time-tips', '<p>* 建议在手机上使用，显示效果会更好。</p><p>* Tip: 整点时，分钟数为 0。</p><p id="time-mode-tip">* 当前为整点练习，请先观察分针是不是指向 12。</p>');

  setNodeTexts('.money-mode-tab', ['票样认金额', '金额选票样', '单位换算', '小小营业员']);
  setNodeText('#money-question-title', '看票样，说金额');
  setNodeText('#money-yuan-box', '元');
  setNodeText('#money-jiao-box', '角');
  setNodeText('#page-money .money-clear', '清空');
  setNodeHTML('.money-tips', '<p>* 人民币里 10 角 = 1 元。</p><p id="money-mode-tip">* 先认清票样，再说出是多少元多少角。</p>');

  document.querySelectorAll('.rec-btn').forEach(function (btn) {
    btn.textContent = '推荐给好朋友';
  });
}

function goTo(page) {
  var current = document.getElementById('page-' + currentPage);
  var target = document.getElementById('page-' + page);
  if (current) current.classList.remove('active');
  if (target) target.classList.add('active');
  currentPage = page;
  repairStaticText();

  if (page === 'count') {
    if (typeof syncCountModeUI === 'function') syncCountModeUI();
    if (typeof newCountQ === 'function') newCountQ();
  }
  if (page === 'compare' && typeof newCmpQ === 'function') newCmpQ();
  if (page === 'fill' && typeof newFillQ === 'function') newFillQ();
  if (page === 'numobj' && typeof initNumobj === 'function') initNumobj();
  if (page === 'shape' && typeof newShapeQ === 'function') newShapeQ();
  if (page === 'pattern' && typeof newPatternQ === 'function') newPatternQ();
  if (page === 'classify' && typeof newClassifyQ === 'function') newClassifyQ();
  if (page === 'space' && typeof newSpaceQ === 'function') newSpaceQ();
  if (page === 'order' && typeof newOrderQ === 'function') newOrderQ();
  if (page === 'hundred' && typeof newHundredTask === 'function') newHundredTask();
  if (page === 'abacus' && typeof initAbacus === 'function') initAbacus();

  if (window.pageInitializers && typeof window.pageInitializers[page] === 'function') {
    window.pageInitializers[page]();
  }
  if (typeof window.onPageChanged === 'function') {
    window.onPageChanged(page);
  }
}

function showFeedback(ok) {
  var el = document.getElementById('feedback-emoji');
  var overlay = document.getElementById('feedback-overlay');
  if (!el || !overlay) return;

  var success = ['🎉', '👏', '👍', '✅'];
  var fail = ['🙂', '再试试', '加油'];
  el.textContent = ok
    ? success[Math.floor(Math.random() * success.length)]
    : fail[Math.floor(Math.random() * fail.length)];

  overlay.style.display = 'flex';
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = 'feedPop 0.6s ease forwards';
  setTimeout(function () {
    overlay.style.display = 'none';
  }, 700);
}

function updateScore(game) {
  var score = scores[game];
  if (!score) return;

  var elC = document.getElementById(game + '-correct');
  var elS = document.getElementById(game + '-streak');
  var elT = document.getElementById(game + '-total');
  if (elC) elC.textContent = score.c;
  if (elS) elS.textContent = score.s;
  if (elT) elT.textContent = score.t;

  if (typeof window.onScoreUpdated === 'function') {
    window.onScoreUpdated(game, {
      c: score.c,
      s: score.s,
      t: score.t
    });
  }
}

document.addEventListener('DOMContentLoaded', function () {
  repairStaticText();
});
