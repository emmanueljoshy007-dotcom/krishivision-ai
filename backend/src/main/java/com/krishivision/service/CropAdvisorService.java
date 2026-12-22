package com.krishivision.service;

import org.springframework.stereotype.Service;

import java.util.*;

/**
 * Agronomic rule-based crop suitability advisor using published general Kerala/ICAR optimal ranges.
 * Transparently scored factor-by-factor (NOT a fabricated ML classifier).
 */
@Service
public class CropAdvisorService {

    public record SuitabilityRequest(
            Double ph,
            Double temperatureC,
            Double rainfallMm,
            Double humidityPct,
            String soilType,
            String nitrogenLevel,   // LOW | MEDIUM | HIGH (optional)
            String phosphorusLevel, // LOW | MEDIUM | HIGH (optional)
            String potassiumLevel   // LOW | MEDIUM | HIGH (optional)
    ) {}

    public record FactorEvaluation(
            String factor,
            String inputValue,
            String optimalRange,
            String status, // OPTIMAL | ACCEPTABLE | NEEDS_ADJUSTMENT
            int score,
            int maxScore
    ) {}

    public record CropSuitabilityResult(
            String cropName,
            String localNameMl,
            int suitabilityScore,
            String rating, // Highly Suitable | Moderately Suitable | Low Suitability
            String summary,
            String lifecycleTemplateKey,
            List<FactorEvaluation> factors,
            List<String> recommendations
    ) {}

    private record CropProfile(
            String name,
            String localNameMl,
            double minPh, double maxPh,
            double minTemp, double maxTemp,
            double minRain, double maxRain,
            double minHum, double maxHum,
            Set<String> idealSoils,
            String summary,
            String lifecycleKey,
            String npkNote
    ) {}

