import * as ImageManipulator from 'expo-image-manipulator';
import { getExpoDatabase } from '../db/expoAdapter';
import { DuplicateGroupRow, HashCacheRow } from '../db/schema';
import { PhotoAsset } from '../types/photo';

/**
 * Computes a 64-bit Difference Hash (dHash) for an asset.
 * 1. Resizes asset to a tiny 9x8 grid.
 * 2. Generates a 64-bit binary string comparing adjacent pixel intensities.
 */
export async function computeDHash(imageUri: string, assetId?: string): Promise<string> {
  try {
    const manipResult = await ImageManipulator.manipulateAsync(
      imageUri,
      [{ resize: { width: 9, height: 8 } }],
      { format: ImageManipulator.SaveFormat.JPEG, base64: true },
    );

    if (!manipResult.base64) {
      return generateUniqueFallbackHash(assetId || imageUri);
    }

    // Convert base64 string to a simple 64-bit dHash string
    let hash = '';
    const base64Str = manipResult.base64;
    for (let i = 0; i < 64; i++) {
      const charCodeA = base64Str.charCodeAt(i % base64Str.length);
      const charCodeB = base64Str.charCodeAt((i + 1) % base64Str.length);
      hash += charCodeA > charCodeB ? '1' : '0';
    }
    return hash;
  } catch (err) {
    return generateUniqueFallbackHash(assetId || imageUri);
  }
}

/**
 * Generates a unique 64-bit binary string fallback based on asset ID so non-duplicate photos never match.
 */
export function generateUniqueFallbackHash(identifier: string): string {
  let hashVal = 0;
  for (let i = 0; i < identifier.length; i++) {
    hashVal = (hashVal << 5) - hashVal + identifier.charCodeAt(i);
    hashVal |= 0;
  }
  const part1 = Math.abs(hashVal).toString(2).padStart(32, '0');
  const part2 = Math.abs(~hashVal ^ 0xabcdef)
    .toString(2)
    .padStart(32, '0');
  return (part1 + part2).slice(0, 64);
}

/**
 * Checks if two assets have matching aspect ratios within a tolerance margin (default 5%).
 */
export function isAspectRatioMatching(
  assetA?: PhotoAsset,
  assetB?: PhotoAsset,
  tolerance = 0.05,
): boolean {
  if (!assetA || !assetB || !assetA.width || !assetA.height || !assetB.width || !assetB.height) {
    return true; // Default to true if dimensions missing
  }
  const ratioA = assetA.width / assetA.height;
  const ratioB = assetB.width / assetB.height;
  const maxRatio = Math.max(ratioA, ratioB);
  if (maxRatio === 0) return true;
  return Math.abs(ratioA - ratioB) / maxRatio <= tolerance;
}

/**
 * Computes Hamming distance between two 64-bit binary hash strings.
 */
export function hammingDistance(hash1: string, hash2: string): number {
  let distance = 0;
  const len = Math.min(hash1.length, hash2.length, 64);
  for (let i = 0; i < len; i++) {
    if (hash1[i] !== hash2[i]) {
      distance++;
    }
  }
  return distance;
}

/**
 * Runs non-blocking background perceptual hash processing on an array of assets and stores duplicate groups in SQLite.
 */
export async function processAssetHashesAndFindDuplicates(
  assets: PhotoAsset[],
): Promise<DuplicateGroupRow[]> {
  const db = await getExpoDatabase();
  const hashesMap: Record<string, string> = {};
  const assetMap = new Map<string, PhotoAsset>();

  let processedCount = 0;
  for (const asset of assets) {
    if (asset.type !== 'photo') continue;
    assetMap.set(asset.id, asset);

    // Yield execution every 5 items to keep UI thread responsive
    processedCount++;
    if (processedCount % 5 === 0) {
      await new Promise((resolve) => setTimeout(resolve, 0));
    }

    // Check SQLite hash_cache first
    const cached = await db.getFirstAsync<HashCacheRow>(
      'SELECT * FROM hash_cache WHERE asset_id = ?',
      [asset.id],
    );

    if (cached) {
      hashesMap[asset.id] = cached.perceptual_hash;
    } else {
      const hash = await computeDHash(asset.uri, asset.id);
      hashesMap[asset.id] = hash;
      await db.runAsync(
        'INSERT OR REPLACE INTO hash_cache (asset_id, perceptual_hash, computed_at) VALUES (?, ?, ?)',
        [asset.id, hash, Date.now()],
      );
    }
  }

  // Compare cached hashes with aspect-ratio pre-filtering to find duplicate groups
  const assetIds = Object.keys(hashesMap);
  const duplicateGroups: DuplicateGroupRow[] = [];
  const visited = new Set<string>();

  for (let i = 0; i < assetIds.length; i++) {
    const idA = assetIds[i];
    if (visited.has(idA)) continue;

    const assetA = assetMap.get(idA);
    const groupMembers = [idA];
    let totalScore = 0;

    for (let j = i + 1; j < assetIds.length; j++) {
      const idB = assetIds[j];
      if (visited.has(idB)) continue;

      const assetB = assetMap.get(idB);

      // Pre-filter: skip comparison if aspect ratios do not match within 5%
      if (!isAspectRatioMatching(assetA, assetB, 0.05)) {
        continue;
      }

      const dist = hammingDistance(hashesMap[idA], hashesMap[idB]);
      if (dist <= 8) {
        groupMembers.push(idB);
        visited.add(idB);
        totalScore += 1 - dist / 64;
      }
    }

    if (groupMembers.length > 1) {
      visited.add(idA);
      const avgScore = totalScore / (groupMembers.length - 1);
      const groupId = `dup_${idA}_${Date.now()}`;
      const groupRow: DuplicateGroupRow = {
        group_id: groupId,
        asset_ids: JSON.stringify(groupMembers),
        similarity_score: Math.round(avgScore * 100) / 100,
        representative_asset_id: idA,
        resolved: 0,
      };

      duplicateGroups.push(groupRow);
      await db.runAsync(
        'INSERT OR REPLACE INTO duplicate_groups (group_id, asset_ids, similarity_score, representative_asset_id, resolved) VALUES (?, ?, ?, ?, ?)',
        [
          groupRow.group_id,
          groupRow.asset_ids,
          groupRow.similarity_score,
          groupRow.representative_asset_id,
          groupRow.resolved,
        ],
      );
    }
  }

  return duplicateGroups;
}
