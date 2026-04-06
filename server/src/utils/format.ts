/**
 * formatCurrency - Formats numbers to Indian Rupee (INR) format
 * Example: 123456.78 -> ₹1,23,456.78
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount);
};

/**
 * parseIndianNumber - Parses Indian formatted amount strings correctly
 * Example: "1,23,456" -> 123456
 * Example: "1.23.456,78" may be handled depending on local format, but standard Indian uses commas 
 */
export const parseIndianNumber = (str: string): number => {
  if (!str) return 0;
  // Remove spaces, commas, and formatting characters
  const cleanStr = str.replace(/[^\d.-]/g, '');
  const parsed = parseFloat(cleanStr);
  return isNaN(parsed) ? 0 : parsed;
};
