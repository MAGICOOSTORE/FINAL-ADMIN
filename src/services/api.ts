import type { PackSettings, Product, ProductMutationPayload } from '../types/product';
import {
  buildUpdatePackSettingsPayload,
  normalizeProductsResponse,
  parsePackSettingsResponse,
} from '../utils/productUtils';

export const GAS_API_URL =
  'https://script.google.com/macros/s/AKfycbz4es-XsljpngVDotq-B0flyEzshc6OHcWpZLsG_s_ypVC8J3Rpydu8jNOFBhLWIPe_/exec';

export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch(GAS_API_URL, {
    method: 'GET',
    redirect: 'follow',
  });

  if (!response.ok) {
    throw new Error(`Erreur serveur (${response.status})`);
  }

  const text = await response.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('Réponse invalide reçue depuis Google Apps Script.');
  }

  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    const record = parsed as Record<string, unknown>;
    if (record.error || record.status === 'error') {
      throw new Error(String(record.error || record.message || 'Erreur lors du chargement.'));
    }
  }

  return normalizeProductsResponse(parsed);
}

export async function fetchPackSettings(): Promise<PackSettings> {
  const separator = GAS_API_URL.includes('?') ? '&' : '?';
  const response = await fetch(`${GAS_API_URL}${separator}action=get_pack_settings`, {
    method: 'GET',
    redirect: 'follow',
  });

  if (!response.ok) {
    throw new Error(`Erreur serveur (${response.status})`);
  }

  const text = await response.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('Invalid response received for pack settings.');
  }

  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    const record = parsed as Record<string, unknown>;
    if (record.error || record.status === 'error') {
      throw new Error(String(record.error || record.message || 'Unable to load pack settings.'));
    }
  }

  const settings = parsePackSettingsResponse(parsed);
  if (settings === null) {
    throw new Error('Pack settings missing from server response.');
  }

  return settings;
}

export async function mutateProduct(payload: ProductMutationPayload): Promise<void> {
  const response = await fetch(GAS_API_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Erreur serveur (${response.status})`);
  }

  const text = await response.text();
  if (!text) {
    return;
  }

  try {
    const parsed = JSON.parse(text) as Record<string, unknown>;
    if (parsed && typeof parsed === 'object') {
      if (parsed.error || parsed.status === 'error' || parsed.success === false) {
        throw new Error(
          String(parsed.error || parsed.message || 'L’opération a échoué côté serveur.')
        );
      }
    }
  } catch (err) {
    if (err instanceof SyntaxError) {
      return;
    }
    throw err;
  }
}

export async function updatePackSettings(settings: PackSettings): Promise<void> {
  await mutateProduct(buildUpdatePackSettingsPayload(settings));
}
