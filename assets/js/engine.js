const i18n = {
  ar: {
    sahih: "صحيح",
    hasan: "حسن",
    daif: "ضعيف",
    "sahih-ghayrihi": "صحيح لغيره",
    dorar: "الشرح على الدرر السنية ↗",
    hadith: "حديث",
    quran: "قرآن",
    athar: "أثر",
    bukhari: "البخاري",
    muslim: "مسلم",
    "bukhari-muslim": "البخاري ومسلم",
    tirmidhi: "الترمذي",
    disclaimer: "خريطة تقريبية للتمثيل",
    home: "الفهرس"
  },
  en: {
    sahih: "Authentic",
    hasan: "Good",
    daif: "Weak",
    "sahih-ghayrihi": "Sahih (li ghayrihi)",
    dorar: "Explanation on Dorar.net ↗",
    hadith: "Hadith",
    quran: "Quran",
    athar: "Athar",
    bukhari: "Bukhari",
    muslim: "Muslim",
    "bukhari-muslim": "Bukhari & Muslim",
    tirmidhi: "Tirmidhi",
    disclaimer: "Approximate map for illustration",
    home: "Index"
  },
  fr: {
    sahih: "Authentique",
    hasan: "Bon",
    daif: "Faible",
    "sahih-ghayrihi": "Sahih (li ghayrihi)",
    dorar: "Explication sur Dorar.net ↗",
    hadith: "Hadith",
    quran: "Coran",
    athar: "Athar",
    bukhari: "Bukhari",
    muslim: "Muslim",
    "bukhari-muslim": "Bukhari & Muslim",
    tirmidhi: "Tirmidhi",
    disclaimer: "Carte approximative à titre d'illustration",
    home: "Index"
  }
};

// Language management
const savedLang = localStorage.getItem('kunuz-lang') || 'ar';
let currentLang = savedLang;

function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('kunuz-lang', lang);
  location.reload(); // Simple for now; optimize later
}

function tr(key) {
  return (i18n[currentLang] && i18n[currentLang][key]) || key;
}

const params = new URLSearchParams(location.search);
const roomId = params.get('room');
const editMode = params.has('edit');

if (!roomId) {
  location.href = 'index.html';
}

// Load room manifest and data
fetch('data/rooms.json')
  .then(r => r.json())
  .then(rooms => {
    const room = rooms.find(r => r.id === roomId);
    if (!room) {
      location.href = 'index.html';
      return;
    }

    // Set background image
    document.getElementById('map').style.setProperty('--map-img', `url("${new URL(room.image, location.href).href}")`);

    // Load room data
    fetch(room.dataFile)
      .then(r => r.json())
      .then(initRoom);
  });

const map = document.getElementById('map');
const panel = document.getElementById('panel');
let currentEntryIndex = 0;
let currentHotspot = null;

function initRoom(hotspots) {
  document.documentElement.lang = currentLang;
  document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === currentLang));

  const home = document.getElementById('home');
  if (home) home.setAttribute('aria-label', tr('home'));

  const footer = document.getElementById('footer');
  if (footer) footer.textContent = tr('disclaimer');

  hotspots.forEach(hs => {
    const b = document.createElement('button');
    b.className = 'marker';
    b.style.left = hs.x + '%';
    b.style.top = hs.y + '%';
    b.setAttribute('aria-label', hs.place[currentLang]);
    b.innerHTML = `<span class="tip">${hs.place[currentLang]}</span>`;

    b.addEventListener('click', () => {
      currentHotspot = hs;
      currentEntryIndex = 0;
      showEntry();
    });

    map.appendChild(b);
  });
}

function showEntry() {
  const hs = currentHotspot;
  const entry = hs.entries[currentEntryIndex];
  const totalEntries = hs.entries.length;

  const translation = entry.tr[currentLang] || (currentLang === 'ar' ? '' : entry.tr.en);

  let html = `<button class="close">✕</button>
    <h2>${hs.place[currentLang]}</h2>
    <p class="ar">${entry.text_ar}</p>
    ${translation ? `<p dir="ltr">${translation}</p>` : ''}
    <p class="meta">${tr(entry.type)} · ${tr(entry.source)} — ${tr(entry.grade)}</p>`;

  if (entry.note) {
    const note = entry.note[currentLang] || (currentLang === 'ar' ? '' : entry.note.en);
    if (note) html += `<p class="note">${note}</p>`;
  }

  if (entry.dorar) {
    html += `<a class="dorar" href="${entry.dorar}" target="_blank" rel="noopener">${tr('dorar')}</a>`;
  }

  if (totalEntries > 1) {
    html += `<div class="dots">`;
    for (let i = 0; i < totalEntries; i++) {
      html += `<span class="dot ${i === currentEntryIndex ? 'active' : ''}"></span>`;
    }
    html += `</div>`;
  }

  panel.innerHTML = html;
  panel.hidden = false;

  // Close button
  panel.querySelector('.close').onclick = () => panel.hidden = true;

  // Click dots to navigate
  if (totalEntries > 1) {
    panel.querySelectorAll('.dot').forEach((dot, i) => {
      dot.style.cursor = 'pointer';
      dot.onclick = () => {
        currentEntryIndex = i;
        showEntry();
      };
    });
  }
}

// Dismiss panel by clicking map or ESC
map.addEventListener('click', e => {
  if (!e.target.closest('.marker')) panel.hidden = true;
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') panel.hidden = true;
});

// Edit mode for coordinates
if (editMode) {
  map.addEventListener('click', e => {
    e.stopPropagation();
    const r = map.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width * 100).toFixed(1);
    const y = ((e.clientY - r.top) / r.height * 100).toFixed(1);
    navigator.clipboard.writeText(`"x": ${x}, "y": ${y}`);
  }, true);
}
