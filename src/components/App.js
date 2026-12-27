import { h } from 'hyperapp';
import Good from './Good';
import GoodDetail from './GoodDetail';
import Station from './Station';
import StationDetail from './StationDetail';
import { goodsForStation, stationsForGood } from '../stations';

const focusInput = el => el.focus();

const goodInput = (handler, value) => (
  <input
    key="good-search"
    type="text"
    value={value || ''}
    oncreate={focusInput}
    onkeyup={handler}
    placeholder="Search goods by name..."
    aria-label="Filter goods by name"
    autocomplete="off"
    spellcheck="false"
  />
);

const stationInput = (handler, value) => (
  <input
    key="station-search"
    type="text"
    value={value || ''}
    oncreate={focusInput}
    onkeyup={handler}
    placeholder="Search stations by name..."
    aria-label="Filter stations by name"
    autocomplete="off"
    spellcheck="false"
  />
);

const previousLabel = entry =>
  `Back to ${entry.type === 'good' ? entry.item.Name : entry.item.name}`;

export default (
  {
    goodSearch,
    goods,
    results,
    stations,
    stationResults,
    selectedGood,
    selectedStation,
    history,
    goodQuery,
    stationQuery,
  },
  {
    searchGoods,
    searchStations,
    bitFlip,
    selectGood,
    selectStation,
    goBack,
    clearSelection,
  },
) => {
  const prev =
    history && history.length > 0 ? history[history.length - 1] : null;

  if (selectedGood) {
    const { sellers, buyers } = stationsForGood(selectedGood, stations || []);
    return (
      <div class="counter detail-view">
        {GoodDetail({
          good: selectedGood,
          sellers,
          buyers,
          backLabel: prev ? previousLabel(prev) : 'Back to Goods',
          onBack: () => (prev ? goBack() : clearSelection(true)),
          onAll: prev ? () => clearSelection(true) : null,
          onSelectStation: selectStation,
        })}
      </div>
    );
  }

  if (selectedStation) {
    const { sells, buys } = goodsForStation(selectedStation, goods || []);
    return (
      <div class="counter detail-view">
        {StationDetail({
          station: selectedStation,
          sells,
          buys,
          backLabel: prev ? previousLabel(prev) : 'Back to Stations',
          onBack: () => (prev ? goBack() : clearSelection(false)),
          onAll: prev ? () => clearSelection(false) : null,
          onSelectGood: selectGood,
        })}
      </div>
    );
  }

  return (
    <div class="counter">
      <h3>Filter {goodSearch ? 'Goods' : 'Stations'}</h3>

      <button type="button" onclick={bitFlip}>
        {goodSearch
          ? 'Switch to Station Search by name'
          : 'Switch to Good Search by name'}
      </button>

      {goodSearch
        ? goodInput(searchGoods, goodQuery)
        : stationInput(searchStations, stationQuery)}

      <section>
        {goodSearch
          ? results.map(good => Good(good, selectGood))
          : stationResults.map(station => Station(station, selectStation))}
      </section>
    </div>
  );
};
