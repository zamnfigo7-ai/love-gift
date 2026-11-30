const builderSection = document.getElementById('builder-section');
const envelopeScreen = document.getElementById('envelope-screen');
const giftView = document.getElementById('gift-view');
const bgMusic = document.getElementById('bg-music');

let counterInterval = null;
let activePassword = '';
let memoryCount = 1;
let uploadedImagesData = [];

// باسورد أرقام فقط
function enforceNumbersOnly(inputEl) {
  inputEl.addEventListener('input', () => {
    inputEl.value = inputEl.value.replace(/[^0-9]/g, '');
  });
}

enforceNumbersOnly(document.getElementById('gift-password-num'));
enforceNumbersOnly(document.getElementById('unlock-password-input'));

// قوائم التاريخ
const daySelect = document.getElementById('start-day');
const monthSelect = document.getElementById('start-month');
const yearSelect = document.getElementById('start-year');
const datePreviewText = document.getElementById('date-preview-text');

const monthsArabic = [
  'يناير', 'فبراير', 'مارس', 'أبريل',
  'مايو', 'يونيو', 'يوليو', 'أغسطس',
  'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
];

function initDateSelectors() {
  daySelect.innerHTML = '';
  monthSelect.innerHTML = '';
  yearSelect.innerHTML = '';

  for (let d = 1; d <= 31; d++) {
    const opt = document.createElement('option');
    opt.value = d;
    opt.textContent = d;
    daySelect.appendChild(opt);
  }

  monthsArabic.forEach((name, idx) => {
    const opt = document.createElement('option');
    opt.value = idx;
    opt.textContent = `${name} (${idx + 1})`;
    monthSelect.appendChild(opt);
  });

  const nowYear = new Date().getFullYear();
  for (let y = nowYear; y >= 2005; y--) {
    const opt = document.createElement('option');
    opt.value = y;
    opt.textContent = y;
    yearSelect.appendChild(opt);
  }

  daySelect.value = '1';
  monthSelect.value = '0';
  yearSelect.value = String(nowYear);
  updateDatePreview();
}

function updateDatePreview() {
  const d = parseInt(daySelect.value, 10);
  const m = parseInt(monthSelect.value, 10);
  const y = parseInt(yearSelect.value, 10);
  datePreviewText.textContent = `التاريخ المختار: ${d} ${monthsArabic[m]} ${y}`;
}

daySelect.addEventListener('change', updateDatePreview);
monthSelect.addEventListener('change', updateDatePreview);
yearSelect.addEventListener('change', updateDatePreview);
initDateSelectors();

// اختيار الأغنية
const songSelect = document.getElementById('song-select');
const customSongUrl = document.getElementById('custom-song-url');

songSelect.addEventListener('change', () => {
  customSongUrl.classList.toggle('hidden', songSelect.value !== 'custom-url');
});

function setupGiftSong(data) {
  if (data.songMode === 'custom-url' && data.customSong) {
    bgMusic.src = data.customSong;
  } else {
    bgMusic.src = 'song.mp3';
  }
  bgMusic.load();
}

// تغيير الثيم
document.querySelectorAll('input[name="theme"]').forEach((radio) => {
  radio.addEventListener('change', (e) => {
    document.body.setAttribute('data-theme', e.target.value);
  });
});

// إضافة كارت خربشة
document.getElementById('add-reason-btn').addEventListener('click', () => {
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'reason-input';
  input.placeholder = 'اكتب سبب تاني يظهر بعد الخربشة...';
  document.getElementById('reasons-inputs').appendChild(input);
});

// إضافة محطة ذكرى
document.getElementById('add-memory-btn').addEventListener('click', () => {
  memoryCount++;
  const div = document.createElement('div');
  div.className = 'creative-memory-card';
  div.innerHTML = `
    <div class="mem-card-header">
      <span class="mem-step-badge">ذكرى #${memoryCount}</span>
      <select class="mem-icon">
        <option value="✨">✨ لحظة متتنسيش</option>
        <option value="💬">💬 أول رسالة</option>
        <option value="👀">👀 أول نظرة</option>
        <option value="☕">☕ أول خروجة</option>
        <option value="❤️">❤️ اعتراف بالحب</option>
        <option value="🎁">🎁 أحلى هدية</option>
        <option value="✈️">✈️ سفرية / مغامرة</option>
      </select>
    </div>
    <div class="grid-2">
      <input type="text" class="mem-title" placeholder="عنوان الذكرى" required />
      <input type="text" class="mem-date" placeholder="التاريخ أو الوقت" />
    </div>
    <textarea class="mem-desc" rows="2" placeholder="تفاصيل الذكرى دي..."></textarea>
  `;
  document.getElementById('memories-inputs').appendChild(div);
});

// رفع الصور ومعاينتها كبولارويد
const uploadZone = document.getElementById('upload-zone');
const photosInput = document.getElementById('photos-input');
const polaroidPreview = document.getElementById('builder-polaroid-preview');

uploadZone.addEventListener('click', () => photosInput.click());

