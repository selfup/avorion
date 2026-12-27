import { h } from 'hyperapp';
import Good from './Good';

export default ({
  station,
  sells,
  buys,
  backLabel,
  onBack,
  onAll,
  onSelectGood,
}) => (
  <div class="detail">
    <nav class="detail-nav">
      <button type="button" class="back-link" onclick={onBack}>
        ← {backLabel || 'Back to Stations'}
      </button>
      {onAll && (
        <button type="button" class="back-link" onclick={onAll}>
          All Stations
        </button>
      )}
    </nav>

    <header class="detail-header">
      <div class="detail-title-row">
        <h1>{station.name}</h1>
      </div>
      <div class="detail-meta">
        <span>Sells: {sells.length}</span>
        <span>Buys: {buys.length}</span>
      </div>
    </header>

    <section class="detail-group">
      <h2 class="section-title">Sells ({sells.length})</h2>
      {sells.length > 0 ? (
        <div class="card-grid">
          {sells.map(good => Good(good, onSelectGood))}
        </div>
      ) : (
        <p class="empty">This station does not sell any goods.</p>
      )}
    </section>

    <section class="detail-group">
      <h2 class="section-title">Buys ({buys.length})</h2>
      {buys.length > 0 ? (
        <div class="card-grid">
          {buys.map(good => Good(good, onSelectGood))}
        </div>
      ) : (
        <p class="empty">This station does not buy any goods.</p>
      )}
    </section>
  </div>
);
