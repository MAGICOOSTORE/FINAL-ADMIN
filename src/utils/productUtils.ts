import type {
  AddProductPayload,
  DeleteProductPayload,
  EditProductPayload,
  ImageUploadItem,
  PackSettings,
  Product,
  TogglePromoPayload,
  UpdatePackSettingsPayload,
} from '../types/product';

export const DEFAULT_ADMIN_PIN = '2026';
export const SESSION_AUTH_KEY = 'magicoo_admin_authenticated';
export const MAX_IMAGES_PER_PRODUCT = 5;
export const DEFAULT_CATEGORY_SUGGESTIONS = [
  'HOMMES',
  'FEMMES',
  'POCHETTE TELEPHONE',
  'PACKS',
] as const;
export const PINNED_FILTER_CATEGORIES = ['POCHETTE TELEPHONE', 'PACKS'] as const;

export function verifyPin(inputPin: string, expectedPin: string = DEFAULT_ADMIN_PIN): boolean {
  return inputPin.trim() === expectedPin;
}

export function parseImageUrls(imageUrl?: string | null): string[] {
  if (!imageUrl || typeof imageUrl !== 'string') {
    return [];
  }
  return imageUrl
    .split(',')
    .map((url) => url.trim())
    .filter((url) => url.length > 0);
}

export function getFirstImageUrl(imageUrl?: string | null): string | null {
  const urls = parseImageUrls(imageUrl);
  return urls.length > 0 ? urls[0] : null;
}

export function formatPriceMAD(price: number | string): string {
  const numeric = typeof price === 'number' ? price : Number(String(price).replace(',', '.'));
  if (!Number.isFinite(numeric)) {
    return '0 DH';
  }
  const hasDecimals = Math.round(numeric * 100) % 100 !== 0;
  const formatted = new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(numeric);
  return `${formatted} DH`;
}

export function parseBooleanFlag(value: unknown): boolean {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'number') {
    return value === 1;
  }
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return normalized === 'true' || normalized === '1' || normalized === 'oui' || normalized === 'yes';
  }
  return false;
}

export function parseOptionalPrice(value: unknown): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const normalized = String(value).trim().replace(',', '.');
  if (!normalized) {
    return null;
  }
  const parsed = Number(normalized);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

