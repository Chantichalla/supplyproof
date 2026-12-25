export function reconcile({ ordered, received, billed, price, factor }) {
  const inputs = [ordered, received, billed, factor];
  if (inputs.some(value => !/^\d+$/.test(String(value)))) throw new Error('Enter all quantities as whole numbers.');
  const numbers = inputs.map(Number);
  if (numbers.some(n => !Number.isSafeInteger(n) || n < 0) || !numbers[3]) {
    throw new Error('Use whole quantities and a positive conversion factor.');
  }
  if (!/^\d+(\.\d{1,2})?$/.test(String(price))) throw new Error('Enter a price with at most two decimal places.');
  const [whole, fraction = ''] = String(price).split('.');
  const paise = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  const delivered = numbers[1] * numbers[3];
  const difference = numbers[2] - delivered;
  const amount = difference * paise;
  if (![delivered, amount, paise].every(Number.isSafeInteger)) throw new Error('Values are too large.');
  return { delivered, difference, amount, shortage: numbers[0] - delivered };
}

