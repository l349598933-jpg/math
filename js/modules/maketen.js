(function () {
  var maketenMode = 'visual';
  var maketenLeft = 0;
  var maketenAnswer = 0;

  function injectPage() {
    if (document.getElementById('page-maketen')) return;
    var page = document.createElement('div');
    page.id = 'page-maketen';
    page.className = 'page';
    page.innerHTML = ''
      + '<div class="nav-bar"><div class="nav-back" onclick="goTo(\'home\')">←</div><div class="nav-title">凑十练习</div><div class="nav-right"></div></div>'
      + '<div class="score-bar">'
      + '<div class="score-item"><b id="maketen-correct">0</b>答对</div>'
      + '<div class="score-item"><b id="maketen-streak">0</b>连对</div>'
      + '<div class="score-item"><b id="maketen-total">0</b>总题</div>'
      + '</div>'
      + '<div class="game-area"><div id="maketen-board" class="game-area-inner"></div></div>'
      + '<div class="section-block">'
      + '<div class="level-tabs" id="maketen-tabs">'
      + '<div class="level-tab active" onclick="setMakeTenMode(\'visual\', this)">看图凑十</div>'
      + '<div class="level-tab" onclick="setMakeTenMode(\'number\', this)">数字凑十</div>'
      + '</div>'
      + '<div id="maketen-question" class="helper-copy" style="margin-top:0;font-size:14px"></div>'
      + '<div id="maketen-options" class="symbol-grid" style="margin-top:14px"></div>'
      + '</div>'
      + '<button class="rec-btn">推荐给好朋友</button>';
    document.body.appendChild(page);
  }

  function renderTenFrame(left) {
    var html = '<div style="display:grid;grid-template-columns:repeat(5,44px);gap:8px;justify-content:center">';
    for (var i = 0; i < 10; i++) {
      var filled = i < left;
      html += '<span style="width:44px;height:44px;border-radius:12px;display:block;background:' + (filled ? '#ffba31' : '#edf4fa') + ';box-shadow:inset 0 0 0 1px rgba(0,0,0,.05)"></span>';
    }
    html += '</div>';
    return html;
  }

  function buildOptions(answer) {
    var options = [answer];
    while (options.length < 4) {
      var candidate = Math.floor(Math.random() * 10);
      if (candidate === options[0] || options.indexOf(candidate) >= 0) continue;
      options.push(candidate);
    }
    return options.sort(function () { return Math.random() - 0.5; });
  }

  function newMakeTenQuestion() {
    maketenLeft = 1 + Math.floor(Math.random() * 9);
    maketenAnswer = 10 - maketenLeft;

    if (maketenMode === 'visual') {
      document.getElementById('maketen-question').textContent = '请看看十格图，还差几格凑成 10？';
      document.getElementById('maketen-board').innerHTML = renderTenFrame(maketenLeft);
    } else {
      document.getElementById('maketen-question').textContent = maketenLeft + ' 和几合起来是 10？';
      document.getElementById('maketen-board').innerHTML =
        '<div style="font-size:54px;font-weight:800;color:#ff8a3d">' + maketenLeft + ' + ? = 10</div>';
    }

    document.getElementById('maketen-options').innerHTML = buildOptions(maketenAnswer).map(function (n) {
      return '<button class="symbol-btn" onclick="submitMakeTen(' + n + ')" style="font-size:28px;background:#ffe7ef;color:#ff6b9d">' + n + '</button>';
    }).join('');
  }

  window.setMakeTenMode = function (mode, el) {
    maketenMode = mode;
    document.querySelectorAll('#maketen-tabs .level-tab').forEach(function (tab) {
      tab.classList.remove('active');
    });
    if (el) el.classList.add('active');
    newMakeTenQuestion();
  };

  window.submitMakeTen = function (value) {
    scores.maketen.t++;
    var ok = value === maketenAnswer;
    if (ok) {
      scores.maketen.c++;
      scores.maketen.s++;
    } else {
      scores.maketen.s = 0;
    }
    updateScore('maketen');
    showFeedback(ok);
    setTimeout(newMakeTenQuestion, 700);
  };

  window.openMakeTenModule = function () {
    goTo('maketen');
  };

  window.pageInitializers.maketen = function () {
    newMakeTenQuestion();
  };

  document.addEventListener('DOMContentLoaded', injectPage);
})();
