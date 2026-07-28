import { groupPhotosByMonth } from '../calendarService';
import { PhotoAsset } from '../../types/photo';

describe('calendarService Unit Tests', () => {
  const sampleAssets: PhotoAsset[] = [
    {
      id: 'p1',
      uri: 'file:///p1.jpg',
      type: 'photo',
      width: 1080,
      height: 1920,
      creationDate: new Date('2026-07-15').getTime(),
      modificationDate: new Date('2026-07-15').getTime(),
      fileSizeBytes: 3000000,
      isScreenshot: false,
      isFavoriteNative: false,
      albumIds: [],
    },
    {
      id: 'p2',
      uri: 'file:///p2.jpg',
      type: 'photo',
      width: 1080,
      height: 1920,
      creationDate: new Date('2026-07-20').getTime(),
      modificationDate: new Date('2026-07-20').getTime(),
      fileSizeBytes: 4000000,
      isScreenshot: false,
      isFavoriteNative: false,
      albumIds: [],
    },
    {
      id: 'p3',
      uri: 'file:///p3.jpg',
      type: 'photo',
      width: 1080,
      height: 1920,
      creationDate: new Date('2026-06-10').getTime(),
      modificationDate: new Date('2026-06-10').getTime(),
      fileSizeBytes: 2000000,
      isScreenshot: false,
      isFavoriteNative: false,
      albumIds: [],
    },
  ];

  test('groupPhotosByMonth accurately aggregates photos by Year and Month', () => {
    const groups = groupPhotosByMonth(sampleAssets);
    expect(groups.length).toBe(2);

    const julyGroup = groups.find((g) => g.yearMonth === '2026-07');
    expect(julyGroup).toBeDefined();
    expect(julyGroup?.totalAssets).toBe(2);
    expect(julyGroup?.displayMonth).toBe('July 2026');

    const juneGroup = groups.find((g) => g.yearMonth === '2026-06');
    expect(juneGroup).toBeDefined();
    expect(juneGroup?.totalAssets).toBe(1);
    expect(juneGroup?.displayMonth).toBe('June 2026');
  });
});
