// 注入分类模块专用样式
var classifyStyle = document.createElement('style');
classifyStyle.innerHTML = `
  .classify-item { font-size: 40px; cursor: pointer; padding: 5px; margin: 5px; transition: 0.2s; user-select: none; width: 50px; height: 50px; text-align: center; line-height: 50px; }
  .classify-basket { flex: 1; text-align: center; cursor: pointer; background: #fff4db; padding: 15px 5px; border-radius: 15px; border: 3px dashed #ffb74d; transition: 0.2s; }
  .classify-basket:active { background: #ffe0b2; transform: scale(0.95); }
  .basket-icon { font-size: 50px; margin-top: 5px; }
  .basket-name { font-size: 20px; font-weight: bold; color: #ff7f2e; }
`;
document.head.appendChild(classifyStyle);

var classifyLevel = 'color';
var classifySelectedId = null;
var classifyRemaining = 0;

var CLASSIFY_DB = {
  color: [
    { cat: '红色', items: ['🍎', '🍓', '🍅', '🚗', '🎈'] },
    { cat: '黄色', items: ['🍌', '🍋', '🚕', '🧀', '🌻'] },
    { cat: '绿色', items: ['🍏', '🥒', '🥦', '🚜', '🌲'] }
  ],
  shape: [
    { cat: '圆形', items: ['🔴', '🟠', '🟡', '🟢', '🔵'] },
    { cat: '方形', items: ['🟥', '🟧', '🟨', '🟩', '🟦'] },
    { cat: '三角形', items: ['🔺', '🔻'] }
  ],
  type: [
    { cat: '动物', items: ['🐶', '🐱', '🐰', '🐼', '🦊'] },
    { cat: '水果', items: ['🍎', '🍌', '🍇', '🍉', '🍓'] },
    { cat: '交通工具', items: ['🚗', '✈️', '🚢', '🚲', '🚁'] }
  ]
};

function setClassifyLevel(level) {
  classifyLevel = level;
  var tabs = document.querySelectorAll('#page-classify .level-tab');
  tabs.forEach(function(tab) { tab.classList.remove('active'); });
  if(event && event.target) event.target.classList.add('active');
  newClassifyQ();
}

function newClassifyQ() {
  classifySelectedId = null;
  var db = CLASSIFY_DB[classifyLevel];
  
  // 随机挑2个不同的类别作为篮子
  var cats = db.slice().sort(function() { return 0.5 - Math.random(); }).slice(0, 2);

  var items = [];
  // 从挑出的两个类别中，每个随机抽 3 个物品
  cats.forEach(function(c, catIdx) {
    var pickedItems = c.items.slice().sort(function() { return 0.5 - Math.random(); }).slice(0, 3);
    pickedItems.forEach(function(emoji) {
      items.push({ id: 'cls-item-' + catIdx + '-' + Math.random(), emoji: emoji, cat: c.cat });
    });
  });
  
  // 把抽出的 6 个物品打乱顺序
  items.sort(function() { return 0.5 - Math.random(); });
  classifyRemaining = items.length;

  // 渲染篮子
  var basketHtml = '';
  cats.forEach(function(c) {
    basketHtml += '<div class="classify-basket" onclick="classifyClickBasket(\'' + c.cat + '\')">' +
                    '<div class="basket-name">' + c.cat + '</div>' +
                    '<div class="basket-icon">🧺</div>' +
                  '</div>';
  });
  var basketsArea = document.getElementById('classify-baskets');
  basketsArea.innerHTML = basketHtml;
  basketsArea.style.display = 'flex';
  basketsArea.style.gap = '15px';
  basketsArea.style.marginTop = '30px';

  // 渲染散落的物品
  var itemHtml = '';
  items.forEach(function(item) {
    itemHtml += '<div id="' + item.id + '" class="classify-item" data-cat="' + item.cat + '" onclick="classifyClickItem(\'' + item.id + '\')">' + item.emoji + '</div>';
  });
  var itemsArea = document.getElementById('classify-items');
  itemsArea.innerHTML = itemHtml;
  itemsArea.style.display = 'flex';
  itemsArea.style.flexWrap = 'wrap';
  itemsArea.style.justifyContent = 'center';
  itemsArea.style.minHeight = '140px';
}

function classifyClickItem(id) {
  if (classifySelectedId) {
    var old = document.getElementById(classifySelectedId);
    if (old) { old.style.border = 'none'; old.style.transform = 'scale(1)'; }
  }
  classifySelectedId = id;
  var el = document.getElementById(id);
  el.style.border = '3px solid #ff7f2e';
  el.style.borderRadius = '10px';
  el.style.transform = 'scale(1.1)';
}

function classifyClickBasket(cat) {
  if (!classifySelectedId) return;
  var el = document.getElementById(classifySelectedId);
  if (!el) return;

  if (el.getAttribute('data-cat') === cat) {
    // 分类正确，隐藏物品
    el.style.visibility = 'hidden';
    el.removeAttribute('id'); // 防止重复点击
    classifySelectedId = null;
    classifyRemaining--;
    
    // 如果所有物品都分类完毕，算作这题答对
    if (classifyRemaining <= 0) {
      scores.classify.c++; scores.classify.s++; scores.classify.t++; updateScore('classify');
      showFeedback(true);
      setTimeout(newClassifyQ, 800);
    }
  } else {
    // 分类错误，取消选中
    scores.classify.s = 0; updateScore('classify');
    showFeedback(false);
    el.style.border = 'none';
    el.style.transform = 'scale(1)';
    classifySelectedId = null;
  }
}