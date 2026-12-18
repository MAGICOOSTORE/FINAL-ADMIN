import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAddPayload,
  buildDeletePayload,
  buildEditPayload,
  buildQuickPromoTogglePayload,
  buildUpdatePackSettingsPayload,
  extractCategories,
  filterProducts,
  formatDateTimeLocalValue,
  formatPriceMAD,
  formatPromoEndDateDisplay,
  getFirstImageUrl,
  hasCategory,
  mergeFilterCategories,
  normalizeProductsResponse,
  parseBooleanFlag,
  parseCategories,
  parseImageUrls,
  parseOptionalPrice,
  parsePackQty,
  parsePackSettingsResponse,
  stripDataUrlPrefix,
  toggleCategorySelection,
  validateProductForm,
  verifyPin,
} from './productUtils';
import type { Product } from '../types/product';

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: '1',
    name: 'Produit',
    price: 100,
    category: 'HOMMES',
    sub_category: '',
    image_url: '',
    description: '',
    isPromo: false,
    promoPrice: null,
    promoEndDate: '',
    eligibleForPack: false,
    ...overrides,
  };
}

test('verifyPin validates default PIN 2026 strictly', () => {
  assert.equal(verifyPin('2026'), true);
  assert.equal(verifyPin(' 2026 '), true);
  assert.equal(verifyPin('2025'), false);
  assert.equal(verifyPin(''), false);
});

test('parseImageUrls and getFirstImageUrl handle comma-separated URLs and blanks', () => {
  assert.deepEqual(
    parseImageUrls(' https://a.com/1.jpg , https://b.com/2.jpg , '),
    ['https://a.com/1.jpg', 'https://b.com/2.jpg']
  );
  assert.deepEqual(parseImageUrls(''), []);
  assert.equal(getFirstImageUrl('https://a.com/1.jpg, https://b.com/2.jpg'), 'https://a.com/1.jpg');
  assert.equal(getFirstImageUrl('   '), null);
});

test('formatPriceMAD formats integer and decimal amounts in DH', () => {
  assert.equal(formatPriceMAD(250), '250 DH');
  assert.equal(formatPriceMAD('149.5'), '149,50 DH');
  assert.equal(formatPriceMAD('invalid'), '0 DH');
});

test('promo helpers parse booleans, optional prices, and promo end dates cleanly', () => {
  assert.equal(parseBooleanFlag(true), true);
  assert.equal(parseBooleanFlag('TRUE'), true);
  assert.equal(parseBooleanFlag('false'), false);
  assert.equal(parseBooleanFlag(''), false);

  assert.equal(parseOptionalPrice('199.5'), 199.5);
  assert.equal(parseOptionalPrice(''), null);
  assert.equal(parseOptionalPrice('-10'), null);

  assert.equal(formatDateTimeLocalValue('2026-12-31T23:59'), '2026-12-31T23:59');
  assert.equal(formatDateTimeLocalValue('2026-12-31 23:59:00'), '2026-12-31T23:59');
  assert.equal(formatPromoEndDateDisplay('2026-12-31T23:59'), '31/12/2026 23:59');
  assert.equal(formatPromoEndDateDisplay(''), '');
});

test('normalizeProductsResponse parses arrays and wrapped payloads safely including promo columns', () => {
  const direct = normalizeProductsResponse([
    {
      id: '101',
      name: 'Montre Classique',
      price: '450',
      category: 'HOMMES',
      sub_category: 'watches',
      image_url: 'https://img.test/watch.jpg',
      description: 'Acier inoxydable',
      isPromo: 'TRUE',
      promoPrice: '349',
      promoEndDate: '2026-12-31T23:59',
      eligibleForPack: 'TRUE',
    },
  ]);
  assert.equal(direct.length, 1);
  assert.equal(direct[0].price, 450);
  assert.equal(direct[0].category, 'HOMMES');
  assert.equal(direct[0].isPromo, true);
  assert.equal(direct[0].promoPrice, 349);
  assert.equal(direct[0].promoEndDate, '2026-12-31T23:59');
  assert.equal(direct[0].eligibleForPack, true);

  const wrapped = normalizeProductsResponse({
    data: [{ id: 2, name: 'Sac Cuir', price: 890 }],
  });
  assert.equal(wrapped.length, 1);
  assert.equal(wrapped[0].id, '2');
  assert.equal(wrapped[0].price, 890);
  assert.equal(wrapped[0].isPromo, false);
  assert.equal(wrapped[0].promoPrice, null);
  assert.equal(wrapped[0].promoEndDate, '');
  assert.equal(wrapped[0].eligibleForPack, false);
});

