// Cities on the dashboard maps. Coordinates are public gazetteer values (GeoNames, Wikipedia),
// rounded to 4 decimals. capital is 'national' or 'provincial'. The seat of provinces 5 and 7
// is left unmarked because it changed after the first designation.
export const provinceNames = {
  1: 'Province 1',
  2: 'Province 2',
  3: 'Bagmati',
  4: 'Gandaki',
  5: 'Lumbini',
  6: 'Karnali',
  7: 'Sudurpashchim',
};

export const cities = [
  { name: 'Kathmandu', province: 3, lat: 27.7172, lon: 85.324, capital: 'national' },
  { name: 'Hetauda', province: 3, lat: 27.4287, lon: 85.0322, capital: 'provincial' },
  { name: 'Bhaktapur', province: 3, lat: 27.671, lon: 85.4298 },
  { name: 'Lalitpur', province: 3, lat: 27.6644, lon: 85.3188 },
  { name: 'Pokhara', province: 4, lat: 28.2096, lon: 83.9856, capital: 'provincial' },
  { name: 'Baglung', province: 4, lat: 28.2719, lon: 83.589 },
  { name: 'Biratnagar', province: 1, lat: 26.4525, lon: 87.2718, capital: 'provincial' },
  { name: 'Dharan', province: 1, lat: 26.8065, lon: 87.2846 },
  { name: 'Ilam', province: 1, lat: 26.9091, lon: 87.928 },
  { name: 'Janakpur', province: 2, lat: 26.7288, lon: 85.926, capital: 'provincial' },
  { name: 'Birgunj', province: 2, lat: 27.0104, lon: 84.877 },
  { name: 'Rajbiraj', province: 2, lat: 26.54, lon: 86.75 },
  { name: 'Butwal', province: 5, lat: 27.7006, lon: 83.4483 },
  { name: 'Nepalgunj', province: 5, lat: 28.05, lon: 81.6167 },
  { name: 'Surkhet', province: 6, lat: 28.6019, lon: 81.6339, capital: 'provincial' },
  { name: 'Jumla', province: 6, lat: 29.2747, lon: 82.1838 },
  { name: 'Dhangadhi', province: 7, lat: 28.6833, lon: 80.6 },
  { name: 'Bhimdatta', province: 7, lat: 28.9985, lon: 80.1503 },
];

// The cities shown on the national map.
export const nationalCityNames = ['Kathmandu', 'Pokhara', 'Biratnagar', 'Birgunj'];
