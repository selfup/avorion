import { app } from 'hyperapp';
import view from './components/App';
import goodsData from './../goods';
import { buildStations, filterStations } from './stations';

const findAlikes = searchTerm => {
  const match = good => term => good.Name.toLowerCase().includes(term);
  return good => match(good)(searchTerm);
};

const stationsData = buildStations(goodsData);

const selectionFromHash = () => {
  const goodMatch = window.location.hash.match(/^#good\/(.+)$/);
  if (goodMatch) {
    const name = decodeURIComponent(goodMatch[1]).toLowerCase();
    return {
      selectedGood:
        goodsData.find(g => g.Name.toLowerCase() === name) || null,
      selectedStation: null,
    };
  }
  const stationMatch = window.location.hash.match(/^#station\/(.+)$/);
  if (stationMatch) {
    const name = decodeURIComponent(stationMatch[1]).toLowerCase();
    return {
      selectedGood: null,
      selectedStation:
        stationsData.find(s => s.name.toLowerCase() === name) || null,
    };
  }
  return { selectedGood: null, selectedStation: null };
};

const pushCurrent = (history, selectedGood, selectedStation) => {
  if (selectedGood) return history.concat({ type: 'good', item: selectedGood });
  if (selectedStation)
    return history.concat({ type: 'station', item: selectedStation });
  return history;
};

const initialSelection = selectionFromHash();

const state = {
  goods: goodsData,
  results: goodsData.map(e => e),
  stations: stationsData,
  stationResults: stationsData,
  goodSearch: !initialSelection.selectedStation,
  goodQuery: '',
  stationQuery: '',
  history: [],
  ...initialSelection,
};

const actions = {
  searchGoods: ({ target }) => ({ goods }) => {
    const goodQuery = target.value;
    const searchTerm = goodQuery.trim().toLowerCase();
    const results = goods.filter(findAlikes(searchTerm));

    return { goodQuery, results };
  },
  searchStations: ({ target }) => ({ stations }) => {
    const stationQuery = target.value;
    const stationResults = filterStations(stations, stationQuery);

    return { stationQuery, stationResults };
  },
  bitFlip() {
    return ({ goodSearch, goods, stations }) => ({
      goodSearch: !goodSearch,
      goodQuery: '',
      stationQuery: '',
      results: goods.map(e => e),
      stationResults: stations,
    });
  },
  selectGood: good => ({ selectedGood, selectedStation, history }) => {
    const nextHistory = pushCurrent(history, selectedGood, selectedStation);
    window.history.pushState(null, '', `#good/${encodeURIComponent(good.Name)}`);
    window.scrollTo(0, 0);
    return {
      selectedGood: good,
      selectedStation: null,
      history: nextHistory,
    };
  },
  selectStation: station => ({ selectedGood, selectedStation, history }) => {
    const nextHistory = pushCurrent(history, selectedGood, selectedStation);
    window.history.pushState(
      null,
      '',
      `#station/${encodeURIComponent(station.name)}`,
    );
    window.scrollTo(0, 0);
    return {
      selectedGood: null,
      selectedStation: station,
      history: nextHistory,
    };
  },
  goBack: () => ({ history }) => {
    if (history.length === 0) {
      return { selectedGood: null, selectedStation: null, history: [] };
    }
    const prev = history[history.length - 1];
    const nextHistory = history.slice(0, -1);
    const hash =
      prev.type === 'good'
        ? `#good/${encodeURIComponent(prev.item.Name)}`
        : `#station/${encodeURIComponent(prev.item.name)}`;
    window.history.replaceState(null, '', hash);
    window.scrollTo(0, 0);
    return prev.type === 'good'
      ? { selectedGood: prev.item, selectedStation: null, history: nextHistory }
      : { selectedGood: null, selectedStation: prev.item, history: nextHistory };
  },
  clearSelection: goodSearch => () => {
    if (window.location.hash) {
      window.history.pushState(
        null,
        '',
        window.location.pathname + window.location.search,
      );
    }
    window.scrollTo(0, 0);
    return {
      selectedGood: null,
      selectedStation: null,
      history: [],
      goodSearch,
    };
  },
  syncSelection: selection => ({ selectedGood, selectedStation, history }) => {
    if (
      selection.selectedGood === selectedGood &&
      selection.selectedStation === selectedStation
    ) {
      return null;
    }
    const prev = history.length > 0 ? history[history.length - 1] : null;
    const matchesPrev =
      prev &&
      ((prev.type === 'good' && selection.selectedGood === prev.item) ||
        (prev.type === 'station' && selection.selectedStation === prev.item));
    return {
      ...selection,
      history: matchesPrev ? history.slice(0, -1) : [],
    };
  },
};

const main = app(state, actions, view, document.body);

const syncFromUrl = () => main.syncSelection(selectionFromHash());
window.addEventListener('popstate', syncFromUrl);
window.addEventListener('hashchange', syncFromUrl);

if (module.hot) {
  module.hot.dispose(() => {
    window.removeEventListener('popstate', syncFromUrl);
    window.removeEventListener('hashchange', syncFromUrl);
    document.body.innerHTML = '';
  });
  module.hot.accept();
}
