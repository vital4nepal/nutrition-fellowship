import React from 'react';

const provinceNames = {
  1: 'Province 1',
  2: 'Province 2',
  3: 'Bagmati',
  4: 'Gandaki',
  5: 'Lumbini',
  6: 'Karnali',
  7: 'Sudurpashchim',
};

// The cities shown for a map. capital marks the provincial or national capital.
const cities = {
  nepal: [
    { name: 'Kathmandu (Capital)', capital: true },
    { name: 'Pokhara' },
    { name: 'Biratnagar' },
    { name: 'Birgunj' },
  ],
  1: [
    { name: 'Biratnagar (Capital)', capital: true },
    { name: 'Dharan' },
    { name: 'Ilam' },
  ],
  3: [
    { name: 'Kathmandu (Capital)', capital: true },
    { name: 'Bhaktapur' },
    { name: 'Lalitpur' },
  ],
};

/**
 * A static map card for Nepal or a province. It stands in for a Leaflet map.
 */
const StaticMap = ({ type, province = 1 }) => {
  const isNational = type === 'nepal';
  const title = isNational ? 'Nepal' : provinceNames[province] || `Province ${province}`;
  const list = (isNational ? cities.nepal : cities[province]) || [];

  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-paper px-4 text-center">
      <div className="mb-1 font-serif text-lg font-semibold text-ink">{title}</div>
      <div className="text-sm text-muted">{isNational ? 'National Overview' : 'Provincial View'}</div>
      <ul className="mt-4 grid grid-cols-1 gap-x-6 gap-y-1 text-sm text-ink sm:grid-cols-2">
        {list.map(({ name, capital }) => (
          <li key={name} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`h-2.5 w-2.5 rounded-full ${capital ? 'bg-green' : 'bg-accent'}`}
            />
            <span>{name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default StaticMap;
