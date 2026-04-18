var moneyCatalog = [
  { amount: 1, label: '1角', kind: 'coin', tone: 'gold', shortLabel: '角' },
  { amount: 5, label: '5角', kind: 'coin', tone: 'silver', shortLabel: '角' },
  { amount: 10, label: '1元', kind: 'note', tone: 'olive', shortLabel: '元' },
  { amount: 50, label: '5元', kind: 'note', tone: 'purple', shortLabel: '元' },
  { amount: 100, label: '10元', kind: 'note', tone: 'blue', shortLabel: '元' },
  { amount: 200, label: '20元', kind: 'note', tone: 'orange', shortLabel: '元' },
  { amount: 500, label: '50元', kind: 'note', tone: 'green', shortLabel: '元' },
  { amount: 1000, label: '100元', kind: 'note', tone: 'red', shortLabel: '元' }
];

var moneyLearning = {
  mode: 'note',
  focus: 'yuan',
  dualInput: { yuan: '', jiao: '' },
  singleInput: '',
  errorField: '',
  expectedAmount: 0,
  prompt: null,
  options: [],
  correctIndex: -1,
  score: { c: 0, s: 0, t: 0 }
};

function initMoneyModule() {
  if (!document.getElementById('money-board')) return;
  syncMoneyModeTabs();
  syncMoneyScore();
  syncMoneyLayout();
  syncMoneyInputs();
  syncMoneyTip();
}

function openMoneyModule(mode) {
  if (mode) moneyLearning.mode = mode;
  goTo('money');
  syncMoneyModeTabs();
  newMoneyQuestion();
}

function newMoneyQuestion() {
  moneyLearning.errorField = '';
  moneyLearning.singleInput = '';
  moneyLearning.dualInput.yuan = '';
  moneyLearning.dualInput.jiao = '';
  moneyLearning.options = [];
  moneyLearning.correctIndex = -1;

  if (moneyLearning.mode === 'note') {
    prepareMoneyNoteQuestion();
  } else if (moneyLearning.mode === 'pick') {
    prepareMoneyPickQuestion();
  } else if (moneyLearning.mode === 'unit') {
    prepareMoneyUnitQuestion();
  } else {
    prepareMoneyShopQuestion();
  }

  syncMoneyModeTabs();
  syncMoneyLayout();
  syncMoneyInputs();
  syncMoneyTip();
}

function prepareMoneyNoteQuestion() {
  var item = pickMoneyItem();
  moneyLearning.prompt = item;
  moneyLearning.expectedAmount = item.amount;
  moneyLearning.focus = 'yuan';

  document.getElementById('money-question-title').textContent = '看票样，说金额';
  document.getElementById('money-board').innerHTML =
    '<div class="money-board-stack">' +
      '<div class="money-board-copy">看一看这张人民币，说出是多少元多少角。</div>' +
      renderMoneyVisual(item, true) +
    '</div>';
}

function prepareMoneyPickQuestion() {
  var item = pickMoneyItem();
  var options = [item];

  while (options.length < 4) {
    var next = pickMoneyItem();
    if (!hasMoneyOption(options, next.amount)) options.push(next);
  }

  shuffleMoneyOptions(options);
  moneyLearning.prompt = item;
  moneyLearning.options = options;
  moneyLearning.correctIndex = findMoneyOptionIndex(options, item.amount);
  moneyLearning.focus = '';

  document.getElementById('money-question-title').textContent = '看到金额，选票样';
  document.getElementById('money-board').innerHTML =
    '<div class="money-board-stack">' +
      '<div class="money-board-copy">请帮我找到正确的人民币。</div>' +
      '<div class="money-amount-badge">' + formatMoneyAmount(item.amount) + '</div>' +
    '</div>';

  renderMoneyChoices();
}

