package com.krishivision.config;

import com.krishivision.entity.*;
import com.krishivision.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Idempotent database seeder for additional Kerala crops (expands 3 -> 10 crops, 9 -> 23 diseases).
 * Safe on persistent H2 databases: preserves all existing users, scans, plans, and edits.
 */
@Configuration
public class ExpandedCropSeeder {

    @Bean
    @Order(2)
    CommandLineRunner seedAdditionalCrops(
            CropRepository cropRepo,
            DiseaseRepository diseaseRepo,
            TreatmentRepository treatmentRepo
    ) {
        return args -> {
            // 1. Pineapple
            Crop pineapple = ensureCrop(cropRepo,
                    "Pineapple", "കൈതച്ചക്ക", "Ananas comosus",
                    "Major commercial fruit crop of central Kerala (famous Vazhakulam GI variety). Suited to mildly acidic, well-drained laterite slopes with a ~36-month plant + ratoon cycle.",
                    "മധ്യകേരളത്തിലെ പ്രശസ്തമായ ഫലവൃക്ഷ വിളയാണ് കൈതച്ചക്ക (വാഴക്കുളം GI ഇനം). അമ്ലത്വമുള്ള നല്ല നീർവാർച്ചയുള്ള ലാറ്ററൈറ്റ് മണ്ണാണ് അനുയോജ്യം.",
                    "Planting best aligned with pre-monsoon/monsoon onset (May–Jun) or post-monsoon",
                    "Acidic well-drained laterite / sandy loam (pH 4.5–6.0), warm tropical sunlight"
            );
            ensureDisease(diseaseRepo, treatmentRepo, pineapple,
                    "Heart Rot (Phytophthora Rot)", "ഹാർട്ട് റോട്ട് / കൂമ്പ് ചീയൽ", "Fungal",
                    "Central whorl leaves turn pale yellow-brown, lose firmness, and pull out easily with a foul rotting odor at the base.",
                    "നടുക്കുള്ള കൂമ്പിലകൾ മഞ്ഞളിച്ച് തവിട്ടുനിറമായി ദുർഗന്ധത്തോടെ എളുപ്പത്തിൽ ഇളകി വരുന്നു.",
                    "Water-mold pathogen (Phytophthora spp.) thriving in waterlogged or splashed crowns.",
                    "Heavy monsoon rain, poor drainage, standing water inside leaf bases.",
                    "Plant on raised beds with drainage trenches, use clean disease-free suckers, and avoid soil splashing into the central crown.",
                    "SW Monsoon (Jun–Sep)", "KAU Package of Practices (Pineapple)",
                    "rotting crown,foul smell,yellow central leaf,easily pulled leaves,waterlogging",
                    "Raised-Bed Drainage & Sanitation", "Prevention",
                    "Improve furrow drainage immediately and remove/destroy badly rotted plants away from the field.",
                    "നീർവാർച്ചാ ചാലുകൾ തുറക്കുകയും രോഗം ബാധിച്ച ചെടികൾ മാറ്റി നശിപ്പിക്കുകയും ചെയ്യുക.",
                    "KAU Advisory",
                    "Krishi Bhavan Confirmation", "Expert Consultation",
                    "Carry clear photos to your Krishi Bhavan for approved protective advice before applying any fungicide.",
                    "മരുന്നുകൾ ഉപയോഗിക്കുന്നതിന് മുമ്പ് കൃഷിഭവനിലെ ഉദ്യോഗസ്ഥരുടെ നിർദ്ദേശം തേടുക.",
                    "Krishi Bhavan Kerala"
            );
            ensureDisease(diseaseRepo, treatmentRepo, pineapple,
                    "Mealybug Wilt", "മീലിബഗ് വാട്ടം", "Viral",
                    "Leaves turn reddish-yellow from the tips downward, lose turgor, roll inward, and slowly collapse; roots decay and fruits stay small.",
                    "ഇലകളുടെ അറ്റം മുതൽ ചുവപ്പുകലർന്ന മഞ്ഞനിറമാകുകയും ഇലകൾ ചുരുണ്ട് വാടി ഉണങ്ങുകയും ചെയ്യുന്നു.",
                    "Wilt-associated virus spread by mealybugs attended by ants around plant bases.",
                    "Dry spells, ant nests, uncertified planting suckers, and heavy weed growth.",
                    "Inspect suckers carefully before planting, keep rows weed-free, monitor ant/mealybug colonies at leaf axils, and isolate wilting patches.",
                    "Year-round (worsens in dry weather)", "KAU / ICAR-IIHR",
                    "reddish leaves,tip drying,leaf rolling,wilting,mealybugs",
                    "Clean Suckers & Weed-Free Sanitation", "Cultural",
                    "Select vigorous disease-free planting material and maintain clean inter-rows to disrupt ant/mealybug habitats.",
                    "രോഗമില്ലാത്ത കന്നുകൾ മാത്രം നടുക. കളകൾ നീക്കി വൃത്തിയായി സൂക്ഷിക്കുക.",
                    "ICAR-IIHR Management Guide"
            );

            // 2. Ginger
            Crop ginger = ensureCrop(cropRepo,
                    "Ginger", "ഇഞ്ചി", "Zingiber officinale",
                    "High-value annual rhizome spice (~8 months) cultivated across Kerala midlands and Wayanad on raised, humus-rich, well-drained beds.",
                    "കേരളത്തിൽ വ്യാപകമായി കൃഷി ചെയ്യുന്ന ~8 മാസത്തെ സുഗന്ധവ്യഞ്ജന വിളയാണ് ഇഞ്ചി.",
                    "Planted Apr–May with pre-monsoon showers; harvested Dec–Jan",
                    "Well-drained sandy loam / laterite (pH 5.5–6.5), green-leaf mulch, partial shade"
            );
            ensureDisease(diseaseRepo, treatmentRepo, ginger,
                    "Soft Rot (Rhizome Rot)", "മൂടുചീയൽ രോഗം", "Fungal",
                    "Yellowing starts at leaf margins of lower leaves and moves upward; pseudostem bases become soft, water-soaked, and pull out easily with rotting rhizomes.",
                    "താഴത്തെ ഇലകളുടെ അരികുകളിൽ നിന്ന് മഞ്ഞളിപ്പ് തുടങ്ങി തണ്ട് മൃദുവായി ചീഞ്ഞ് വീഴുന്നു.",
                    "Soil-borne water molds (Pythium spp.) favored by wet, poorly drained beds.",
                    "Waterlogging, continuous rain, infected seed rhizomes, and monocropping.",
                    "Always prepare raised beds with good drainage, select healthy seed rhizomes, rotate crops with legumes, and avoid water stagnation.",
                    "SW Monsoon (Jun–Sep)", "ICAR-IISR Kozhikode / KAU",
                    "yellowing leaves,soft stem base,water soaked stem,rotting rhizome,wilting",
                    "Raised Beds & Biocontrol Support", "Biological",
                    "Enrich beds with Trichoderma-fortified organic compost under agricultural officer guidance and maintain clean drainage channels.",
                    "നീർവാർച്ചയുള്ള ഉയർന്ന തടങ്ങൾ തയ്യാറാക്കി ട്രൈക്കോഡെർമ ചേർത്ത ജൈവവളം ഉപയോഗിക്കുക.",
                    "ICAR-IISR Advisory"
            );
            ensureDisease(diseaseRepo, treatmentRepo, ginger,
                    "Bacterial Wilt", "ബാക്ടീരിയൽ വാട്ടം", "Bacterial",
                    "Leaves roll and droop suddenly while staying green at first, progressing to rapid yellowing and milky ooze when the stem base is cut in clear water.",
                    "ഇലകൾ പച്ചനിറത്തോടെ പെട്ടെന്ന് ചുരുണ്ട് വാടി പിന്നീട് മഞ്ഞളിച്ച് ചെടി നശിക്കുന്നു.",
                    "Soil-borne bacterium (Ralstonia solanacearum) spread via infected rhizomes, runoff water, and tools.",
                    "Warm humid weather, infected planting material, and movement of contaminated soil.",
                    "Source certified disease-free rhizomes, sanitize cutting knives, isolate affected clumps immediately, and rotate away from solanaceous/ginger crops.",
                    "Monsoon & Post-Monsoon", "ICAR-IISR / KAU",
                    "sudden wilting,green leaf droop,leaf rolling,rhizome decay,stem ooze",
                    "Quarantine & Hygienic Isolation", "Prevention",
                    "Uproot confirmed clumps carefully without scattering wet soil to neighboring beds; consult Krishi Bhavan for field containment.",
                    "രോഗം സ്ഥിരീകരിച്ച ചെടികൾ മറ്റ് തടങ്ങളിലേക്ക് മണ്ണ് പടരാതെ നീക്കം ചെയ്ത് കൃഷിഭവനുമായി ബന്ധപ്പെടുക.",
                    "ICAR-IISR Kozhikode"
            );

            // 3. Turmeric
            Crop turmeric = ensureCrop(cropRepo,
                    "Turmeric", "മഞ്ഞൾ", "Curcuma longa",
                    "Hardy tropical spice (~8–9 months) suited for open plots or intercropping under coconut and areca gardens throughout Kerala.",
                    "തെങ്ങിൻതോപ്പുകളിലും കവുങ്ങിൻതോപ്പുകളിലും ഇടവിളയായി കൃഷി ചെയ്യാവുന്ന മികച്ച വിളയാണ് മഞ്ഞൾ.",
                    "Planted Apr–May; harvested Jan–Feb",
                    "Loamy / sandy loam / laterite (pH 5.0–7.0), partial shade, good drainage"
            );
            ensureDisease(diseaseRepo, treatmentRepo, turmeric,
                    "Leaf Blotch", "ഇലപ്പുള്ളി രോഗം", "Fungal",
                    "Small rectangular or irregular reddish-brown blotches appear on both leaf surfaces, coalescing into large yellow-brown patches that dry early.",
                    "ഇലകളുടെ ഇരുവശങ്ങളിലും തവിട്ട് കലർന്ന ചുവപ്പ് പാടുകൾ ഉണ്ടായി ഇലകൾ വേഗം ഉണങ്ങുന്നു.",
                    "Fungal pathogen (Taphrina maculans) spreading in damp humid foliage.",
                    "High humidity, dense shade, prolonged wet monsoon weather.",
                    "Use healthy seed rhizomes, ensure proper spacing and drainage, remove heavily dried blighted foliage, and keep mulch clean.",
                    "SW & NE Monsoon (Jul–Nov)", "ICAR-IISR / KAU",
                    "reddish brown spots,leaf blotches,yellowing patches,leaf drying",
                    "Canopy Sanitation & Mulch Care", "Cultural",
                    "Remove severely affected lower leaves to reduce fungal buildup and seek Krishi Bhavan confirmation if blotches spread rapidly.",
                    "രോഗം ബാധിച്ച താഴത്തെ ഇലകൾ നീക്കം ചെയ്ത് വായുസഞ്ചാരം ഉറപ്പാക്കുക.",
                    "ICAR-IISR General Guidance"
            );
            ensureDisease(diseaseRepo, treatmentRepo, turmeric,
                    "Rhizome Rot", "മൂടുചീയൽ രോഗം", "Fungal",
                    "Progressive yellowing and drying of leaf margins, collar softening, and soft dark decay of underground rhizomes.",
                    "ഇലകളുടെ അരികുകൾ മഞ്ഞളിച്ച് ഉണങ്ങുകയും ചുവട്ടിലെ മഞ്ഞൾ കിഴങ്ങ് ചീഞ്ഞുപോകുകയും ചെയ്യുന്നു.",
                    "Pythium spp. fungi under prolonged waterlogged soil conditions.",
                    "Poor drainage, heavy continuous rains, infected seed material.",
                    "Plant on raised drained beds, rotate crops annually, and avoid collecting seed from affected plots.",
                    "SW Monsoon (Jun–Sep)", "KAU / ICAR-IISR",
                    "margin yellowing,collar softening,rhizome decay,leaf drying",
                    "Drainage & Trichoderma Soil Support", "Biological",
                    "Keep drainage channels clear and enrich compost with beneficial Trichoderma under local advisory guidance.",
                    "നീർവാർച്ച ഉറപ്പാക്കുകയും ട്രൈക്കോഡെർമ സമ്പുഷ്ടീകരിച്ച ജൈവവളം ചേർക്കുകയും ചെയ്യുക.",
                    "KAU Biocontrol Advisory"
            );

            // 4. Rice (Paddy)
            Crop rice = ensureCrop(cropRepo,
                    "Rice (Paddy)", "നെല്ല്", "Oryza sativa",
                    "Kerala's staple food crop grown in wetlands such as Kuttanad, Palakkad, Thrissur Kole lands, and upland pockets across Virippu, Mundakan & Puncha seasons.",
                    "കുട്ടനാട്, പാലക്കാട്, തൃശ്ശൂർ കോൾനിലങ്ങൾ തുടങ്ങി കേരളത്തിന്റെ പ്രധാന ഭക്ഷ്യവിളയാണ് നെല്ല്.",
                    "Virippu (Apr–Sep), Mundakan (Sep–Jan), Puncha (Dec–Apr)",
                    "Alluvial / clayey wetland (pH 5.0–6.5), bunded water control, bright sun"
            );
            ensureDisease(diseaseRepo, treatmentRepo, rice,
                    "Rice Blast", "ബ്ലാസ്റ്റ് / കുലവാട്ടം", "Fungal",
                    "Spindle-shaped (diamond) spots with gray-white centers and dark brown borders on leaves; neck infection causes empty chalky panicles.",
                    "ഇലകളിൽ ചാരനിറത്തിലുള്ള നടുഭാഗവും തവിട്ട് അരികുകളുമുള്ള കതിര്/വജ്രാകൃതിയിലുള്ള പാടുകൾ കാണപ്പെടുന്നു.",
                    "Fungal pathogen (Magnaporthe oryzae) favored by cool humid nights and excess nitrogen.",
                    "Excess nitrogen fertilizer, cloudy misty mornings, dense planting, susceptible varieties.",
                    "Use tolerant rice varieties, avoid excessive nitrogen (use split application with leaf color chart), keep proper spacing, and remove infected straw residues.",
                    "Mundakan & Cool Humid Mornings", "KAU / ICAR-NRRI",
                    "diamond spots,gray center spots,brown border spots,neck rot,empty panicles",
                    "Balanced Nitrogen & Resistant Varieties", "Prevention",
                    "Avoid heavy single-shot nitrogen doses and consult your Padasekhara Samithi / Krishi Bhavan for timely variety and monitoring guidance.",
                    "അമിതമായ നൈട്രജൻ വളം ഒഴിവാക്കി കൃഷിഭവനിലെ നിർദ്ദേശപ്രകാരം പ്രതിരോധശേഷിയുള്ള വിത്തുകൾ ഉപയോഗിക്കുക.",
                    "KAU Rice Research Advisory"
            );
            ensureDisease(diseaseRepo, treatmentRepo, rice,
                    "Bacterial Leaf Blight", "ബാക്ടീരിയൽ ഇല കരിച്ചിൽ", "Bacterial",
                    "Water-soaked streaks starting at leaf tips and margins that enlarge into wavy pale-yellow to white dried bands along the leaf blade.",
                    "ഇലകളുടെ അറ്റത്തും അരികുകളിലും നനഞ്ഞ വരകൾ ഉണ്ടായി പിന്നീട് മഞ്ഞളിച്ച് ഉണങ്ങിപ്പോകുന്നു.",
                    "Bacterium (Xanthomonas oryzae) spreading rapidly through wind-driven rain and field water.",
                    "Strong monsoon winds, standing deep floodwater, heavy nitrogen doses, leaf wounds.",
                    "Plant tolerant cultivars, keep field bunds clean, avoid draining water from infected plots into healthy ones, and balance potassium/nitrogen nutrition.",
                    "SW & NE Monsoon", "KAU / ICAR-NRRI",
                    "water soaked streaks,wavy yellow margins,tip drying,leaf blight",
                    "Field Water Hygiene & Balanced NPK", "Cultural",
                    "Manage water levels cleanly and seek local Krishi Bhavan confirmation before taking corrective action.",
                    "രോഗമുള്ള പാടത്തുനിന്ന് ആരോഗ്യമുള്ള പാടത്തേക്ക് വെള്ളം ഒഴുകുന്നത് തടയുക.",
                    "KAU Package of Practices (Rice)"
            );

            // 5. Cardamom
            Crop cardamom = ensureCrop(cropRepo,
                    "Cardamom", "ഏലം", "Elettaria cardamomum",
                    "Queen of Spices cultivated under cool, misty Western Ghats forest shade in Idukki and Wayanad highlands.",
                    "ഇടുക്കി, വയനാട് മലയോര മേഖലകളിൽ തണലിൽ കൃഷി ചെയ്യുന്ന സുഗന്ധവ്യഞ്ജന വിളയാണ് ഏലം.",
                    "Perennial; main planting May–Jun, peak harvest Aug–Dec",
                    "Cool humid climate (14–24°C), forest loam (pH 5.0–6.5), filtered shade"
            );
            ensureDisease(diseaseRepo, treatmentRepo, cardamom,
                    "Azhukal (Capsule Rot)", "അഴുകൽ രോഗം", "Fungal",
                    "Water-soaked lesions on tender capsules and leaves that quickly turn soft, brown, emit a foul odor, and shed heavily during wet monsoons.",
                    "കായ്കളിലും ഇലകളിലും നനഞ്ഞ തവിട്ട് പാടുകൾ ഉണ്ടായി ദുർഗന്ധത്തോടെ ചീഞ്ഞ് കൊഴിയുന്നു.",
                    "Water-mold pathogen (Phytophthora meadii) spreading via rain splash in dense shade.",
                    "Heavy continuous rainfall, excessive overhead shade, poor drainage, trash buildup around clumps.",
                    "Regulate shade before June, remove dried panicles and fallen leaves, clear drainage channels, and maintain good aeration inside clumps.",
                    "SW Monsoon (Jun–Sep)", "ICRI / Spices Board India / KAU",
                    "water soaked lesions,rotting capsules,foul smell,capsule shedding,brown spots",
                    "Pre-Monsoon Trashing & Shade Regulation", "Cultural",
                    "Clean old tillers, dried debris, and excess overhead shade prior to heavy rains; consult Spices Board / Krishi Bhavan for approved protective schedule.",
                    "മഴയ്ക്ക് മുമ്പ് ഉണങ്ങിയ ഇലകളും ചണ്ടിപ്പൂക്കളും നീക്കി തണൽ ക്രമീകരിക്കുക.",
                    "Spices Board India / ICRI"
            );
            ensureDisease(diseaseRepo, treatmentRepo, cardamom,
                    "Katte (Mosaic) Disease", "കട്ടെ / മൊസൈക് രോഗം", "Viral",
                    "Discontinuous pale green to yellow-green stripes parallel to leaf veins, followed by stunted tillers and drastically reduced capsule yield.",
                    "ഇലഞരമ്പുകൾക്ക് സമാന്തരമായി മങ്ങിയ പച്ച/മഞ്ഞ വരകൾ കാണപ്പെടുന്നു. ചെടി കുറ്റിച്ച് വിളവ് കുറയുന്നു.",
                    "Cardamom Mosaic Virus transmitted by banana/cardamom aphids and infected rhizomes.",
                    "Infected source clumps, uncertified planting splits, aphid vector buildup.",
                    "Always plant virus-free certified seedlings, inspect nurseries carefully, and remove confirmed infected clumps promptly to protect surrounding hills.",
                    "Year-round", "ICRI / KAU",
                    "pale green stripes,mosaic pattern,stunted growth,yield drop",
                    "Early Confirmation & Prompt Removal", "Expert Consultation",
                    "Viral diseases have no chemical cure; confirm suspected Katte with Spices Board / Krishi Bhavan officers before roguing affected clumps.",
                    "വൈറസ് രോഗത്തിന് ചികിത്സയില്ല; ഉദ്യോഗസ്ഥരുമായി സ്ഥിരീകരിച്ച ശേഷം രോഗം ബാധിച്ച ചെടികൾ നീക്കം ചെയ്യുക.",
                    "ICRI / Spices Board India"
            );

            // 6. Rubber
            Crop rubber = ensureCrop(cropRepo,
                    "Rubber", "റബ്ബർ", "Hevea brasiliensis",
                    "Major midland plantation crop of Kerala supporting smallholder farmers across Kottayam, Pathanamthitta, Ernakulam & Thrissur.",
                    "കോട്ടയം, പത്തനംതിട്ട, എറണാകുളം, തൃശ്ശൂർ ജില്ലകളിലെ പ്രധാന തോട്ടവിളയാണ് റബ്ബർ.",
                    "Perennial tree; planting May–Jun with monsoon onset",
                    "Deep acidic laterite slopes (pH 4.5–6.0), humid high-rainfall climate"
            );
            ensureDisease(diseaseRepo, treatmentRepo, rubber,
                    "Abnormal Leaf Fall", "അസാധാരണ ഇലകൊഴിച്ചിൽ", "Fungal",
                    "Green mature leaves shed heavily during monsoon rains; dark lesions appear on petioles and rotting pods stay hanging on branches.",
                    "മഴക്കാലത്ത് പച്ചനിറത്തിലുള്ള ഇലകൾ വലിയ തോതിൽ കൊഴിഞ്ഞുപോകുകയും തണ്ടിൽ കറുത്ത പാടുകൾ കാണുകയും ചെയ്യുന്നു.",
                    "Phytophthora spp. fungi proliferating on wet pods and petioles during persistent rains.",
                    "Continuous heavy SW monsoon, high canopy humidity, susceptible clones.",
                    "Follow Rubber Board clone recommendations, maintain terrace drainage, keep plantation floor aerated, and monitor early pod rot before heavy June rains.",
                    "SW Monsoon (Jun–Aug)", "Rubber Research Institute of India (RRII)",
                    "heavy leaf fall,green leaf drop,dark petiole spots,rotting pods",
                    "Clone Selection & Early Canopy Monitoring", "Expert Consultation",
                    "Follow official Rubber Board / RRII advisories for prophylactic monsoon protection where recommended for your clone and locality.",
                    "റബ്ബർ ബോർഡിന്റെ നിർദ്ദേശപ്രകാരം മാത്രം മഴക്കാല സംരക്ഷണ നടപടികൾ സ്വീകരിക്കുക.",
                    "Rubber Board India (RRII)"
            );
            ensureDisease(diseaseRepo, treatmentRepo, rubber,
                    "Powdery Mildew", "പൊടിക്കുമിൾ / ഓഡിയം", "Fungal",
                    "White-gray powdery fungal coating on tender refoliating leaves causing curling, distortion, crinkling, and premature fall of new shoots.",
                    "പുതിയ തളിരിലകളിൽ വെളുത്ത പൊടിപോലുള്ള ആവരണം ഉണ്ടായി ഇലകൾ ചുരുണ്ട് കൊഴിഞ്ഞുപോകുന്നു.",
                    "Fungal pathogen (Oidium heveae) attacking tender foliage during cool dry refoliation.",
                    "Cool misty mornings, light dew, dry refoliation period (Jan–Mar).",
                    "Monitor refoliation closely in January–February, keep nutrition balanced for rapid leaf hardening, and seek Rubber Board guidance on affected clones.",
                    "Post-Winter Refoliation (Jan–Mar)", "RRII / Rubber Board India",
                    "white powder on leaves,curling young leaves,distorted shoots,leaf fall",
                    "Refoliation Monitoring & Balanced Nutrition", "Cultural",
                    "Report widespread powdery patches on young shoots to your local Rubber Board field officer for safe, clone-appropriate action.",
                    "ജനുവരി–മാർച്ച് കാലയളവിൽ തളിരിലകൾ നിരീക്ഷിക്കുകയും റബ്ബർ ബോർഡ് ഉദ്യോഗസ്ഥരുടെ സഹായം തേടുകയും ചെയ്യുക.",
                    "Rubber Board India (RRII)"
            );

            // 7. Tapioca (Cassava)
            Crop tapioca = ensureCrop(cropRepo,
                    "Tapioca (Cassava)", "മരച്ചീനി / കപ്പ", "Manihot esculenta",
                    "Drought-hardy staple tuber crop widely grown on Kerala uplands, backyard plots, and intercropped coconut gardens.",
                    "കേരളത്തിലെ വരൾച്ചയെ അതിജീവിക്കുന്ന പ്രധാന കിഴങ്ങുവർഗ്ഗ വിളയാണ് മരച്ചീനി (കപ്പ).",
                    "Main planting Apr–May or Sep–Oct; harvested in 9–11 months",
                    "Well-drained laterite / sandy loam (pH 5.5–7.0), full sunlight"
            );
            ensureDisease(diseaseRepo, treatmentRepo, tapioca,
                    "Cassava Mosaic Disease", "മരച്ചീനി മൊസൈക് രോഗം", "Viral",
                    "Mottled yellow-green mosaic patches on leaves, severe leaf curling/distortion, narrow twisted leaflets, and stunted plants with smaller tubers.",
                    "ഇലകളിൽ മഞ്ഞയും പച്ചയും കലർന്ന പാടുകളും ചുരുളലും കാണപ്പെടുന്നു; കിഴങ്ങിന്റെ വലിപ്പം കുറയുന്നു.",
                    "Cassava Mosaic Virus spread by whiteflies and infected stem cuttings.",
                    "Reuse of infected stems for planting, whitefly presence, warm dry spells.",
                    "Always select clean stem cuttings from mosaic-free healthy mother plants (prefer tolerant varieties like Sree Jaya/Sree Rekha where advised) and remove severely infected plants early.",
                    "Year-round", "ICAR-CTCRI Thiruvananthapuram / KAU",
                    "mosaic pattern,leaf distortion,curling leaves,yellow patches,stunted growth",
                    "Certified Virus-Free Setts", "Prevention",
                    "Use clean planting stems sourced from ICAR-CTCRI / Krishi Bhavan nurseries — never reuse stems from curled mosaic plants.",
                    "രോഗമില്ലാത്ത നല്ല തണ്ടുകൾ മാത്രം നടാൻ ഉപയോഗിക്കുക; ICAR-CTCRI / കൃഷിഭവനിൽ നിന്ന് നല്ല ഇനങ്ങൾ തിരഞ്ഞെടുക്കുക.",
                    "ICAR-CTCRI Thiruvananthapuram"
            );
            ensureDisease(diseaseRepo, treatmentRepo, tapioca,
                    "Tuber Rot", "കിഴങ്ങ് ചീയൽ രോഗം", "Fungal",
                    "Sudden wilting of foliage despite moist soil, dark discolored rotting patches inside underground tubers, and foul smell during harvest.",
                    "മണ്ണിൽ ഈർപ്പമുണ്ടെങ്കിലും ചെടി വാടിപ്പോകുകയും കിഴങ്ങുകൾ കറുത്ത് ചീഞ്ഞ് ദുർഗന്ധം വരികയും ചെയ്യുന്നു.",
                    "Soil-borne fungal/water-mold pathogens favored by waterlogged heavy soils.",
                    "Low-lying waterlogged plots, delayed harvest during heavy rains, unrotated soils.",
                    "Grow on well-drained mounds/ridges, harvest on schedule before heavy rains flood plots, and rotate with legumes or green manure.",
                    "SW Monsoon & Delayed Harvest", "ICAR-CTCRI / KAU",
                    "wilting,rotting tuber,foul smell,dark internal tuber,waterlogging",
                    "Ridge Planting & Timely Harvest", "Cultural",
                    "Ensure ridges drain quickly after rain and remove rotted tubers cleanly so spores do not remain in the field.",
                    "വെള്ളക്കെട്ട് ഒഴിവാക്കാൻ ഉയർന്ന വരമ്പുകളിൽ നടുകയും സമയത്ത് വിളവെടുക്കുകയും ചെയ്യുക.",
                    "ICAR-CTCRI Management Guide"
            );
        };
    }

