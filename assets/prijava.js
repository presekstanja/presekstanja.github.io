// Adresa funkcije koja upisuje email u bazu i šalje izveštaj.
const PRIJAVA_URL = 'https://dyagortjdbwjjwyaygip.supabase.co/functions/v1/presek-prijava';
(() => {
  const f = document.getElementById('prijava'), msg = f.querySelector('.msg'), btn = f.querySelector('button'), inp = f.email;
  const say = (t, bad) => { msg.textContent = t; msg.classList.toggle('bad', !!bad); };
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const email = inp.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { say('Proverite email adresu, nešto nedostaje.', true); inp.focus(); return; }
    if (!PRIJAVA_URL) { say('Prijave još nisu otvorene. Pišite nam na ctinvestmentswork@gmail.com.', true); return; }
    btn.disabled = true; say('Šaljemo...');
    try {
      const r = await fetch(PRIJAVA_URL, { method: 'POST', body: new URLSearchParams({ email, website: f.website.value, izvor: new URLSearchParams(location.search).get('utm_source') || document.referrer || 'direktno' }) });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error);
      const d = document.createElement('div'); d.className = 'done'; d.tabIndex = -1;
      d.append('Izveštaj stiže na ', Object.assign(document.createElement('b'), { textContent: email }), '. Ako ga nema za nekoliko minuta, pogledajte Promocije i Spam.');
      f.replaceWith(d); d.focus();
    } catch (_) { say('Slanje nije uspelo. Probajte ponovo za minut.', true); btn.disabled = false; }
  });
})();
