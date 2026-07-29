import {
  generateUniqueFallbackHash,
  hammingDistance,
  isAspectRatioMatching,
} from '../perceptualHash';
import { PhotoAsset } from '../../types/photo';

describe('perceptualHash Unit Tests', () => {
  test('hammingDistance accurately calculates bit differences', () => {
    const hashA = '11110000111100001111000011110000';
    const hashB = '11110000111100001111000011110000';
    const hashC = '11110000111100001111000011111111'; // 4 bits different

    expect(hammingDistance(hashA, hashB)).toBe(0);
    expect(hammingDistance(hashA, hashC)).toBe(4);
  });

  test('isAspectRatioMatching detects matching and non-matching photo aspect ratios', () => {
    const portraitA: Partial<PhotoAsset> = { width: 1080, height: 1920 }; // ratio 0.5625
    const portraitB: Partial<PhotoAsset> = { width: 1125, height: 2000 }; // ratio 0.5625
    const landscape: Partial<PhotoAsset> = { width: 1920, height: 1080 }; // ratio 1.7777

    expect(isAspectRatioMatching(portraitA as PhotoAsset, portraitB as PhotoAsset, 0.05)).toBe(
      true,
    );
    expect(isAspectRatioMatching(portraitA as PhotoAsset, landscape as PhotoAsset, 0.05)).toBe(
      false,
    );
  });

  test('generateUniqueFallbackHash generates distinct non-colliding 64-bit binary strings for different IDs', () => {
    const hash1 = generateUniqueFallbackHash('asset_id_001');
    const hash2 = generateUniqueFallbackHash('asset_id_002');

    expect(hash1.length).toBe(64);
    expect(hash2.length).toBe(64);
    expect(hash1).not.toEqual(hash2);
  });
});
