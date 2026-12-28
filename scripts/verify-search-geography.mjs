import assert from 'node:assert/strict';
import { validPoint } from '../src/components/search/validPoint.mjs';

for (const point of [{ lat: 0, lng: -73 }, ['-33.9', '151.2'], [90, 180], [51, 0]]) {
  assert.equal(validPoint(point), true);
}
for (const point of [null, {}, [null, 10], [' ', 11], [91, 0], [0, -181], [NaN, 5], [0, Infinity]]) {
  assert.equal(validPoint(point), false);
}
console.log('12 search geography checks passed');
