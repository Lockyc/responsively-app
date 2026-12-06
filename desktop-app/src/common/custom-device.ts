/**
 * Rules for user-defined devices, shared by the Device Manager form and the
 * MCP save_device tool so both build the same device from the same input.
 */

export const DESKTOP_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/87.0.4280.88 Safari/537.36';
export const PHONE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 13_2_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.0.3 Mobile/15E148 Safari/604.1';

export const CUSTOM_DEVICE_MIN_SIZE = 50;
export const CUSTOM_DEVICE_MAX_SIZE = 6000;

export const CUSTOM_DEVICE_TYPES = ['phone', 'tablet', 'notebook'] as const;
export type CustomDeviceType = (typeof CUSTOM_DEVICE_TYPES)[number];

export const DUPLICATE_DEVICE_NAME_MESSAGE =
  'A device with this name already exists, try a different name.';

/** The user agent and capabilities a form factor implies when none are given. */
export const formFactorDefaults = (type: string) =>
  type === 'notebook'
    ? {userAgent: DESKTOP_UA, isTouchCapable: false, isMobileCapable: false}
    : {userAgent: PHONE_UA, isTouchCapable: true, isMobileCapable: true};

export const capabilitiesOf = (isTouchCapable: boolean, isMobileCapable: boolean): string[] => [
  ...(isTouchCapable ? ['touch'] : []),
  ...(isMobileCapable ? ['mobile'] : []),
];

export const isValidCustomDeviceSize = (size: number) =>
  Number.isInteger(size) && size >= CUSTOM_DEVICE_MIN_SIZE && size <= CUSTOM_DEVICE_MAX_SIZE;

/** JSON with object keys sorted, so equal content serialises the same whatever its key order. */
const canonicalJson = (value: unknown): string =>
  JSON.stringify(value, (_key, item) =>
    item !== null && typeof item === 'object' && !Array.isArray(item)
      ? Object.fromEntries(Object.entries(item).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
      : item
  );

/**
 * A short content hash of a saved value. A writer passes back the revision it
 * last read, and a save over a value that has since changed is refused.
 */
export const revisionOf = (value: unknown): string => {
  const text = canonicalJson(value);
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
};
