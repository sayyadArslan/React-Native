export const toNum = (s: string) => {
  const v = parseFloat(s);
  return isNaN(v) ? 0 : v;
};

export const fmt = (n: number) =>
  Number(n.toFixed(2)).toLocaleString('en-US', { maximumFractionDigits: 2 });

export const money = (n: number) => `Rs ${fmt(n)}`;