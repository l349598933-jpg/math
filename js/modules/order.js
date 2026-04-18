var orderLevel = 'size';
var orderData = [];
var orderExpected = []; // 正确的排序值（从小到大）
var orderCurrentIdx = 0;

function setOrderLevel(level) {
  orderLevel = level;
  var tabs = document.querySelectorAll('#page-order .level-tab');
  tabs.forEach(function(t) { t.classList.remove('active'); });
  if (event && event.target) event.target.classList.add('active');
  newOrderQ();
}

function newOrderQ() {
  orderData = [];
  orderCurrentIdx = 0;
  var count = 4; // 每次排队 4 个物品
  var i;

  // 根据不同难度生成数据
  if (orderLevel === 'size') {
    document.getElementById('order-question').textContent = '请从小到大排队';
    var sizes = [30, 50, 70, 90];
    var emojis = ['🍎', '⚽', '🐻', '🌻', '🎁'];
    var emoji = emojis[Math.floor(Math.random() * emojis.length)];
    for(i = 0; i < count; i++) {
      orderData.push({ val: sizes[i], render: '<div style="font-size:' + sizes[i] + 'px; line-height:1;">' + emoji + '</div>' });
    }
  } else if (orderLevel === 'length') {
    document.getElementById('order-question').textContent = '请从短到长排队';
    var widths = [30, 55, 80, 105];
    for(i = 0; i < count; i++) {
      orderData.push({ val: widths[i], render: '<div style="width:' + widths[i] + 'px; height:20px; background:#4caf50; border-radius:10px;"></div>' });
    }
  } else if (orderLevel === 'height') {
    document.getElementById('order-question').textContent = '请从矮到高排队';
    var heights = [30, 60, 90, 120];
    for(i = 0; i < count; i++) {
      orderData.push({ val: heights[i], render: '<div style="width:30px; height:' + heights[i] + 'px; background:#2196f3; border-radius:10px 10px 0 0;"></div>' });
    }
  }

  // 提取正确答案序列（我们生成的数据默认就是升序的）
  orderExpected = orderData.map(function(d) { return d.val; });

  // 将选项打乱
  var displayItems = orderData.slice().sort(function() { return 0.5 - Math.random(); });

  // 渲染上方的排队空槽位
  var slotsArea = document.getElementById('order-slots');
  slotsArea.innerHTML = '';
  for(i = 0; i < count; i++) {
    var slot = document.createElement('div');
    slot.id = 'order-slot-' + i;
    slot.style.width = (orderLevel === 'length' ? '115px' : '75px');
    slot.style.height = '130px';
    slot.style.border = '3px dashed #ccc';
    slot.style.borderRadius = '10px';
    slot.style.display = 'flex';
    slot.style.alignItems = 'center';
    slot.style.justifyContent = 'center';
    slot.style.background = '#fafafa';
    slotsArea.appendChild(slot);
  }

  // 渲染下方的乱序物品
  var itemsArea = document.getElementById('order-items');
  itemsArea.innerHTML = '';
  displayItems.forEach(function(item, idx) {
    var btn = document.createElement('div');
    btn.id = 'order-item-' + idx;
    btn.style.width = (orderLevel === 'length' ? '115px' : '75px');
    btn.style.height = '130px';
    btn.style.background = '#fff';
    btn.style.border = '2px solid #eee';
    btn.style.borderRadius = '10px';
    btn.style.display = 'flex';
    btn.style.alignItems = (orderLevel === 'height' ? 'flex-end' : 'center'); // 高度模式底部对齐
    btn.style.justifyContent = (orderLevel === 'length' ? 'flex-start' : 'center'); // 长度模式左侧对齐
    btn.style.padding = (orderLevel === 'length' ? '0 5px' : (orderLevel === 'height' ? '0 0 5px 0' : '0'));
    btn.style.cursor = 'pointer';
    btn.style.boxShadow = '0 4px 6px rgba(0,0,0,0.05)';
    btn.innerHTML = item.render;
    
    btn.onclick = function() { orderClickItem(item.val, btn.id, item.render); };
    itemsArea.appendChild(btn);
  });
}

function orderClickItem(val, elId, renderHtml) {
  // 检查点击的元素是不是当前应该排的最小（或最短、最矮）的
  if (val === orderExpected[orderCurrentIdx]) {
    var slot = document.getElementById('order-slot-' + orderCurrentIdx);
    slot.innerHTML = renderHtml;
    slot.style.border = '3px solid #ff7f2e';
    slot.style.background = '#fff4db';
    slot.style.alignItems = (orderLevel === 'height' ? 'flex-end' : 'center');
    slot.style.justifyContent = (orderLevel === 'length' ? 'flex-start' : 'center');
    slot.style.padding = (orderLevel === 'length' ? '0 5px' : (orderLevel === 'height' ? '0 0 5px 0' : '0'));

    document.getElementById(elId).style.visibility = 'hidden'; // 原物品消失
    orderCurrentIdx++;

    if (orderCurrentIdx >= orderExpected.length) {
      scores.order.c++; scores.order.s++; scores.order.t++; updateScore('order');
      showFeedback(true);
      setTimeout(newOrderQ, 800);
    }
  } else {
    scores.order.s = 0; updateScore('order');
    showFeedback(false);
  }
}