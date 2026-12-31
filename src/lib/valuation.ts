export type Valuation = "Excellent" | "Good" | "Average" | "Poor";

export function calculateCpp(
  cashPrice: number,
  awardFees: number,
  chaseEquivalentPoints: number,
): number {
  if (chaseEquivalentPoints <= 0) return 0;
  return ((cashPrice - awardFees) / chaseEquivalentPoints) * 100;
}

export function classifyCpp(cpp: number): Valuation {
  if (cpp >= 2) return "Excellent";
  if (cpp >= 1.5) return "Good";
  if (cpp >= 1) return "Average";
  return "Poor";
}

export function pointsAfterTransfer(
  partnerPoints: number,
  transferRatioNumerator = 1,
  transferRatioDenominator = 1,
  transferBonus = 1,
): number {
  if (transferRatioDenominator <= 0) return 0;
  return Math.ceil(
    (partnerPoints * transferRatioDenominator) /
      transferRatioNumerator /
      transferBonus,
  );
}
