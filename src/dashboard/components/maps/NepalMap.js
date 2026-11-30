import { useId } from 'react';
import { provinceRings } from '../../data/nepalProvinces';
import { cities, nationalCityNames, provinceNames } from '../../data/nepalCities';

// Longitude degrees shrink with latitude, so x is scaled by the cosine of Nepal's middle latitude.
const KX = Math.cos((28.4 * Math.PI) / 180);
const project = ([lon, lat]) => [lon * KX, -lat];

const provinces = provinceRings.map((polygons, index) => {
  const points = polygons.flatMap((rings) => rings.flatMap((ring) => ring.map(project)));
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const d = polygons
    .flatMap((rings) => rings)
    .map((ring) => `M${ring.map((p) => project(p).map((n) => n.toFixed(3)).join(' ')).join('L')}Z`)
    .join('');
  return {
    number: index + 1,
    d,
    box: { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) },
  };
});

const nepalBox = provinces.reduce((acc, { box }) => {
  const x = Math.min(acc.x, box.x);
  const y = Math.min(acc.y, box.y);
  return { x, y, w: Math.max(acc.x + acc.w, box.x + box.w) - x, h: Math.max(acc.y + acc.h, box.y + box.h) - y };
}, provinces[0].box);

const pad = ({ x, y, w, h }, share = 0.06) => ({
  x: x - w * share,
  y: y - h * share,
  w: w * (1 + 2 * share),
  h: h * (1 + 2 * share),
});

const capitalLabel = { national: ' (National capital)', provincial: ' (Provincial capital)' };

/**
 * A map of Nepal or one province, drawn as inline SVG from the province outlines.
 * The dots are plain elements, so they keep one size at any zoom. The list below is the text twin.
 */
const NepalMap = ({ type, province = 1 }) => {
  const id = useId();
  const national = type === 'nepal';
  const box = pad(national ? nepalBox : provinces[province - 1].box);
  const list = national
    ? nationalCityNames.map((name) => cities.find((c) => c.name === name))
    : cities.filter((c) => c.province === province);
  const place = national ? 'Nepal' : provinceNames[province];
  const aspect = box.w / box.h;
  const maxHeight = national ? 22 : 20;
  // Selected province last, so its outline sits on top of the dimmed neighbours.
  const drawn = national ? provinces : [...provinces.filter((p) => p.number !== province), provinces[province - 1]];

  return (
    <div className="bg-surface p-4">
      <div
        className="relative mx-auto w-full"
        style={{ aspectRatio: aspect, maxWidth: `${maxHeight * aspect}rem` }}
      >
        <svg
          viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
          role="img"
          aria-labelledby={`${id}-title ${id}-desc`}
          className="absolute inset-0 h-full w-full"
        >
          <title id={`${id}-title`}>{national ? 'Map of Nepal with its seven provinces' : `Map of ${place}`}</title>
          <desc id={`${id}-desc`}>
            {`Cities marked: ${list.map((c) => c.name).join(', ')}. The same list is under the map.`}
          </desc>
          {drawn.map(({ number, d }) => {
            const active = national || number === province;
            return (
              <path
                key={number}
                d={d}
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
                strokeWidth={active && !national ? 2 : 1.25}
                className={
                  active
                    ? `stroke-green ${national && number % 2 === 0 ? 'fill-meadow/60' : 'fill-meadow/30'}`
                    : 'fill-transparent stroke-line-strong'
                }
              />
            );
          })}
        </svg>
        {list.map(({ name, lat, lon, capital }) => {
          const [x, y] = project([lon, lat]);
          return (
            <span
              key={name}
              aria-hidden="true"
              className={`absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-surface ${
                capital ? 'z-10 bg-green' : 'bg-accent'
              }`}
              style={{ left: `${((x - box.x) / box.w) * 100}%`, top: `${((y - box.y) / box.h) * 100}%` }}
            />
          );
        })}
      </div>

      <ul className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm text-ink">
        {list.map(({ name, capital }) => (
          <li key={name} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`h-2.5 w-2.5 rounded-full ${capital ? 'bg-green' : 'bg-accent'}`}
            />
            <span>
              {name}
              {capital ? capitalLabel[capital] : ''}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default NepalMap;
