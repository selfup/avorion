import { expect } from 'chai';
import App from '../src/components/App';
import { findChild, findChildren } from './helpers';

const makeActions = () => {
  const calls = [];
  return {
    calls,
    searchGoods: () => {},
    searchStations: () => {},
    bitFlip: () => {},
    selectGood: good => calls.push(['selectGood', good]),
    selectStation: station => calls.push(['selectStation', station]),
    goBack: () => calls.push(['goBack']),
    clearSelection: goodSearch => calls.push(['clearSelection', goodSearch]),
  };
};

const sampleGoods = [
  {
    Name: 'Acid',
    Volume: '1',
    'Avg. Price': '402',
    'Sold By': 'Chemical Factory',
    'Bought By': 'Coal Mine',
    'Illegal?': 'no',
    'Dangerous?': 'no',
  },
  {
    Name: 'Coal',
    Volume: '2',
    'Avg. Price': '200',
    'Sold By': 'Coal Mine',
    'Bought By': '',
    'Illegal?': 'no',
    'Dangerous?': 'no',
  },
];

const sampleStations = [
  { name: 'Chemical Factory', sells: ['Acid'], buys: ['Coal'] },
  { name: 'Coal Mine', sells: ['Coal'], buys: ['Acid'] },
];

const goodsState = {
  goodSearch: true,
  goods: sampleGoods,
  results: sampleGoods,
  stations: sampleStations,
  stationResults: [],
  selectedGood: null,
  selectedStation: null,
  history: [],
};

const stationsState = {
  goodSearch: false,
  goods: sampleGoods,
  results: [],
  stations: sampleStations,
  stationResults: sampleStations,
  selectedGood: null,
  selectedStation: null,
  history: [],
};