function prepareMoneyUnitQuestion() {
  var yuanToJiao = Math.random() < 0.5;
  var value = yuanToJiao ? randomInt(1, 9) : randomInt(2, 9) * 10;
  moneyLearning.prompt = {
    fromUnit: yuanToJiao ? '元' : '角',
    toUnit: yuanToJiao ? '角' : '元',
    value: value
  };
  moneyLearning.expectedAmount = yuanToJiao ? value * 10 : value / 10;
  moneyLearning.focus = 'single';

  document.getElementById('money-question-title').textContent = '人民币单位换算';
  document.getElementById('money-board').innerHTML =
    '<div class="money-board-stack">' +
      '<div class="money-board-copy">记住：10角 = 1元。</div>' +
      '<div class="money-convert-card">' +
        '<span class="money-convert-value">' + value + moneyLearning.prompt.fromUnit + '</span>' +
        '<span class="money-convert-equals">=</span>' +
        '<span class="money-convert-placeholder">?</span>' +
        '<span class="money-convert-value">' + moneyLearning.prompt.toUnit + '</span>' +
      '</div>' +
    '</div>';
}

function prepareMoneyShopQuestion() {
  var paymentOptions = [10, 20, 50, 100];
  var pay = paymentOptions[randomInt(0, paymentOptions.length - 1)] * 10;
  var price;

  do {
    price = pickMoneyItem().amount;
  } while (price >= pay || pay - price > 500);

  moneyLearning.prompt = { pay: pay, price: price };
  moneyLearning.expectedAmount = pay - price;
  moneyLearning.focus = 'yuan';

  document.getElementById('money-question-title').textContent = '小小营业员';
  document.getElementById('money-board').innerHTML =
    '<div class="money-board-stack">' +
      '<div class="money-board-copy">顾客付了钱，你来算一算应该找回多少。</div>' +
      '<div class="money-shop-card">' +
        '<div class="money-shop-row"><span>商品价格</span><b>' + formatMoneyAmount(price) + '</b></div>' +
        '<div class="money-shop-row"><span>顾客付款</span><b>' + formatMoneyAmount(pay) + '</b></div>' +
        '<div class="money-shop-row money-shop-highlight"><span>应找回</span><b>?</b></div>' +
      '</div>' +
    '</div>';
}

function renderMoneyChoices() {
  var grid = document.getElementById('money-choice-grid');
  var html = '';
  for (var i = 0; i < moneyLearning.options.length; i++) {
    html +=
      '<button class="money-choice-card" type="button" onclick="submitMoneyChoice(' + i + ')">' +
        renderMoneyVisual(moneyLearning.options[i], false) +
      '</button>';
  }
  grid.innerHTML = html;
}

function submitMoneyChoice(index) {
  var buttons = document.querySelectorAll('#money-choice-grid .money-choice-card');
  var correct = index === moneyLearning.correctIndex;

  if (buttons[moneyLearning.correctIndex]) {
    buttons[moneyLearning.correctIndex].classList.add('correct');
  }
  if (!correct && buttons[index]) {
    buttons[index].classList.add('wrong');
    showFeedback(false);
  }

  resolveMoneyAttempt(correct);
  setTimeout(newMoneyQuestion, 800);
}

function setMoneyFocus(field) {
  if (moneyLearning.mode === 'pick') return;
  moneyLearning.focus = field;
  moneyLearning.errorField = '';
  syncMoneyInputs();
}

function moneyInputDigit(num) {
  if (moneyLearning.mode === 'pick') return;

  if (moneyLearning.mode === 'unit') {
    if (moneyLearning.singleInput.length >= String(moneyLearning.expectedAmount).length) return;
    moneyLearning.singleInput += String(num);
    syncMoneyInputs();
    evaluateMoneySingleInput();
    return;
  }

  var key = moneyLearning.focus === 'jiao' ? 'jiao' : 'yuan';
  var limit = key === 'jiao' ? 1 : 3;
  if (moneyLearning.dualInput[key].length >= limit) return;

  moneyLearning.dualInput[key] += String(num);
  moneyLearning.errorField = '';
  syncMoneyInputs();
  evaluateMoneyDualInput();
}

