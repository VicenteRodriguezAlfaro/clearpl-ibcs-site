export interface RawPLNode {
  id: string;
  label: string;
  actual: number;
  plan: number;
  previousYear: number;
  forecast: number;
  comment?: string;
  isExpense?: boolean;
  rowKind?: "normal" | "subtotal" | "total";
  children?: RawPLNode[];
}

export interface PLDataset {
  id: string;
  name: string;
  subtitle: string;
  currency: string;
  period: string;
  rows: RawPLNode[];
}

export const SAMPLE_DATASETS: PLDataset[] = [
  {
    id: "saas",
    name: "B2B SaaS — Q4 FY26 P&L",
    subtitle: "Cloud software ARR, COGS hosting, OpEx & EBITDA",
    currency: "$",
    period: "Q4 FY2026 (YTD)",
    rows: [
      {
        id: "rev",
        label: "Total Revenue",
        actual: 48_650_000,
        plan: 46_200_000,
        previousYear: 39_100_000,
        forecast: 49_400_000,
        rowKind: "subtotal",
        comment: "Enterprise expansion beat plan by +5.3%",
        children: [
          {
            id: "rev-sub",
            label: "Subscription ARR",
            actual: 41_900_000,
            plan: 39_500_000,
            previousYear: 33_200_000,
            forecast: 42_600_000,
            comment: "118% net dollar retention in EMEA & US"
          },
          {
            id: "rev-ps",
            label: "Implementation & Services",
            actual: 4_850_000,
            plan: 5_100_000,
            previousYear: 4_350_000,
            forecast: 4_900_000,
            comment: "2 onboarding milestones shifted to Q1"
          },
          {
            id: "rev-usage",
            label: "Usage & API Overages",
            actual: 1_900_000,
            plan: 1_600_000,
            previousYear: 1_550_000,
            forecast: 1_900_000,
            comment: "AI analytics add-on adoption surged"
          }
        ]
      },
      {
        id: "cogs",
        label: "Cost of Revenue (COGS)",
        actual: 9_820_000,
        plan: 10_350_000,
        previousYear: 9_150_000,
        forecast: 9_950_000,
        isExpense: true,
        rowKind: "subtotal",
        comment: "Reserved cloud instances saved $530K vs plan",
        children: [
          {
            id: "cogs-cloud",
            label: "Cloud Infrastructure & Hosting",
            actual: 5_420_000,
            plan: 6_050_000,
            previousYear: 5_180_000,
            forecast: 5_500_000,
            isExpense: true,
            comment: "Azure commitment discount applied in Oct"
          },
          {
            id: "cogs-sup",
            label: "Customer Support & Success",
            actual: 3_150_000,
            plan: 3_050_000,
            previousYear: 2_820_000,
            forecast: 3_200_000,
            isExpense: true,
            comment: "2 senior TAM hires accelerated"
          },
          {
            id: "cogs-pay",
            label: "Payment Processing & Third-Party",
            actual: 1_250_000,
            plan: 1_250_000,
            previousYear: 1_150_000,
            forecast: 1_250_000,
            isExpense: true
          }
        ]
      },
      {
        id: "gp",
        label: "Gross Profit",
        actual: 38_830_000,
        plan: 35_850_000,
        previousYear: 29_950_000,
        forecast: 39_450_000,
        rowKind: "subtotal",
        comment: "79.8% gross margin (+2.2 pts vs budget)"
      },
      {
        id: "opex",
        label: "Operating Expenses (OpEx)",
        actual: 28_940_000,
        plan: 28_100_000,
        previousYear: 24_800_000,
        forecast: 29_150_000,
        isExpense: true,
        rowKind: "subtotal",
        comment: "Over plan due to accelerated Q4 sales spiffs",
        children: [
          {
            id: "opex-rd",
            label: "Research & Development (R&D)",
            actual: 11_400_000,
            plan: 11_800_000,
            previousYear: 9_900_000,
            forecast: 11_550_000,
            isExpense: true,
            comment: "3 engineering reqs deferred to Q1"
          },
          {
            id: "opex-sm",
            label: "Sales & Marketing (S&M)",
            actual: 12_640_000,
            plan: 11_350_000,
            previousYear: 10_400_000,
            forecast: 12_700_000,
            isExpense: true,
            comment: "Higher commissions from Q4 enterprise beat"
          },
          {
            id: "opex-ga",
            label: "General & Administrative (G&A)",
            actual: 4_900_000,
            plan: 4_950_000,
            previousYear: 4_500_000,
            forecast: 4_900_000,
            isExpense: true,
            comment: "SOC 2 Type II audit completed under budget"
          }
        ]
      },
      {
        id: "ebitda",
        label: "EBITDA",
        actual: 9_890_000,
        plan: 7_750_000,
        previousYear: 5_150_000,
        forecast: 10_300_000,
        rowKind: "subtotal",
        comment: "20.3% EBITDA margin — Rule of 40 at 44.7%"
      },
      {
        id: "da",
        label: "Depreciation & Amortization",
        actual: 1_420_000,
        plan: 1_400_000,
        previousYear: 1_280_000,
        forecast: 1_420_000,
        isExpense: true
      },
      {
        id: "tax",
        label: "Income Tax & Interest Expense",
        actual: 1_680_000,
        plan: 1_450_000,
        previousYear: 980_000,
        forecast: 1_750_000,
        isExpense: true,
        comment: "Higher pre-tax profit increased effective tax"
      },
      {
        id: "net",
        label: "Net Income",
        actual: 6_790_000,
        plan: 4_900_000,
        previousYear: 2_890_000,
        forecast: 7_130_000,
        rowKind: "total",
        comment: "+38.6% vs Plan · +134.9% YoY breakthrough"
      }
    ]
  },
  {
    id: "retail",
    name: "Omnichannel Retail — FY26",
    subtitle: "Flagship stores, DTC e-commerce & supply chain",
    currency: "€",
    period: "Full Year 2026",
    rows: [
      {
        id: "r-rev",
        label: "Total Net Sales",
        actual: 124_400_000,
        plan: 120_000_000,
        previousYear: 112_800_000,
        forecast: 125_100_000,
        rowKind: "subtotal",
        comment: "Black Friday & Holiday DTC led +3.7% beat",
        children: [
          {
            id: "r-stores",
            label: "Retail Store Sales",
            actual: 74_200_000,
            plan: 75_500_000,
            previousYear: 72_400_000,
            forecast: 74_500_000,
            comment: "Foot traffic softer in urban malls"
          },
          {
            id: "r-dtc",
            label: "E-Commerce DTC",
            actual: 38_900_000,
            plan: 33_500_000,
            previousYear: 29_600_000,
            forecast: 39_300_000,
            comment: "Mobile app checkout conversion +18%"
          },
          {
            id: "r-wh",
            label: "Wholesale Partners",
            actual: 11_300_000,
            plan: 11_000_000,
            previousYear: 10_800_000,
            forecast: 11_300_000
          }
        ]
      },
      {
        id: "r-cogs",
        label: "Merchandise & Logistics Cost",
        actual: 68_150_000,
        plan: 67_200_000,
        previousYear: 64_100_000,
        forecast: 68_400_000,
        isExpense: true,
        rowKind: "subtotal",
        comment: "Container freight rates spiked in Q3",
        children: [
          {
            id: "r-merch",
            label: "Cost of Merchandise",
            actual: 56_800_000,
            plan: 56_900_000,
            previousYear: 54_200_000,
            forecast: 57_000_000,
            isExpense: true
          },
          {
            id: "r-ship",
            label: "Fulfillment & Last-Mile Shipping",
            actual: 11_350_000,
            plan: 10_300_000,
            previousYear: 9_900_000,
            forecast: 11_400_000,
            isExpense: true,
            comment: "Higher DTC parcel volume & express shipping"
          }
        ]
      },
      {
        id: "r-gp",
        label: "Gross Margin",
        actual: 56_250_000,
        plan: 52_800_000,
        previousYear: 48_700_000,
        forecast: 56_700_000,
        rowKind: "subtotal",
        comment: "45.2% margin (+1.2 pts vs budget)"
      },
      {
        id: "r-opex",
        label: "Operating Expenses",
        actual: 42_100_000,
        plan: 41_400_000,
        previousYear: 39_600_000,
        forecast: 42_250_000,
        isExpense: true,
        rowKind: "subtotal",
        children: [
          {
            id: "r-pay",
            label: "Store Payroll & Operations",
            actual: 21_400_000,
            plan: 21_900_000,
            previousYear: 20_800_000,
            forecast: 21_500_000,
            isExpense: true,
            comment: "Smart shift scheduling reduced overtime"
          },
          {
            id: "r-mkt",
            label: "Performance Marketing",
            actual: 12_900_000,
            plan: 11_600_000,
            previousYear: 11_100_000,
            forecast: 12_950_000,
            isExpense: true,
            comment: "Paid social investment scaled for DTC push"
          },
          {
            id: "r-rent",
            label: "Store Rent & Facilities",
            actual: 7_800_000,
            plan: 7_900_000,
            previousYear: 7_700_000,
            forecast: 7_800_000,
            isExpense: true
          }
        ]
      },
      {
        id: "r-ebitda",
        label: "Operating Profit (EBIT)",
        actual: 14_150_000,
        plan: 11_400_000,
        previousYear: 9_100_000,
        forecast: 14_450_000,
        rowKind: "subtotal",
        comment: "Strong operating leverage from DTC channel"
      },
      {
        id: "r-tax",
        label: "Financial Costs & Income Tax",
        actual: 3_420_000,
        plan: 2_950_000,
        previousYear: 2_540_000,
        forecast: 3_480_000,
        isExpense: true
      },
      {
        id: "r-net",
        label: "Net Income",
        actual: 10_730_000,
        plan: 8_450_000,
        previousYear: 6_560_000,
        forecast: 10_970_000,
        rowKind: "total",
        comment: "Record €10.7M net profit (+27.0% vs Plan)"
      }
    ]
  },
  {
    id: "industrial",
    name: "LATAM Industrial Group",
    subtitle: "Export manufacturing, raw materials & plant EBITDA",
    currency: "$",
    period: "YTD Nov 2026",
    rows: [
      {
        id: "m-rev",
        label: "Total Revenue",
        actual: 86_200_000,
        plan: 88_500_000,
        previousYear: 81_400_000,
        forecast: 87_000_000,
        rowKind: "subtotal",
        comment: "Export volume softer due to FX headwinds",
        children: [
          {
            id: "m-dom",
            label: "Domestic Industrial Sales",
            actual: 52_400_000,
            plan: 51_000_000,
            previousYear: 48_900_000,
            forecast: 52_900_000,
            comment: "Mining & energy contracts ahead of plan"
          },
          {
            id: "m-exp",
            label: "International Exports",
            actual: 33_800_000,
            plan: 37_500_000,
            previousYear: 32_500_000,
            forecast: 34_100_000,
            comment: "Port congestion delayed 2 shipments"
          }
        ]
      },
      {
        id: "m-cogs",
        label: "Direct Manufacturing Costs",
        actual: 54_900_000,
        plan: 58_100_000,
        previousYear: 53_800_000,
        forecast: 55_300_000,
        isExpense: true,
        rowKind: "subtotal",
        comment: "Solar PPA & procurement renegotiation saved $3.2M",
        children: [
          {
            id: "m-raw",
            label: "Raw Materials & Commodities",
            actual: 36_100_000,
            plan: 38_400_000,
            previousYear: 35_900_000,
            forecast: 36_300_000,
            isExpense: true,
            comment: "Bulk steel hedging locked favorable pricing"
          },
          {
            id: "m-eng",
            label: "Plant Energy & Utilities",
            actual: 7_200_000,
            plan: 8_300_000,
            previousYear: 7_100_000,
            forecast: 7_300_000,
            isExpense: true,
            comment: "Renewable solar contract lowered kWh cost"
          },
          {
            id: "m-lab",
            label: "Direct Plant Labor",
            actual: 11_600_000,
            plan: 11_400_000,
            previousYear: 10_800_000,
            forecast: 11_700_000,
            isExpense: true
          }
        ]
      },
      {
        id: "m-gp",
        label: "Gross Profit",
        actual: 31_300_000,
        plan: 30_400_000,
        previousYear: 27_600_000,
        forecast: 31_700_000,
        rowKind: "subtotal",
        comment: "Cost discipline protected +$900K gross profit beat"
      },
      {
        id: "m-opex",
        label: "SG&A & Distribution",
        actual: 14_800_000,
        plan: 15_100_000,
        previousYear: 14_200_000,
        forecast: 14_900_000,
        isExpense: true,
        rowKind: "subtotal"
      },
      {
        id: "m-ebitda",
        label: "EBITDA",
        actual: 16_500_000,
        plan: 15_300_000,
        previousYear: 13_400_000,
        forecast: 16_800_000,
        rowKind: "subtotal",
        comment: "19.1% EBITDA margin (+1.8 pts vs Plan)"
      },
      {
        id: "m-da",
        label: "Depreciation, Interest & Tax",
        actual: 6_250_000,
        plan: 6_100_000,
        previousYear: 5_850_000,
        forecast: 6_300_000,
        isExpense: true
      },
      {
        id: "m-net",
        label: "Net Income",
        actual: 10_250_000,
        plan: 9_200_000,
        previousYear: 7_550_000,
        forecast: 10_500_000,
        rowKind: "total",
        comment: "+11.4% above plan despite lower export top-line"
      }
    ]
  }
];