export function formatDateTimeLocalValue(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') {
    return '';
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return '';
  }
  const directMatch = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/.exec(trimmed);
  if (directMatch && !/[Z+-]\d{2}:?\d{2}$/i.test(trimmed) && !trimmed.endsWith('Z')) {
    return `${directMatch[1]}T${directMatch[2]}`;
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}T${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`;
}

export function formatPromoEndDateDisplay(raw?: string | null): string {
  const localVal = formatDateTimeLocalValue(raw);
  if (!localVal) {
    return '';
  }
  const [datePart, timePart] = localVal.split('T');
  const [year, month, day] = datePart.split('-');
  if (!year || !month || !day || !timePart) {
    return '';
  }
  return `${day}/${month}/${year} ${timePart}`;
}

export function normalizeProductsResponse(raw: unknown): Product[] {
  let list: unknown[] = [];

  if (Array.isArray(raw)) {
    list = raw;
  } else if (raw && typeof raw === 'object') {
    const record = raw as Record<string, unknown>;
    if (Array.isArray(record.products)) {
      list = record.products;
    } else if (Array.isArray(record.data)) {
      list = record.data;
    }
  }

  return list
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => {
      const parsedPrice = Number(String(item.price ?? 0).replace(',', '.'));
      const rawPromoEndDate = item.promoEndDate;
      return {
        id: String(item.id ?? `item-${idx}`).trim(),
        name: String(item.name ?? '').trim(),
        price: Number.isFinite(parsedPrice) ? parsedPrice : 0,
        sub_category: String(item.sub_category ?? '').trim(),
        category: String(item.category ?? '').trim(),
        image_url: String(item.image_url ?? '').trim(),
        description: String(item.description ?? '').trim(),
        isPromo: parseBooleanFlag(item.isPromo),
        promoPrice: parseOptionalPrice(item.promoPrice),
        promoEndDate:
          rawPromoEndDate === null || rawPromoEndDate === undefined
            ? ''
            : String(rawPromoEndDate).trim(),
        eligibleForPack: parseBooleanFlag(item.eligibleForPack),
      };
    })
    .filter((product) => product.id.length > 0 || product.name.length > 0);
}

export function parseCategories(categoryField?: string | null): string[] {
  if (!categoryField || typeof categoryField !== 'string') {
    return [];
  }
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of categoryField.split(',')) {
    const trimmed = part.trim();
    const upper = trimmed.toLocaleUpperCase('fr');
    if (trimmed && !seen.has(upper)) {
      seen.add(upper);
      result.push(trimmed);
    }
  }
  return result;
}

export function hasCategory(categoryField: string, targetCategory: string): boolean {
  const target = targetCategory.trim().toLocaleUpperCase('fr');
  if (!target) return false;
  return parseCategories(categoryField).some(
    (cat) => cat.toLocaleUpperCase('fr') === target
  );
}

export function toggleCategorySelection(currentCategory: string, targetCategory: string): string {
  const target = targetCategory.trim();
  if (!target) return currentCategory;
  const targetUpper = target.toLocaleUpperCase('fr');
  const currentList = parseCategories(currentCategory);
  const exists = currentList.some((cat) => cat.toLocaleUpperCase('fr') === targetUpper);

  const nextList = exists
    ? currentList.filter((cat) => cat.toLocaleUpperCase('fr') !== targetUpper)
    : [...currentList, target];

  return nextList.join(', ');
}

export function extractCategories(products: Product[]): string[] {
  const seen = new Set<string>();
  const categories: string[] = [];

  for (const product of products) {
    for (const cat of parseCategories(product.category)) {
      const upper = cat.toLocaleUpperCase('fr');
      if (!seen.has(upper)) {
        seen.add(upper);
        categories.push(cat);
      }
    }
  }

  return categories.sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' }));
}

export function mergeFilterCategories(
  categories: string[],
  pinned: readonly string[] = PINNED_FILTER_CATEGORIES
): string[] {
  const seen = new Set(categories.map((cat) => cat.trim().toLocaleUpperCase('fr')));
  const merged = [...categories];

  for (const pinnedCat of pinned) {
    const normalized = pinnedCat.trim().toLocaleUpperCase('fr');
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      merged.push(pinnedCat);
    }
  }

  return merged;
}

export function filterProducts(
  products: Product[],
  searchQuery: string,
  selectedCategory: string
): Product[] {
  const query = searchQuery.trim().toLocaleLowerCase('fr');
  const categoryFilter = selectedCategory.trim().toLocaleUpperCase('fr');

  return products.filter((product) => {
    const matchesCategory =
      !categoryFilter ||
      categoryFilter === 'ALL' ||
      categoryFilter === 'TOUS' ||
      hasCategory(product.category, categoryFilter);

    if (!matchesCategory) {
      return false;
    }

    if (!query) {
      return true;
    }

    const nameMatch = product.name.toLocaleLowerCase('fr').includes(query);
    const subCategoryMatch = product.sub_category.toLocaleLowerCase('fr').includes(query);
    return nameMatch || subCategoryMatch;
  });
}

export function stripDataUrlPrefix(dataUrl: string): string {
  const commaIndex = dataUrl.indexOf(',');
  if (commaIndex === -1) {
    return dataUrl;
  }
  return dataUrl.slice(commaIndex + 1);
}

export interface ProductFormValues {
  name: string;
  price: string;
  category: string;
  sub_category: string;
  description: string;
  isPromo: boolean;
  promoPrice: string;
  promoEndDate: string;
  eligibleForPack: boolean;
}

export interface ProductFormErrors {
  name?: string;
  price?: string;
  promoPrice?: string;
}

export function validateProductForm(values: ProductFormValues): ProductFormErrors {
  const errors: ProductFormErrors = {};
  if (!values.name.trim()) {
    errors.name = 'Le nom du produit est obligatoire.';
  }
  const normalizedPrice = values.price.trim().replace(',', '.');
  const numericPrice = Number(normalizedPrice);
  if (!normalizedPrice || !Number.isFinite(numericPrice) || numericPrice < 0) {
    errors.price = 'Veuillez saisir un prix valide (supérieur ou égal à 0).';
  }
  if (values.isPromo) {
    const normalizedPromoPrice = values.promoPrice.trim().replace(',', '.');
    const numericPromoPrice = Number(normalizedPromoPrice);
    if (!normalizedPromoPrice || !Number.isFinite(numericPromoPrice) || numericPromoPrice < 0) {
      errors.promoPrice = 'Veuillez saisir un prix promotionnel valide (supérieur ou égal à 0).';
    }
  }
  return errors;
}

function serializePromoFields(values: ProductFormValues): {
  isPromo: boolean;
  promoPrice: number | '';
  promoEndDate: string;
} {
  const parsedPromoPrice = parseOptionalPrice(values.promoPrice);
  return {
    isPromo: Boolean(values.isPromo),
    promoPrice: parsedPromoPrice !== null ? parsedPromoPrice : '',
    promoEndDate: values.promoEndDate.trim(),
  };
}

export function buildAddPayload(
  values: ProductFormValues,
  images: ImageUploadItem[]
): AddProductPayload {
  return {
    action: 'add',
    name: values.name.trim(),
    price: Number(values.price.trim().replace(',', '.')),
    category: values.category.trim(),
    sub_category: values.sub_category.trim(),
    description: values.description.trim(),
    ...serializePromoFields(values),
    eligibleForPack: Boolean(values.eligibleForPack),
    images: images.map(({ name, mimeType, base64 }) => ({
      name,
      mimeType,
      base64,
    })),
  };
}

export function buildEditPayload(
  id: string,
  values: ProductFormValues,
  keptExistingUrls: string[],
  newImages: ImageUploadItem[]
): EditProductPayload {
  return {
    action: 'edit',
    id,
    name: values.name.trim(),
    price: Number(values.price.trim().replace(',', '.')),
    category: values.category.trim(),
    sub_category: values.sub_category.trim(),
    description: values.description.trim(),
    ...serializePromoFields(values),
    eligibleForPack: Boolean(values.eligibleForPack),
    existing_images: keptExistingUrls.join(', '),
    images: newImages.map(({ name, mimeType, base64 }) => ({
      name,
      mimeType,
      base64,
    })),
  };
}

export function buildQuickPromoTogglePayload(product: Product): TogglePromoPayload {
  return {
    action: 'toggle_promo',
    id: product.id,
    isPromo: !product.isPromo,
  };
}

export function buildDeletePayload(id: string): DeleteProductPayload {
  return {
    action: 'delete',
    id,
  };
}

export function parsePackQty(value: unknown): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const normalized = String(value).trim();
  if (!normalized || !/^\d+$/.test(normalized)) {
    return null;
  }
  const parsed = Number(normalized);
  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : null;
}

export function parsePackSettingsResponse(raw: unknown): PackSettings | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  const record = raw as Record<string, unknown>;
  const source =
    record.data && typeof record.data === 'object' && !Array.isArray(record.data)
      ? (record.data as Record<string, unknown>)
      : record;
  const packPrice = parseOptionalPrice(source.pack_price);
  const packQty = parsePackQty(source.pack_qty);
  if (packPrice === null || packQty === null) {
    return null;
  }
  return {
    pack_price: packPrice,
    pack_qty: packQty,
  };
}

export function buildUpdatePackSettingsPayload(
  settings: PackSettings
): UpdatePackSettingsPayload {
  return {
    action: 'update_pack_settings',
    pack_price: Number(settings.pack_price),
    pack_qty: Number(settings.pack_qty),
  };
}
