import { expect } from 'chai';
import StationDetail from '../src/components/StationDetail';
import { findChild, findChildren } from './helpers';

const station = {
  name: 'Chemical Factory',
  sells: ['Acid'],
  buys: ['Water', 'Coal'],
};

const sells = [
  {
    Name: 'Acid',
    Volume: '1',
    'Avg. Price': '402',
    'Sold By': 'Chemical Factory',
    'Bought By': 'Ore Mine',
    'Illegal?': 'no',
    'Dangerous?': 'no',
  },
];

const buys = [
  {
    Name: 'Water',
    Volume: '1',
    'Avg. Price': '20',
    'Sold By': 'Ice Mine',
    'Bought By': 'Chemical Factory',
    'Illegal?': 'no',
    'Dangerous?': 'no',
  },
  {
    Name: 'Coal',
    Volume: '2',
    'Avg. Price': '200',
    'Sold By': 'Coal Mine',
    'Bought By': 'Chemical Factory',
    'Illegal?': 'no',
    'Dangerous?': 'no',
  },
];

describe('StationDetail', () => {
  it('renders the station header, back button, and good cards for sells and buys', () => {
    const onBack = () => {};
    const selected = [];
    const vnode = StationDetail({
      station,
      sells,
      buys,
      onBack,
      onSelectGood: good => selected.push(good),
    });

    const nav = findChild(vnode, 'nav');
    const backButton = findChild(nav, 'button');
    expect(backButton.props.onclick).to.equal(onBack);
    expect(backButton.children).to.deep.equal(['← ', 'Back to Stations']);
    expect(findChildren(nav, 'button')).to.have.length(1);

    const header = findChild(vnode, 'header');
    const titleRow = findChild(header, 'div');
    expect(findChild(titleRow, 'h1').children).to.deep.equal([
      'Chemical Factory',
    ]);

    const groups = findChildren(vnode, 'section');
    expect(groups).to.have.length(2);
    expect(findChild(groups[0], 'h2').children).to.deep.equal([
      'Sells (',
      '1',
      ')',
    ]);
    const sellCards = findChildren(findChild(groups[0], 'div'), 'article');
    expect(sellCards).to.have.length(1);
    sellCards[0].props.onclick();
    expect(selected).to.deep.equal([sells[0]]);

    expect(findChild(groups[1], 'h2').children).to.deep.equal([
      'Buys (',
      '2',
      ')',
    ]);
    expect(findChildren(findChild(groups[1], 'div'), 'article')).to.have.length(
      2,
    );
  });

  it('renders empty messages when a station has no sells or buys', () => {
    const vnode = StationDetail({
      station: { name: 'Empty Station', sells: [], buys: [] },
      sells: [],
      buys: [],
      onBack: () => {},
      onSelectGood: () => {},
    });

    const groups = findChildren(vnode, 'section');
    expect(findChild(groups[0], 'p').children).to.deep.equal([
      'This station does not sell any goods.',
    ]);
    expect(findChild(groups[1], 'p').children).to.deep.equal([
      'This station does not buy any goods.',
    ]);
  });
});
