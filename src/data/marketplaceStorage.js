const CUSTOM_LISTINGS_KEY = 'bitebox_custom_listings_v1';
const LISTING_OVERRIDES_KEY = 'bitebox_listing_overrides_v1';
const REMOVED_LISTINGS_KEY = 'bitebox_removed_listings_v1';
const VENDOR_STATUS_KEY = 'bitebox_vendor_status_v1';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors
  }
}

export function getCustomListings() {
  return readJson(CUSTOM_LISTINGS_KEY, []);
}

export function saveCustomListings(list) {
  writeJson(CUSTOM_LISTINGS_KEY, list);
}

export function getListingOverrides() {
  return readJson(LISTING_OVERRIDES_KEY, {});
}

export function saveListingOverrides(overrides) {
  writeJson(LISTING_OVERRIDES_KEY, overrides);
}

export function getRemovedListingIds() {
  return readJson(REMOVED_LISTINGS_KEY, []);
}

export function saveRemovedListingIds(ids) {
  writeJson(REMOVED_LISTINGS_KEY, ids);
}

export function getVendorStatuses() {
  return readJson(VENDOR_STATUS_KEY, {});
}

export function saveVendorStatuses(map) {
  writeJson(VENDOR_STATUS_KEY, map);
}
