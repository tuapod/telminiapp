// ---------- تنظیمات ----------
// بعداً وقتی Worker رو آماده کردی، این آدرس رو عوض کن
// مثلاً: https://steam-bot.yourname.workers.dev
const API_BASE = ''; // فعلاً خالی => از داده نمونه استفاده می‌شود

// داده نمونه برای تست رابط کاربری
const SAMPLE_GAMES = [
  { id: 1, title: 'GTA V', status: 'online', tags: ['اکشن', 'Open World'] },
  { id: 2, title: 'Red Dead Redemption 2', status: 'online', tags: ['ماجراجویی'] },
  { id: 3, title: 'Cyberpunk 2077', status: 'offline', tags: ['RPG'] },
  { id: 4, title: 'Elden Ring', status: 'online', tags: ['سولزلایک'] },
  { id: 5, title: 'The Witcher 3', status: 'online', tags: ['RPG', 'فانتزی'] },
];

// ---------- راه‌اندازی Telegram WebApp ----------
const tg = window.Telegram?.WebApp;

if (tg) {
  tg.ready();
  tg.expand();

  // تنظیم رنگ هدر و پس‌زمینه با تم تلگرام
  try {
    tg.setHeaderColor('secondary_bg_color');
    tg.setBackgroundColor('bg_color');
  } catch (e) {
    // در نسخه‌های قدیمی ممکنه پشتیبانی نشه
  }
}

// ---------- المان‌ها ----------
const gamesListEl = document.getElementById('gamesList');
const loaderEl = document.getElementById('loader');
const emptyStateEl = document.getElementById('emptyState');
const refreshBtn = document.getElementById('refreshBtn');

// ---------- Fetch بازی‌ها ----------
async function fetchGames() {
  // اگر API_BASE خالیه، از داده نمونه استفاده کن
  if (!API_BASE) {
    return new Promise((resolve) =>
      setTimeout(() => resolve(SAMPLE_GAMES), 500)
    );
  }

  const res = await fetch(`${API_BASE}/api/games`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!res.ok) throw new Error('خطا در دریافت گیم‌ها');

  const data = await res.json();

  // پشتیبانی از فرمت‌های مختلف پاسخ
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.games)) return data.games;
  return [];
}

// ---------- رندر ----------
function renderGames(games) {
  gamesListEl.innerHTML = '';

  if (!games || games.length === 0) {
    gamesListEl.classList.add('hidden');
    emptyStateEl.classList.remove('hidden');
    return;
  }

  emptyStateEl.classList.add('hidden');
  gamesListEl.classList.remove('hidden');

  games.forEach((game, index) => {
    const card = document.createElement('div');
    card.className = 'game-card';
    card.style.animationDelay = `${index * 40}ms`;

    const coverHTML = game.cover
      ? `<img class="game-cover" src="${escapeHTML(game.cover)}" alt="" loading="lazy" />`
      : `<div class="game-cover placeholder">🎮</div>`;

    const status = game.status === 'online' ? 'online' : 'offline';
    const statusLabel = status === 'online' ? 'موجود' : 'ناموجود';

    const tags = Array.isArray(game.tags) && game.tags.length
      ? game.tags.map((t) => `<span>#${escapeHTML(t)}</span>`).join(' ')
      : '';

    card.innerHTML = `
      ${coverHTML}
      <div class="game-info">
        <h3>${escapeHTML(game.title || 'بدون عنوان')}</h3>
        <div class="meta">
          <span class="badge ${status}">${statusLabel}</span>
          ${tags}
        </div>
      </div>
    `;

    // بازخورد لمسی (اگر تلگرام موجود بود)
    card.addEventListener('click', () => {
      tg?.HapticFeedback?.impactOccurred('light');
    });

    gamesListEl.appendChild(card);
  });
}

// ---------- بارگذاری ----------
async function loadGames() {
  loaderEl.classList.remove('hidden');
  emptyStateEl.classList.add('hidden');
  gamesListEl.classList.add('hidden');

  try {
    const games = await fetchGames();
    renderGames(games);
    tg?.HapticFeedback?.notificationOccurred('success');
  } catch (error) {
    console.error(error);
    gamesListEl.innerHTML = '';
    gamesListEl.classList.add('hidden');
    emptyStateEl.classList.remove('hidden');
    emptyStateEl.querySelector('p').textContent =
      'خطا در دریافت گیم‌ها. دوباره تلاش کن.';
    tg?.HapticFeedback?.notificationOccurred('error');
  } finally {
    loaderEl.classList.add('hidden');
  }
}

// ---------- ابزارها ----------
function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ---------- رویدادها ----------
refreshBtn.addEventListener('click', () => {
  tg?.HapticFeedback?.impactOccurred('medium');
  loadGames();
});

// شروع
loadGames();
