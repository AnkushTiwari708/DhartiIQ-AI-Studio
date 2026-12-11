import { MonthlyRainfallPoint } from '../types/agriculture';

const BASE_MONTHLY_PATTERN = [
  { month: 'Jan', weight: 0.015, tempMinC: 9.5, tempMaxC: 24.5 },
  { month: 'Feb', weight: 0.012, tempMinC: 11.8, tempMaxC: 27.8 },
  { month: 'Mar', weight: 0.010, tempMinC: 16.5, tempMaxC: 33.4 },
  { month: 'Apr', weight: 0.008, tempMinC: 22.0, tempMaxC: 38.8 },
  { month: 'May', weight: 0.015, tempMinC: 25.8, tempMaxC: 41.6 },
  { month: 'Jun', weight: 0.135, tempMinC: 24.8, tempMaxC: 36.2 },
  { month: 'Jul', weight: 0.305, tempMinC: 23.2, tempMaxC: 30.4 },
  { month: 'Aug', weight: 0.285, tempMinC: 22.8, tempMaxC: 29.1 },
  { month: 'Sep', weight: 0.165, tempMinC: 21.9, tempMaxC: 30.8 },
  { month: 'Oct', weight: 0.032, tempMinC: 17.8, tempMaxC: 31.6 },
  { month: 'Nov', weight: 0.010, tempMinC: 13.0, tempMaxC: 28.4 },
  { month: 'Dec', weight: 0.008, tempMinC: 9.8, tempMaxC: 25.2 },
];

export function getDistrictMonthlyRainfallDemo(
  avgAnnualMm: number,
  districtSeed: number
): MonthlyRainfallPoint[] {
  return BASE_MONTHLY_PATTERN.map((item, idx) => {
    const normalMm = Math.round(avgAnnualMm * item.weight);
    // Deterministic slight seasonal variance for demo illustration
    const varianceFactor = 1 + Math.sin((districtSeed + idx * 1.7) * 0.8) * 0.14;
    const demoRainfallMm = Math.max(0, Math.round(normalMm * varianceFactor));
    const tempDelta = ((districtSeed % 5) - 2) * 0.4;
    return {
      month: item.month,
      demoRainfallMm,
      historicalNormalMm: normalMm,
      tempMinC: Number((item.tempMinC + tempDelta).toFixed(1)),
      tempMaxC: Number((item.tempMaxC + tempDelta).toFixed(1)),
    };
  });
}

export const MP_SUBREGION_SEASONAL_DEMO = [
  { region: 'West MP (Malwa-Nimar)', kharifDemoMm: 812, kharifNormalMm: 790, rabiDemoMm: 42, rabiNormalMm: 48 },
  { region: 'Central MP (Vindhya-Narmada)', kharifDemoMm: 1088, kharifNormalMm: 1045, rabiDemoMm: 58, rabiNormalMm: 54 },
  { region: 'East MP (Kymore-Balaghat)', kharifDemoMm: 1184, kharifNormalMm: 1210, rabiDemoMm: 64, rabiNormalMm: 61 },
  { region: 'North MP (Gird-Chambal)', kharifDemoMm: 654, kharifNormalMm: 695, rabiDemoMm: 36, rabiNormalMm: 39 },
];

export const MP_RAINFALL_DEPARTURE_TREND_DEMO = [
  { year: '2016', westMpPct: 6, eastMpPct: 4, stateAvgMm: 1095 },
  { year: '2017', westMpPct: -14, eastMpPct: -11, stateAvgMm: 912 },
  { year: '2018', westMpPct: -4, eastMpPct: -7, stateAvgMm: 984 },
  { year: '2019', westMpPct: 24, eastMpPct: 12, stateAvgMm: 1245 },
  { year: '2020', westMpPct: 11, eastMpPct: 5, stateAvgMm: 1120 },
  { year: '2021', westMpPct: 3, eastMpPct: -2, stateAvgMm: 1048 },
  { year: '2022', westMpPct: 15, eastMpPct: 8, stateAvgMm: 1168 },
  { year: '2023', westMpPct: -8, eastMpPct: 2, stateAvgMm: 998 },
  { year: '2024', westMpPct: 9, eastMpPct: 6, stateAvgMm: 1114 },
  { year: '2025 (Demo)', westMpPct: 4, eastMpPct: 3, stateAvgMm: 1082 },
];