function moneyClearInput() {
  moneyLearning.errorField = '';

  if (moneyLearning.mode === 'unit') {
    moneyLearning.singleInput = '';
  } else if (moneyLearning.focus === 'jiao') {
    moneyLearning.dualInput.jiao = '';
  } else {
    moneyLearning.dualInput.yuan = '';
  }

  syncMoneyInputs();
}

function evaluateMoneySingleInput() {
  var value = moneyLearning.singleInput;
  var expected = String(moneyLearning.expectedAmount);
  if (!value) return;

  if (expected.indexOf(value) !== 0) {
    rejectMoneyField('single');
    return;
  }

  if (value === expected) {
    markMoneyBox('single', 'correct');
    resolveMoneyAttempt(true);
    setTimeout(newMoneyQuestion, 700);
  }
}

function evaluateMoneyDualInput() {
  var yuan = moneyLearning.dualInput.yuan;
  var jiao = moneyLearning.dualInput.jiao;
  var parts = splitMoneyAmount(moneyLearning.expectedAmount);

  if (yuan && parseInt(yuan, 10) > parts.yuan) {
    rejectMoneyField('yuan');
    return;
  }

  if (jiao && parseInt(jiao, 10) > 9) {
    rejectMoneyField('jiao');
    return;
  }

  if (yuan && parseInt(yuan, 10) !== parts.yuan && yuan.length >= String(parts.yuan).length) {
    rejectMoneyField('yuan');
    return;
  }

  if (jiao && parseInt(jiao, 10) !== parts.jiao) {
    rejectMoneyField('jiao');
    return;
  }

  if (parseInt(yuan || '0', 10) === parts.yuan && parseInt(jiao || '0', 10) === parts.jiao) {
    markMoneyBox('yuan', 'correct');
    markMoneyBox('jiao', 'correct');
    resolveMoneyAttempt(true);
    setTimeout(newMoneyQuestion, 700);
    return;
  }

  if (parseInt(yuan || '0', 10) === parts.yuan && !jiao) {
    moneyLearning.focus = 'jiao';
    syncMoneyInputs();
  }
}

function rejectMoneyField(field) {
  moneyLearning.errorField = field;
  syncMoneyInputs();
  showFeedback(false);
  resolveMoneyAttempt(false);
  setTimeout(function () {
    clearMoneyField(field);
  }, 550);
}

function clearMoneyField(field) {
  moneyLearning.errorField = '';
  if (field === 'single') {
    moneyLearning.singleInput = '';
  } else {
    moneyLearning.dualInput[field] = '';
    moneyLearning.focus = field;
  }
  syncMoneyInputs();
}

function syncMoneyLayout() {
  var dualVisible = moneyLearning.mode === 'note' || moneyLearning.mode === 'shop';
  var singleVisible = moneyLearning.mode === 'unit';
  var choiceVisible = moneyLearning.mode === 'pick';
  var answerStrip = document.getElementById('money-answer-strip');
  var singleWrap = document.getElementById('money-single-answer-wrap');
  var choiceGrid = document.getElementById('money-choice-grid');
  var keypadCard = document.getElementById('money-keypad-card');

  answerStrip.style.display = dualVisible ? 'grid' : 'none';
  singleWrap.style.display = singleVisible ? 'block' : 'none';
  choiceGrid.style.display = choiceVisible ? 'grid' : 'none';
  keypadCard.style.display = choiceVisible ? 'none' : 'block';
}

function syncMoneyModeTabs() {
  var modes = ['note', 'pick', 'unit', 'shop'];
  for (var i = 0; i < modes.length; i++) {
    var mode = modes[i];
    var tab = document.getElementById('money-tab-' + mode);
    if (tab) tab.classList.toggle('active', moneyLearning.mode === mode);
  }
}