test('extractCategories deduplicates case-insensitively and sorts', () => {
  const products: Product[] = [
    makeProduct({ id: '1', name: 'A', price: 10, category: 'FEMMES' }),
    makeProduct({ id: '2', name: 'B', price: 20, category: 'HOMMES' }),
    makeProduct({ id: '3', name: 'C', price: 30, category: 'femmes' }),
  ];
  assert.deepEqual(extractCategories(products), ['FEMMES', 'HOMMES']);
});

test('mergeFilterCategories includes POCHETTE TELEPHONE and PACKS without duplicates', () => {
  assert.deepEqual(mergeFilterCategories(['FEMMES', 'HOMMES']), [
    'FEMMES',
    'HOMMES',
    'POCHETTE TELEPHONE',
    'PACKS',
  ]);
  assert.deepEqual(mergeFilterCategories(['FEMMES', 'packs', 'POCHETTE TELEPHONE']), [
    'FEMMES',
    'packs',
    'POCHETTE TELEPHONE',
  ]);
});

test('multi-choice category helpers parse, toggle, extract, and filter comma-separated values', () => {
  assert.deepEqual(parseCategories('HOMMES, FEMMES, hommes'), ['HOMMES', 'FEMMES']);
  assert.equal(hasCategory('HOMMES, FEMMES', 'femmes'), true);
  assert.equal(hasCategory('HOMMES, FEMMES', 'PACKS'), false);

  let category = '';
  category = toggleCategorySelection(category, 'HOMMES');
  assert.equal(category, 'HOMMES');
  category = toggleCategorySelection(category, 'FEMMES');
  assert.equal(category, 'HOMMES, FEMMES');
  category = toggleCategorySelection(category, 'HOMMES');
  assert.equal(category, 'FEMMES');

  const multiProducts: Product[] = [
    makeProduct({
      id: '10',
      name: 'Montre Unisexe',
      price: 300,
      category: 'HOMMES, FEMMES',
      sub_category: 'watches',
    }),
  ];
  assert.deepEqual(extractCategories(multiProducts), ['FEMMES', 'HOMMES']);
  assert.equal(filterProducts(multiProducts, '', 'HOMMES').length, 1);
  assert.equal(filterProducts(multiProducts, '', 'FEMMES').length, 1);
  assert.equal(filterProducts(multiProducts, '', 'PACKS').length, 0);
});

test('filterProducts filters by category and product name/sub_category', () => {
  const products: Product[] = [
    makeProduct({
      id: '1',
      name: 'Montre Chronographe',
      price: 590,
      category: 'HOMMES',
      sub_category: 'watches',
    }),
    makeProduct({
      id: '2',
      name: 'Lunettes Soleil',
      price: 290,
      category: 'FEMMES',
      sub_category: 'glasses',
    }),
  ];

  assert.equal(filterProducts(products, '', 'Tous').length, 2);
  assert.equal(filterProducts(products, '', 'HOMMES').length, 1);
  assert.equal(filterProducts(products, 'lunettes', 'Tous')[0].id, '2');
  assert.equal(filterProducts(products, 'watches', 'HOMMES')[0].id, '1');
  assert.equal(filterProducts(products, 'lunettes', 'HOMMES').length, 0);
});

test('stripDataUrlPrefix strips base64 data URI prefix', () => {
  assert.equal(stripDataUrlPrefix('data:image/jpeg;base64,/9j/4AAQ'), '/9j/4AAQ');
  assert.equal(stripDataUrlPrefix('rawbase64string'), 'rawbase64string');
});

