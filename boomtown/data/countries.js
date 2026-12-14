// Hand-built from public knowledge (2026-12-15): approximate annual population growth around 2023
// Migration-spike years (2022-23) replaced by longer-run rates for CAN, SGP, ARE, SAU, MLT, UKR, MHL.
// (World Bank / UN WPP 2024 style estimates, rounded) and whether a national electricity grid
// reaches most towns (a judgement call; false = low electrification or largely off-grid/fragmented).
// Kosovo uses the World Bank code XKX.

// ISO 3166-1 alpha-3 -> [annual population growth rate, national grid reaches most towns]
export const COUNTRY_GROWTH = {
  // ---- North America ----
  USA: [0.005, true], CAN: [0.012, true], MEX: [0.008, true], GRL: [0.001, false],
  BMU: [-0.002, true], SPM: [-0.005, true],
  // ---- Central America & Caribbean ----
  GTM: [0.015, true], BLZ: [0.014, true], SLV: [0.004, true], HND: [0.015, true],
  NIC: [0.014, true], CRI: [0.006, true], PAN: [0.013, true],
  CUB: [-0.010, true], JAM: [-0.001, true], HTI: [0.012, false], DOM: [0.009, true],
  PRI: [-0.003, true], BHS: [0.005, true], TCA: [0.010, true], CYM: [0.015, true],
  VIR: [-0.006, true], VGB: [0.007, true], AIA: [0.008, true], KNA: [0.002, true],
  ATG: [0.006, true], MSR: [0.000, true], GLP: [-0.005, true], DMA: [0.002, true],
  MTQ: [-0.008, true], LCA: [0.003, true], VCT: [-0.003, true], BRB: [0.001, true],
  GRD: [0.006, true], TTO: [0.002, true], ABW: [0.001, true], CUW: [0.002, true],
  BES: [0.010, true], SXM: [0.008, true], MAF: [0.000, true], BLM: [0.005, true],
  // ---- South America ----
  COL: [0.011, true], VEN: [0.005, true], GUY: [0.006, true], SUR: [0.009, true],
  GUF: [0.025, true], ECU: [0.009, true], PER: [0.011, true], BRA: [0.005, true],
  BOL: [0.014, true], PRY: [0.012, true], CHL: [0.006, true], ARG: [0.006, true],
  URY: [0.001, true], FLK: [0.005, true],
  // ---- Western & Northern Europe ----
  GBR: [0.010, true], IRL: [0.019, true], IMN: [0.004, true], JEY: [0.008, true],
  GGY: [0.004, true], FRA: [0.003, true], MCO: [0.003, true], BEL: [0.008, true],
  NLD: [0.008, true], LUX: [0.017, true], DEU: [0.004, true], AUT: [0.009, true],
  CHE: [0.016, true], LIE: [0.006, true], ESP: [0.010, true], AND: [0.012, true],
  PRT: [0.009, true], GIB: [0.002, true], ITA: [-0.001, true], SMR: [0.000, true],
  VAT: [0.000, true], MLT: [0.015, true], DNK: [0.007, true], FRO: [0.009, true],
  NOR: [0.010, true], SWE: [0.006, true], FIN: [0.004, true], ALA: [0.005, true],
  ISL: [0.022, true],
  // ---- Central & Eastern Europe ----
  POL: [-0.003, true], CZE: [0.006, true], SVK: [0.000, true], HUN: [-0.003, true],
  SVN: [0.004, true], HRV: [-0.003, true], BIH: [-0.007, true], SRB: [-0.007, true],
  MNE: [-0.001, true], XKX: [-0.010, true], MKD: [-0.005, true], ALB: [-0.011, true],
  GRC: [-0.003, true], BGR: [-0.006, true], ROU: [-0.004, true], MDA: [-0.012, true],
  UKR: [-0.008, true], BLR: [-0.005, true], LTU: [0.006, true], LVA: [-0.006, true],
  EST: [0.004, true], RUS: [-0.002, true], CYP: [0.013, true],
  // ---- Caucasus & Central Asia ----
  GEO: [0.004, true], ARM: [0.012, true], AZE: [0.006, true], KAZ: [0.013, true],
  UZB: [0.020, true], TKM: [0.013, true], KGZ: [0.016, true], TJK: [0.019, true],
  // ---- Middle East ----
  TUR: [0.002, true], SYR: [0.020, true], LBN: [0.000, true], ISR: [0.017, true],
  PSE: [0.024, true], JOR: [0.013, true], IRQ: [0.021, true], IRN: [0.007, true],
  SAU: [0.017, true], KWT: [0.025, true], BHR: [0.012, true], QAT: [0.020, true],
  ARE: [0.020, true], OMN: [0.026, true], YEM: [0.022, false],
  // ---- North Africa ----
  EGY: [0.016, true], LBY: [0.011, true], TUN: [0.008, true], DZA: [0.016, true],
  MAR: [0.010, true], ESH: [0.018, true], SDN: [0.020, false], SSD: [0.017, false],
  // ---- West Africa ----
  MRT: [0.026, false], SEN: [0.025, true], GMB: [0.024, true], GNB: [0.022, false],
  GIN: [0.024, false], SLE: [0.021, false], LBR: [0.021, false], CIV: [0.025, true],
  MLI: [0.030, false], BFA: [0.025, false], GHA: [0.019, true], TGO: [0.023, false],
  BEN: [0.027, false], NER: [0.036, false], NGA: [0.024, true], CPV: [0.008, true],
  SHN: [0.000, true],
  // ---- Central Africa ----
  TCD: [0.032, false], CMR: [0.026, true], CAF: [0.025, false], GNQ: [0.024, false],
  GAB: [0.021, true], COG: [0.024, false], COD: [0.032, false], STP: [0.019, true],
  AGO: [0.031, false],
  // ---- East Africa ----
  ETH: [0.026, false], ERI: [0.017, false], DJI: [0.014, false], SOM: [0.031, false],
  KEN: [0.020, true], UGA: [0.028, false], RWA: [0.022, true], BDI: [0.027, false],
  TZA: [0.029, false], MOZ: [0.028, false], MWI: [0.026, false], ZMB: [0.028, false],
  ZWE: [0.020, true], MDG: [0.024, false], COM: [0.019, true], MUS: [-0.001, true],
  SYC: [0.005, true], REU: [0.006, true], MYT: [0.030, true],
  // ---- Southern Africa ----
  ZAF: [0.013, true], NAM: [0.015, true], BWA: [0.017, true], LSO: [0.011, false],
  SWZ: [0.008, true],
  // ---- South Asia ----
  IND: [0.008, true], PAK: [0.020, true], BGD: [0.011, true], NPL: [0.005, true],
  BTN: [0.006, true], LKA: [0.003, true], MDV: [0.008, true], AFG: [0.027, false],
  // ---- East Asia ----
  CHN: [-0.001, true], HKG: [0.010, true], MAC: [0.010, true], TWN: [0.001, true],
  MNG: [0.014, true], PRK: [0.003, false], KOR: [0.001, true], JPN: [-0.005, true],
  // ---- Southeast Asia ----
  MMR: [0.007, false], THA: [0.001, true], LAO: [0.014, true], KHM: [0.012, true],
  VNM: [0.007, true], MYS: [0.011, true], SGP: [0.012, true], BRN: [0.008, true],
  IDN: [0.008, true], TLS: [0.015, true], PHL: [0.008, true],
  // ---- Oceania ----
  AUS: [0.024, true], NZL: [0.020, true], PNG: [0.019, false], SLB: [0.023, false],
  VUT: [0.023, false], NCL: [0.003, true], FJI: [0.004, true], WSM: [0.010, true],
  ASM: [-0.012, true], TON: [-0.008, true], TUV: [0.005, true], KIR: [0.016, false],
  NRU: [0.011, true], MHL: [-0.015, true], FSM: [-0.005, false], PLW: [0.002, true],
  GUM: [0.005, true], MNP: [-0.010, true], PYF: [0.004, true], COK: [0.000, true],
  NIU: [-0.005, true], TKL: [0.010, true], WLF: [-0.010, true],
};

// [year, world annual growth rate]; UN WPP 2024 medium-variant-like path
// (world peaks ~10.3 billion in the mid-2080s, then slowly declines; held flat after 2100 as a game assumption)
export const WORLD_GROWTH_PATH = [
  [2024, 0.0087], [2030, 0.0076], [2040, 0.0057], [2050, 0.0040], [2060, 0.0025],
  [2070, 0.0012], [2084, 0.0], [2100, -0.0012], [2200, 0.0],
];
