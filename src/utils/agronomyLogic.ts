import { CropProfile, MPDistrict, SoilInput, SoilParameterEvaluation } from '../types/agriculture';

export function evaluateSoilProfile(input: SoilInput): {
  evaluations: SoilParameterEvaluation[];
  overallStatus: 'Balanced' | 'Needs Attention' | 'Corrective Action Advised';
  interpretation: string;
  suggestions: string[];
} {
  // 1. Soil pH (ICAR neutral ideal 6.5 - 7.5; MP black soils often 7.2 - 8.1)
  const phRating =
    input.ph < 6.0 ? 'Acidic' : input.ph <= 7.6 ? 'Optimal' : input.ph <= 8.2 ? 'Medium' : 'Alkaline';
  const phPercent =
    input.ph >= 6.5 && input.ph <= 7.5
      ? 100
      : Math.max(35, Math.round(100 - Math.abs(input.ph - 7.0) * 22));

  // 2. Organic Carbon (%)
  const ocRating = input.organicCarbon < 0.5 ? 'Low' : input.organicCarbon <= 0.75 ? 'Medium' : 'High';
  const ocPercent = Math.min(120, Math.round((input.organicCarbon / 0.75) * 100));

  // 3. Nitrogen (kg/ha)
  const nRating = input.nitrogen < 280 ? 'Low' : input.nitrogen <= 560 ? 'Medium' : 'High';
  const nPercent = Math.min(120, Math.round((input.nitrogen / 320) * 100));

  // 4. Phosphorus (kg/ha)
  const pRating = input.phosphorus < 10 ? 'Low' : input.phosphorus <= 25 ? 'Medium' : 'High';
  const pPercent = Math.min(120, Math.round((input.phosphorus / 25) * 100));

  // 5. Potassium (kg/ha)
  const kRating = input.potassium < 108 ? 'Low' : input.potassium <= 280 ? 'Medium' : 'High';
  const kPercent = Math.min(120, Math.round((input.potassium / 280) * 100));

  const evaluations: SoilParameterEvaluation[] = [
    {
      key: 'ph',
      label: 'Soil pH',
      value: input.ph,
      unit: 'pH',
      optimalRange: '6.5 – 7.5',
      rating: phRating,
      percentOfOptimal: phPercent,
      note:
        input.ph > 7.8
          ? 'Mildly to strongly alkaline; may reduce Zinc and Phosphorus availability.'
          : input.ph < 6.2
            ? 'Acidic tendency; monitor calcium/lime buffering for pulses and oilseeds.'
            : 'Favorable reaction for nutrient solubility across major MP crops.',
    },
    {
      key: 'organicCarbon',
      label: 'Organic Carbon',
      value: input.organicCarbon,
      unit: '%',
      optimalRange: '0.50 – 0.75 %',
      rating: ocRating,
      percentOfOptimal: ocPercent,
      note:
        input.organicCarbon < 0.5
          ? 'Below ideal threshold; limits microbial activity and moisture retention.'
          : 'Adequate organic matter supporting black/loam soil structure.',
    },
    {
      key: 'nitrogen',
      label: 'Available Nitrogen (N)',
      value: input.nitrogen,
      unit: 'kg/ha',
      optimalRange: '280 – 560 kg/ha',
      rating: nRating,
      percentOfOptimal: nPercent,
      note:
        input.nitrogen < 280
          ? 'Low available N; common in intensively cropped Malwa/Gird soils.'
          : 'Moderate to sufficient vegetative nitrogen supply.',
    },
    {
      key: 'phosphorus',
      label: 'Available Phosphorus (P)',
      value: input.phosphorus,
      unit: 'kg/ha',
      optimalRange: '12 – 25 kg/ha',
      rating: pRating,
      percentOfOptimal: pPercent,
      note:
        input.phosphorus < 12
          ? 'Deficient P; limits root establishment and pulse nodulation.'
          : 'Satisfactory P availability when pH remains below 7.8.',
    },
    {
      key: 'potassium',
      label: 'Available Potassium (K)',
      value: input.potassium,
      unit: 'kg/ha',
      optimalRange: '140 – 280 kg/ha',
      rating: kRating,
      percentOfOptimal: kPercent,
      note:
        input.potassium >= 280
          ? 'High reserve typical of smectite clay Vertisols in Madhya Pradesh.'
          : input.potassium < 110
            ? 'Low K; raises lodging and drought-stress vulnerability.'
            : 'Adequate exchangeable potassium for grain filling.',
    },
  ];

  const issuesCount =
    (phRating === 'Acidic' || phRating === 'Alkaline' ? 1 : 0) +
    (ocRating === 'Low' ? 1 : 0) +
    (nRating === 'Low' ? 1 : 0) +
    (pRating === 'Low' ? 1 : 0) +
    (kRating === 'Low' ? 1 : 0);

  const overallStatus =
    issuesCount === 0 ? 'Balanced' : issuesCount <= 2 ? 'Needs Attention' : 'Corrective Action Advised';

  const interpretationParts: string[] = [];
  if (input.ph > 7.8 && input.phosphorus <= 20) {
    interpretationParts.push(
      'Alkaline soil reaction (pH > 7.8) increases calcium-phosphate fixation, reducing effective Phosphorus uptake even when soil P appears moderate.'
    );
  } else if (input.ph < 6.2) {
    interpretationParts.push(
      'Mild soil acidity (pH < 6.2) can restrict Rhizobium nodulation in pulses and soybean.'
    );
  } else {
    interpretationParts.push('Soil pH sits within a workable agronomic window for most Madhya Pradesh field crops.');
  }

  if (input.organicCarbon < 0.5) {
    interpretationParts.push(
      'Low Organic Carbon (< 0.50%) reduces water-holding resilience during dry spells and lowers Nitrogen fertilizer use efficiency.'
    );
  } else {
    interpretationParts.push(
      'Organic Carbon supports healthy soil aggregation and buffering capacity.'
    );
  }

  const suggestions: string[] = [];
  if (input.organicCarbon < 0.55) {
    suggestions.push(
      'Incorporate 4–5 tonnes/ha of well-decomposed FYM or vermicompost before Kharif sowing, and retain soybean/wheat crop residue instead of burning.'
    );
  }
  if (input.nitrogen < 280) {
    suggestions.push(
      'Apply Nitrogen in 2–3 split doses (basal + active vegetative stage) and pair with Rhizobium/Azotobacter biofertilizer for legumes or cereals.'
    );
  }
  if (input.phosphorus < 15 || input.ph > 7.8) {
    suggestions.push(
      'Prefer Single Super Phosphate (SSP) enriched with organic manure or PSB (Phosphate Solubilizing Bacteria) in bands near the root zone to curb alkaline P-fixation.'
    );
  }
  if (input.ph > 8.2) {
    suggestions.push(
      'Evaluate gypsum requirement and ensure surface drainage in deep black soils to prevent sodicity buildup.'
    );
  }
  if (input.ph < 6.0) {
    suggestions.push(
      'Consider agricultural lime application based on buffer pH testing prior to Kharif planting.'
    );
  }
  if (input.potassium < 140) {
    suggestions.push('Supplement basal Potassium (MOP) according to crop uptake targets.');
  }
  if (suggestions.length === 0) {
    suggestions.push(
      'Maintain current soil fertility through balanced crop rotation (e.g., Soybean–Wheat or Maize–Chickpea) and periodic soil testing every 2 years.'
    );
  }

  return {
    evaluations,
    overallStatus,
    interpretation: interpretationParts.join(' '),
    suggestions,
  };
}

