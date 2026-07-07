// ============================================
// MERIDIAN TABLE — shared behavior
// ============================================

// Mobile nav toggle
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      links.classList.toggle('open');
      const isOpen = links.classList.contains('open');
      toggle.setAttribute('aria-expanded', isOpen);
    });
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));
  }

  // Duplicate marquee content for seamless loop
  document.querySelectorAll('.marquee-track').forEach(track => {
    track.innerHTML += track.innerHTML;
  });

  // Generic contact-style form handler (contact page)
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      document.getElementById('contact-success').classList.add('show');
      contactForm.reset();
    });
  }
});

// ---------- Dynamic menu (Menus & Services page) ----------
// HOW TO CONNECT YOUR GOOGLE SHEET (one-time setup, done by whoever builds/hosts the site):
// 1. Make a copy of the "Menu Items" Google Sheet template (see setup instructions).
// 2. In Google Sheets: File > Share > Publish to web.
// 3. Under "Link", choose the specific sheet/tab (not "Entire Document"), set format to "Comma-separated values (.csv)", click Publish.
// 4. Copy the link it gives you and paste it below, replacing the placeholder text between the quotes.
// After that, the site owner only ever needs to edit rows in the Google Sheet — no code changes, ever.
const MENU_SHEET_CSV_URL = "PASTE_YOUR_PUBLISHED_GOOGLE_SHEET_CSV_LINK_HERE";

// Built-in sample menu used automatically if the sheet above isn't connected yet,
// or if the sheet can't be reached (e.g. no internet, or the page was opened as a
// local file instead of a hosted website). This keeps the page from ever looking broken.
const FALLBACK_MENU_ITEMS = [
  { Course: 'Starter', Dish: 'Charred Corn Elote Tart', Description: 'Cotija, chili crema, lime, micro cilantro', Cuisine: 'Oaxacan', Price: '$14 / guest', Serves: 'Serves 8' },
  { Course: 'Main', Dish: 'Miso Butter Scallop', Description: 'Yuzu kosho, crisped nori, brown butter', Cuisine: 'Japanese', Price: '$18 / guest', Serves: 'Serves 8' },
  { Course: 'Shareable', Dish: 'Muhammara Flatbread', Description: 'Roasted red pepper, walnut, pomegranate', Cuisine: 'Levantine', Price: '$12 / guest', Serves: 'Serves 8' },
  { Course: 'Starter', Dish: 'Nduja Deviled Eggs', Description: 'Calabrian chili oil, chive, flaky salt', Cuisine: 'Italian', Price: '$9 / guest', Serves: 'Serves 8' },
  { Course: 'Main', Dish: 'Suya-Spiced Lamb Skewer', Description: 'Peanut suya spice, pickled shallot', Cuisine: 'West African', Price: '$16 / guest', Serves: 'Serves 8' },
  { Course: 'Shareable', Dish: 'Green Curry Arancini', Description: 'Coconut curry rice, basil, sweet chili', Cuisine: 'Thai', Price: '$11 / guest', Serves: 'Serves 8' },
  { Course: 'Main', Dish: 'Mole Negro Short Rib', Description: '20-ingredient mole, sesame, warm tortilla', Cuisine: 'Oaxacan', Price: '$22 / guest', Serves: 'Serves 8' },
  { Course: 'Dessert', Dish: 'Mango Sticky Rice Bites', Description: 'Coconut cream, toasted sesame', Cuisine: 'Thai', Price: '$8 / guest', Serves: 'Serves 8' },
  { Course: 'Main', Dish: "Za'atar Roasted Chicken", Description: 'Preserved lemon, sumac onions', Cuisine: 'Levantine', Price: '$19 / guest', Serves: 'Serves 8' }
];

(function () {
  const menuGrid = document.getElementById('menu-grid');
  const filterBar = document.getElementById('filter-bar');
  if (!menuGrid || !filterBar) return; // only run on the menus page

  const TAG_COLORS = ['tag-saffron', 'tag-chili', 'tag-pistachio', 'tag-berry'];
  let cuisineColorMap = {};

  function slugify(str) {
    return String(str).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function colorForCuisine(cuisine) {
    if (!cuisineColorMap[cuisine]) {
      const usedCount = Object.keys(cuisineColorMap).length;
      cuisineColorMap[cuisine] = TAG_COLORS[usedCount % TAG_COLORS.length];
    }
    return cuisineColorMap[cuisine];
  }

  function renderMenu(items) {
    cuisineColorMap = {};

    if (!items.length) {
      menuGrid.innerHTML = '<p style="color:var(--muted); font-family:var(--mono); font-size:.85rem;">No menu items yet — add rows to the menu sheet to see them here.</p>';
      filterBar.innerHTML = '<button class="filter-btn active" data-filter="all">All</button>';
      return;
    }

    const cuisines = [...new Set(items.map(i => (i.Cuisine || '').trim()).filter(Boolean))];

    filterBar.innerHTML =
      '<button class="filter-btn active" data-filter="all">All</button>' +
      cuisines.map(c => `<button class="filter-btn" data-filter="${slugify(c)}">${escapeHtml(c)}</button>`).join('');

    menuGrid.innerHTML = items.map(item => {
      const cuisine = (item.Cuisine || 'Other').trim();
      const tagClass = colorForCuisine(cuisine);
      const course = (item.Course || '').trim();
      const serves = (item.Serves || 'Serves 8').trim();
      const price = (item.Price || '').trim();
      const dish = (item.Dish || 'Untitled dish').trim();
      const description = (item.Description || '').trim();

      return `
        <div class="ticket" style="transform:none;" data-cuisine="${slugify(cuisine)}">
          <div class="ticket-head"><span>${escapeHtml(course)}</span><span>${escapeHtml(serves)}</span></div>
          <div class="ticket-body">
            <h4>${escapeHtml(dish)}</h4>
            <p>${escapeHtml(description)}</p>
            <div class="ticket-foot"><span class="tag ${tagClass}">${escapeHtml(cuisine)}</span><span class="ticket-price">${escapeHtml(price)}</span></div>
          </div>
        </div>`;
    }).join('');

    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      filterBar.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      menuGrid.querySelectorAll('[data-cuisine]').forEach(card => {
        card.style.display = (filter === 'all' || card.dataset.cuisine === filter) ? '' : 'none';
      });
    });
  }

  function useFallback() {
    renderMenu(FALLBACK_MENU_ITEMS);
  }

  if (!MENU_SHEET_CSV_URL || MENU_SHEET_CSV_URL.indexOf('PASTE_YOUR') !== -1) {
    useFallback();
    return;
  }

  fetch(MENU_SHEET_CSV_URL)
    .then((res) => {
      if (!res.ok) throw new Error('Could not reach the menu sheet');
      return res.text();
    })
    .then((csvText) => {
      const parsed = Papa.parse(csvText, { header: true, skipEmptyLines: true });
      const rows = (parsed.data || []).filter((r) => r.Dish && String(r.Dish).trim());
      if (!rows.length) throw new Error('Menu sheet has no rows yet');
      renderMenu(rows);
    })
    .catch(() => {
      useFallback();
    });
})();

