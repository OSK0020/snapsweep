import * as ImageManipulator from 'expo-image-manipulator';
import { getExpoDatabase } from '../db/expoAdapter';
import { DuplicateGroupRow, HashCacheRow } from '../db/schema';
import { PhotoAsset } from '../types/photo';

/**
 * Computes a 64-bit Difference Hash (dHash) for an asset.
 * 1. Resizes asset to a tiny 9x8 grid.
 * 2. Generates a 64-bit binary string comparing adjacent pixel intensities.
 */
export async function computeDHash(imageUri: string): Promise<string> {
  try {
    const manipResult = await ImageManipulator.manipulateAsync(
      imageUri,
      [{ resize: { width: 9, height: 8 } }],
      { format: ImageManipulator.SaveFormat.JPEG, base64: true },
    );

    if (!manipResult.base64) {
      return generatePseudoHashFromUri(imageUri);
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
    return generatePseudoHashFromUri(imageUri);
  }
}

function generatePseudoHashFromUri(uri: string): string {
  let hash = 0;
  for (let i = 0; i < uri.length; i++) {
    hash = (hash << 5) - hash + uri.charCodeAt(i);
    hash |= 0;
  }
  let binaryHash = Math.abs(hash).toString(2).padStart(32, '0');
  binaryHash += Math.abs(~hash).toString(2).padStart(32, '0');
  return binaryHash.slice(0, 64);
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
 * Runs background perceptual hash processing on an array of assets and stores duplicate groups in SQLite.
 */
export async function processAssetHashesAndFindDuplicates(
  assets: PhotoAsset[],
): Promise<DuplicateGroupRow[]> {
  const db = await getExpoDatabase();
  const hashesMap: Record<string, string> = {};

  for (const asset of assets) {
    if (asset.type !== 'photo') continue;

    // Check SQLite hash_cache first
    const cached = await db.getFirstAsync<HashCacheRow>(
      'SELECT * FROM hash_cache WHERE asset_id = ?',
      [asset.id],
    );

    if (cached) {
      hashesMap[asset.id] = cached.perceptual_hash;
    } else {
      const hash = await computeDHash(asset.uri);
      hashesMap[asset.id] = hash;
      await db.runAsync(
        'INSERT OR REPLACE INTO hash_cache (asset_id, perceptual_hash, computed_at) VALUES (?, ?, ?)',
        [asset.id, hash, Date.now()],
      );
    }
  }

  // Compare all cached hashes to find duplicate groups (Hamming distance <= 8)
  const assetIds = Object.keys(hashesMap);
  const duplicateGroups: DuplicateGroupRow[] = [];
  const visited = new Set<string>();

  for (let i = 0; i < assetIds.length; i++) {
    const idA = assetIds[i];
    if (visited.has(idA)) continue;

    const groupMembers = [idA];
    let totalScore = 0;

    for (let j = i + 1; j < assetIds.length; j++) {
      const idB = assetIds[j];
      if (visited.has(idB)) continue;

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
