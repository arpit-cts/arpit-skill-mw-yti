export const uint8ToBase64 = (arr: Uint8Array): string =>
  Buffer.from(arr).toString('base64');

export const isInvalidNumber = (val: number, min: number, max: number) => {
  return isNaN(val) || val < min || val > max;
};
