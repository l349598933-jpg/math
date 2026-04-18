(function () {
  var estimateLevel = 'easy';
  var estimateAnswer = 0;

  var levelConfig = {
    easy: { min: 4, max: 10, dotSize: 22, label: '10以内' },
    mid: { min: 8, max: 20, dotSize: 18, label: '20以内' },
    hard: { min: 15, max: 40, dotSize: 14, label: '40以内' }
  };

  function injectPage() {
    if (document.getElementById('page-estimate')) return;
    var page = document.createElement('div');
    page.id = 'page-estimate';
    page.className = 'page';
    page.innerHTML = ''
      + '<div class="nav-bar"><div class="nav-back" onclick="goTo(\'home\')">←</div><div class="nav-title">估一估</div><div class="nav-right"></div></div>'
      + '<div class="score-bar">'
      + '<div class="score-item"><b id="estimate-correct">0</b>答对</div>'
      + '<div class="score-item"><b id="estimate-streak">0</b>连对</div>'
      + '<div class="score-item"><b id="estimate-total">0</b>总题</div>'
      + '</div>'
      + '<div class="game-area"><div id="estimate-board" class="game-area-inner"></div></div>'
      + '<div class="section-block">'
      + '<div class="level-tabs" id="estimate-tabs">'
      + '<div class="level-tab active" onclick="setEstimateLevel(\'easy\', this)">10以内</div>'
      + '<div class="level-tab" onclick="setEstimateLevel(\'mid\', this)">20以内</div>'
      + '<div class="level-tab" onclick="setEstimateLevel(\'hard\', this)">40以内</div>'
      + '</div>'
      + '<div id="estimate-question" class="helper-copy" style="margin-top:0;font-size:14px">先看一眼，不要一个个数，猜一猜大约有多少。</div>'
      + '<div id="estimate-options" class="symbol-grid" style="margin-top:14px"></div>'
      + '</div>'
      + '<button class="rec-btn">推荐给好朋友</button>';
    document.body.appendChild(page);
  }

  function buildOptions(answer, cfg) {
    var options = [answer];
    while (options.length < 4) {
      var offset = Math.floor(Math.random() * Math.max(3, Math.round(cfg.max / 4))) + 1;
      var candidate = answer + (Math.random() < 0.5 ? -offset : offset);
      if (candidate < cfg.min || candidate > cfg.max || options.indexOf(candidate) >= 0) continue;
      options.push(candidate);
    }
    return options.sort(function () { return Math.random() - 0.5; });
  }

  function renderDots(count, size) {
    var html = '<div style="position:relative;width:100%;height:190px;border-radius:18px;background:linear-gradient(180deg,#fff9ef 0%,#fff1da 100%);overflow:hidden">';
    for (var i = 0; i < count; i++) {
      var x = 8 + Math.random() * 84;
      var y = 10 + Math.random() * 78;
      html += '<span style="position:absolute;left:' + x + '%;top:' + y + '%;width:' + size + 'px;height:' + size + 'px;border-radius:50%;background:#ff8a3d;display:block;transform:translate(-50%,-50%);box-shadow:0 2px 6px rgba(255,138,61,.2)"></span>';
    }
    html += '</div>';
    return html;
  }

  function newEstimateQuestion() {
    var cfg = levelConfig[estimateLevel];
    estimateAnswer = cfg.min + Math.floor(Math.random() * (cfg.max - cfg.min + 1));
    document.getElementById('estimate-board').innerHTML = renderDots(estimateAnswer, cfg.dotSize);
    document.getElementById('estimate-options').innerHTML = buildOptions(estimateAnswer, cfg).map(function (n) {
      return '<button class="symbol-btn" onclick="submitEstimate(' + n + ')" style="font-size:28px;background:#fff3e0;color:#ff7f2e">' + n + '</button>';
    }).join('');
  }

  window.setEstimateLevel = function (level, el) {
    estimateLevel = level;
    document.querySelectorAll('#estimate-tabs .level-tab').forEach(function (tab) {
      tab.classList.remove('active');
    });
    if (el) el.classList.add('active');
    newEstimateQuestion();
  };

  window.submitEstimate = function (value) {
    scores.estimate.t++;
    var ok = value === estimateAnswer;
    if (ok) {
      scores.estimate.c++;
      scores.estimate.s++;
    } else {
      scores.estimate.s = 0;
    }
    updateScore('estimate');
    showFeedback(ok);
    setTimeout(newEstimateQuestion, 700);
  };

  window.openEstimateModule = function () {
    goTo('estimate');
  };

  window.pageInitializers.estimate = function () {
    newEstimateQuestion();
  };

  document.addEventListener('DOMContentLoaded', injectPage);
})();
