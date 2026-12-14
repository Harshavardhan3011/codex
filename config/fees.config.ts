const fees = [
  { label: "Physical / Smart ID card", amount: 150 },
  { label: "AI Developer Tools Pack", amount: 300 },
] as const;

export const totalFee = fees.reduce((total, { amount }) => total + amount, 0);
export const formatFee = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
export const feeRows = (): [string, string][] => [
  ...fees.map(({ label, amount }): [string, string] => [
    label,
    formatFee(amount),
  ]),
  ["Total", formatFee(totalFee)],
];
