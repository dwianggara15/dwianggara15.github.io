(() => {
  'use strict';

  // 1. TikTok 2026/2027 geometry switcher (Squircle vs Pill vs Flat 2023)
  const specimenShell = document.getElementById('geometry-specimen');
  const shapeHeading = document.getElementById('shape-state-heading');
  const shapeDetail = document.getElementById('shape-state-detail');
  const shapeCopy = {
    squircle: {
      heading: 'Modern Squircle Bento (2026+)',
      detail: 'Continuous 24px containers pair soft separation with disciplined 12px buttons—grouping metadata without pill-button clutter.'
    },
    pill: {
      heading: 'Modern Pill Geometry (2027 Trend)',
      detail: 'Soft 999px action controls create high-tactility callouts while keeping readable container corners.'
    },
    flat2023: {
      heading: 'Legacy Flat Grid (2023 Baseline)',
      detail: 'Tight 4px corners without depth feel stiffer and less distinct against neutral SaaS feeds.'
    }
  };

  document.querySelectorAll('[data-shape-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const choice = btn.getAttribute('data-shape-choice') || 'squircle';
      specimenShell.setAttribute('data-shape', choice);
      document.querySelectorAll('[data-shape-choice]').forEach((peer) => {
        peer.setAttribute('aria-pressed', peer === btn ? 'true' : 'false');
      });
      if (shapeCopy[choice]) {
        shapeHeading.textContent = shapeCopy[choice].heading;
        shapeDetail.textContent = shapeCopy[choice].detail;
      }
    });
  });

  // 2. Index discipline filter
  const filterButtons = document.querySelectorAll('[data-filter]');
  const deliverableItems = document.querySelectorAll('.deliverable-item');
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.getAttribute('data-filter') || 'all';
      filterButtons.forEach((peer) => {
        peer.setAttribute('aria-pressed', peer === btn ? 'true' : 'false');
      });
      deliverableItems.forEach((item) => {
        const categories = (item.getAttribute('data-category') || '').split(/\s+/);
        item.hidden = selected !== 'all' && !categories.includes(selected);
      });
    });
  });

  // 3. Deterministic offline sample validator mirroring game_id_ppob_kit rules
  const gameSelect = document.getElementById('game-select');
  const userIdInput = document.getElementById('user-id-input');
  const zoneIdInput = document.getElementById('zone-id-input');
  const zoneFieldWrap = document.getElementById('zone-field-wrap');
  const validatorForm = document.getElementById('id-validator-form');
  const validatorStatus = document.getElementById('validator-status');
  const validatorJson = document.getElementById('validator-json');
  const fillSampleBtn = document.getElementById('fill-sample-btn');

  const gameRules = {
    mlbb: {
      sampleUser: '123456789',
      sampleZone: '2145',
      needsZone: true,
      validate: (u, z) => {
        if (!/^\d{6,12}$/.test(u)) return { ok: false, error: 'MLBB User ID must be 6–12 digits.' };
        if (!/^\d{4,6}$/.test(z)) return { ok: false, error: 'MLBB Zone ID must be 4–6 digits.' };
        const zoneNum = Number(z);
        const region = zoneNum >= 2000 && zoneNum <= 2999 ? 'ID / SEA' : zoneNum >= 5000 ? 'Global / Americas' : 'APAC / Mixed';
        return { ok: true, mode: 'offline_sample_validator', game: 'mlbb', user_id: u, zone_id: z, server_region: region, ready_for_official_adapter: true };
      }
    },
    ff: {
      sampleUser: '2456789012',
      sampleZone: '',
      needsZone: false,
      validate: (u) => {
        if (!/^\d{8,12}$/.test(u)) return { ok: false, error: 'Free Fire UID must be 8–12 digits.' };
        return { ok: true, mode: 'offline_sample_validator', game: 'ff', user_id: u, server_region: 'ID', ready_for_official_adapter: true };
      }
    },
    valorant: {
      sampleUser: 'Suhendro#IDN',
      sampleZone: '',
      needsZone: false,
      validate: (u) => {
        if (!/^.{2,16}#[A-Za-z0-9]{2,5}$/.test(u)) return { ok: false, error: 'Valorant Riot ID must include Name#TAG.' };
        return { ok: true, mode: 'offline_sample_validator', game: 'valorant', riot_id: u, shard: 'ap', ready_for_official_adapter: true };
      }
    },
    genshin: {
      sampleUser: '812345678',
      sampleZone: '',
      needsZone: false,
      validate: (u) => {
        if (!/^[6789]\d{8}$/.test(u)) return { ok: false, error: 'Genshin UID must be 9 digits starting with 6, 7, 8, or 9.' };
        const prefixMap = { '6': 'America', '7': 'Europe', '8': 'Asia', '9': 'TW/HK/MO' };
        return { ok: true, mode: 'offline_sample_validator', game: 'genshin', uid: u, server_region: prefixMap[u[0]] || 'Asia', ready_for_official_adapter: true };
      }
    },
    pubgm: {
      sampleUser: '5123456789',
      sampleZone: '',
      needsZone: false,
      validate: (u) => {
        if (!/^\d{8,12}$/.test(u)) return { ok: false, error: 'PUBG Mobile Character ID must be 8–12 digits.' };
        return { ok: true, mode: 'offline_sample_validator', game: 'pubgm', player_id: u, ready_for_official_adapter: true };
      }
    }
  };

  function syncZoneVisibility() {
    const rule = gameRules[gameSelect.value];
    zoneFieldWrap.hidden = !rule.needsZone;
  }

  function runValidation() {
    const game = gameSelect.value;
    const rule = gameRules[game];
    const u = userIdInput.value.trim();
    const z = zoneIdInput.value.trim();
    const result = rule.validate(u, z);
    validatorStatus.textContent = result.ok
      ? `Sample format valid for ${game.toUpperCase()} (${result.server_region || result.shard || 'checked'}).`
      : `Validation note: ${result.error}`;
    validatorJson.textContent = JSON.stringify(result, null, 2);
  }

  gameSelect.addEventListener('change', () => {
    const rule = gameRules[gameSelect.value];
    userIdInput.value = rule.sampleUser;
    zoneIdInput.value = rule.sampleZone;
    syncZoneVisibility();
    runValidation();
  });

  fillSampleBtn.addEventListener('click', () => {
    const rule = gameRules[gameSelect.value];
    userIdInput.value = rule.sampleUser;
    zoneIdInput.value = rule.sampleZone;
    runValidation();
  });

  validatorForm.addEventListener('submit', (e) => {
    e.preventDefault();
    runValidation();
  });

  syncZoneVisibility();

  // 4. Service Shortlist -> Enquiry Carryover & Clipboard Copy
  const scopeMeta = {
    'api-webhook': {
      title: 'Game ID & Payment Webhook API',
      summary: 'Selected scope: Game ID & Payment Webhook API (2–4 days · 1 integration revision round included · client supplies provider keys).'
    },
    'ui-web': {
      title: 'UMKM Landing Page or Service Catalog',
      summary: 'Selected scope: UMKM Landing Page or Service Catalog (3–5 days · responsive mobile/desktop UI · clean deploy docs).'
    },
    'figma-eval': {
      title: 'Figma UI/UX Review & Prototype Polishing',
      summary: 'Selected scope: Figma UI/UX Review & Prototype Polishing (2–4 days · SMART Heuristics audit + spacing polish).'
    },
    'roblox-luau': {
      title: 'Roblox Server & DataStore Luau System',
      summary: 'Selected scope: Roblox Server & DataStore Luau System (3–7 days · --!strict server modules + DataStore retries).'
    },
    'motion-916': {
      title: '9:16 Kinetic Typography & Promo Reel',
      summary: 'Selected scope: 9:16 Kinetic Typography & Promo Reel (1–3 days · Remotion 60 FPS vertical MP4 + cover frame).'
    }
  };

  let currentScopeKey = 'api-webhook';
  const scopeSummaryEl = document.getElementById('selected-scope-summary');
  const contactCarryoverEl = document.getElementById('contact-carryover');
  const copyFeedbackEl = document.getElementById('copy-brief-feedback');

  document.querySelectorAll('[data-scope-id]').forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-scope-id') || 'api-webhook';
      currentScopeKey = id;
      document.querySelectorAll('[data-scope-id]').forEach((peer) => {
        peer.setAttribute('aria-pressed', peer === card ? 'true' : 'false');
      });
      scopeSummaryEl.textContent = scopeMeta[id].summary;
      contactCarryoverEl.textContent = `Selected brief: ${scopeMeta[id].title}`;
      copyFeedbackEl.textContent = '';
    });
  });

  document.getElementById('copy-brief-btn').addEventListener('click', async () => {
    const scope = scopeMeta[currentScopeKey];
    const text = [
      'Project Brief — Suhendro Dwi Anggara',
      scope.summary,
      'Verified Portfolio: https://github.com/dwianggara15/freelance-cuan-kit',
      'Contact: suhendrodwianggara15@gmail.com'
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      copyFeedbackEl.textContent = `Copied brief for "${scope.title}".`;
    } catch {
      copyFeedbackEl.textContent = `Brief ready for "${scope.title}" (copy manually from summary).`;
    }
  });
})();
