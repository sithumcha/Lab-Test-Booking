/**
 * Formats a number as Sri Lankan Rupees (LKR)
 * @param {number} amount Amount to format
 * @returns {string} Formatted LKR string
 */
export const formatLKR = (amount) => {
  if (amount === undefined || amount === null) return 'Rs. 0.00';
  
  const formatted = Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  
  return `Rs. ${formatted}`;
};

export default formatLKR;
