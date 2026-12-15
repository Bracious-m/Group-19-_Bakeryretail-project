document.addEventListener('DOMContentLoaded', () => {
  // ---------- Product artwork (inline SVGs so no external image files are needed) ----------
  const ART = {
    p1: ['🎂', 'Chocolate cake', '#f6d5dc'],
    p2: ['🥐', 'Croissant', '#fde7b8'],
    p3: ['🍞', 'Sourdough', '#e9d3b8'],
    p4: ['🧁', 'Cupcakes', '#d9ecf2'],
    p5: ['🍩', 'Donuts', '#f9d9c8'],
    p6: ['🍪', 'Cookies', '#e6dcc9']
  };

  document.querySelectorAll('img[data-art]').forEach(img => {
    const item = ART[img.dataset.art];
    if (!item) return;

    const [emoji, label, colour] = item;
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260">` +
      `<rect width="400" height="260" fill="${colour}"/>` +
      `<text x="200" y="150" font-size="110" text-anchor="middle">${emoji}</text>` +
      `<text x="200" y="225" font-size="24" text-anchor="middle" fill="#4a2c2a" font-family="Georgia,serif">${label}</text>` +
      `</svg>`;

    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });

  // ---------- Mobile menu ----------
  const menuBtn = document.getElementById('menu-btn');
  const nav = document.getElementById('nav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // ---------- Footer year ----------
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // ---------- Image slider ----------
  const slides = document.querySelectorAll('.slide');
  if (slides.length > 1) {
    let current = 0;

    const show = n => {
      slides[current].classList.remove('active');
      current = (n + slides.length) % slides.length;
      slides[current].classList.add('active');
    };

    let timer = setInterval(() => show(current + 1), 4000);
    const resetTimer = () => {
      clearInterval(timer);
      timer = setInterval(() => show(current + 1), 4000);
    };

    const next = document.getElementById('next');
    const prev = document.getElementById('prev');
    if (next) {
      next.addEventListener('click', () => {
        show(current + 1);
        resetTimer();
      });
    }
    if (prev) {
      prev.addEventListener('click', () => {
        show(current - 1);
        resetTimer();
      });
    }
  }

  // ---------- Cake order builder (live price) ----------
  const size = document.getElementById('size');
  const flavour = document.getElementById('flavour');
  const layers = document.getElementById('layers');

  let getOrderTotal = null;

  if (size && flavour && layers) {
    const sSize = document.getElementById('s-size');
    const sFlavour = document.getElementById('s-flavour');
    const sLayers = document.getElementById('s-layers');
    const totalEl = document.getElementById('total');
    const getLabel = sel => sel.options[sel.selectedIndex].text;

    const update = () => {
      const total = Number(size.value) + Number(flavour.value) + Number(layers.value);
      if (sSize) sSize.textContent = getLabel(size);
      if (sFlavour) sFlavour.textContent = getLabel(flavour);
      if (sLayers) sLayers.textContent = getLabel(layers);
      if (totalEl) totalEl.textContent = `$${total}`;
      return total;
    };

    [size, flavour, layers].forEach(el => el.addEventListener('change', update));
    update();
    getOrderTotal = update;
  }

  // ---------- Form validation ----------
  function validateForm(form) {
    let ok = true;
    const today = new Date().setHours(0, 0, 0, 0);

    form.querySelectorAll('[required]').forEach(field => {
      const err = field.parentElement.querySelector('.error');
      let msg = '';
      const value = field.value.trim();

      if (!value) {
        msg = 'This field is required.';
      } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        msg = 'Enter a valid email address.';
      } else if (field.type === 'tel' && !/^[0-9+\s()-]{7,15}$/.test(value)) {
        msg = 'Enter a valid phone number.';
      } else if (field.type === 'date' && new Date(`${value}T00:00:00`).getTime() < today) {
        msg = 'Choose today or a future date.';
      } else if (field.tagName === 'TEXTAREA' && value.length < 10) {
        msg = 'Message must be at least 10 characters.';
      }

      if (err) err.textContent = msg;
      field.classList.toggle('invalid', Boolean(msg));
      if (msg) ok = false;
    });

    return ok;
  }

  // ---------- Form setup ----------
  function setupForm(formId, successId, makeMessage) {
    const form = document.getElementById(formId);
    if (!form) return;

    form.addEventListener('submit', e => {
      e.preventDefault();
      const box = document.getElementById(successId);

      if (validateForm(form)) {
        if (box) {
          box.textContent = makeMessage(form);
          box.hidden = false;
        }
        form.reset();
        if (getOrderTotal) getOrderTotal();
      } else if (box) {
        box.hidden = true;
      }
    });
  }

  setupForm('order-form', 'order-success', form => {
    const name = form.elements.name.value.trim();
    const date = form.elements.date.value;
    const total = getOrderTotal ? getOrderTotal() : 0;
    return `Thank you, ${name}! Your custom cake order ($${total}) is booked for pickup on ${date}.`;
  });

  setupForm('contact-form', 'contact-success', form => {
    const name = form.elements.name.value.trim();
    return `Thank you, ${name}! We have received your message and will reply soon.`;
  });
});
