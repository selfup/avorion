import { h } from 'hyperapp';

export default (station, onSelect) => {
  const { name, sells, buys } = station;
  const sellItems = sells.map(item => <li>{item}</li>);
  const buyItems = buys.map(item => <li>{item}</li>);

  const select = () => typeof onSelect === 'function' && onSelect(station);
  const onKeyDown = e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      select();
    }
  };

  return (
    <article
      class="card station-card"
      role="button"
      tabindex="0"
      onclick={select}
      onkeydown={onKeyDown}
    >
      <h1>{name}</h1>
      <h4>Sells</h4>
      {sellItems.length > 0 ? <ul>{sellItems}</ul> : <p class="empty">N/A</p>}

      <h4>Buys</h4>
      {buyItems.length > 0 ? <ul>{buyItems}</ul> : <p class="empty">N/A</p>}
    </article>
  );
};
