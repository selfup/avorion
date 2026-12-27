import { expect } from 'chai';
import {
  buildStations,
  filterStations,
  goodsForStation,
  stationsForGood,
} from '../src/stations';

const sampleGoods = [
  {
    Name: 'Acid',
    'Sold By': 'Chemical Factory',
    'Bought By': 'Ore Mine, Paint Manufacturer',
  },
  {
    Name: 'Water',
    'Sold By': 'Ice Mine, Water Collector',
    'Bought By': 'Chemical Factory',
  },
  {
    Name: 'Ore',
    'Sold By': 'Ore Mine',
    'Bought By': '',
  },
];

describe('stations', () => {
  describe('buildStations', () => {
    it('builds sorted unique station records with sorted sells and buys', () => {
      const stations = buildStations(sampleGoods);

      expect(stations).to.deep.equal([
        { name: 'Chemical Factory', sells: ['Acid'], buys: ['Water'] },
        { name: 'Ice Mine', sells: ['Water'], buys: [] },
        { name: 'Ore Mine', sells: ['Ore'], buys: ['Acid'] },
        { name: 'Paint Manufacturer', sells: [], buys: ['Acid'] },
        { name: 'Water Collector', sells: ['Water'], buys: [] },
      ]);
    });

    it('deduplicates repeated goods and ignores missing trader fields', () => {
      const stations = buildStations([
        { Name: 'Coal', 'Sold By': 'Coal Mine, Coal Mine' },
        { Name: 'Coal', 'Sold By': 'Coal Mine', 'Bought By': undefined },
        { Name: 'Slave', 'Sold By': undefined, 'Bought By': 'Smuggler Hideout' },
      ]);

      expect(stations).to.deep.equal([
        { name: 'Coal Mine', sells: ['Coal'], buys: [] },
        { name: 'Smuggler Hideout', sells: [], buys: ['Slave'] },
      ]);
    });
  });

  describe('filterStations', () => {
    const stations = buildStations(sampleGoods);

    it('returns all stations when query is empty or whitespace', () => {
      expect(filterStations(stations, '')).to.equal(stations);
      expect(filterStations(stations, '   ')).to.equal(stations);
      expect(filterStations(stations, undefined)).to.equal(stations);
    });

    it('returns all stations matching a partial name (case-insensitive)', () => {
      expect(
        filterStations(stations, 'MINE').map(s => s.name),
      ).to.deep.equal(['Ice Mine', 'Ore Mine']);
    });

    it('matches multi-word fuzzy queries across tokens', () => {
      expect(
        filterStations(stations, 'chem fact').map(s => s.name),
      ).to.deep.equal(['Chemical Factory']);
    });

    it('returns an empty list when no station matches', () => {
      expect(filterStations(stations, 'shipyard')).to.deep.equal([]);
    });
  });

  describe('stationsForGood', () => {
    const stations = buildStations(sampleGoods);

    it('resolves seller and buyer station records for a good', () => {
      const { sellers, buyers } = stationsForGood(sampleGoods[0], stations);

      expect(sellers.map(s => s.name)).to.deep.equal(['Chemical Factory']);
      expect(buyers.map(s => s.name)).to.deep.equal([
        'Ore Mine',
        'Paint Manufacturer',
      ]);
    });

    it('deduplicates repeated names and ignores empty or unknown stations', () => {
      const { sellers, buyers } = stationsForGood(
        {
          Name: 'Test',
          'Sold By': 'Ore Mine, Ore Mine, Unknown Station',
          'Bought By': '',
        },
        stations,
      );

      expect(sellers.map(s => s.name)).to.deep.equal(['Ore Mine']);
      expect(buyers).to.deep.equal([]);
    });
  });

  describe('goodsForStation', () => {
    it('resolves sells and buys good records for a station', () => {
      const { sells, buys } = goodsForStation(
        { name: 'Chemical Factory', sells: ['Acid'], buys: ['Water'] },
        sampleGoods,
      );

      expect(sells.map(g => g.Name)).to.deep.equal(['Acid']);
      expect(buys.map(g => g.Name)).to.deep.equal(['Water']);
    });

    it('ignores missing lists or unknown goods', () => {
      const { sells, buys } = goodsForStation(
        { name: 'Test', sells: ['Acid', 'Unknown'], buys: undefined },
        sampleGoods,
      );

      expect(sells.map(g => g.Name)).to.deep.equal(['Acid']);
      expect(buys).to.deep.equal([]);
    });
  });
});