// ---------- Booking calendar ----------
(function () {
  const calGrid = document.getElementById('cal-grid');
  if (!calGrid) return; // only run on booking page

  const monthLabel = document.getElementById('cal-month-label');
  const prevBtn = document.getElementById('cal-prev');
  const nextBtn = document.getElementById('cal-next');
  const slotRow = document.getElementById('slot-row');
  const summary = document.getElementById('selection-summary');
  const bookingForm = document.getElementById('booking-form');
  const bookingSuccess = document.getElementById('booking-success');
  const hiddenDate = document.getElementById('selected-date-input');
  const hiddenSlot = document.getElementById('selected-slot-input');

  const dows = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  const today = new Date();
  today.setHours(0,0,0,0);
  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();
  let selectedDate = null;
  let selectedSlot = null;

  const timeSlots = ['11:00 AM', '1:00 PM', '3:00 PM', '5:00 PM', '7:00 PM'];

  // Deterministic pseudo-availability so the demo feels alive without a backend.
  function isUnavailable(date) {
    const day = date.getDay();
    if (day === 1) return true; // closed Mondays
    const seed = date.getFullYear() * 372 + date.getMonth() * 31 + date.getDate();
    return seed % 7 === 0;
  }

  function render() {
    calGrid.innerHTML = '';
    dows.forEach(d => {
      const el = document.createElement('div');
      el.className = 'cal-dow';
      el.textContent = d;
      calGrid.appendChild(el);
    });

    monthLabel.textContent = `${months[viewMonth]} ${viewYear}`;

    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
      const empty = document.createElement('div');
      empty.className = 'cal-day empty';
      calGrid.appendChild(empty);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(viewYear, viewMonth, d);
      dateObj.setHours(0,0,0,0);
      const cell = document.createElement('div');
      cell.textContent = d;
      cell.className = 'cal-day';

      const isPast = dateObj < today;
      const unavailable = isUnavailable(dateObj);

      if (isPast) {
        cell.classList.add('past');
      } else if (unavailable) {
        cell.classList.add('unavailable');
      } else {
        cell.classList.add('available');
        cell.addEventListener('click', () => selectDate(dateObj, cell));
      }

      if (selectedDate && dateObj.getTime() === selectedDate.getTime()) {
        cell.classList.add('selected');
      }

      calGrid.appendChild(cell);
    }
  }

  function selectDate(dateObj, cell) {
    selectedDate = dateObj;
    selectedSlot = null;
    render();
    renderSlots();
    updateSummary();
  }

  function renderSlots() {
    slotRow.innerHTML = '';
    if (!selectedDate) return;
    timeSlots.forEach(time => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot';
      btn.textContent = time;
      btn.addEventListener('click', () => {
        selectedSlot = time;
        document.querySelectorAll('.slot').forEach(s => s.classList.remove('selected'));
        btn.classList.add('selected');
        updateSummary();
      });
      slotRow.appendChild(btn);
    });
  }

  function updateSummary() {
    if (selectedDate && selectedSlot) {
      const label = selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
      summary.textContent = `Selected: ${label} at ${selectedSlot}`;
      hiddenDate.value = label;
      hiddenSlot.value = selectedSlot;
    } else if (selectedDate) {
      summary.textContent = 'Pick a time to continue.';
    } else {
      summary.textContent = '';
    }
  }

  prevBtn.addEventListener('click', () => {
    viewMonth--;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    render();
  });
  nextBtn.addEventListener('click', () => {
    viewMonth++;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    render();
  });

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!selectedDate || !selectedSlot) {
        summary.textContent = 'Please select a date and time above before submitting.';
        return;
      }
      bookingSuccess.classList.add('show');
      bookingForm.reset();
    });
  }

  render();
})();
