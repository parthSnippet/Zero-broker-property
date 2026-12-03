export function formatINR(amount: number, unit?: 'month' | 'total'): string {
  if (amount >= 10000000) {
    const cr = (amount / 10000000).toFixed(2).replace(/\.00$/, '');
    return `₹${cr} Cr`;
  }
  if (amount >= 100000) {
    const lac = (amount / 100000).toFixed(2).replace(/\.00$/, '');
    return `₹${lac} Lakh`;
  }
  const formatted = amount.toLocaleString('en-IN');
  return unit === 'month' ? `₹${formatted}/mo` : `₹${formatted}`;
}

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10) return phone;
  const lastThree = digits.slice(-3);
  const firstFive = digits.slice(-10, -5);
  return `+91 ${firstFive} ••${lastThree}`;
}
