var cmpMin = 1;
var cmpMax = 10;
var cmpLeft = 0;
var cmpRight = 0;

function setCmpLevel(el, mn, mx) {
  cmpMin = mn;
  cmpMax = mx;
  document.querySelectorAll('#page-compare .level-tab').forEach(function (btn) {
    btn.classList.remove('active');
  });
  el.classList.add('active');
  newCmpQ();
}

function newCmpQ() {
  cmpLeft = cmpMin + Math.floor(Math.random() * (cmpMax - cmpMin + 1));
  cmpRight = cmpMin + Math.floor(Math.random() * (cmpMax - cmpMin + 1));

  var symbolBox = document.getElementById('cmp-symbol-box');
  symbolBox.textContent = '?';
  symbolBox.style.background = '#fff4db';

  var leftHtml = '';
  var rightHtml = '';

  if (cmpMax <= 20) {
    var leftAnimal = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
    var rightAnimal = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
    for (var i = 0; i < cmpLeft; i++) leftHtml += '<span style="font-size:26px;">' + leftAnimal + '</span>';
    for (var j = 0; j < cmpRight; j++) rightHtml += '<span style="font-size:26px;">' + rightAnimal + '</span>';
  } else {
    leftHtml = '<span style="font-size:48px;font-weight:800;color:#ff7f2e;">' + cmpLeft + '</span>';
    rightHtml = '<span style="font-size:48px;font-weight:800;color:#9b7fe8;">' + cmpRight + '</span>';
  }

  document.getElementById('cmp-left').innerHTML = leftHtml;
  document.getElementById('cmp-right').innerHTML = rightHtml;
}

function compareAnswer(symbol) {
  var correct =
    (cmpLeft < cmpRight && symbol === '<') ||
    (cmpLeft === cmpRight && symbol === '=') ||
    (cmpLeft > cmpRight && symbol === '>');

  var box = document.getElementById('cmp-symbol-box');
  box.textContent = symbol;

  if (correct) {
    box.style.background = '#d4f3bf';
    scores.cmp.c++;
    scores.cmp.s++;
    scores.cmp.t++;
    updateScore('cmp');
    showFeedback(true);
    setTimeout(newCmpQ, 700);
  } else {
    box.style.background = '#ffd9d9';
    scores.cmp.s = 0;
    scores.cmp.t++;
    updateScore('cmp');
    showFeedback(false);
    setTimeout(newCmpQ, 900);
  }
}
