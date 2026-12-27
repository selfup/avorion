export const buildStations = goods => {
  const byName = new Map();

  const record = (rawName, field, goodName) => {
    const name = rawName.trim();
    if (!name) return;
    if (!byName.has(name)) {
      byName.set(name, { name, sells: new Set(), buys: new Set() });
    }
    byName.get(name)[field].add(goodName);
  };

  goods.forEach(good => {
    (good['Sold By'] || '')
      .split(',')
      .forEach(station => record(station, 'sells', good.Name));
    (good['Bought By'] || '')
      .split(',')
      .forEach(station => record(station, 'buys', good.Name));
  });

  const byAlpha = (a, b) => a.localeCompare(b);

  return Array.from(byName.values())
    .map(({ name, sells, buys }) => ({
      name,
      sells: Array.from(sells).sort(byAlpha),
      buys: Array.from(buys).sort(byAlpha),
    }))
    .sort((a, b) => byAlpha(a.name, b.name));
};

export const filterStations = (stations, query) => {
  const tokens = (query || '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  if (tokens.length === 0) return stations;

  return stations.filter(station => {
    const lower = station.name.toLowerCase();
    return tokens.every(token => lower.includes(token));
  });
};

export const stationsForGood = (good, stations) => {
  const byName = new Map(stations.map(s => [s.name, s]));
  const lookup = list => {
    const seen = new Set();
    return (list || '')
      .split(',')
      .map(s => s.trim())
      .filter(name => name && !seen.has(name) && seen.add(name))
      .map(name => byName.get(name))
      .filter(Boolean);
  };

  return {
    sellers: lookup(good['Sold By']),
    buyers: lookup(good['Bought By']),
  };
};

export const goodsForStation = (station, goods) => {
  const byName = new Map(goods.map(g => [g.Name, g]));
  const lookup = list => (list || []).map(name => byName.get(name)).filter(Boolean);

  return {
    sells: lookup(station.sells),
    buys: lookup(station.buys),
  };
};