    private Crop ensureCrop(
            CropRepository repo, String name, String ml, String sci,
            String desc, String descMl, String season, String ideal
    ) {
        return repo.findByNameIgnoreCase(name)
                .orElseGet(() -> repo.save(new Crop(name, ml, sci, desc, descMl, season, ideal)));
    }

    private void ensureDisease(
            DiseaseRepository diseaseRepo, TreatmentRepository treatmentRepo,
            Crop crop, String name, String ml, String category,
            String symptoms, String symptomsMl, String causes, String favorable,
            String prevention, String season, String source, String keywords,
            String... treatments
    ) {
        if (diseaseRepo.findByCropIdAndNameIgnoreCase(crop.getId(), name).isPresent()) {
            return;
        }
        Disease d = new Disease();
        d.setCrop(crop);
        d.setName(name);
        d.setLocalNameMl(ml);
        d.setCategory(category);
        d.setSymptoms(symptoms);
        d.setSymptomsMl(symptomsMl);
        d.setCauses(causes);
        d.setFavorableConditions(favorable);
        d.setPreventionMethods(prevention);
        d.setRiskSeason(season);
        d.setReferenceSource(source);
        d.setSymptomKeywords(keywords);
        d = diseaseRepo.save(d);

        for (int i = 0; i + 4 < treatments.length; i += 5) {
            treatmentRepo.save(new Treatment(d, treatments[i], treatments[i + 1], treatments[i + 2], treatments[i + 3], treatments[i + 4]));
        }
    }
}