describe('App', () => {
  it('defaults to goods mode and renders a Good card per result', () => {
    const actions = makeActions();
    const vnode = App(goodsState, actions);

    expect(findChild(vnode, 'h3').children).to.deep.equal(['Filter ', 'Goods']);
    expect(findChild(vnode, 'button').children).to.deep.equal([
      'Switch to Station Search by name',
    ]);
    const section = findChild(vnode, 'section');
    expect(findChildren(section, 'article')).to.have.length(2);
  });

  it('wires the search input to searchGoods in goods mode', () => {
    const actions = makeActions();
    const vnode = App(goodsState, actions);

    expect(findChild(vnode, 'input').props.onkeyup).to.equal(
      actions.searchGoods,
    );
  });

  it('renders stations mode with a Station card per matching station and searchStations input', () => {
    const actions = makeActions();
    const vnode = App(stationsState, actions);

    expect(findChild(vnode, 'h3').children).to.deep.equal([
      'Filter ',
      'Stations',
    ]);
    expect(findChild(vnode, 'button').children).to.deep.equal([
      'Switch to Good Search by name',
    ]);
    expect(findChild(vnode, 'input').props.onkeyup).to.equal(
      actions.searchStations,
    );
    const section = findChild(vnode, 'section');
    const cards = findChildren(section, 'article');
    expect(cards).to.have.length(2);
    expect(cards.map(c => c.props.class)).to.deep.equal([
      'card station-card',
      'card station-card',
    ]);
    expect(cards.map(c => findChild(c, 'h1').children[0])).to.deep.equal([
      'Chemical Factory',
      'Coal Mine',
    ]);
    cards[0].props.onclick();
    expect(actions.calls).to.deep.equal([['selectStation', sampleStations[0]]]);
  });

  it('wires the toggle button to bitFlip', () => {
    const actions = makeActions();
    const vnode = App(goodsState, actions);

    expect(findChild(vnode, 'button').props.onclick).to.equal(actions.bitFlip);
  });

  it('auto-focuses the search input when created in either mode', () => {
    const actions = makeActions();
    for (const state of [goodsState, stationsState]) {
      const input = findChild(App(state, actions), 'input');
      let focused = false;
      input.props.oncreate({
        focus: () => {
          focused = true;
        },
      });
      expect(focused).to.equal(true);
    }
  });

  it('renders GoodDetail with clickable station cards and back button returning to goods', () => {
    const actions = makeActions();
    const vnode = App({ ...goodsState, selectedGood: sampleGoods[0] }, actions);

    expect(vnode.props.class).to.equal('counter detail-view');
    const detail = findChild(vnode, 'div');
    expect(detail.props.class).to.equal('detail');

    const navButtons = findChildren(findChild(detail, 'nav'), 'button');
    expect(navButtons).to.have.length(1);
    expect(navButtons[0].children).to.deep.equal(['← ', 'Back to Goods']);
    navButtons[0].props.onclick();
    expect(actions.calls).to.deep.equal([['clearSelection', true]]);

    const groups = findChildren(detail, 'section');
    const sellerCards = findChildren(findChild(groups[0], 'div'), 'article');
    expect(sellerCards).to.have.length(1);
    sellerCards[0].props.onclick();
    expect(actions.calls[1]).to.deep.equal([
      'selectStation',
      sampleStations[0],
    ]);
  });

  it('renders StationDetail with clickable good cards and back button returning to stations', () => {
    const actions = makeActions();
    const vnode = App(
      { ...stationsState, selectedStation: sampleStations[0] },
      actions,
    );

    expect(vnode.props.class).to.equal('counter detail-view');
    const detail = findChild(vnode, 'div');
    expect(detail.props.class).to.equal('detail');

    const navButtons = findChildren(findChild(detail, 'nav'), 'button');
    expect(navButtons).to.have.length(1);
    expect(navButtons[0].children).to.deep.equal(['← ', 'Back to Stations']);
    navButtons[0].props.onclick();
    expect(actions.calls).to.deep.equal([['clearSelection', false]]);

    const groups = findChildren(detail, 'section');
    const sellCards = findChildren(findChild(groups[0], 'div'), 'article');
    expect(sellCards).to.have.length(1);
    sellCards[0].props.onclick();
    expect(actions.calls[1]).to.deep.equal(['selectGood', sampleGoods[0]]);
  });

  it('shows Back to previous station and All Goods when navigating from a station into a good', () => {
    const actions = makeActions();
    const vnode = App(
      {
        ...stationsState,
        selectedGood: sampleGoods[0],
        history: [{ type: 'station', item: sampleStations[0] }],
      },
      actions,
    );

    const detail = findChild(vnode, 'div');
    const navButtons = findChildren(findChild(detail, 'nav'), 'button');
    expect(navButtons).to.have.length(2);
    expect(navButtons[0].children).to.deep.equal([
      '← ',
      'Back to Chemical Factory',
    ]);
    expect(navButtons[1].children).to.deep.equal(['All Goods']);

    navButtons[0].props.onclick();
    navButtons[1].props.onclick();
    expect(actions.calls).to.deep.equal([
      ['goBack'],
      ['clearSelection', true],
    ]);
  });

  it('shows Back to previous good and All Stations when navigating from a good into a station', () => {
    const actions = makeActions();
    const vnode = App(
      {
        ...goodsState,
        selectedStation: sampleStations[0],
        history: [{ type: 'good', item: sampleGoods[0] }],
      },
      actions,
    );

    const detail = findChild(vnode, 'div');
    const navButtons = findChildren(findChild(detail, 'nav'), 'button');
    expect(navButtons).to.have.length(2);
    expect(navButtons[0].children).to.deep.equal(['← ', 'Back to Acid']);
    expect(navButtons[1].children).to.deep.equal(['All Stations']);

    navButtons[0].props.onclick();
    navButtons[1].props.onclick();
    expect(actions.calls).to.deep.equal([
      ['goBack'],
      ['clearSelection', false],
    ]);
  });

  it('handles missing stations or goods arrays in detail views', () => {
    const actions = makeActions();
    expect(
      App(
        {
          ...goodsState,
          stations: undefined,
          history: undefined,
          selectedGood: sampleGoods[0],
        },
        actions,
      ).props.class,
    ).to.equal('counter detail-view');
    expect(
      App(
        {
          ...stationsState,
          goods: undefined,
          history: undefined,
          selectedStation: sampleStations[0],
        },
        actions,
      ).props.class,
    ).to.equal('counter detail-view');
  });
});
