// Public project credentials; no service-role or database secrets belong here.
(() => {
  const target = document.getElementById('siteVisitorCount');
  if (!target) return;
  const storageKey = 'yohan-portfolio-browser-id-v1';
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  async function update() {
    let browserId = null;
    // Local previews only read the count and never inflate the public total.
    if (location.hostname === 'yohndev.github.io') {
      try {
        browserId = localStorage.getItem(storageKey);
        if (!uuid.test(browserId || '')) {
          browserId = crypto.randomUUID();
          localStorage.setItem(storageKey, browserId);
        }
      } catch { browserId = null; } // No persistent storage: display only.
    }
    try {
      const response = await fetch('https://jtwebicenlppgxhdzksb.supabase.co/rest/v1/rpc/portfolio_visit', {
        method: 'POST', headers: {
          'Content-Type': 'application/json',
          apikey: 'sb_publishable_Ihf0rDncxUaKzUel2KC4Ig_oWkjQfG-'
        }, body: JSON.stringify({browser_id: browserId}), signal: AbortSignal.timeout(8000)
      });
      if (!response.ok) throw new Error('Counter unavailable');
      const total = await response.json();
      if (!Number.isSafeInteger(total) || total < 0) throw new Error('Invalid count');
      target.textContent = total.toLocaleString();
    } catch { target.textContent = 'Unavailable'; }
  }
  // Serializes initial ID creation between tabs where Web Locks is supported.
  if (navigator.locks) navigator.locks.request(storageKey, update).catch(()=>{target.textContent='Unavailable';});
  else update();
})();