function syncMoneyInputs() {
  syncMoneyDualBox('yuan', '元');
  syncMoneyDualBox('jiao', '角');
  syncMoneySingleBox();
}

function syncMoneyDualBox(field, placeholder) {
  var box = document.getElementById('money-' + field + '-box');
  if (!box) return;

  var value = moneyLearning.dualInput[field];
  box.textContent = value || placeholder;
  box.className = 'money-answer-box';
  if (moneyLearning.focus === field) box.className += ' active';
  if (moneyLearning.errorField === field) box.className += ' wrong';
}

function syncMoneySingleBox() {
  var box = document.getElementById('money-single-box');
  if (!box) return;

  box.textContent = moneyLearning.singleInput || '?';
  box.className = 'money-answer-box money-answer-box-single';
  if (moneyLearning.focus === 'single') box.className += ' active';
  if (moneyLearning.errorField === 'single') box.className += ' wrong';
}

function markMoneyBox(field, state) {
  var id = field === 'single' ? 'money-single-box' : 'money-' + field + '-box';
  var box = document.getElementById(id);
  if (!box) return;
  box.classList.remove('wrong', 'correct');
  box.classList.add(state);
}

function syncMoneyTip() {
  var tipMap = {
    note: '* 先认清票样，再说出是多少元多少角',
    pick: '* 先看清金额，再找对应的票样或硬币',
    unit: '* 记住：10角 = 1元',
    shop: '* 找零 = 顾客付款 - 商品价格'
  };
  var titleMap = {
    note: '认识人民币',
    pick: '认识人民币',
    unit: '人民币单位换算',
    shop: '小小营业员'
  };

  document.getElementById('money-title').textContent = titleMap[moneyLearning.mode] || '认识人民币';
  document.getElementById('money-mode-tip').textContent = tipMap[moneyLearning.mode] || tipMap.note;
}

function resolveMoneyAttempt(correct) {
  moneyLearning.score.t += 1;
  if (correct) {
    moneyLearning.score.c += 1;
    moneyLearning.score.s += 1;
    showFeedback(true);
  } else {
    moneyLearning.score.s = 0;
  }
  syncMoneyScore();
}

function syncMoneyScore() {
  document.getElementById('money-correct').textContent = moneyLearning.score.c;
  document.getElementById('money-streak').textContent = moneyLearning.score.s;
  document.getElementById('money-total').textContent = moneyLearning.score.t;
}

function pickMoneyItem() {
  return moneyCatalog[randomInt(0, moneyCatalog.length - 1)];
}

function hasMoneyOption(list, amount) {
  for (var i = 0; i < list.length; i++) {
    if (list[i].amount === amount) return true;
  }
  return false;
}

function findMoneyOptionIndex(list, amount) {
  for (var i = 0; i < list.length; i++) {
    if (list[i].amount === amount) return i;
  }
  return -1;
}

function shuffleMoneyOptions(list) {
  for (var i = list.length - 1; i > 0; i--) {
    var j = randomInt(0, i);
    var temp = list[i];
    list[i] = list[j];
    list[j] = temp;
  }
}

function splitMoneyAmount(amount) {
  return {
    yuan: Math.floor(amount / 10),
    jiao: amount % 10
  };
}

function formatMoneyAmount(amount) {
  var parts = splitMoneyAmount(amount);
  if (parts.yuan === 0) return parts.jiao + '角';
  if (parts.jiao === 0) return parts.yuan + '元';
  return parts.yuan + '元' + parts.jiao + '角';
}

function renderMoneyVisual(item, large) {
  var className = 'money-visual ' + item.kind + ' ' + item.tone + (large ? ' large' : '');
  var html =
    '<div class="' + className + '">' +
      '<span class="money-mark">人民币</span>' +
      '<span class="money-value">' + item.label + '</span>' +
      '<span class="money-sub">' + (item.kind === 'coin' ? '硬币' : '纸币') + '</span>' +
    '</div>';
  return html;
}

initMoneyModule();
