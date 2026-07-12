/**
 * Converts satangs (integer) to baht (float with 2 decimals)
 * All amounts are stored as satangs to avoid floating point issues
 */
export const satangsToBaht = (satangs: number): number => {
  return satangs / 100;
};

/**
 * Converts baht (float) to satangs (integer)
 */
export const bahtToSatangs = (baht: number): number => {
  return Math.round(baht * 100);
};

/**
 * Formats a satang amount to Thai Baht display string
 * e.g. 150000 satangs → "฿1,500.00"
 */
export const formatCurrency = (satangs: number): string => {
  const baht = satangsToBaht(satangs);
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(baht);
};

/**
 * Formats amount without currency symbol for inputs
 */
export const formatAmount = (satangs: number): string => {
  const baht = satangsToBaht(satangs);
  return new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(baht);
};