test('validateProductForm catches missing name, invalid price, and missing promoPrice when isPromo is ON', () => {
  const invalid = validateProductForm({
    name: '  ',
    price: '-5',
    category: 'HOMMES',
    sub_category: '',
    description: '',
    isPromo: true,
    promoPrice: '',
    promoEndDate: '',
    eligibleForPack: false,
  });
  assert.ok(invalid.name);
  assert.ok(invalid.price);
  assert.ok(invalid.promoPrice);

  const valid = validateProductForm({
    name: 'Montre Or',
    price: '399.90',
    category: 'HOMMES',
    sub_category: 'watches',
    description: '',
    isPromo: true,
    promoPrice: '299',
    promoEndDate: '',
    eligibleForPack: true,
  });
  assert.deepEqual(valid, {});
});

test('payload builders match Google Apps Script schema including promo columns and quick toggle', () => {
  const addPayload = buildAddPayload(
    {
      name: ' Montre ',
      price: '450',
      category: 'HOMMES',
      sub_category: 'watches',
      description: 'Neuve',
      isPromo: true,
      promoPrice: '350',
      promoEndDate: '2026-12-31T23:59',
      eligibleForPack: true,
    },
    [{ name: 'photo.jpg', mimeType: 'image/jpeg', base64: 'abc123', previewUrl: 'data:...' }]
  );
  assert.deepEqual(addPayload, {
    action: 'add',
    name: 'Montre',
    price: 450,
    category: 'HOMMES',
    sub_category: 'watches',
    description: 'Neuve',
    isPromo: true,
    promoPrice: 350,
    promoEndDate: '2026-12-31T23:59',
    eligibleForPack: true,
    images: [{ name: 'photo.jpg', mimeType: 'image/jpeg', base64: 'abc123' }],
  });

  const editPayload = buildEditPayload(
    '42',
    {
      name: 'Montre Pro',
      price: '550',
      category: 'HOMMES',
      sub_category: 'watches',
      description: 'Edition limitee',
      isPromo: false,
      promoPrice: '',
      promoEndDate: '',
      eligibleForPack: false,
    },
    ['https://img.test/1.jpg', 'https://img.test/2.jpg'],
    []
  );
  assert.deepEqual(editPayload, {
    action: 'edit',
    id: '42',
    name: 'Montre Pro',
    price: 550,
    category: 'HOMMES',
    sub_category: 'watches',
    description: 'Edition limitee',
    isPromo: false,
    promoPrice: '',
    promoEndDate: '',
    eligibleForPack: false,
    existing_images: 'https://img.test/1.jpg, https://img.test/2.jpg',
    images: [],
  });

  const togglePayload = buildQuickPromoTogglePayload(
    makeProduct({
      id: '42',
      name: 'Montre Pro',
      price: 550,
      category: 'HOMMES',
      sub_category: 'watches',
      image_url: 'https://img.test/1.jpg',
      description: 'Edition limitee',
      isPromo: false,
      promoPrice: 399,
      promoEndDate: '2026-12-31T23:59',
    })
  );
  assert.deepEqual(togglePayload, {
    action: 'toggle_promo',
    id: '42',
    isPromo: true,
  });

  assert.deepEqual(buildDeletePayload('42'), { action: 'delete', id: '42' });
});

test('pack settings helpers parse get_pack_settings responses and build update payloads', () => {
  assert.equal(parsePackQty(3), 3);
  assert.equal(parsePackQty('6'), 6);
  assert.equal(parsePackQty('0'), null);
  assert.equal(parsePackQty('-2'), null);
  assert.equal(parsePackQty('2.5'), null);
  assert.equal(parsePackQty(''), null);

  assert.deepEqual(parsePackSettingsResponse({ status: 'success', pack_price: 250, pack_qty: 3 }), {
    pack_price: 250,
    pack_qty: 3,
  });
  assert.deepEqual(parsePackSettingsResponse({ data: { pack_price: '299.5', pack_qty: '4' } }), {
    pack_price: 299.5,
    pack_qty: 4,
  });
  assert.equal(parsePackSettingsResponse({ pack_price: 250, pack_qty: 0 }), null);
  assert.equal(parsePackSettingsResponse({ pack_price: 250 }), null);
  assert.equal(parsePackSettingsResponse([{ id: '1' }]), null);

  assert.deepEqual(buildUpdatePackSettingsPayload({ pack_price: 300, pack_qty: 4 }), {
    action: 'update_pack_settings',
    pack_price: 300,
    pack_qty: 4,
  });
});
