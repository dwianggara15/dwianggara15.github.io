(() => {
  'use strict';

  const catalogItems = [
    { id: 'kopi-1l', name: 'Paket Kopi Susu 1L (Contoh)', cat: 'minuman', price: 78000, desc: 'Varian gula aren atau creamy untuk stok 5-6 gelas.' },
    { id: 'hampers-2', name: 'Hampers Kue Kering 2 Toples (Contoh)', cat: 'makanan', price: 145000, desc: 'Toples 350gr kemasan pita plus kartu ucapan cetak.' },
    { id: 'ayam-bakar', name: 'Paket Nasi Kotak Catering (Contoh)', cat: 'makanan', price: 28000, desc: 'Minimal 10 kotak untuk acara kantor atau komunitas.' },
    { id: 'cuci-5kg', name: 'Paket Cuci Setrika 5Kg (Contoh)', cat: 'jasa', price: 35000, desc: 'Selesai 24 jam dengan opsi antar-jemput dalam kota.' }
  ];

  const cart = new Map([['hampers-2', 1]]);
  let currentCategory = 'all';

  const gridEl = document.getElementById('catalog-grid');
  const emptyEl = document.getElementById('catalog-empty');
  const searchInput = document.getElementById('catalog-search');
  const resetBtn = document.getElementById('reset-catalog-btn');
  const previewEl = document.getElementById('wa-message-preview');
  const buyerNameEl = document.getElementById('buyer-name');
  const deliveryEl = document.getElementById('delivery-method');
  const buyerNoteEl = document.getElementById('buyer-note');

  const formatIDR = (val) => `Rp ${val.toLocaleString('id-ID')}`;

  function renderCatalog() {
    const query = searchInput.value.trim().toLowerCase();
    const filtered = catalogItems.filter((item) => {
      const matchCat = currentCategory === 'all' || item.cat === currentCategory;
      const matchQuery = !query || item.name.toLowerCase().includes(query) || item.desc.toLowerCase().includes(query);
      return matchCat && matchQuery;
    });

    gridEl.innerHTML = '';
    emptyEl.hidden = filtered.length > 0;

    for (const item of filtered) {
      const qty = cart.get(item.id) || 0;
      const card = document.createElement('article');
      card.className = 'product-card';
      card.innerHTML = `
        <div class="product-head">
          <h3>${item.name}</h3>
          <span class="product-price">${formatIDR(item.price)}</span>
        </div>
        <p class="product-desc">${item.desc}</p>
        <div class="product-actions">
          <span class="qty-indicator" data-qty-for="${item.id}">Jumlah: ${qty}</span>
          <div>
            <button type="button" class="qty-btn" data-dec="${item.id}" aria-label="Kurangi ${item.name}">-</button>
            <button type="button" class="add-btn" data-inc="${item.id}">Tambah</button>
          </div>
        </div>
      `;
      gridEl.appendChild(card);
    }
  }

  function renderMessage() {
    const lines = [];
    let total = 0;
    for (const item of catalogItems) {
      const qty = cart.get(item.id) || 0;
      if (qty > 0) {
        const subtotal = qty * item.price;
        total += subtotal;
        lines.push(`- ${item.name} x${qty} = ${formatIDR(subtotal)}`);
      }
    }

    if (lines.length === 0) {
      previewEl.textContent = 'Belum ada item contoh dipilih. Klik Tambah pada salah satu kartu di atas.';
      return;
    }

    const name = buyerNameEl.value.trim() || 'Pelanggan';
    const method = deliveryEl.value;
    const note = buyerNoteEl.value.trim() || '-';

    previewEl.textContent = [
      'Halo Admin, saya ingin memesan (Contoh Simulasi):',
      ...lines,
      '',
      `Total Sementara: ${formatIDR(total)}`,
      `Nama: ${name}`,
      `Metode: ${method}`,
      `Catatan: ${note}`
    ].join('\n');
  }

  gridEl.addEventListener('click', (e) => {
    const inc = e.target.closest('[data-inc]');
    const dec = e.target.closest('[data-dec]');
    if (inc) {
      const id = inc.getAttribute('data-inc');
      cart.set(id, (cart.get(id) || 0) + 1);
      renderCatalog();
      renderMessage();
    } else if (dec) {
      const id = dec.getAttribute('data-dec');
      const next = Math.max(0, (cart.get(id) || 0) - 1);
      cart.set(id, next);
      renderCatalog();
      renderMessage();
    }
  });

  document.querySelectorAll('.cat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentCategory = btn.getAttribute('data-cat') || 'all';
      document.querySelectorAll('.cat-btn').forEach((peer) => {
        peer.setAttribute('aria-pressed', peer === btn ? 'true' : 'false');
      });
      renderCatalog();
    });
  });

  searchInput.addEventListener('input', renderCatalog);

  resetBtn.addEventListener('click', () => {
    searchInput.value = '';
    currentCategory = 'all';
    document.querySelectorAll('.cat-btn').forEach((peer) => {
      peer.setAttribute('aria-pressed', peer.getAttribute('data-cat') === 'all' ? 'true' : 'false');
    });
    renderCatalog();
  });

  [buyerNameEl, deliveryEl, buyerNoteEl].forEach((el) => {
    el.addEventListener('input', renderMessage);
    el.addEventListener('change', renderMessage);
  });

  const industryCopy = {
    kuliner: {
      title: 'Preset Kuliner & Minuman Botolan',
      desc: 'Menonjolkan pilihan ukuran botol/toples, catatan level gula atau pedas, serta jadwal pengantaran kurir lokal.'
    },
    jasa: {
      title: 'Preset Jasa Lokal & Layanan Harian',
      desc: 'Menampilkan satuan kilo atau paket pengerjaan, estimasi selesai, dan jadwal jemput-antar pelanggan.'
    }
  };

  document.querySelectorAll('[data-industry]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-industry') || 'kuliner';
      document.querySelectorAll('[data-industry]').forEach((peer) => {
        peer.setAttribute('aria-pressed', peer === btn ? 'true' : 'false');
      });
      document.getElementById('industry-title').textContent = industryCopy[key].title;
      document.getElementById('industry-desc').textContent = industryCopy[key].desc;
    });
  });

  document.getElementById('copy-wa-btn').addEventListener('click', async () => {
    const status = document.getElementById('copy-wa-status');
    try {
      await navigator.clipboard.writeText(previewEl.textContent);
      status.textContent = 'Teks pesanan simulasi disalin ke clipboard.';
    } catch {
      status.textContent = 'Siap disalin dari kotak pratinjau di sebelah kiri.';
    }
  });

  renderCatalog();
  renderMessage();
})();