    private static final List<CropProfile> PROFILES = List.of(
            new CropProfile(
                    "Pineapple", "കൈതച്ചക്ക",
                    4.5, 6.0, 22, 32, 1000, 3000, 60, 85,
                    Set.of("laterite", "sandy loam", "loamy"),
                    "Thrives in mildly acidic, well-drained laterite or sandy-loam soils — ideal across Ernakulam, Kottayam & Pathanamthitta.",
                    "pineapple",
                    "Responds well to organic manure, nitrogen during vegetative growth, and balanced potassium for fruit sweetness."
            ),
            new CropProfile(
                    "Banana", "വാഴ",
                    6.0, 7.5, 22, 34, 1200, 2800, 65, 90,
                    Set.of("loamy", "alluvial", "sandy loam"),
                    "Heavy feeder suited to deep, organic-rich, well-drained loamy or alluvial soils with steady moisture.",
                    "banana",
                    "Requires strong potassium and nitrogen balance plus good drainage to minimize wilt & leaf spot."
            ),
            new CropProfile(
                    "Coconut", "തെങ്ങ്",
                    5.2, 7.5, 24, 34, 1200, 3200, 60, 90,
                    Set.of("sandy loam", "laterite", "alluvial", "loamy"),
                    "Versatile tropical palm suited to coastal and midland Kerala climates with ample sunlight and basin drainage.",
                    "coconut",
                    "Regular organic matter, potassium, and magnesium nutrition strengthen fronds and nut yield."
            ),
            new CropProfile(
                    "Black Pepper", "കുരുമുളക്",
                    5.5, 6.5, 20, 32, 1800, 3500, 70, 95,
                    Set.of("laterite", "loamy", "sandy loam"),
                    "Prefers warm, humid, partially shaded midland/highland Kerala plots with zero waterlogging.",
                    "black_pepper",
                    "Enrich basins with compost and Trichoderma-fortified organic manure before SW monsoon."
            ),
            new CropProfile(
                    "Ginger", "ഇഞ്ചി",
                    5.5, 6.5, 20, 30, 1500, 3000, 65, 90,
                    Set.of("sandy loam", "loamy", "laterite"),
                    "Short-duration (~8 month) rhizome spice needing friable, humus-rich, well-drained beds.",
                    "ginger",
                    "Mulching and balanced phosphorus/potassium support healthy rhizome bulking."
            ),
            new CropProfile(
                    "Turmeric", "മഞ്ഞൾ",
                    5.0, 7.0, 20, 32, 1200, 2500, 60, 88,
                    Set.of("loamy", "sandy loam", "laterite"),
                    "Hardy spice crop suited to partial shade and intercropping inside coconut/areca gardens.",
                    "turmeric",
                    "Add well-decomposed farmyard manure and green-leaf mulch at planting and earthing-up."
            ),
            new CropProfile(
                    "Rice (Paddy)", "നെല്ല്",
                    5.0, 6.5, 22, 34, 1200, 2800, 70, 95,
                    Set.of("clayey", "alluvial", "loamy"),
                    "Best in low-lying wetlands and water-retentive clayey or alluvial fields (e.g., Kuttanad, Palakkad).",
                    "rice",
                    "Manage nitrogen in split doses based on soil testing and leaf color chart."
            ),
            new CropProfile(
                    "Cardamom", "ഏലം",
                    5.0, 6.5, 14, 24, 1800, 3500, 75, 95,
                    Set.of("loamy", "laterite"),
                    "Cool, misty Western Ghats highland crop (Idukki / Wayanad) requiring dense filtered shade.",
                    "cardamom",
                    "Humus-rich forest loam and steady moisture retention are crucial for spike yield."
            ),
            new CropProfile(
                    "Rubber", "റബ്ബർ",
                    4.5, 6.0, 24, 33, 2000, 4000, 70, 95,
                    Set.of("laterite", "loamy"),
                    "Thrives on deep acidic well-drained laterite slopes in humid high-rainfall midland Kerala.",
                    "rubber",
                    "Cover cropping and terrace drainage protect topsoil during intense monsoon rains."
            ),
            new CropProfile(
                    "Tapioca (Cassava)", "മരച്ചീനി / കപ്പ",
                    5.5, 7.0, 22, 35, 900, 2200, 55, 85,
                    Set.of("laterite", "sandy loam", "loamy"),
                    "Drought-hardy root crop well suited to upland Kerala plots with lower rainfall or summer stress.",
                    "tapioca",
                    "Potassium nutrition boosts tuber size; avoid standing water around root mounds."
            )
    );

