/* eslint-disable -- third-party design script, kept 1:1 */
// @ts-nocheck
// Interactive demo for the home page sections, ported 1:1 from the Juice design.
// It only touches elements inside the sections markup (sections.html).
export function initHomeDemo() {
  const CURRENCY = {
    USD: { symbol: '$', rate: 1, capLabel: '2.0T', volLabel: '$64.2B' },
    INR: { symbol: '₹', rate: 83.4, capLabel: '166.8T', volLabel: '₹5.35T' },
    EUR: { symbol: '€', rate: 0.92, capLabel: '1.84T', volLabel: '€59.1B' }
  };

  const COINS = [
    { rank: 1, name: 'Bitcoin', ticker: 'BTC', price: 43013.12, h1: 2.10, h24: 39.08, d7: 14.62, mcap: 836218.64, vol: 22849.31, bg: '#ffffff', fg: '#000000', glyph: '₿', spark: [12,14,13,16,15,19,18,21,20,22,23] },
    { rank: 2, name: 'Ethereum', ticker: 'ETH', price: 2423.23, h1: 1.02, h24: 10.18, d7: 8.45, mcap: 291660.20, vol: 8574.22, bg: '#111111', fg: '#ffffff', glyph: 'ring', spark: [10,11,10,13,14,13,16,17,19,18,21] },
    { rank: 3, name: 'Bitcoin Cash', ticker: 'BCH', price: 241.26, h1: 0.11, h24: 1.39, d7: 3.12, mcap: 8755.63, vol: 107.63, bg: '#2563eb', fg: '#ffffff', glyph: 'B', spark: [13,12,14,13,15,14,16,15,16,17,17] },
    { rank: 4, name: 'Litecoin', ticker: 'LTC', price: 86.32, h1: -0.08, h24: 2.20, d7: 4.18, mcap: 6384.82, vol: 272.46, bg: '#ffffff', fg: '#000000', glyph: 'Ł', spark: [11,12,11,13,12,14,15,14,16,17,18] },
    { rank: 5, name: 'eXchange', ticker: 'EX', price: 0.00001135, h1: 1.43, h24: 216.20, d7: 184.50, mcap: 5064.47, vol: 14.73, bg: '#1d4ed8', fg: '#ffffff', glyph: 'X', spark: [5,6,5,7,9,11,14,16,20,21,23] },
    { rank: 6, name: '0x', ticker: 'ZRX', price: 0.71, h1: 0.89, h24: 140.10, d7: 92.40, mcap: 594.75, vol: 29.54, bg: '#ffffff', fg: '#000000', glyph: 'O', spark: [6,7,7,9,11,12,15,17,19,21,22] },
    { rank: 7, name: 'Aave', ticker: 'AAVE', price: 78.43, h1: 0.35, h24: 67.30, d7: 38.15, mcap: 962.91, vol: 29.05, bg: '#d97706', fg: '#ffffff', glyph: 'A', spark: [8,9,10,9,12,14,16,17,19,21,22] },
    { rank: 8, name: 'Compound', ticker: 'COMP', price: 50.87, h1: 0.22, h24: 39.08, d7: 22.80, mcap: 724.94, vol: 17.75, bg: '#7c3aed', fg: '#ffffff', glyph: 'C', spark: [9,10,9,11,13,14,15,16,18,19,21] }
  ];

  const CHART_SERIES = {
    '24H': [102,96,100,90,94,84,88,80,76,82,72,68,60,64,54,48,42,38],
    '7D':  [112,104,108,98,104,94,100,88,82,90,78,70,74,64,56,48,40,34],
    '1M':  [124,118,114,118,108,102,106,96,90,84,92,80,74,68,60,52,44,34],
    '1Y':  [132,126,122,116,110,114,104,98,92,96,84,76,70,64,58,48,40,34]
  };

  const BTC_SERIES = {
    '24H': [88,84,86,78,82,74,76,68,70,62,58,52,46,42],
    '7D':  [96,90,94,82,86,76,80,68,62,66,54,48,40,32],
    '30D': [106,100,96,102,90,84,88,76,70,64,58,50,42,32],
    '1Y':  [114,110,104,98,102,92,86,80,74,68,60,52,44,32]
  };

  let state = { currency: 'USD', search: '', sortKey: 'rank', sortDir: 'asc', tf: '7D', coinTf: '7D' };

  function badgeSvg(c) {
    if (c.glyph === 'ring') {
      return `<svg class="coin-badge" viewBox="0 0 34 34" aria-hidden="true">
        <circle cx="17" cy="17" r="16" fill="#090909" stroke="#242424" stroke-width="1"/>
        <circle cx="17" cy="17" r="8.5" fill="none" stroke="#ffffff" stroke-width="2.5"/>
      </svg>`;
    }
    return `<svg class="coin-badge" viewBox="0 0 34 34" aria-hidden="true">
      <circle cx="17" cy="17" r="17" fill="${c.bg}"/>
      <text x="17" y="22" text-anchor="middle" fill="${c.fg}" font-family="Inter, sans-serif" font-size="14" font-weight="700">${c.glyph}</text>
    </svg>`;
  }

  function formatPrice(val) {
    const cur = CURRENCY[state.currency];
    const v = val * cur.rate;
    if (v < 0.001) return cur.symbol + v.toFixed(6);
    if (v < 1) return cur.symbol + v.toFixed(2);
    return cur.symbol + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function formatMillions(val) {
    const cur = CURRENCY[state.currency];
    const v = val * cur.rate;
    return cur.symbol + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + 'M';
  }

  function formatPct(val) {
    const sign = val >= 0 ? '+' : '';
    return `<span class="pct ${val >= 0 ? 'up' : 'down'}">${sign}${val.toFixed(2)}%</span>`;
  }

  function sparklineSvg(points, isUp) {
    const color = isUp ? '#3fb950' : '#f8514f';
    const step = 88 / (points.length - 1);
    const coords = points.map((p, i) => `${(i * step).toFixed(1)},${(24 - p).toFixed(1)}`).join(' ');
    return `<svg class="sparkline-svg" viewBox="0 0 88 24" aria-hidden="true">
      <polyline fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" points="${coords}"/>
    </svg>`;
  }

  function renderLists() {
    document.getElementById('trendingList').innerHTML = COINS.slice(0, 4).map(c => `
      <div class="mini-row">
        <div class="coin-id">${badgeSvg(c)}<div class="coin-meta"><span class="coin-name">${c.name}</span><span class="coin-ticker">${c.ticker}</span></div></div>
        ${formatPct(c.h24)}
      </div>
    `).join('');

    document.getElementById('gainersList').innerHTML = COINS.slice(4, 8).map(c => `
      <div class="mini-row">
        <div class="coin-id">${badgeSvg(c)}<div class="coin-meta"><span class="coin-name">${c.name}</span><span class="coin-ticker">${c.ticker}</span></div></div>
        ${formatPct(c.h24)}
      </div>
    `).join('');
  }

  function renderTable() {
    const q = state.search.trim().toLowerCase();
    let list = COINS.filter(c => !q || c.name.toLowerCase().includes(q) || c.ticker.toLowerCase().includes(q));
    list.sort((a, b) => {
      const mul = state.sortDir === 'asc' ? 1 : -1;
      if (state.sortKey === 'name') return a.name.localeCompare(b.name) * mul;
      return (a[state.sortKey] - b[state.sortKey]) * mul;
    });

    const tbody = document.getElementById('coinTableBody');
    tbody.innerHTML = list.map(c => `
      <tr>
        <td class="rank-cell tabular">${c.rank}</td>
        <td><div class="coin-id">${badgeSvg(c)}<div class="coin-meta"><span class="coin-name">${c.name}</span><span class="coin-ticker">${c.ticker}</span></div></div></td>
        <td class="num tabular">${formatPrice(c.price)}</td>
        <td class="num tabular">${formatPct(c.h1)}</td>
        <td class="num tabular">${formatPct(c.h24)}</td>
        <td class="num tabular">${formatPct(c.d7)}</td>
        <td class="num tabular">${formatMillions(c.mcap)}</td>
        <td class="num tabular">${formatMillions(c.vol)}</td>
        <td class="num">${sparklineSvg(c.spark, c.d7 >= 0)}</td>
      </tr>
    `).join('');
  }

  function drawCapChart() {
    const pts = CHART_SERIES[state.tf];
    const step = 596 / (pts.length - 1);
    const lineD = pts.map((y, i) => `${i === 0 ? 'M' : 'L'} ${(i * step).toFixed(1)} ${y}`).join(' ');
    document.getElementById('capLine').setAttribute('d', lineD);
    document.getElementById('capArea').setAttribute('d', `${lineD} L 596 150 L 0 150 Z`);
    document.getElementById('capEndDot').setAttribute('cy', String(pts[pts.length - 1]));
  }

  function drawBtcChart() {
    const pts = BTC_SERIES[state.coinTf];
    const step = 500 / (pts.length - 1);
    const lineD = pts.map((y, i) => `${i === 0 ? 'M' : 'L'} ${(i * step).toFixed(1)} ${y}`).join(' ');
    document.getElementById('btcLine').setAttribute('d', lineD);
    document.getElementById('btcArea').setAttribute('d', `${lineD} L 500 130 L 0 130 Z`);
  }

  // Events
  document.getElementById('searchInput').addEventListener('input', (e) => {
    state.search = e.target.value;
    renderTable();
  });

  document.querySelectorAll('.currency-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.currency-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.currency = btn.dataset.currency;
      const cur = CURRENCY[state.currency];
      document.getElementById('chartTitle').textContent = `Market Cap (${state.currency})`;
      document.getElementById('marketCapValue').textContent = cur.capLabel;
      document.getElementById('globalVol').textContent = cur.volLabel;
      renderTable();
    });
  });

  document.querySelectorAll('.tf-btn[data-tf]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tf-btn[data-tf]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.tf = btn.dataset.tf;
      drawCapChart();
    });
  });

  document.querySelectorAll('.coin-tf-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.coin-tf-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.coinTf = btn.dataset.cointf;
      drawBtcChart();
    });
  });

  document.querySelectorAll('.sort-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.sort;
      if (state.sortKey === key) {
        state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortKey = key;
        state.sortDir = key === 'rank' || key === 'name' ? 'asc' : 'desc';
      }
      document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderTable();
    });
  });

  document.querySelectorAll('.chain-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.chain-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const chain = btn.dataset.chain;
      document.querySelectorAll('.nft-card').forEach(card => {
        card.style.display = (chain === 'All' || card.dataset.chain === chain) ? '' : 'none';
      });
    });
  });

  document.querySelectorAll('.nft-sim-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const added = btn.classList.toggle('added');
      btn.textContent = added ? 'Added to Portfolio ✓' : 'Simulate Buy';
    });
  });

  // Init
  renderLists();
  renderTable();
  drawCapChart();
  drawBtcChart();
}
