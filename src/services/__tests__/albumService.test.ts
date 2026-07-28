import { getAlbumCategoryInfo } from '../albumService';

describe('albumService Unit Tests', () => {
  test('getAlbumCategoryInfo accurately categorizes album titles', () => {
    expect(getAlbumCategoryInfo('Recents').category).toBe('camera');
    expect(getAlbumCategoryInfo('Camera').category).toBe('camera');
    expect(getAlbumCategoryInfo('Screenshots').category).toBe('screenshots');
    expect(getAlbumCategoryInfo('WhatsApp Images').category).toBe('social');
    expect(getAlbumCategoryInfo('Instagram').category).toBe('social');
    expect(getAlbumCategoryInfo('Favorites').category).toBe('favorites');
    expect(getAlbumCategoryInfo('Vacation 2026').category).toBe('custom');
  });
});
