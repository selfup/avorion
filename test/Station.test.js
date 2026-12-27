import { expect } from 'chai';
import Station from '../src/components/Station';
import { findChild, findChildren } from './helpers';

const station = overrides => ({
  name: 'Chemical Factory',
  sells: ['Acid'],
  buys: ['Fabric'],
  ...overrides,
});

describe('Station', () => {
  it('renders a station card with the station name', () => {
    const vnode = Station(station());

    expect(vnode.name).to.equal('article');
    expect(vnode.props.class).to.equal('card station-card');
    expect(findChild(vnode, 'h1').children).to.deep.equal(['Chemical Factory']);
  });

  it('renders sells and buys as lists', () => {
    const vnode = Station(station({ sells: ['Acid', 'Water'] }));
    const lists = findChildren(vnode, 'ul');

    expect(lists).to.have.length(2);
    expect(lists[0].children.map(li => li.children[0])).to.deep.equal([
      'Acid',
      'Water',
    ]);
    expect(lists[1].children.map(li => li.children[0])).to.deep.equal([
      'Fabric',
    ]);
  });

  it('shows N/A when there are no sells', () => {
    const vnode = Station(station({ sells: [] }));

    expect(findChildren(vnode, 'ul')).to.have.length(1);
    expect(findChild(vnode, 'p').children).to.deep.equal(['N/A']);
  });

  it('shows N/A when there are no buys', () => {
    const vnode = Station(station({ buys: [] }));

    expect(findChildren(vnode, 'ul')).to.have.length(1);
    expect(findChild(vnode, 'p').children).to.deep.equal(['N/A']);
  });

  it('invokes onSelect when clicked or activated via Enter/Space', () => {
    const target = station();
    const selected = [];
    const vnode = Station(target, s => selected.push(s));

    vnode.props.onclick();
    expect(selected).to.deep.equal([target]);

    let prevented = 0;
    vnode.props.onkeydown({
      key: 'Enter',
      preventDefault: () => {
        prevented += 1;
      },
    });
    vnode.props.onkeydown({
      key: ' ',
      preventDefault: () => {
        prevented += 1;
      },
    });
    vnode.props.onkeydown({
      key: 'Escape',
      preventDefault: () => {
        prevented += 1;
      },
    });

    expect(prevented).to.equal(2);
    expect(selected).to.have.length(3);
  });

  it('ignores click safely when onSelect is omitted or not a function', () => {
    expect(() => Station(station()).props.onclick()).to.not.throw();
    expect(() => Station(station(), 1).props.onclick()).to.not.throw();
  });
});
