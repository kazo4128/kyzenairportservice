import {
  getVehicleOption,
  PRICING_CONFIG,
  type VehicleTypeId,
} from "@/lib/pricing-config";

export interface InvoiceLineItem {
  label: string;
  amount: number;
  detail?: string;
}

export interface InvoiceBreakdown {
  lines: InvoiceLineItem[];
  countyLabel: string;
  taxRatePercent: string;
  totalDue: number;
}

type CountyTax = {
  label: string;
  rate: number;
};

const FUEL_SURCHARGE = 5;

const NJ_TAX: CountyTax = { label: "New Jersey Sales Tax", rate: 0.06625 };

const COUNTY_TAX_RULES: Array<{ pattern: RegExp; tax: CountyTax }> = [
  { pattern: /\bqueens\b/i, tax: { label: "Queens County Tax", rate: 0.08875 } },
  { pattern: /\bbrooklyn\b|\bkings county\b/i, tax: { label: "Kings County Tax", rate: 0.08875 } },
  { pattern: /\bmanhattan\b|\bnew york,?\s*ny\b/i, tax: { label: "New York County Tax", rate: 0.08875 } },
  { pattern: /\bbronx\b/i, tax: { label: "Bronx County Tax", rate: 0.08875 } },
  { pattern: /\bstaten island\b|\brichmond county\b/i, tax: { label: "Richmond County Tax", rate: 0.08875 } },
  { pattern: /\bnassau\b/i, tax: { label: "Nassau County Tax", rate: 0.08625 } },
  { pattern: /\bsuffolk\b/i, tax: { label: "Suffolk County Tax", rate: 0.0875 } },
  { pattern: /\bwestchester\b/i, tax: { label: "Westchester County Tax", rate: 0.08375 } },
  { pattern: /\bbergen\b/i, tax: { label: "Bergen County NJ Tax", rate: 0.06625 } },
  { pattern: /\bessex\b/i, tax: { label: "Essex County NJ Tax", rate: 0.06625 } },
  { pattern: /\bhudson\b/i, tax: { label: "Hudson County NJ Tax", rate: 0.06625 } },
  { pattern: /\bpassaic\b/i, tax: { label: "Passaic County NJ Tax", rate: 0.06625 } },
  { pattern: /\bunion\b/i, tax: { label: "Union County NJ Tax", rate: 0.06625 } },
  { pattern: /\bmorris\b/i, tax: { label: "Morris County NJ Tax", rate: 0.06625 } },
  { pattern: /\bmonmouth\b/i, tax: { label: "Monmouth County NJ Tax", rate: 0.06625 } },
  { pattern: /\bmiddlesex\b/i, tax: { label: "Middlesex County NJ Tax", rate: 0.06625 } },
  { pattern: /\b,?\s*nj\b|\bnew jersey\b/i, tax: NJ_TAX },
];

const DEFAULT_NY_TAX: CountyTax = {
  label: "NY Metropolitan Sales Tax",
  rate: 0.08875,
};

function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

function roundToFive(value: number) {
  return Math.max(5, Math.round(value / 5) * 5);
}

function formatRatePercent(rate: number) {
  return `${(rate * 100).toFixed(3)}%`;
}

export function detectCountyTax(pickupAddress: string, dropoffAddress: string): CountyTax {
  const combined = `${pickupAddress} ${dropoffAddress}`;

  for (const rule of COUNTY_TAX_RULES) {
    if (rule.pattern.test(combined)) {
      return rule.tax;
    }
  }

  if (/\bny\b/i.test(combined)) {
    return DEFAULT_NY_TAX;
  }

  return NJ_TAX;
}

function transportationLine(
  amount: number,
  vehicleType?: string
): InvoiceLineItem {
  const vehicle = getVehicleOption((vehicleType as VehicleTypeId) || "sedan");
  const label =
    vehicle.multiplier > 1 ? `Transportation — ${vehicle.label}` : "Transportation Service";

  return { label, amount: roundToFive(amount) };
}

export function buildInvoiceBreakdown(input: {
  totalPrice: number;
  pickupAddress: string;
  dropoffAddress: string;
  distanceMiles?: number;
  vehicleType?: string;
}): InvoiceBreakdown {
  const totalDue = roundMoney(Math.max(0, input.totalPrice));
  const countyTax = detectCountyTax(input.pickupAddress, input.dropoffAddress);
  const vehicle = getVehicleOption((input.vehicleType as VehicleTypeId) || "sedan");
  const lines: InvoiceLineItem[] = [];

  const useSplit =
    input.distanceMiles != null &&
    input.distanceMiles > 0 &&
    totalDue > FUEL_SURCHARGE + 10;

  if (useSplit) {
    const base = roundToFive(PRICING_CONFIG.baseFare * vehicle.multiplier);
    const mileage = roundToFive(
      input.distanceMiles! * PRICING_CONFIG.perMileRate * vehicle.multiplier
    );

    if (base + mileage + FUEL_SURCHARGE <= totalDue) {
      lines.push({ label: "Base Fare", amount: base });
      lines.push({
        label: "Mileage",
        amount: mileage,
        detail: `${input.distanceMiles!.toFixed(1)} mi`,
      });
    } else {
      const serviceAmount = roundToFive(
        totalDue / (1 + countyTax.rate) - FUEL_SURCHARGE
      );
      lines.push(transportationLine(serviceAmount, input.vehicleType));
    }
  } else {
    const serviceAmount = roundToFive(
      totalDue / (1 + countyTax.rate) - FUEL_SURCHARGE
    );
    lines.push(transportationLine(serviceAmount, input.vehicleType));
  }

  lines.push({
    label: "Fuel & Regulatory Surcharge",
    amount: FUEL_SURCHARGE,
  });

  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  const taxAmount = roundMoney(Math.max(0, totalDue - subtotal));

  lines.push({
    label: `${countyTax.label} (${formatRatePercent(countyTax.rate)})`,
    amount: taxAmount,
  });

  return {
    lines,
    countyLabel: countyTax.label,
    taxRatePercent: formatRatePercent(countyTax.rate),
    totalDue,
  };
}
