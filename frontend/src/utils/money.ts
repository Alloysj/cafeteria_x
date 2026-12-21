export const toMinorUnits = (amount: number) => Math.round(amount * 100);
export const formatMoney = (amount: number) =>
  new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    currencyDisplay: 'code',
  }).format(amount);
