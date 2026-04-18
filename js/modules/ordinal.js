(function () {
  var ordinalMode = 'left';
  var ordinalAnswer = 1;
  var ordinalItems = ['🍎', '🍐', '🍊', '🍌', '🍇', '🍓', '🥝', '🍒'];

  function injectPage() {
    if (document.getElementById('page-ordinal')) return;
    var page = document.createElement('div');
    page.id = 'page-ordinal';
    page.className = 'page';
    page.innerHTML = ''
      + '<div class="nav-bar"><div class="nav-back" onclick="goTo(\'home\')">←</div><div class="nav-title">序数练习</div><div class="nav-right"></div></div>'
      + '<div class="score-bar">'
      + '<div class="score-item"><b id="ordinal-correct">0</b>答对</div>'
      + '<div class="score-item"><b id="ordinal-streak">0</b>连对</div>'
      + '<div class="score-item"><b id="ordinal-total">0</b>总题</div>'
      + '</div>'
      + '<div class="game-area"><div id="ordinal-board" class="game-area-inner"></div></div>'
      + '<div class="section-block">'
      + '<div class="level-tabs" id="ordinal-tabs">'
      + '<div class="level-tab active" onclick="setOrdinalMode(\'left\', this)">从左数</div>'
      + '<div class="level-tab" onclick="setOrdinalMode(\'right\', this)">从右数</div>'
      + '<div class="level-tab" onclick="setOrdinalMode(\'mix\', this)">混合</div>'
      + '</div>'
      + '<div id="ordinal-question" class="helper-copy" style="margin-top:0;font-size:14px"></div>'
      + '<div id="ordinal-options" class="symbol-grid" style="margin-top:14px"></div>'
      + '</div>'
      + '<button class="rec-btn">推荐给好朋友</button>';
    document.body.appendChild(page);
  }

  function pickMode() {
    if (ordinalMode === 'mix') return Math.random() < 0.5 ? 'left' : 'right';
    return ordinalMode;
  }

  function newOrdinalQuestion() {
    var direction = pickMode();
    var count = 5 + Math.floor(Math.random() * 2);
    var row = ordinalItems.slice().sort(function () { return Math.random() - 0.5; }).slice(0, count);
    ordinalAnswer = 1 + Math.floor(Math.random() * count);
    var actualIndex = direction === 'left' ? ordinalAnswer - 1 : count - ordinalAnswer;
    var targetEmoji = row[actualIndex];

    document.getElementById('ordinal-question').textContent =
      (direction === 'left' ? '从左数' : '从右数') + '，' + targetEmoji + '排在第几个？';

    document.getElementById('ordinal-board').innerHTML =
      '<div style="width:100%"><div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;font-size:44px">'
      + row.map(function (item) { return '<span>' + item + '</span>'; }).join('')
      + '</div></div>';

    var options = [];
    for (var i = 1; i <= count; i++) options.push(i);
    document.getElementById('ordinal-options').innerHTML = options.map(function (n) {
      return '<button class="symbol-btn" onclick="submitOrdinal(' + n + ')" style="font-size:28px;background:#efe8ff;color:#7b61ff">' + n + '</button>';
    }).join('');
  }

  window.setOrdinalMode = function (mode, el) {
    ordinalMode = mode;
    document.querySelectorAll('#ordinal-tabs .level-tab').forEach(function (tab) {
      tab.classList.remove('active');
    });
    if (el) el.classList.add('active');
    newOrdinalQuestion();
  };

  window.submitOrdinal = function (value) {
    scores.ordinal.t++;
    var ok = value === ordinalAnswer;
    if (ok) {
      scores.ordinal.c++;
      scores.ordinal.s++;
    } else {
      scores.ordinal.s = 0;
    }
    updateScore('ordinal');
    showFeedback(ok);
    setTimeout(newOrdinalQuestion, 700);
  };

  window.openOrdinalModule = function () {
    goTo('ordinal');
  };

  window.pageInitializers.ordinal = function () {
    newOrdinalQuestion();
  };

  document.addEventListener('DOMContentLoaded', injectPage);
})();