photosInput.addEventListener('change', () => {
  Array.from(photosInput.files).forEach((file) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      uploadedImagesData.push(ev.target.result);
      renderBuilderPolaroids();
    };
    reader.readAsDataURL(file);
  });
});

function renderBuilderPolaroids() {
  polaroidPreview.innerHTML = '';
  uploadedImagesData.forEach((src, index) => {
    const item = document.createElement('div');
    item.className = 'polaroid-mini';
    item.innerHTML = `
      <button type="button" class="remove-photo-btn" data-idx="${index}">×</button>
      <img src="${src}" alt="صورة ذكرى" />
    `;
    item.querySelector('.remove-photo-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      uploadedImagesData.splice(index, 1);
      renderBuilderPolaroids();
    });
    polaroidPreview.appendChild(item);
  });
}

// كارت الخربشة
function createScratchCard(secretText, index) {
  const wrapper = document.createElement('div');
  wrapper.className = 'scratch-card-wrapper';

  const textDiv = document.createElement('div');
  textDiv.className = 'scratch-secret-text';
  textDiv.textContent = secretText;

  const canvas = document.createElement('canvas');
  canvas.className = 'scratch-canvas';
  canvas.width = 300;
  canvas.height = 140;

  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 300, 140);
  grad.addColorStop(0, '#ff758f');
  grad.addColorStop(1, '#c9184a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 300, 140);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 19px Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`اخربش هنا #${index + 1} 🪙✨`, 150, 76);

  let isDrawing = false;

  function scratch(x, y) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height
    };
  }

  canvas.addEventListener('mousedown', (e) => { isDrawing = true; const p = getPos(e); scratch(p.x, p.y); });
  canvas.addEventListener('mousemove', (e) => { if (isDrawing) { const p = getPos(e); scratch(p.x, p.y); } });
  window.addEventListener('mouseup', () => { isDrawing = false; });

  canvas.addEventListener('touchstart', (e) => { isDrawing = true; const p = getPos(e); scratch(p.x, p.y); });
  canvas.addEventListener('touchmove', (e) => { if (isDrawing) { const p = getPos(e); scratch(p.x, p.y); } });
  canvas.addEventListener('touchend', () => { isDrawing = false; });

  wrapper.appendChild(textDiv);
  wrapper.appendChild(canvas);
  return wrapper;
}

// العداد الحي بالثانية
function startLiveCounter(day, monthIndex, year) {
  if (counterInterval) clearInterval(counterInterval);
  const startDate = new Date(year, monthIndex, day, 0, 0, 0);
  document.getElementById('start-date-badge').textContent = `${day} ${monthsArabic[monthIndex]} ${year}`;

  function update() {
    const now = new Date();
    const diff = Math.max(0, now - startDate);
    document.getElementById('c-days').textContent = Math.floor(diff / (1000 * 60 * 60 * 24));
    document.getElementById('c-hours').textContent = Math.floor((diff / (1000 * 60 * 60)) % 24);
    document.getElementById('c-minutes').textContent = Math.floor((diff / (1000 * 60)) % 60);
    document.getElementById('c-seconds').textContent = Math.floor((diff / 1000) % 60);
  }
  update();
  counterInterval = setInterval(update, 1000);
}

// قلوب متطايرة
function launchHearts() {
  const container = document.getElementById('hearts-container');
  const emojis = ['❤️', '💖', '✨', '💕', '🌹'];
  for (let i = 0; i < 20; i++) {
    setTimeout(() => {
      const heart = document.createElement('div');
      heart.className = 'floating-heart';
      heart.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      heart.style.left = Math.random() * 95 + 'vw';
      container.appendChild(heart);
      setTimeout(() => heart.remove(), 4000);
    }, i * 160);
  }
}

function encodeGiftData(obj) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(obj))));
}

function decodeGiftData(encoded) {
  return JSON.parse(decodeURIComponent(escape(atob(encoded))));
}

