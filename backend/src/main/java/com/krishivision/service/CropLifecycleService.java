package com.krishivision.service;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;

/**
 * Provides structured multi-month / multi-year crop lifecycle schedules grounded in general
 * KAU / ICAR Package of Practices stages. Deliberately avoids inventing unsafe chemical dosages.
 */
@Service
public class CropLifecycleService {

    public record LifecycleStageTemplate(
            String stageName,
            String category,
            String title,
            String description,
            int startMonth,
            int endMonth,
            String safetyNote
    ) {}

    public record LifecycleTemplate(
            String key,
            String cropName,
            String localNameMl,
            String defaultVariety,
            int durationMonths,
            String overview,
            String referenceSource,
            List<LifecycleStageTemplate> stages
    ) {}

    public record PreviewTask(
            String stageName,
            String category,
            String title,
            String description,
            int startMonth,
            int endMonth,
            LocalDate dueDate,
            String safetyNote
    ) {}

    private static final List<LifecycleTemplate> TEMPLATES = List.of(
            new LifecycleTemplate(
                    "pineapple",
                    "Pineapple",
                    "കൈതച്ചക്ക",
                    "Mauritius / Vazhakulam",
                    36,
                    "Complete 3-year Kerala Pineapple lifecycle covering Year 1 vegetative establishment, flower induction (hormone stage), Plant Crop harvest (~15–18 months), and First Ratoon Crop management through Month 36.",
                    "KAU Package of Practices (Pineapple) / ICAR-IIHR",
                    List.of(
                            new LifecycleStageTemplate(
                                    "Year 1 • Land Prep", "Land Prep",
                                    "Trench Preparation, Drainage & Basal Organic Manure",
                                    "Prepare raised beds/trenches across slopes to prevent waterlogging. Check soil pH (optimal 4.5–6.0) and incorporate well-decomposed farmyard manure or compost before planting.",
                                    0, 0,
                                    "Perform a soil test at your Krishi Bhavan before applying lime or basal fertilizers."
                            ),
                            new LifecycleStageTemplate(
                                    "Year 1 • Planting", "Planting",
                                    "Select Disease-Free Suckers & Plant at Proper Spacing",
                                    "Use healthy, uniform, disease-free suckers or slips (graded by size for uniform flowering later). Discard any suckers showing base rot or mealybug infestation.",
                                    0, 1,
                                    "Ensure clean planting stock; consult Krishi Bhavan if pre-plant sucker dipping is recommended locally."
                            ),
                            new LifecycleStageTemplate(
                                    "Year 1 • Establishment", "Irrigation",
                                    "Mulching, Moisture Care & Weed Control",
                                    "Mulch inter-rows with dry leaves or organic mulch to suppress weeds and conserve soil moisture during dry spells. Give light irrigation during prolonged summer dry periods.",
                                    1, 3,
                                    "Avoid standing water in plant bases — wet crowns promote heart rot."
                            ),
                            new LifecycleStageTemplate(
                                    "Year 1 • Early Nutrition", "Nutrition",
                                    "First Vegetative Nutrient Application",
                                    "Provide nitrogen- and potassium-focused top dressing with organic support as recommended for your soil test, placed carefully in the root zone (avoid burning tender heart leaves).",
                                    2, 3,
                                    "Follow exact per-plant fertilizer rates from KAU Package of Practices / soil test card."
                            ),
                            new LifecycleStageTemplate(
                                    "Year 1 • Crop Protection", "Pest & Disease Care",
                                    "Inspect for Mealybugs, Wilt & Heart Rot",
                                    "Walk rows weekly during monsoon to inspect leaf bases for ants/mealybugs (associated with wilt) and check central whorl leaves for yellowing or rotting. Remove badly diseased plants promptly.",
                                    4, 7,
                                    "Never apply unverified pesticides or chemical mixtures; carry photos to Krishi Bhavan for approved advice."
                            ),
                            new LifecycleStageTemplate(
                                    "Year 1 • Mid Nutrition", "Nutrition",
                                    "Second Vegetative Nutrition & Earthing-Up",
                                    "Apply the scheduled split dose of balanced nutrients (especially potassium for sturdy leaves and sugar buildup) and gently earth up soil along bed edges to support plants.",
                                    6, 8,
                                    "Avoid applying granules directly inside the central leaf rosette."
                            ),
                            new LifecycleStageTemplate(
                                    "Year 1–2 • Canopy Care", "Irrigation",
                                    "Dry-Season Irrigation & Weed Sanitation",
                                    "Maintain light scheduled irrigation every 10–15 days in peak Kerala summer heat if rainfall stops. Keep furrows clean to reduce rodent/pest shelter.",
                                    9, 11,
                                    "Maintain good airflow between rows."
                            ),
                            new LifecycleStageTemplate(
                                    "Year 2 • Flower Induction", "Hormone / Flowering",
                                    "Uniform Flower Induction (Growth Regulator Stage)",
                                    "Once healthy plants reach the required leaf stage (~35–40 functional leaves, usually Month 12–15), Kerala growers commonly induce uniform flowering using approved plant growth regulator practices (e.g., ethephon/ethrel-based treatments) during cool evening hours.",
                                    12, 15,
                                    "IMPORTANT: Use ONLY officially approved growth-regulator formulations and exact concentrations confirmed by KAU / Krishi Bhavan officers — never guess hormone doses."
                            ),
                            new LifecycleStageTemplate(
                                    "Year 2 • Fruit Development", "Nutrition",
                                    "Fruit-Fill Potassium Support & Sunburn Protection",
                                    "After inflorescence emerges, keep soil moisture steady and follow potassium-rich feeding advice to enhance fruit size and sweetness. Protect exposed developing fruits from intense midday sun if needed (gentle tying of outer leaves).",
                                    15, 17,
                                    "Avoid harsh foliar sprays during hot sunny hours or right before harvest."
                            ),
                            new LifecycleStageTemplate(
                                    "Year 2 • Plant Crop Harvest", "Harvest & Ratoon",
                                    "Harvest Mature Plant Crop Fruits",
                                    "Fruits typically mature ~5–6 months after flower induction (around Month 17–20). Harvest carefully when basal eyes begin turning yellow/golden depending on local market distance.",
                                    17, 20,
                                    "Observe any pre-harvest waiting periods advised by agricultural officers."
                            ),
                            new LifecycleStageTemplate(
                                    "Year 2 • Ratoon Transition", "Harvest & Ratoon",
                                    "Desuckering & Retain One Strong Ratoon Sucker",
                                    "After harvesting the main fruit, prune excess shoots/slips and retain 1–2 healthy vigorous suckers per plant (plus clean dried leaves) to launch the Year 2–3 ratoon crop.",
                                    20, 22,
                                    "Sanitize pruning knives between rows to reduce disease spread."
                            ),
                            new LifecycleStageTemplate(
                                    "Year 3 • Ratoon Nutrition", "Nutrition",
                                    "Ratoon Fertilization & Organic Basin Mulching",
                                    "Top up compost/organic matter and follow split NPK guidance for the ratoon crop, along with earthing-up to keep shallow roots anchored.",
                                    22, 26,
                                    "Base nutrient quantities on soil test recommendations."
                            ),
                            new LifecycleStageTemplate(
                                    "Year 3 • Ratoon Protection", "Pest & Disease Care",
                                    "Monsoon Drainage & Mealybug / Leaf-Spot Check",
                                    "Clear drainage trenches before monsoon and inspect ratoon plants regularly for wilt patches, mealybugs, and fungal spots.",
                                    26, 29,
                                    "Consult Krishi Bhavan promptly if wilt patches expand."
                            ),
                            new LifecycleStageTemplate(
                                    "Year 3 • Ratoon Flowering", "Hormone / Flowering",
                                    "Second Flower Induction Stage (Ratoon Crop)",
                                    "When ratoon plants attain strong vegetative vigor, evaluate whether to apply approved flower-induction treatment for uniform Year-3 fruiting.",
                                    29, 32,
                                    "Confirm exact growth-regulator timing and dilution with Krishi Bhavan — never improvise dosages."
                            ),
                            new LifecycleStageTemplate(
                                    "Year 3 • Final Harvest & Reset", "Harvest & Ratoon",
                                    "Harvest Ratoon Crop & Plan Next Field Rotation",
                                    "Harvest mature ratoon fruits around Month 33–36. At the end of the 3-year cycle, incorporate healthy crop residues or clear infected plants, rest the plot with green manure/legumes, and re-test soil pH before replanting.",
                                    33, 36,
                                    "Rotating plots after 3 years reduces soil-borne pests and wilt buildup."
                            )
                    )
            ),
            new LifecycleTemplate(
                    "banana",
                    "Banana",
                    "വാഴ",
                    "Nendran (Ethakaya)",
                    12,
                    "12-month Kerala Banana cycle from sucker/tissue-culture planting through bunch emergence, propping, and harvest.",
                    "KAU Package of Practices / ICAR-NRCB",
                    List.of(
                            new LifecycleStageTemplate("Month 0 • Planting", "Planting",
                                    "Pit Prep, Organic Manure & Clean Sucker / Tissue Culture Planting",
                                    "Dig well-drained pits, incorporate compost/manure, and plant certified disease-free tissue-culture seedlings or healthy pared suckers.",
                                    0, 0, "Never collect suckers from Panama Wilt or Bunchy Top affected plots."),
                            new LifecycleStageTemplate("Month 1–3 • Vegetative", "Nutrition",
                                    "Early Split Nutrition & Desuckering",
                                    "Keep basins weed-free, apply scheduled organic + nitrogen/potassium split nutrition, and regularly remove unwanted side suckers.",
                                    1, 3, "Follow soil-test-based KAU fertilizer schedules."),
                            new LifecycleStageTemplate("Month 4–7 • Protection", "Pest & Disease Care",
                                    "Sigatoka Leaf Spot & Pseudostem Weevil Monitoring",
                                    "Trim severely dried spotted lower leaves, check leaf undersides for streaks/halos, and clear waterlogging during monsoon.",
                                    4, 7, "Consult Krishi Bhavan before applying fungicides or insecticides."),
                            new LifecycleStageTemplate("Month 8–9 • Bunching", "Hormone / Flowering",
                                    "Flowering, Bunch Care & Bamboo Propping",
                                    "As the flower bunch emerges, support tall fruiting plants with sturdy bamboo/wooden props against monsoon wind and cover bunches with breathable protection if needed.",
                                    8, 9, "Confirm any recommended bunch-care inputs with local extension officers."),
                            new LifecycleStageTemplate("Month 10–12 • Harvest", "Harvest & Ratoon",
                                    "Harvest Mature Bunches & Clear Spent Pseudostem",
                                    "Harvest bunches when finger angles fill out cleanly (typically ~90–110 days after flowering for Nendran). Remove spent pseudostems to keep sanitation high.",
                                    10, 12, "Observe hygienic tool cleaning between clumps.")
                    )
            ),
            new LifecycleTemplate(
                    "black_pepper",
                    "Black Pepper",
                    "കുരുമുളക്",
                    "Panniyur-1 / Karimunda",
                    36,
                    "3-year establishment-to-bearing cycle for Black Pepper vines trained on live standards in Kerala.",
                    "ICAR-IISR Kozhikode / KAU",
                    List.of(
                            new LifecycleStageTemplate("Year 1 • Establishment", "Planting",
                                    "Prepare Standards, Drainage & Plant Rooted Cuttings",
                                    "Establish live support trees with filtered shade, dig basins with strong drainage, and plant healthy rooted pepper cuttings at SW monsoon onset.",
                                    0, 2, "Prevent collar waterlogging from day one."),
                            new LifecycleStageTemplate("Year 1 • Training", "Land Prep",
                                    "Tie Growing Vines & Summer Shade/Mulch Care",
                                    "Tie emerging shoots gently to the support trunk, apply organic mulch around basins for summer moisture, and protect young vines from direct afternoon scorch.",
                                    3, 11, "Avoid deep digging close to young shallow roots."),
                            new LifecycleStageTemplate("Year 2 • Monsoon Defense", "Pest & Disease Care",
                                    "Pre-Monsoon Shade Regulation & Quick Wilt Prevention",
                                    "Prune excess support-tree branches before June, open drainage trenches, tie up low ground runners, and enrich basins with Trichoderma-fortified organic manure.",
                                    12, 18, "Contact Krishi Bhavan promptly if black water-soaked leaf spots appear."),
                            new LifecycleStageTemplate("Year 2 • Nutrition", "Nutrition",
                                    "Organic Compost & Balanced Split Fertilization",
                                    "Apply organic manure/neem cake and balanced nutrients around the root drip zone in line with soil testing.",
                                    18, 24, "Follow ICAR-IISR recommended rates for your vine age."),
                            new LifecycleStageTemplate("Year 3 • First Commercial Bearing", "Harvest & Ratoon",
                                    "Spike Protection, Berry Development & First Main Harvest",
                                    "Monitor for Anthracnose (pollu) & berry pests during monsoon/post-monsoon, and harvest spikes when 1–2 berries turn orange-red.",
                                    25, 36, "Dry harvested peppercorns hygienically on clean mats.")
                    )
            ),
            new LifecycleTemplate(
                    "coconut",
                    "Coconut",
                    "തെങ്ങ്",
                    "West Coast Tall / Hybrid",
                    36,
                    "First 3-year juvenile establishment roadmap for Coconut palms (palms continue bearing for decades afterward).",
                    "ICAR-CPCRI / KAU",
                    List.of(
                            new LifecycleStageTemplate("Year 1 • Planting", "Planting",
                                    "Select Healthy Seedlings & Dig Spacious Pits",
                                    "Choose certified vigorous seedlings from Krishi Bhavan / CDB nurseries and plant with organic compost and good drainage.",
                                    0, 2, "Provide partial shade and fencing for young palms."),
                            new LifecycleStageTemplate("Year 1 • Moisture & Mulch", "Irrigation",
                                    "Summer Basin Irrigation & Coconut Husk Mulching",
                                    "Mulch basins with dry leaves or buried husks to preserve soil moisture across hot months; water young seedlings regularly in summer.",
                                    3, 11, "Ensure zero standing water inside the seedling collar."),
                            new LifecycleStageTemplate("Year 2 • Monsoon Sanitation", "Pest & Disease Care",
                                    "Crown Cleaning & Rhinoceros Beetle / Bud Rot Check",
                                    "Clean leaf axils and check emerging spears for rotting (bud rot) or geometric V-cut holes (beetle damage) before and during monsoon.",
                                    12, 20, "Report suspected Bud Rot promptly to Krishi Bhavan."),
                            new LifecycleStageTemplate("Year 3 • Basin Expansion & Nutrition", "Nutrition",
                                    "Widen Basin, Green Manure & Balanced Nutrition",
                                    "Widen the basin progressively with root growth, sow green-manure cover crops (cowpea/sunnhemp), and follow soil-test-based organic + potassium/magnesium nutrition.",
                                    21, 36, "Healthy juvenile nutrition prepares palms for strong future flowering.")
                    )
            ),
            new LifecycleTemplate(
                    "ginger",
                    "Ginger",
                    "ഇഞ്ചി",
                    "Rio-de-Janeiro / Maran",
                    8,
                    "8-month annual Ginger crop cycle from raised-bed rhizome planting to harvest.",
                    "ICAR-IISR / KAU",
                    List.of(
                            new LifecycleStageTemplate("Month 0 • Planting", "Planting",
                                    "Raised Beds, Organic Compost & Seed Rhizome Planting",
                                    "Form raised drained beds to prevent soft rot and plant plump, disease-free seed rhizomes.",
                                    0, 0, "Do not reuse rhizomes from soft-rot affected plots."),
                            new LifecycleStageTemplate("Month 1–3 • Mulching & Nutrition", "Nutrition",
                                    "Green-Leaf Mulching, Weeding & Earthing-Up",
                                    "Apply green-leaf mulch at planting and repeat during earthing-up to retain moisture and build humus.",
                                    1, 3, "Avoid waterlogging during intense June–July rains."),
                            new LifecycleStageTemplate("Month 4–6 • Disease Watch", "Pest & Disease Care",
                                    "Soft Rot & Shoot Borer Field Scouting",
                                    "Inspect patches for sudden yellowing/soft pseudostem base; keep drainage open and isolate affected clumps.",
                                    4, 6, "Consult Krishi Bhavan before applying chemical treatments."),
                            new LifecycleStageTemplate("Month 7–8 • Harvest", "Harvest & Ratoon",
                                    "Harvest Mature Rhizomes",
                                    "Harvest when leaves turn yellow and start drying naturally. Cure and clean rhizomes carefully.",
                                    7, 8, "Rotate ginger with legumes next season to keep soil healthy.")
                    )
            ),
            new LifecycleTemplate(
                    "turmeric", "Turmeric", "മഞ്ഞൾ", "Prathibha / Alleppey Supreme", 9,
                    "9-month Turmeric cycle suited for open plots or coconut/areca intercropping.",
                    "ICAR-IISR / KAU",
                    List.of(
                            new LifecycleStageTemplate("Month 0 • Planting", "Planting",
                                    "Raised Beds & Seed Rhizome Planting",
                                    "Prepare drained beds with organic compost and plant healthy mother/finger rhizomes.",
                                    0, 0, "Avoid rhizomes from rot-affected plots."),
                            new LifecycleStageTemplate("Month 1–4 • Mulch & Care", "Nutrition",
                                    "Green-Leaf Mulching, Weeding & Earthing-Up",
                                    "Mulch to conserve moisture and support healthy foliage; apply scheduled split nutrition.",
                                    1, 4, "Follow soil-test-based KAU rates."),
                            new LifecycleStageTemplate("Month 5–7 • Protection", "Pest & Disease Care",
                                    "Leaf Blotch & Rhizome Rot Scouting",
                                    "Ensure drainage during rains and remove heavily blighted lower leaves.",
                                    5, 7, "Consult Krishi Bhavan for approved advice if spots spread."),
                            new LifecycleStageTemplate("Month 8–9 • Harvest", "Harvest & Ratoon",
                                    "Harvest & Curing",
                                    "Harvest once foliage dries; clean and cure rhizomes hygienically.",
                                    8, 9, "Rotate with legumes next year.")
                    )
            ),
            new LifecycleTemplate(
                    "rice", "Rice (Paddy)", "നെല്ല്", "Jyothi / Uma", 4,
                    "~4-month seasonal Kerala paddy cycle (Virippu, Mundakan, or Puncha).",
                    "KAU / ICAR-NRRI",
                    List.of(
                            new LifecycleStageTemplate("Month 0 • Land Prep", "Land Prep",
                                    "Puddling, Bund Care & Certified Seed Sowing",
                                    "Prepare bunded field level, incorporate green manure, and transplant/sow certified seed.",
                                    0, 0, "Use tolerant varieties recommended by your Padasekhara Samithi."),
                            new LifecycleStageTemplate("Month 1–2 • Tillering", "Nutrition",
                                    "Split Nitrogen Management & Water Control",
                                    "Keep shallow water level and apply balanced split nutrition using leaf color chart guidance.",
                                    1, 2, "Excess nitrogen invites Blast & Bacterial Leaf Blight."),
                            new LifecycleStageTemplate("Month 2–3 • Panicle Watch", "Pest & Disease Care",
                                    "Blast, Blight & Borer Scouting",
                                    "Walk bunds weekly for diamond-shaped blast lesions or wavy margin blight streaks.",
                                    2, 3, "Contact Krishi Bhavan before applying crop protection inputs."),
                            new LifecycleStageTemplate("Month 4 • Harvest", "Harvest & Ratoon",
                                    "Drainage & Timely Harvest",
                                    "Drain water cleanly prior to harvest and harvest when grains reach golden maturity.",
                                    3, 4, "Dry grain hygienically to recommended moisture.")
                    )
            ),
            new LifecycleTemplate(
                    "cardamom", "Cardamom", "ഏലം", "Njallani Green Gold", 36,
                    "3-year highland Cardamom establishment to peak bearing under forest shade.",
                    "ICRI / Spices Board India",
                    List.of(
                            new LifecycleStageTemplate("Year 1 • Shade & Planting", "Planting",
                                    "Shade Regulation & Certified Seedling Planting",
                                    "Prepare humid, partially shaded pits with forest loam/compost and plant certified virus-free seedlings.",
                                    0, 3, "Never reuse clumps showing Katte mosaic streaks."),
                            new LifecycleStageTemplate("Year 1–2 • Nutrition & Mulch", "Nutrition",
                                    "Organic Mulching & Balanced Highland Nutrition",
                                    "Maintain thick leaf-litter mulch and follow soil-test-based organic + NPK split feeding.",
                                    4, 18, "Protect shallow feeding roots during weeding."),
                            new LifecycleStageTemplate("Year 2 • Azhukal Defense", "Pest & Disease Care",
                                    "Pre-Monsoon Trashing & Drainage",
                                    "Clean old tillers, regulate overhead shade, and keep drainage clear before SW monsoon.",
                                    12, 24, "Follow Spices Board India advisories for Azhukal management."),
                            new LifecycleStageTemplate("Year 3 • Harvest", "Harvest & Ratoon",
                                    "Selective Capsule Picking & Curing",
                                    "Pick mature green capsules selectively every few weeks during Aug–Dec and cure gently.",
                                    25, 36, "Regularly inspect for Katte mosaic vectors.")
                    )
            ),
            new LifecycleTemplate(
                    "rubber", "Rubber", "റബ്ബർ", "RRII 105 / RRII 414", 36,
                    "First 3-year immature plantation establishment roadmap (tapping begins in later years).",
                    "Rubber Board India (RRII)",
                    List.of(
                            new LifecycleStageTemplate("Year 1 • Terrace & Planting", "Planting",
                                    "Contour Terracing, Cover Crop & Budded Stump Planting",
                                    "Construct erosion-proof terraces, establish leguminous cover crops, and plant certified clones.",
                                    0, 3, "Use official Rubber Board clones suited to your elevation."),
                            new LifecycleStageTemplate("Year 1–2 • Weeding & Nutrition", "Nutrition",
                                    "Ring Weeding, Mulching & Young Tree Nutrition",
                                    "Keep tree basins clean, mulch in summer, and apply age-wise balanced nutrients.",
                                    4, 24, "Follow Rubber Board immature-tree schedules."),
                            new LifecycleStageTemplate("Year 2–3 • Disease Watch", "Pest & Disease Care",
                                    "Powdery Mildew & Abnormal Leaf Fall Monitoring",
                                    "Scout new shoots in Jan–Mar and mature leaves during June–August monsoon.",
                                    13, 36, "Consult local Rubber Board field officer for clone-specific guidance.")
                    )
            ),
            new LifecycleTemplate(
                    "tapioca", "Tapioca (Cassava)", "മരച്ചീനി / കപ്പ", "Sree Jaya / Sree Rekha", 10,
                    "10-month upland Tapioca tuber crop cycle from clean stem setts to harvest.",
                    "ICAR-CTCRI / KAU",
                    List.of(
                            new LifecycleStageTemplate("Month 0 • Planting", "Planting",
                                    "Ridge/Mound Prep & Clean Virus-Free Stem Setts",
                                    "Build well-drained ridges/mounds and plant healthy mosaic-free stem cuttings.",
                                    0, 0, "Reject stems from plants showing Cassava Mosaic curling."),
                            new LifecycleStageTemplate("Month 1–3 • Establishment", "Nutrition",
                                    "Thinning, Weeding & Balanced Potassium Care",
                                    "Retain 2 healthy shoots per mound, weed gently, and apply organic + potassium support.",
                                    1, 3, "Soil test helps optimize lime/nutrient doses."),
                            new LifecycleStageTemplate("Month 4–7 • Scouting", "Pest & Disease Care",
                                    "Mosaic, Whitefly & Drainage Checks",
                                    "Remove heavily mosaic-infected plants early and keep mounds well drained during rains.",
                                    4, 7, "Prevent waterlogging to avoid tuber rot."),
                            new LifecycleStageTemplate("Month 9–10 • Harvest", "Harvest & Ratoon",
                                    "Harvest Mature Tubers",
                                    "Harvest promptly at maturity before heavy monsoon floods arrive; rotate plot afterward.",
                                    9, 10, "Store clean planting stems vertically in shade for next cycle.")
                    )
            )
    );

    public List<LifecycleTemplate> listTemplates() {
        return TEMPLATES;
    }

    public LifecycleTemplate getTemplate(String keyOrName) {
        if (keyOrName == null) return TEMPLATES.get(0);
        String needle = keyOrName.trim().toLowerCase(Locale.ROOT);
        return TEMPLATES.stream()
                .filter(t -> t.key().equalsIgnoreCase(needle) || t.cropName().equalsIgnoreCase(needle))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Unknown crop lifecycle template: " + keyOrName));
    }

    public List<PreviewTask> generateDatedTasks(LifecycleTemplate template, LocalDate plantingDate) {
        return template.stages().stream()
                .map(s -> new PreviewTask(
                        s.stageName(),
                        s.category(),
                        s.title(),
                        s.description(),
                        s.startMonth(),
                        s.endMonth(),
                        plantingDate.plusMonths(s.startMonth()),
                        s.safetyNote()
                ))
                .toList();
    }
}