    public List<CropSuitabilityResult> evaluate(SuitabilityRequest req) {
        double ph = req.ph() != null ? req.ph() : 6.0;
        double temp = req.temperatureC() != null ? req.temperatureC() : 27.0;
        double rain = req.rainfallMm() != null ? req.rainfallMm() : 2200.0;
        double hum = req.humidityPct() != null ? req.humidityPct() : 75.0;
        String soil = req.soilType() != null ? req.soilType().trim().toLowerCase(Locale.ROOT) : "laterite";

        List<CropSuitabilityResult> results = new ArrayList<>();
        for (CropProfile p : PROFILES) {
            List<FactorEvaluation> factors = new ArrayList<>();
            List<String> tips = new ArrayList<>();

            FactorEvaluation phEval = scoreRange("Soil pH", String.format("%.1f", ph),
                    p.minPh + " – " + p.maxPh, ph, p.minPh, p.maxPh, 0.7, 25);
            factors.add(phEval);
            if ("NEEDS_ADJUSTMENT".equals(phEval.status())) {
                tips.add(ph < p.minPh
                        ? "Soil is too acidic for " + p.name + ". Confirm lime requirement via a soil test at Krishi Bhavan."
                        : "Soil pH is higher than ideal for " + p.name + ". Incorporate organic compost to buffer pH gradually.");
            }

            FactorEvaluation tempEval = scoreRange("Temperature", String.format("%.1f°C", temp),
                    (int) p.minTemp + " – " + (int) p.maxTemp + "°C", temp, p.minTemp, p.maxTemp, 4.0, 25);
            factors.add(tempEval);
            if ("NEEDS_ADJUSTMENT".equals(tempEval.status())) {
                tips.add("Temperature falls outside the typical comfort range for " + p.name + "; consider shade or mulching if too hot.");
            }

            FactorEvaluation rainEval = scoreRange("Annual Rainfall", (int) rain + " mm",
                    (int) p.minRain + " – " + (int) p.maxRain + " mm", rain, p.minRain, p.maxRain, 500.0, 20);
            factors.add(rainEval);
            if ("NEEDS_ADJUSTMENT".equals(rainEval.status())) {
                tips.add(rain < p.minRain
                        ? "Supplemental drip/basin irrigation will be needed during dry months."
                        : "Strong drainage trenches are essential to prevent waterlogging and root rot.");
            }

            FactorEvaluation humEval = scoreRange("Humidity", (int) hum + "%",
                    (int) p.minHum + " – " + (int) p.maxHum + "%", hum, p.minHum, p.maxHum, 12.0, 15);
            factors.add(humEval);

            boolean soilIdeal = p.idealSoils.contains(soil);
            int soilScore = soilIdeal ? 15 : (soil.equals("loamy") || soil.equals("sandy loam") ? 10 : 6);
            String soilStatus = soilIdeal ? "OPTIMAL" : (soilScore >= 10 ? "ACCEPTABLE" : "NEEDS_ADJUSTMENT");
            factors.add(new FactorEvaluation(
                    "Soil Type", capitalize(soil),
                    String.join(", ", p.idealSoils.stream().map(this::capitalize).toList()),
                    soilStatus, soilScore, 15
            ));
            if (!soilIdeal) {
                tips.add("Ideal soils for " + p.name + ": " + String.join(", ", p.idealSoils) + ". Adding organic matter helps improve structure.");
            }

            // Optional NPK remarks
            if ("LOW".equalsIgnoreCase(req.nitrogenLevel())) {
                tips.add("Nitrogen reported LOW — consult a soil test report for organic manure & split nitrogen timing.");
            }
            if ("LOW".equalsIgnoreCase(req.phosphorusLevel())) {
                tips.add("Phosphorus reported LOW — basal organic/phosphate support aids early root establishment.");
            }
            if ("LOW".equalsIgnoreCase(req.potassiumLevel())) {
                tips.add("Potassium reported LOW — potassium improves disease tolerance, stem strength & fruit quality.");
            }
            tips.add(p.npkNote);

            int total = factors.stream().mapToInt(FactorEvaluation::score).sum();
            String rating = total >= 82 ? "Highly Suitable" : total >= 62 ? "Moderately Suitable" : "Low Suitability";

            results.add(new CropSuitabilityResult(
                    p.name, p.localNameMl, total, rating, p.summary, p.lifecycleKey, factors, tips
            ));
        }

        results.sort((a, b) -> Integer.compare(b.suitabilityScore(), a.suitabilityScore()));
        return results;
    }

    private FactorEvaluation scoreRange(
            String label, String inputStr, String rangeStr,
            double value, double min, double max, double buffer, int maxScore
    ) {
        if (value >= min && value <= max) {
            return new FactorEvaluation(label, inputStr, rangeStr, "OPTIMAL", maxScore, maxScore);
        }
        double dist = value < min ? min - value : value - max;
        if (dist <= buffer) {
            int score = (int) Math.round(maxScore * 0.65);
            return new FactorEvaluation(label, inputStr, rangeStr, "ACCEPTABLE", score, maxScore);
        }
        int score = (int) Math.round(maxScore * 0.25);
        return new FactorEvaluation(label, inputStr, rangeStr, "NEEDS_ADJUSTMENT", score, maxScore);
    }

    private String capitalize(String s) {
        if (s == null || s.isBlank()) return s;
        return Character.toUpperCase(s.charAt(0)) + s.substring(1);
    }
}