function renderGiftView(data) {
  document.body.setAttribute('data-theme', data.theme || 'rose');
  activePassword = String(data.password || '');

  startLiveCounter(
    parseInt(data.day, 10),
    parseInt(data.month, 10),
    parseInt(data.year, 10)
  );

  setupGiftSong(data);

  document.getElementById('envelope-title').textContent = `هدية خاصة لـ ${data.name} ❤️`;
  document.getElementById('display-name').textContent = `إلى ${data.name} ❤️`;
  document.getElementById('display-message').textContent = data.message;
  document.getElementById('display-hint').textContent = data.hint ? `💡 تلميح: ${data.hint}` : '';

  const reasonsDisplay = document.getElementById('reasons-display');
  const reasonsSection = document.getElementById('reasons-section');
  reasonsDisplay.innerHTML = '';

  if (data.reasons && data.reasons.length > 0) {
    reasonsSection.classList.remove('hidden');
    data.reasons.forEach((text, idx) => {
      reasonsDisplay.appendChild(createScratchCard(text, idx));
    });
  } else {
    reasonsSection.classList.add('hidden');
  }

  const timelineDisplay = document.getElementById('timeline-display');
  timelineDisplay.innerHTML = '';
  (data.memories || []).forEach((mem) => {
    const node = document.createElement('div');
    node.className = 'timeline-node';
    node.innerHTML = `
      <div class="node-icon">${mem.icon || '✨'}</div>
      <span class="node-date">${mem.date || 'ذكرى مميزة'}</span>
      <h3>${mem.title}</h3>
      <p>${mem.desc}</p>
    `;
    timelineDisplay.appendChild(node);
  });

  const galleryDisplay = document.getElementById('gallery-display');
  const gallerySection = document.getElementById('gallery-section');
  galleryDisplay.innerHTML = '';

  if (uploadedImagesData.length > 0) {
    gallerySection.classList.remove('hidden');
    uploadedImagesData.forEach((src, i) => {
      const frame = document.createElement('div');
      frame.className = 'polaroid-frame';
      frame.innerHTML = `
        <img src="${src}" alt="ذكرى جميلة" />
        <div class="polaroid-caption">ذكرى #${i + 1} ❤️</div>
      `;
      galleryDisplay.appendChild(frame);
    });
  } else {
    gallerySection.classList.add('hidden');
  }

  const encoded = encodeGiftData(data);
  const baseUrl = window.location.href.split('#')[0];
  const shareUrl = `${baseUrl}#gift=${encoded}`;

  document.getElementById('share-link-input').value = shareUrl;
  document.getElementById('qr-image').src =
    `https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=c9184a&data=${encodeURIComponent(shareUrl)}`;

  builderSection.classList.add('hidden');
  envelopeScreen.classList.remove('hidden');
}

document.getElementById('gift-form').addEventListener('submit', (e) => {
  e.preventDefault();

  const theme = document.querySelector('input[name="theme"]:checked').value;
  const name = document.getElementById('partner-name').value.trim();
  const day = parseInt(daySelect.value, 10);
  const month = parseInt(monthSelect.value, 10);
  const year = parseInt(yearSelect.value, 10);
  const password = document.getElementById('gift-password-num').value.replace(/[^0-9]/g, '');

  if (!password) {
    alert('من فضلك اكتب باسورد أرقام صحيح');
    return;
  }

  const hint = document.getElementById('password-hint').value.trim();
  const message = document.getElementById('main-message').value.trim();
  const songMode = songSelect.value;
  const customSong = customSongUrl.value.trim();

  const reasons = [];
  document.querySelectorAll('.reason-input').forEach((inp) => {
    if (inp.value.trim()) reasons.push(inp.value.trim());
  });

  const memories = [];
  document.querySelectorAll('.creative-memory-card').forEach((card) => {
    const icon = card.querySelector('.mem-icon').value;
    const title = card.querySelector('.mem-title').value.trim();
    const date = card.querySelector('.mem-date').value.trim();
    const desc = card.querySelector('.mem-desc').value.trim();
    if (title) memories.push({ icon, title, date, desc });
  });

  const giftData = {
    theme, name, day, month, year, password, hint, message,
    reasons, memories, songMode, customSong
  };
  window.location.hash = `gift=${encodeGiftData(giftData)}`;
  renderGiftView(giftData);
});

const musicBtn = document.getElementById('music-toggle-btn');

document.getElementById('open-gift-btn').addEventListener('click', () => {
  const entered = document.getElementById('unlock-password-input').value.replace(/[^0-9]/g, '');
  const errorEl = document.getElementById('password-error');

  if (entered === activePassword) {
    errorEl.classList.add('hidden');
    envelopeScreen.classList.add('hidden');
    giftView.classList.remove('hidden');
    window.scrollTo(0, 0);
    launchHearts();
    bgMusic.play().then(() => {
      musicBtn.textContent = '🔊 إيقاف';
    }).catch(() => {
      musicBtn.textContent = '🔇 تشغيل';
    });
  } else {
    errorEl.classList.remove('hidden');
  }
});

window.addEventListener('DOMContentLoaded', () => {
  const hash = window.location.hash;
  if (hash.startsWith('#gift=')) {
    try {
      const data = decodeGiftData(hash.replace('#gift=', ''));
      renderGiftView(data);
    } catch (err) {
      console.error('رابط غير صالح');
    }
  }
});

document.getElementById('copy-link-btn').addEventListener('click', () => {
  const linkInput = document.getElementById('share-link-input');
  linkInput.select();
  navigator.clipboard.writeText(linkInput.value);
  document.getElementById('copy-link-btn').textContent = 'تم النسخ ✅';
  setTimeout(() => {
    document.getElementById('copy-link-btn').textContent = 'نسخ الرابط 📋';
  }, 2500);
});

document.getElementById('share-modal-btn').addEventListener('click', () => {
  document.getElementById('share-box-section').scrollIntoView({ behavior: 'smooth' });
});

musicBtn.addEventListener('click', () => {
  if (bgMusic.paused) {
    bgMusic.play();
    musicBtn.textContent = '🔊 إيقاف';
  } else {
    bgMusic.pause();
    musicBtn.textContent = '🔇 تشغيل';
  }
});

document.getElementById('edit-back-btn').addEventListener('click', () => {
  bgMusic.pause();
  history.replaceState(null, null, ' ');
  giftView.classList.add('hidden');
  builderSection.classList.remove('hidden');
});