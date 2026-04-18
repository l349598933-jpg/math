(function () {
  var STORAGE_KEY = 'mathSenseProgressV1';
  var HOME_PAGES = ['home', 'stats', 'review'];
  var lastSnapshots = {};

  function loadData() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch (err) {
      return {};
    }
  }

  function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function ensureData() {
    var data = loadData();
    if (!data.moduleStats) data.moduleStats = {};
    if (!data.recent) data.recent = [];
    if (!data.wrongBook) data.wrongBook = [];
    if (!data.visitLog) data.visitLog = {};
    if (!data.streak) data.streak = { days: 0, lastDate: '' };
    return data;
  }

  function todayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  function moduleLabel(page) {
    var labels = {
      numobj: '数物对应',
      count: '数一数',
      compare: '数字大小',
      fill: '数字填空',
      shape: '认识图形',
      pattern: '找规律',
      classify: '学会分类',
      space: '空间方位',
      order: '排排序',
      hundred: '百数板',
      abacus: '算盘',
      estimate: '估一估',
      ordinal: '序数练习',
      maketen: '凑十练习',
      money: '认识人民币',
      time: '认识时间'
    };
    return labels[page] || page;
  }

  function capturePrompt() {
    var selectors = [
      '.question-title',
      '.hundred-question',
      '.abacus-question',
      '.money-question-title',
      '.stage2-story-copy',
      '#time-mode-tip',
      '.helper-copy'
    ];
    for (var i = 0; i < selectors.length; i++) {
      var el = document.querySelector('#page-' + currentPage + ' ' + selectors[i]);
      if (el && el.textContent && el.textContent.trim()) return el.textContent.trim();
    }
    var title = document.querySelector('#page-' + currentPage + ' .nav-title');
    return title ? title.textContent.trim() : moduleLabel(currentPage);
  }

  function bumpStreak(data) {
    var today = todayKey();
    if (data.streak.lastDate === today) return;
    var yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    data.streak.days = data.streak.lastDate === yesterday ? data.streak.days + 1 : 1;
    data.streak.lastDate = today;
  }

  function recordVisit(page) {
    if (HOME_PAGES.indexOf(page) >= 0) return;
    var data = ensureData();
    bumpStreak(data);
    data.visitLog[page] = (data.visitLog[page] || 0) + 1;
    saveData(data);
    renderHomeSummary();
  }

  function registerAttempt(game, correct) {
    var data = ensureData();
    bumpStreak(data);
    if (!data.moduleStats[game]) {
      data.moduleStats[game] = { attempts: 0, correct: 0, lastPlayed: '' };
    }
    data.moduleStats[game].attempts += 1;
    if (correct) data.moduleStats[game].correct += 1;
    data.moduleStats[game].lastPlayed = new Date().toISOString();

    data.recent.unshift({
      game: game,
      page: currentPage,
      correct: correct,
      prompt: capturePrompt(),
      time: new Date().toISOString()
    });
    data.recent = data.recent.slice(0, 100);

    if (!correct) {
      data.wrongBook.unshift({
        id: Date.now() + '-' + Math.random().toString(16).slice(2),
        game: game,
        page: currentPage,
        title: moduleLabel(currentPage),
        prompt: capturePrompt(),
        time: new Date().toISOString()
      });
      data.wrongBook = data.wrongBook.slice(0, 50);
    }

    saveData(data);
    renderHomeSummary();
  }

  function renderHomeSummary() {
    var data = ensureData();
    var box = document.getElementById('learning-overview');
    if (!box) return;

    var totalAttempts = 0;
    var totalCorrect = 0;
    Object.keys(data.moduleStats).forEach(function (key) {
      totalAttempts += data.moduleStats[key].attempts || 0;
      totalCorrect += data.moduleStats[key].correct || 0;
    });
    var accuracy = totalAttempts ? Math.round(totalCorrect * 100 / totalAttempts) : 0;
    var wrongCount = data.wrongBook.length;

    box.innerHTML = ''
      + '<div class="learning-stat-card"><b>' + (data.streak.days || 0) + '</b><span>连续练习</span></div>'
      + '<div class="learning-stat-card"><b>' + totalAttempts + '</b><span>累计答题</span></div>'
      + '<div class="learning-stat-card"><b>' + accuracy + '%</b><span>总体正确率</span></div>'
      + '<div class="learning-stat-card"><b>' + wrongCount + '</b><span>待回顾错题</span></div>';
  }

  function renderStatsPage() {
    var data = ensureData();
    var overview = document.getElementById('stats-overview');
    var list = document.getElementById('stats-list');
    if (!overview || !list) return;

    var totalAttempts = 0;
    var totalCorrect = 0;
    Object.keys(data.moduleStats).forEach(function (key) {
      totalAttempts += data.moduleStats[key].attempts || 0;
      totalCorrect += data.moduleStats[key].correct || 0;
    });

    overview.innerHTML = ''
      + '<div class="learning-stat-card"><b>' + (data.streak.days || 0) + '</b><span>连续练习天数</span></div>'
      + '<div class="learning-stat-card"><b>' + totalAttempts + '</b><span>累计答题数</span></div>'
      + '<div class="learning-stat-card"><b>' + (totalAttempts ? Math.round(totalCorrect * 100 / totalAttempts) : 0) + '%</b><span>总体正确率</span></div>'
      + '<div class="learning-stat-card"><b>' + Object.keys(data.visitLog || {}).length + '</b><span>已使用模块</span></div>';

    var keys = Object.keys(data.moduleStats).sort(function (a, b) {
      return (data.moduleStats[b].attempts || 0) - (data.moduleStats[a].attempts || 0);
    });
    if (!keys.length) {
      list.innerHTML = '<div class="learning-empty">还没有练习记录，先去做几题吧。</div>';
      return;
    }

    list.innerHTML = keys.map(function (key) {
      var item = data.moduleStats[key];
      var accuracy = item.attempts ? Math.round(item.correct * 100 / item.attempts) : 0;
      return ''
        + '<div class="learning-row">'
        + '<div><strong>' + moduleLabel(key) + '</strong><p>最近练习：' + (item.lastPlayed ? item.lastPlayed.slice(0, 10) : '-') + '</p></div>'
        + '<div class="learning-row-side"><b>' + accuracy + '%</b><span>' + item.correct + '/' + item.attempts + '</span></div>'
        + '</div>';
    }).join('');
  }

  function renderReviewPage() {
    var data = ensureData();
    var list = document.getElementById('review-list');
    if (!list) return;
    if (!data.wrongBook.length) {
      list.innerHTML = '<div class="learning-empty">当前没有错题，继续保持。</div>';
      return;
    }
    list.innerHTML = data.wrongBook.map(function (item) {
      return ''
        + '<div class="learning-review-item">'
        + '<div><strong>' + item.title + '</strong><p>' + item.prompt + '</p><span>' + item.time.slice(0, 16).replace('T', ' ') + '</span></div>'
        + '<button class="learning-go-btn" onclick="goTo(\'' + item.page + '\')">去复习</button>'
        + '</div>';
    }).join('');
  }

  function injectStyles() {
    if (document.getElementById('learning-style')) return;
    var style = document.createElement('style');
    style.id = 'learning-style';
    style.textContent = ''
      + '.learning-stat-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}'
      + '.learning-stat-card{background:linear-gradient(180deg,#f7fbff 0%,#edf7ff 100%);border-radius:16px;padding:14px 12px;display:flex;flex-direction:column;gap:6px;box-shadow:inset 0 0 0 1px rgba(54,168,255,.08)}'
      + '.learning-stat-card b{font-size:24px;color:#1d7fd8}'
      + '.learning-stat-card span{font-size:12px;color:#7e8e9a}'
      + '.learning-action-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}'
      + '.learning-action-btn{border:none;border-radius:14px;padding:16px 14px;font-size:15px;font-weight:700;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:space-between;box-shadow:inset 0 -3px 0 rgba(0,0,0,.08)}'
      + '.learning-action-btn.blue{background:#36a8ff}'
      + '.learning-action-btn.green{background:#31b36b}'
      + '.learning-action-btn.orange{background:#ff8a3d}'
      + '.learning-action-btn.pink{background:#ff6b9d}'
      + '.learning-action-btn.purple{background:#8f80ff}'
      + '.learning-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 0;border-bottom:1px solid rgba(0,0,0,.06)}'
      + '.learning-row:last-child{border-bottom:none}'
      + '.learning-row p,.learning-review-item p{margin-top:4px;font-size:13px;line-height:1.5;color:#7f8a95}'
      + '.learning-row-side{display:flex;flex-direction:column;align-items:flex-end;gap:4px}'
      + '.learning-row-side b{font-size:22px;color:#ff8a3d}'
      + '.learning-row-side span{font-size:12px;color:#7f8a95}'
      + '.learning-review-item{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 0;border-bottom:1px solid rgba(0,0,0,.06)}'
      + '.learning-review-item:last-child{border-bottom:none}'
      + '.learning-review-item span{font-size:12px;color:#97a2ad}'
      + '.learning-go-btn{border:none;border-radius:12px;background:#ff8a3d;color:#fff;padding:10px 14px;font-size:13px;font-weight:700;cursor:pointer;flex:none}'
      + '.learning-empty{padding:18px 0;font-size:14px;color:#8b98a5;line-height:1.7;text-align:center}'
      + '.learning-inline-tip{font-size:12px;color:#90a0ab;line-height:1.6;margin-top:10px}';
    document.head.appendChild(style);
  }

  function injectHomePanels() {
    var home = document.getElementById('page-home');
    var recBtn = home ? home.querySelector('.rec-btn') : null;
    if (!home || !recBtn || document.getElementById('learning-home-panel')) return;

    var panel = document.createElement('div');
    panel.id = 'learning-home-panel';
    panel.className = 'section-block home-panel';
    panel.innerHTML = ''
      + '<div class="section-title section-title-sky">成长记录 <span class="title-age">(家长可见)</span></div>'
      + '<div id="learning-overview" class="learning-stat-grid"></div>'
      + '<div class="learning-action-grid">'
      + '<button class="learning-action-btn blue" type="button" onclick="goTo(\'stats\')"><span>家长面板</span><span>📊</span></button>'
      + '<button class="learning-action-btn green" type="button" onclick="goTo(\'review\')"><span>错题回顾</span><span>📝</span></button>'
      + '</div>'
      + '<div class="learning-inline-tip">练习记录会自动保存在本机浏览器里，方便随时回看孩子的学习情况。</div>';

    var extra = document.createElement('div');
    extra.id = 'learning-new-modules';
    extra.className = 'section-block home-panel';
    extra.innerHTML = ''
      + '<div class="section-title section-title-pink">数感拓展 <span class="title-age">(建议下一步补强)</span></div>'
      + '<div class="learning-action-grid">'
      + '<button class="learning-action-btn orange" type="button" onclick="openEstimateModule()"><span>估一估</span><span>👀</span></button>'
      + '<button class="learning-action-btn purple" type="button" onclick="openOrdinalModule()"><span>序数练习</span><span>🔢</span></button>'
      + '<button class="learning-action-btn pink" type="button" onclick="openMakeTenModule()"><span>凑十练习</span><span>✨</span></button>'
      + '<button class="learning-action-btn blue" type="button" onclick="goTo(\'stats\')"><span>学习建议</span><span>💡</span></button>'
      + '</div>';

    home.insertBefore(panel, recBtn);
    home.insertBefore(extra, recBtn);
  }

  function injectPages() {
    if (!document.getElementById('page-stats')) {
      var stats = document.createElement('div');
      stats.id = 'page-stats';
      stats.className = 'page';
      stats.innerHTML = ''
        + '<div class="nav-bar"><div class="nav-back" onclick="goTo(\'home\')">←</div><div class="nav-title">家长面板</div><div class="nav-right"></div></div>'
        + '<div class="section-block"><div class="section-title section-title-sky">总体情况</div><div id="stats-overview" class="learning-stat-grid"></div></div>'
        + '<div class="section-block"><div class="section-title section-title-orange">模块统计</div><div id="stats-list"></div></div>'
        + '<button class="rec-btn" onclick="goTo(\'home\')">返回首页</button>';
      document.body.appendChild(stats);
    }

    if (!document.getElementById('page-review')) {
      var review = document.createElement('div');
      review.id = 'page-review';
      review.className = 'page';
      review.innerHTML = ''
        + '<div class="nav-bar"><div class="nav-back" onclick="goTo(\'home\')">←</div><div class="nav-title">错题回顾</div><div class="nav-right"></div></div>'
        + '<div class="section-block"><div class="section-title section-title-pink">最近错题</div><div id="review-list"></div></div>'
        + '<button class="rec-btn" onclick="goTo(\'home\')">返回首页</button>';
      document.body.appendChild(review);
    }
  }

  function initSnapshots() {
    Object.keys(scores).forEach(function (key) {
      lastSnapshots[key] = {
        c: scores[key].c,
        s: scores[key].s,
        t: scores[key].t
      };
    });
  }

  window.onScoreUpdated = function (game, score) {
    var prev = lastSnapshots[game] || { c: 0, s: 0, t: 0 };
    var attemptsAdded = Math.max(0, score.t - prev.t);
    var correctAdded = Math.max(0, score.c - prev.c);
    if (!attemptsAdded) {
      lastSnapshots[game] = { c: score.c, s: score.s, t: score.t };
      return;
    }
    for (var i = 0; i < attemptsAdded; i++) {
      registerAttempt(game, i < correctAdded);
    }
    lastSnapshots[game] = { c: score.c, s: score.s, t: score.t };
    if (currentPage === 'stats') renderStatsPage();
    if (currentPage === 'review') renderReviewPage();
  };

  window.onPageChanged = function (page) {
    recordVisit(page);
    if (page === 'stats') renderStatsPage();
    if (page === 'review') renderReviewPage();
  };

  document.addEventListener('DOMContentLoaded', function () {
    injectStyles();
    injectPages();
    injectHomePanels();
    initSnapshots();
    renderHomeSummary();
  });
})();
