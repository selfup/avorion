import { h } from 'hyperapp';
import Station from './Station';

export default ({
  good,
  sellers,
  buyers,
  backLabel,
  onBack,
  onAll,
  onSelectStation,
}) => {
  const legal = good['Illegal?'] === 'no' ? 'LEGAL' : 'ILLEGAL';
  const dangerous =
    good['Dangerous?'] === 'no' ? 'SAFE' : 'NOT SAFE - DANGEROUS';

  return (
    <div class="detail">
      <nav class="detail-nav">
        <button type="button" class="back-link" onclick={onBack}>
          ← {backLabel || 'Back to Goods'}
        </button>
        {onAll && (
          <button type="button" class="back-link" onclick={onAll}>
            All Goods
          </button>
        )}
      </nav>

      <header class="detail-header">
        <div class="detail-title-row">
          <h1>{good.Name}</h1>
          <div class="detail-badges">
            <span class={legal === 'LEGAL' ? 'badge bad' : 'badge good'}>
              {legal}
            </span>
            <span class={dangerous === 'SAFE' ? 'badge bad' : 'badge good'}>
              {dangerous}
            </span>
          </div>
        </div>
        <div class="detail-meta">
          <span>Volume: {good.Volume}</span>
          <span>Avg Price: {good['Avg. Price']}</span>
        </div>
      </header>

      <section class="detail-group">
        <h2 class="section-title">Sold By ({sellers.length})</h2>
        {sellers.length > 0 ? (
          <div class="card-grid">
            {sellers.map(station => Station(station, onSelectStation))}
          </div>
        ) : (
          <p class="empty">No stations sell this good.</p>
        )}
      </section>

      <section class="detail-group">
        <h2 class="section-title">Bought By ({buyers.length})</h2>
        {buyers.length > 0 ? (
          <div class="card-grid">
            {buyers.map(station => Station(station, onSelectStation))}
          </div>
        ) : (
          <p class="empty">No stations buy this good.</p>
        )}
      </section>
    </div>
  );
};
