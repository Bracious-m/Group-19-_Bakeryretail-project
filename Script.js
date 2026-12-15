
/* ---------- Pictures (drawn as SVG so no image files are needed) ---------- */

const ART = {
    p1: ['🎂', 'Chocolate cake', '#f6d5dc'],
    p2: ['🥐', 'Croissant', '#fde7b8'],
    p3: ['🍞', 'Sourdough', '#e9d3b8'],
    p4: ['🧁', 'Cupcakes', '#d9ecf2'],
    p5: ['🍩', 'Donuts', '#f9d9c8'],
    p6: ['🍪', 'Cookies', '#e6dcc9']
};

document.querySelectorAll('img[data-art]').forEach(img => {
    const [emoji, label, colour] = ART[img.dataset.art];

    const svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 260'>" +
        "<rect width='400' height='260' fill='" + colour + "'/>" +
        "<text x='200' y='150' font-size='110' text-anchor='middle'>" + emoji + "</text>" +
        "<text x='200' y='225' font-size='24' text-anchor='middle' fill='#4a2c2a' font-family='Georgia,serif'>" + label + "</text></svg>";

    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
});


/* ---------- Mobile menu ---------- */

const menuBtn = document.getElementById('menu-btn');

if (menuBtn) {
    menuBtn.addEventListener('click', () => {
        document.getElementById('nav').classList.toggle('open');
    });
}


/* ---------- Footer year ---------- */

const yr = document.getElementById('year');

if (yr) {
    yr.textContent = new Date().getFullYear();
}


/* ---------- Image slider ---------- */

const slides = document.querySelectorAll('.slide');

if (slides.length) {
    let current = 0;

    const show = n => {
        slides[current].classList.remove('active');

        current = (n + slides.length) % slides.length;

        slides[current].classList.add('active');
    };

    const next = document.getElementById('next');
    const prev = document.getElementById('prev');

    if (next) next.addEventListener('click', () => show(current + 1));
    if (prev) prev.addEventListener('click', () => show(current - 1));

    setInterval(() => show(current + 1), 4000);
}


/* ---------- Cake order builder (live price) ---------- */

const size = document.getElementById('size');

if (size) {
    const flavour = document.getElementById('flavour');
    const layers = document.getElementById('layers');

    const label = sel => sel.options[sel.selectedIndex].text;

    const update = () => {
        const total = Number(size.value) +
            Number(flavour.value) +
            Number(layers.value);

        document.getElementById('s-size').textContent = label(size);
        document.getElementById('s-flavour').textContent = label(flavour);
        document.getElementById('s-layers').textContent = label(layers);

        document.getElementById('total').textContent = '$' + total;

        return total;
    };

    [size, flavour, layers].forEach(el => {
        el.addEventListener('change', update);
    });

    update();

    window.getOrderTotal = update;
}


/* ---------- Form validation ---------- */

function validateForm(form) {
    let ok = true;

    const today = new Date().setHours(0, 0, 0, 0);

    form.querySelectorAll('[required]').forEach(field => {
        const err = field.parentElement.querySelector('.error');

        let msg = '';
        const v = field.value.trim();

        if (!v) {
            msg = 'This field is required.';
        }
        else if (field.type === 'email' &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
            msg = 'Enter a valid email address.';
        }
        else if (field.type === 'tel' &&
            !/^[0-9+\s-]{7,15}$/.test(v)) {
            msg = 'Enter a valid phone number.';
        }
        else if (field.type === 'date' &&
            new Date(v).getTime() < today) {
            msg = 'Choose today or a future date.';
        }
        else if (field.tagName === 'TEXTAREA' && v.length < 10) {
            msg = 'Message must be at least 10 characters.';
        }

        if (err) err.textContent = msg;

        field.classList.toggle('invalid', !!msg);

        if (msg) ok = false;
    });

    return ok;
}


/* ---------- Form setup ---------- */

function setupForm(formId, successId, makeMessage) {
    const form = document.getElementById(formId);

    if (!form) return;

    form.addEventListener('submit', e => {
        e.preventDefault();

        const box = document.getElementById(successId);

        if (validateForm(form)) {
            box.textContent = makeMessage(form);
            box.hidden = false;

            form.reset();

            if (window.getOrderTotal) {
                window.getOrderTotal();
            }
        }
        else {
            box.hidden = true;
        }
    });

    // Clear a field's error as the user types
    form.addEventListener('input', e => {
        const err = e.target.parentElement.querySelector('.error');

        if (err) {
            err.textContent = '';
            e.target.classList.remove('invalid');
        }
    });
}


/* ---------- Order form ---------- */

setupForm('order-form', 'order-success', f =>
    `Thanks ${f.name.value}! Your cake order (${document.getElementById('total').textContent}) is received. We will email ${f.email.value} to confirm.`
);


/* ---------- Contact form ---------- */

setupForm('contact-form', 'contact-success', f =>
    `Thanks ${f.name.value}, your message has been sent. We will reply soon.`
);
