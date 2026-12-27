import { h } from 'hyperapp';
import Good from './Good';
import Station from './Station';

const resultsLoader = Comp => (results, data) =>
  results.map(result => Comp(result, data));

const goodInput = handler => (
  <input
    type="text"
    onkeyup={handler}
    placeholder="Search goods by name..."
    aria-label="Filter goods by name"
    autocomplete="off"
    spellcheck="false"
  />
);

const stationInput = handler => (
  <input
    type="text"
    onkeyup={handler}
    placeholder="Search stations by name..."
    aria-label="Filter stations by name"
    autocomplete="off"
    spellcheck="false"
  />
);

export default (
  { goodSearch, results, sells, buys, name },
  { searchGoods, searchStations, bitFlip },
) => (
  <div class="counter">
    <h3>Filter {goodSearch ? 'Goods' : 'Stations'}</h3>

    <button type="button" onclick={bitFlip}>
      {goodSearch
        ? 'Switch to Station Search by name'
        : 'Switch to Good Search by name'}
    </button>

    {goodSearch ? goodInput(searchGoods) : stationInput(searchStations)}

    <section>
      {goodSearch
        ? resultsLoader(Good)(results, null)
        : resultsLoader(Station)([null], { name, sells, buys })}
    </section>
  </div>
);
