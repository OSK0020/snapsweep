import { hammingDistance } from '../perceptualHash';

describe('perceptualHash Unit Tests', () => {
  test('hammingDistance accurately calculates bit differences', () => {
    const hashA = '11110000111100001111000011110000';
    const hashB = '11110000111100001111000011110000';
    const hashC = '11110000111100001111000011111111'; // 4 bits different

    expect(hammingDistance(hashA, hashB)).toBe(0);
    expect(hammingDistance(hashA, hashC)).toBe(4);
  });

  test('hammingDistance handles equal strings with 0 distance', () => {
    const hash = '0000000000000000000000000000000000000000000000000000000000000000';
    expect(hammingDistance(hash, hash)).toBe(0);
  });
});