export interface CropInsightFactor {
  factor: string;
  impactScore: number; // -25 to +25
  detail: string;
}

export function generateExplainableCropInsight(params: {
  district: MPDistrict;
  crop: CropProfile;
  season: 'Kharif' | 'Rabi' | 'Zaid';
  soil: SoilInput;
}): {
  suitabilityLabel: 'Suitable (Demo Score)' | 'Moderately Suitable (Demo Score)' | 'Caution / High Risk (Demo Score)';
  compositeIndex: number;
  soilObservations: string[];
  recommendations: string[];
  factors: CropInsightFactor[];
  limitations: string[];
} {
  const { district, crop, season, soil } = params;
  const factors: CropInsightFactor[] = [];
  const soilObservations: string[] = [];
  const recommendations: string[] = [];

  // 1. Season alignment
  const seasonMatch = crop.season === season;
  factors.push({
    factor: 'Season Alignment',
    impactScore: seasonMatch ? 22 : -22,
    detail: seasonMatch
      ? `${crop.name} aligns with the ${season} growing calendar (${crop.sowingWindow}).`
      : `${crop.name} is primarily a ${crop.season} crop in MP; planting in ${season} carries severe thermal/moisture mismatch.`,
  });

  // 2. Agro-Climatic Zone / District Rainfall fit
  const zoneMatch = crop.preferredZones.includes(district.agroZone);
  const waterFit =
    crop.waterReqMm > 900 && district.avgRainfallMm < 950
      ? -14
      : zoneMatch
        ? 20
        : 6;
  factors.push({
    factor: 'District Zone & Moisture Fit',
    impactScore: waterFit,
    detail:
      waterFit < 0
        ? `${district.name} (${district.avgRainfallMm} mm avg rainfall) is moisture-constrained for high-water ${crop.name} (${crop.waterReqMm} mm req) without assured canal/tubewell irrigation.`
        : zoneMatch
          ? `${district.agroZone} (${district.dominantSoil}) is an established MP production zone for ${crop.name}.`
          : `${district.agroZone} is secondary for ${crop.name}; localized irrigation and variety selection will matter.`,
  });

  // 3. Soil pH fit
  const [minPh, maxPh] = crop.optimalPh;
  const phDiff = soil.ph < minPh ? minPh - soil.ph : soil.ph > maxPh ? soil.ph - maxPh : 0;
  const phImpact = phDiff === 0 ? 18 : phDiff <= 0.4 ? 6 : -14;
  factors.push({
    factor: 'Soil pH Compatibility',
    impactScore: phImpact,
    detail:
      phDiff === 0
        ? `Entered pH ${soil.ph.toFixed(1)} sits inside ${crop.name}'s optimal ${minPh}–${maxPh} range.`
        : `Entered pH ${soil.ph.toFixed(1)} deviates from ${crop.name}'s preferred ${minPh}–${maxPh} range.`,
  });
  soilObservations.push(
    phDiff === 0
      ? `Soil pH (${soil.ph.toFixed(1)}) is favorable for ${crop.name} root nutrient uptake.`
      : `Soil pH (${soil.ph.toFixed(1)}) sits outside the ideal ${minPh}–${maxPh} window; watch micronutrient availability.`
  );

  // 4. Nitrogen & Organic Carbon balance
  const nOk = soil.nitrogen >= crop.optimalN[0];
  const ocOk = soil.organicCarbon >= 0.5;
  const nImpact = nOk && ocOk ? 16 : nOk || ocOk ? 6 : -10;
  factors.push({
    factor: 'Nitrogen & Carbon Reserve',
    impactScore: nImpact,
    detail: `N at ${soil.nitrogen} kg/ha (target >= ${crop.optimalN[0]} kg/ha) and OC at ${soil.organicCarbon.toFixed(2)}%.`,
  });
  soilObservations.push(
    `Available Nitrogen (${soil.nitrogen} kg/ha) is ${nOk ? 'sufficient' : 'below target'} for ${crop.name}; Organic Carbon (${soil.organicCarbon.toFixed(2)}%) is ${ocOk ? 'adequate' : 'low'}.`
  );

  // 5. Phosphorus & Potassium readiness
  const pOk = soil.phosphorus >= crop.optimalP[0];
  const kOk = soil.potassium >= crop.optimalK[0];
  const pkImpact = pOk && kOk ? 14 : pOk || kOk ? 5 : -12;
  factors.push({
    factor: 'P & K Fertility Readiness',
    impactScore: pkImpact,
    detail: `P: ${soil.phosphorus} kg/ha (target >= ${crop.optimalP[0]}), K: ${soil.potassium} kg/ha (target >= ${crop.optimalK[0]}).`,
  });
  soilObservations.push(
    `Phosphorus (${soil.phosphorus} kg/ha) is ${pOk ? 'adequate' : 'limiting'}, while Potassium (${soil.potassium} kg/ha) is ${kOk ? 'well-buffered' : 'below optimal'}.`
  );

  // Compute transparent 0-100 composite index from baseline 30 + sum(factors)
  const rawScore = 30 + factors.reduce((acc, f) => acc + f.impactScore, 0);
  const compositeIndex = Math.max(12, Math.min(96, rawScore));

  const suitabilityLabel =
    !seasonMatch || compositeIndex < 52
      ? 'Caution / High Risk (Demo Score)'
      : compositeIndex >= 74
        ? 'Suitable (Demo Score)'
        : 'Moderately Suitable (Demo Score)';

  // Actionable explainable recommendations
  if (!seasonMatch) {
    recommendations.push(
      `Switch season selection to ${crop.season} or pick a ${season}-adapted MP crop (e.g., ${
        season === 'Kharif' ? 'Soybean / Maize' : season === 'Rabi' ? 'Wheat / Chickpea' : 'Summer Moong'
      }).`
    );
  }
  if (!pOk) {
    recommendations.push(
      `Correct Phosphorus deficit (${soil.phosphorus} vs ${crop.optimalP[0]} kg/ha target) using basal SSP/DAP banded with PSB biofertilizer.`
    );
  }
  if (!ocOk) {
    recommendations.push(
      `Build Organic Carbon above 0.50% with composted FYM before sowing to improve moisture buffering in ${district.name}.`
    );
  }
  if (crop.waterReqMm > 900 && district.avgRainfallMm < 1000) {
    recommendations.push(
      `Verify assured supplemental irrigation before planting ${crop.name} in ${district.name}, or consider lower-water alternatives like Soybean or Maize.`
    );
  }
  recommendations.push(
    `Target ${crop.sowingWindow} and prioritize irrigation/weed control during ${crop.criticalStage}.`
  );

  const limitations = [
    'Transparent rule-based demo scoring: Not generated by a trained live ML model or real-time field sensor feed.',
    'Plot-level micronutrient data (Zinc, Sulphur, Boron) and Electrical Conductivity (EC) are not included in these 5 inputs.',
    'No live IMD weather forecast, groundwater table depth, or local mandi price feed is connected in MVP mode.',
  ];

  return {
    suitabilityLabel,
    compositeIndex,
    soilObservations,
    recommendations,
    factors,
    limitations,
  };
}
