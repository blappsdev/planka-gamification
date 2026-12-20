import { mergeReorderedIds, sortIdsByCustomOrder } from './custom-project-order';

describe('sortIdsByCustomOrder', () => {
  test('keeps the default order when there is no custom order', () => {
    expect(sortIdsByCustomOrder(['1', '2', '3'], null)).toEqual(['1', '2', '3']);
    expect(sortIdsByCustomOrder(['1', '2', '3'], [])).toEqual(['1', '2', '3']);
  });

  test('sorts by the custom order', () => {
    expect(sortIdsByCustomOrder(['1', '2', '3'], ['3', '1', '2'])).toEqual(['3', '1', '2']);
  });

  test('puts projects missing from the custom order last, in their default order', () => {
    expect(sortIdsByCustomOrder(['1', '2', '3', '4'], ['3', '1'])).toEqual(['3', '1', '2', '4']);
  });

  test('ignores ids of projects that are gone', () => {
    expect(sortIdsByCustomOrder(['1', '2'], ['9', '2', '1'])).toEqual(['2', '1']);
  });
});

describe('mergeReorderedIds', () => {
  test('replaces the whole list when every project was on screen', () => {
    expect(mergeReorderedIds(['1', '2', '3'], ['3', '1', '2'])).toEqual(['3', '1', '2']);
  });

  test('keeps projects that were not on screen in their slots', () => {
    expect(mergeReorderedIds(['1', '2', '3', '4', '5'], ['4', '2'])).toEqual([
      '1',
      '4',
      '3',
      '2',
      '5',
    ]);
  });
});
