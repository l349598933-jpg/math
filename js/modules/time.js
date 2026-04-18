var timeLearning = {
  mode: 'hour',
  hour: 1,
  minute: 0,
  inputHour: '',
  inputMinute: '',
  focus: 'hour',
  showMinuteHints: true,
  showHourHints: true,
  errorField: ''
};

function initTimeModule() {
  if (!document.getElementById('time-clock')) return;
  renderTimeClockFace();
  syncTimeHintToggles();
  syncTimeModeTabs();
  syncTimeInputs();
}

function openTimeModule(mode) {
  if (mode) timeLearning.mode = mode;
  goTo('time');
  syncTimeModeTabs();
  newTimeQuestion();
}

function renderTimeClockFace() {
  var hourLayer = document.getElementById('time-hour-labels');
  var minuteLayer = document.getElementById('time-minute-labels');
  var tickLayer = document.getElementById('time-tick-layer');
  var hourHtml = '';
  var minuteHtml = '';
  var tickHtml = '';
  var i;

  for (i = 1; i <= 12; i++) {
    hourHtml += renderTimePositionedLabel(i, 'time-number', i * 30, 30.5);
  }

  for (i = 0; i < 12; i++) {
    var minuteValue = i === 0 ? 60 : i * 5;
    minuteHtml += renderTimePositionedLabel(minuteValue, 'time-minute-number', i * 30, 42);
  }

  for (i = 0; i < 60; i++) {
    tickHtml += renderTimeTick(i * 6, i % 5 === 0 ? 'time-tick major' : 'time-tick', i % 5 === 0 ? 38.5 : 40.5);
  }

  hourLayer.innerHTML = hourHtml;
  minuteLayer.innerHTML = minuteHtml;
  tickLayer.innerHTML = tickHtml;
}

function renderTimePositionedLabel(text, className, angle, radius) {
  var rad = angle * Math.PI / 180;
  var x = 50 + radius * Math.sin(rad);
  var y = 50 - radius * Math.cos(rad);
  return (
    '<div class="' + className + '" style="' +
      'left:' + x + '%;' +
      'top:' + y + '%;' +
      'margin:0;' +
      'transform:translate(-50%,-50%);' +
    '">' + text + '</div>'
  );
}

function renderTimeTick(angle, className, radius) {
  var rad = angle * Math.PI / 180;
  var x = 50 + radius * Math.sin(rad);
  var y = 50 - radius * Math.cos(rad);
  return (
    '<div class="' + className + '" style="' +
      'left:' + x + '%;' +
      'top:' + y + '%;' +
      'margin:0;' +
      'transform:translate(-50%,-50%) rotate(' + angle + 'deg);' +
    '"></div>'
  );
}

function newTimeQuestion() {
  var minutes = [0];

  if (timeLearning.mode === 'half') {
    minutes = [30];
  } else if (timeLearning.mode === 'five') {
    minutes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
  } else if (timeLearning.mode === 'random') {
    minutes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
  }

  timeLearning.hour = randomInt(1, 12);
  timeLearning.minute = minutes[randomInt(0, minutes.length - 1)];
  timeLearning.inputHour = '';
  timeLearning.inputMinute = '';
  timeLearning.focus = 'hour';
  timeLearning.errorField = '';

  renderTimeHands();
  syncTimeHintLayers();
  syncTimeHintToggles();
  syncTimeInputs();
  syncTimeTip();
}

function renderTimeHands() {
  var hourAngle = (timeLearning.hour % 12) * 30 + timeLearning.minute * 0.5;
  var minuteAngle = timeLearning.minute * 6;
  document.getElementById('time-hour-hand').style.transform = 'rotate(' + hourAngle + 'deg)';
  document.getElementById('time-minute-hand').style.transform = 'rotate(' + minuteAngle + 'deg)';
}

function syncTimeTip() {
  var titleMap = {
    hour: '认识时间',
    half: '认识时间',
    five: '认识时间',
    random: '认识时间'
  };
  var tipMap = {
    hour: '* 当前为整点练习，请先观察分针是不是指向 12',
    half: '* 当前为半点练习，分针固定指向 6，也就是 30 分',
    five: '* 当前为大格时间练习，分钟一般是 5 的倍数',
    random: '* 当前为随机时间练习，先看分针，再看时针更容易'
  };

  document.getElementById('time-title').textContent = titleMap[timeLearning.mode] || '认识时间';
  document.getElementById('time-mode-tip').textContent = tipMap[timeLearning.mode] || tipMap.hour;
}

function syncTimeModeTabs() {
  var modes = ['hour', 'half', 'five', 'random'];
  for (var i = 0; i < modes.length; i++) {
    var mode = modes[i];
    var tab = document.getElementById('time-tab-' + mode);
    if (tab) tab.classList.toggle('active', timeLearning.mode === mode);
  }
}

