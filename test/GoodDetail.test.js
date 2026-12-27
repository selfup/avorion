import { expect } from 'chai';
import GoodDetail from '../src/components/GoodDetail';
import { findChild, findChildren } from './helpers';

const good = {
  Name: 'Acid',
  Volume: '1',
  'Avg. Price': '402',
  'Illegal?': 'no',
  'Dangerous?': 'no',
};

const illegalGood = {
  Name: 'Slave',
  Volume: '1',
  'Avg. Price': '15000',
  'Illegal?': 'yes',
  'Dangerous?': 'yes',
};

const sellers = [{ name: 'Chemical Factory', sells: ['Acid'], buys: ['Water'] }];
const buyers = [
  { name: 'Ore Mine', sells: ['Ore'], buys: ['Acid'] },
  { name: 'Paint Manufacturer', sells: ['Paint'], buys: ['Acid'] },
];

describe('GoodDetail', () => {
  it('renders the good header, badges, back button, and station cards for sellers and buyers', () => {
    const onBack = () => {};
    const vnode = GoodDetail({ good, sellers, buyers, onBack });

    const nav = findChild(vnode, 'nav');
    const backButton = findChild(nav, 'button');
    expect(backButton.props.onclick).to.equal(onBack);
    expect(backButton.children).to.deep.equal(['← ', 'Back to Goods']);
    expect(findChildren(nav, 'button')).to.have.length(1);

    const header = findChild(vnode, 'header');
    const titleRow = findChild(header, 'div');
    expect(findChild(titleRow, 'h1').children).to.deep.equal(['Acid']);
    const badges = findChildren(findChild(titleRow, 'div'), 'span');
    expect(badges.map(b => b.children[0])).to.deep.equal(['LEGAL', 'SAFE']);
    expect(badges.map(b => b.props.class)).to.deep.equal([
      'badge bad',
      'badge bad',
    ]);

    const groups = findChildren(vnode, 'section');
    expect(groups).to.have.length(2);
    expect(findChild(groups[0], 'h2').children).to.deep.equal([
      'Sold By (',
      '1',
      ')',
    ]);
    expect(findChildren(findChild(groups[0], 'div'), 'article')).to.have.length(
      1,
    );
    expect(findChild(groups[1], 'h2').children).to.deep.equal([
      'Bought By (',
      '2',
      ')',
    ]);
    expect(findChildren(findChild(groups[1], 'div'), 'article')).to.have.length(
      2,
    );
  });

  it('renders illegal/dangerous badges and empty messages when no stations trade the good', () => {
    const vnode = GoodDetail({
      good: illegalGood,
      sellers: [],
      buyers: [],
      onBack: () => {},
    });

    const header = findChild(vnode, 'header');
    const titleRow = findChild(header, 'div');
    const badges = findChildren(findChild(titleRow, 'div'), 'span');
    expect(badges.map(b => b.children[0])).to.deep.equal([
      'ILLEGAL',
      'NOT SAFE - DANGEROUS',
    ]);
    expect(badges.map(b => b.props.class)).to.deep.equal([
      'badge good',
      'badge good',
    ]);

    const groups = findChildren(vnode, 'section');
    expect(findChild(groups[0], 'p').children).to.deep.equal([
      'No stations sell this good.',
    ]);
    expect(findChild(groups[1], 'p').children).to.deep.equal([
      'No stations buy this good.',
    ]);
  });
});