function toggleTimeHint(type) {
  if (type === 'minute') {
    timeLearning.showMinuteHints = !timeLearning.showMinuteHints;
  } else {
    timeLearning.showHourHints = !timeLearning.showHourHints;
  }
  syncTimeHintLayers();
  syncTimeHintToggles();
}

function syncTimeHintLayers() {
  var minuteLayer = document.getElementById('time-minute-labels');
  var hourLayer = document.getElementById('time-hour-labels');
  if (minuteLayer) minuteLayer.classList.toggle('time-hidden', !timeLearning.showMinuteHints);
  if (hourLayer) hourLayer.classList.toggle('time-hidden', !timeLearning.showHourHints);
}

function syncTimeHintToggles() {
  var minuteToggle = document.getElementById('time-minute-toggle');
  var hourToggle = document.getElementById('time-hour-toggle');
  if (minuteToggle) minuteToggle.classList.toggle('off', !timeLearning.showMinuteHints);
  if (hourToggle) hourToggle.classList.toggle('off', !timeLearning.showHourHints);
}

function setTimeFocus(field) {
  commitTimeField(timeLearning.focus);
  timeLearning.focus = field;
  timeLearning.errorField = '';
  syncTimeInputs();
  checkTimeCompletion();
}

function timeInputDigit(num) {
  var key = timeLearning.focus === 'hour' ? 'inputHour' : 'inputMinute';
  if (timeLearning[key].length >= 2) return;

  timeLearning[key] += String(num);
  timeLearning.errorField = '';
  syncTimeInputs();
  evaluateTimeField(timeLearning.focus);
}

function evaluateTimeField(field) {
  var value = getTimeFieldInput(field);
  var expected = getTimeFieldExpected(field);

  if (!value) return;
  if (shouldRejectTimeField(field, value, expected)) {
    timeLearning.errorField = field;
    syncTimeInputs();
    showFeedback(false);
    setTimeout(function () {
      clearTimeField(field);
    }, 550);
    return;
  }

  if (isTimeFieldCorrect(field)) {
    if (field === 'hour' && !isTimeFieldCorrect('minute')) {
      timeLearning.focus = 'minute';
    }
    syncTimeInputs();
    checkTimeCompletion();
  }
}

function commitTimeField(field) {
  if (isTimeFieldCorrect(field)) {
    syncTimeInputs();
  }
}

function shouldRejectTimeField(field, value, expected) {
  var num = parseInt(value, 10);
  var expectedText = String(expected);

  if (Number.isNaN(num)) return true;

  if (field === 'hour') {
    if (value.length === 1) {
      if (num === 0) return true;
      if (num > 1) return num !== expected;
      return false;
    }
    return num !== expected || num < 1 || num > 12;
  }

  if (expected === 0) {
    return num !== 0;
  }

  if (expected < 10) {
    if (value === '0') return false;
    return value.length >= 2 ? num !== expected : num !== expected;
  }

  if (value === expectedText.charAt(0)) return false;
  return num !== expected;
}

function clearTimeField(field) {
  if (field === 'hour') {
    timeLearning.inputHour = '';
  } else {
    timeLearning.inputMinute = '';
  }
  timeLearning.errorField = '';
  timeLearning.focus = field;
  syncTimeInputs();
}

function timeClearInput() {
  if (timeLearning.focus === 'hour') {
    timeLearning.inputHour = '';
  } else {
    timeLearning.inputMinute = '';
  }
  timeLearning.errorField = '';
  syncTimeInputs();
}

function checkTimeCompletion() {
  if (!isTimeFieldCorrect('hour') || !isTimeFieldCorrect('minute')) return;
  showFeedback(true);
  setTimeout(function () {
    newTimeQuestion();
  }, 700);
}

function isTimeFieldCorrect(field) {
  var value = getTimeFieldInput(field);
  if (value === '') return false;
  return parseInt(value, 10) === getTimeFieldExpected(field);
}

function getTimeFieldInput(field) {
  return field === 'hour' ? timeLearning.inputHour : timeLearning.inputMinute;
}

function getTimeFieldExpected(field) {
  return field === 'hour' ? timeLearning.hour : timeLearning.minute;
}

function syncTimeInputs() {
  syncSingleTimeBox('hour', '时');
  syncSingleTimeBox('minute', '分');
}

function syncSingleTimeBox(field, placeholder) {
  var box = document.getElementById(field === 'hour' ? 'time-hour-box' : 'time-minute-box');
  var value = getTimeFieldInput(field);
  if (!box) return;

  box.textContent = value || placeholder;
  box.className = 'time-answer-box';

  if (timeLearning.focus === field) box.className += ' active';
  if (isTimeFieldCorrect(field)) box.className += ' correct';
  if (timeLearning.errorField === field) box.className += ' wrong';
}

initTimeModule();
