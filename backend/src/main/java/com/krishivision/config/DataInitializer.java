package com.krishivision.config;

import com.krishivision.entity.*;
import com.krishivision.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    @Order(1)
    CommandLineRunner seedDatabase(
            UserRepository userRepo,
            FarmerProfileRepository profileRepo,
            CropRepository cropRepo,
            DiseaseRepository diseaseRepo,
            TreatmentRepository treatmentRepo,
            AgriculturalKnowledgeRepository knowledgeRepo,
            ModelVersionRepository modelVersionRepo,
            PasswordEncoder passwordEncoder
    ) {
        return args -> {
            // 1. Model version placeholder (idempotent across persistent restarts)
            if (modelVersionRepo.findByVersionTag("untrained-phase1").isEmpty()) {
                modelVersionRepo.save(new ModelVersion(
                        "untrained-phase1",
                        "EfficientNet-B0 (Transfer Learning)",
                        true,
                        false,
                        "Awaiting validated Kerala crop datasets and Phase 3 training."
                ));
            }

            // 2. Seed accounts (BCrypt-hashed passwords, idempotent).
            // Override APP_ADMIN_EMAIL / APP_ADMIN_PASSWORD in Render env vars for private production credentials.
            String adminEmail = System.getenv().getOrDefault("APP_ADMIN_EMAIL", "admin@krishivision.local");
            String adminPassword = System.getenv().getOrDefault("APP_ADMIN_PASSWORD", "Admin@123");
            if (userRepo.findByEmailIgnoreCase(adminEmail).isEmpty()) {
                User admin = userRepo.save(new User(
                        "KrishiVision Admin",
                        adminEmail,
                        passwordEncoder.encode(adminPassword),
                        Role.ADMIN
                ));
                profileRepo.save(new FarmerProfile(
                        admin, "+91-9000000001", "Thiruvananthapuram, Kerala", "en",
                        "System Administrator"
                ));
            }

            if (userRepo.findByEmailIgnoreCase("farmer@krishivision.local").isEmpty()) {
                User farmer = userRepo.save(new User(
                        "Arjun Nair",
                        "farmer@krishivision.local",
                        passwordEncoder.encode("Farmer@123"),
                        Role.FARMER
                ));
                profileRepo.save(new FarmerProfile(
                        farmer, "+91-9000000002", "Thrissur, Kerala", "en",
                        "2.5 acres mixed farm (Nendran Banana, West Coast Tall Coconut, Panniyur-1 Black Pepper)"
                ));
            }

            if (cropRepo.count() > 0) {
                return;
            }

            // 3. Crops
            Crop banana = cropRepo.save(new Crop(
                    "Banana",
                    "വാഴ",
                    "Musa spp.",
                    "A major fruit and staple crop across Kerala (including Nendran, Poovan, and Palayankodan varieties). Thrives in deep, well-drained loamy soils with reliable irrigation.",
                    "കേരളത്തിലെ പ്രധാന ഫലവൃക്ഷ വിളയാണ് വാഴ (നേന്ത്രൻ, പൂവൻ, പാളയംകോടൻ മുതലായവ). നീർവാർച്ചയുള്ള നല്ല വളക്കൂറുള്ള മണ്ണിലാണ് വാഴ നന്നായി വളരുന്നത്.",
                    "Year-round; main planting in Kerala during Apr–May and Sep–Oct",
                    "Warm humid climate, good drainage, organic-rich loamy soil (pH 6.0–7.5)"
            ));

            Crop coconut = cropRepo.save(new Crop(
                    "Coconut",
                    "തെങ്ങ്",
                    "Cocos nucifera",
                    "The signature plantation crop of Kerala supporting livelihoods, copra, oil, and tender coconut markets. Requires balanced nutrition, basin management, and monsoon sanitation.",
                    "കേരളത്തിന്റെ പ്രധാന തോട്ടവിളയാണ് തെങ്ങ്. സമീകൃത വളപ്രയോഗം, തടം തുറക്കൽ, മഴക്കാല ശുചിത്വം എന്നിവ ആരോഗ്യമുള്ള തെങ്ങിൻതോപ്പിന് അനിവാര്യമാണ്.",
                    "Perennial; planting best aligned with onset of monsoon (May–Jun or Sep–Oct)",
                    "Coastal & tropical humid climate, well-drained soil, adequate sunlight"
            ));

            Crop pepper = cropRepo.save(new Crop(
                    "Black Pepper",
                    "കുരുമുളക്",
                    "Piper nigrum",
                    "Kerala's prized spice crop often trained on live standards such as Erythrina, Areca, or Coconut palms. Sensitive to waterlogging and fungal infections during heavy monsoons.",
                    "കേരളത്തിന്റെ പ്രശസ്തമായ സുഗന്ധവ്യഞ്ജന വിളയാണ് കുരുമുളക്. മഴക്കാലത്തെ വെള്ളക്കെട്ടും കുമിൾരോഗങ്ങളും കുരുമുളകിനെ പെട്ടെന്ന് ബാധിക്കാറുണ്ട്.",
                    "Perennial vine; rooted cuttings planted May–Jun with South-West monsoon",
                    "Humid tropical climate, partial shade, well-drained soil without waterlogging"
            ));

            // 4. BANANA DISEASES
            Disease sigatoka = saveDisease(diseaseRepo, banana,
                    "Sigatoka Leaf Spot", "സിഗറ്റോക്ക ഇലപ്പുള്ളി രോഗം", "Fungal",
                    "Small pale yellow streaks on leaves that enlarge into brown or dark elliptical spots with gray centers and yellow halos. Severe infection causes early drying of leaves and smaller bunches.",
                    "ഇലകളിൽ ചെറിയ മഞ്ഞ വരകൾ പ്രത്യക്ഷപ്പെട്ട് പിന്നീട് തവിട്ട് അല്ലെങ്കിൽ കറുത്ത പാടുകളായി മാറുന്നു. പാടുകൾക്ക് ചുറ്റും മഞ്ഞ വലയം കാണപ്പെടും. ഇലകൾ വേഗത്തിൽ ഉണങ്ങിപ്പോകും.",
                    "Fungal pathogens (Mycosphaerella spp.) spreading via airborne spores and rain splash.",
                    "High humidity, frequent monsoon rainfall, poor airflow from dense planting, and waterlogging.",
                    "Maintain recommended spacing for airflow, remove and safely destroy severely dried lower leaves, ensure proper field drainage, and avoid overhead irrigation.",
                    "SW Monsoon & Post-Monsoon (Jun–Nov)",
                    "Kerala Agricultural University (KAU) / ICAR-NRCB",
                    "yellow streaks,brown spots,yellow halo,leaf drying,premature yellowing"
            );
            addTreatments(treatmentRepo, sigatoka,
                    "Field Sanitation & De-leafing", "Cultural",
                    "Prune and destroy heavily spotted or dried lower leaves away from the plantation to lower spore load. Keep inter-rows weed-free to improve air circulation.",
                    "രോഗബാധയേറ്റതും ഉണങ്ങിയതുമായ താഴത്തെ ഇലകൾ വെട്ടി മാറ്റി നശിപ്പിക്കുക. കളകൾ നീക്കം ചെയ്ത് നല്ല വായുസഞ്ചാരം ഉറപ്പാക്കുക.",
                    "KAU Package of Practices (Advisory)",
                    "Drainage & Nutrition Support", "Prevention",
                    "Prevent standing water around banana mats and follow balanced soil-test-based organic and potassium nutrition to help plants recover healthy leaf area.",
                    "വാഴത്തടങ്ങളിൽ വെള്ളക്കെട്ട് ഒഴിവാക്കുക. മണ്ണുപരിശോധനയുടെ അടിസ്ഥാനത്തിൽ ജൈവവളവും പൊട്ടാസ്യവും നൽകുക.",
                    "ICAR-NRCB General Guidance",
                    "Officer Confirmation for Fungicide Decisions", "Expert Consultation",
                    "If spots spread rapidly across younger leaves before bunch emergence, carry clear photographs to your local Krishi Bhavan for approved, crop-stage-specific fungicide advice.",
                    "ഇളം ഇലകളിലേക്ക് പാടുകൾ വേഗത്തിൽ പടരുകയാണെങ്കിൽ കൃഷിഭവനിലെ ഉദ്യോഗസ്ഥരുടെ ഉപദേശം തേടിയ ശേഷം മാത്രം അംഗീകൃത മരുന്നുകൾ ഉപയോഗിക്കുക.",
                    "Kerala Dept. of Agriculture / Krishi Bhavan"
            );

            Disease panama = saveDisease(diseaseRepo, banana,
                    "Panama Wilt (Fusarium Wilt)", "പാനമ വാട്ടം", "Fungal",
                    "Yellowing starts from the margins of older leaves and progresses inward. Leaves droop and buckle around the pseudostem forming a skirt-like appearance; internal stem may show dark reddish-brown discoloration.",
                    "പ്രായമായ ഇലകളുടെ അരികുകൾ മഞ്ഞളിച്ച് പിന്നീട് ഉള്ളിലേക്ക് വ്യാപിക്കുന്നു. ഇലകൾ തണ്ടിൽ നിന്ന് ഒടിഞ്ഞ് തൂങ്ങി നിൽക്കുന്നു. വാഴത്തണ്ടിനകത്ത് തവിട്ടുനിറത്തിലുള്ള പാടുകൾ കാണാം.",
                    "Soil-borne fungus (Fusarium oxysporum f. sp. cubense) surviving in infested soil for many years.",
                    "Poorly drained acidic soils, infected planting suckers, and movement of contaminated soil or tools.",
                    "Always use certified disease-free suckers or tissue-culture plants. Avoid moving soil/water from infected pits to healthy beds and ensure strong drainage.",
                    "Year-round (worsens after heavy rains)",
                    "ICAR-NRCB / KAU",
                    "leaf yellowing,margin yellowing,drooping leaves,wilting,stem discoloration"
            );
            addTreatments(treatmentRepo, panama,
                    "Strict Quarantine & Clean Planting Material", "Prevention",
                    "Isolate affected clumps, avoid sharing digging tools without cleaning, and never collect suckers from wilt-affected gardens. Prefer tissue-culture seedlings for replanting.",
                    "രോഗം ബാധിച്ച വാഴകൾ മാറ്റി നിർത്തുക. അവയുടെ കന്നുകൾ നടാൻ ഉപയോഗിക്കരുത്. ടിഷ്യു കൾച്ചർ തൈകൾ ഉപയോഗിക്കുന്നത് ഉത്തമം.",
                    "ICAR-NRCB Management Guidelines",
                    "Soil Health & Biocontrol Support", "Biological",
                    "Maintain soil pH and incorporate well-decomposed organic manure enriched with Trichoderma under local agricultural guidance to support beneficial soil microbes.",
                    "മണ്ണിൽ ജൈവാംശം വർദ്ധിപ്പിക്കുകയും കൃഷി വിദഗ്ധരുടെ നിർദ്ദേശപ്രകാരം ട്രൈക്കോഡെർമ സമ്പുഷ്ടീകരിച്ച ജൈവവളം ഉപയോഗിക്കുകയും ചെയ്യുക.",
                    "KAU Biocontrol Advisory"
            );

            Disease bunchyTop = saveDisease(diseaseRepo, banana,
                    "Bunchy Top Disease", "കൂമ്പ് ചുരുട്ടൽ രോഗം (ബഞ്ചി ടോപ്പ്)", "Viral",
                    "New leaves emerge narrow, short, upright, and brittle with dark green streaks ('dot-dash' pattern) along veins. The crown looks rosetted or 'bunchy' and plants fail to yield normally.",
                    "പുതിയ ഇലകൾ ചെറുതും കടുപ്പമുള്ളതും കുത്തനെ നിൽക്കുന്നതുമായിരിക്കും. ഇലഞരമ്പുകളിൽ കടുത്ത പച്ച വരകളും കുത്തുകളും കാണാം. കൂമ്പ് ചുരുണ്ട് പൂവിടാതെ വരുന്നു.",
                    "Banana Bunchy Top Virus (BBTV), transmitted primarily by the banana aphid and infected suckers.",
                    "Presence of infected source plants, aphid populations, and uncertified planting suckers.",
                    "Inspect gardens regularly, source certified virus-free tissue culture plants, remove volunteer diseased plants promptly, and monitor for aphid colonies near leaf bases.",
                    "Year-round",
                    "KAU / ICAR-NRCB",
                    "stunted growth,narrow leaves,upright leaves,dark green streaks,bunchy crown"
            );
            addTreatments(treatmentRepo, bunchyTop,
                    "Early Detection & Prompt Eradication", "Cultural",
                    "There is no chemical cure for viral diseases once a plant is infected. Remove confirmed infected mats carefully so they do not act as reservoirs for aphids to spread the virus.",
                    "വൈറസ് രോഗത്തിന് ചികിത്സയില്ല. രോഗം സ്ഥിരീകരിച്ച വാഴകൾ മറ്റ് ചെടികളിലേക്ക് പടരാതിരിക്കാൻ വേഗം നീക്കം ചെയ്ത് നശിപ്പിക്കുക.",
                    "ICAR-NRCB Viral Management Advisory",
                    "Vector Monitoring & Krishi Bhavan Verification", "Expert Consultation",
                    "Confirm suspected Bunchy Top with your agricultural officer before uprooting, and seek advice on safe aphid vector monitoring.",
                    "സംശയമുള്ള വാഴകൾ പിഴുതുമാറ്റുന്നതിന് മുമ്പ് കൃഷിഭവനിലെ ഉദ്യോഗസ്ഥരെക്കൊണ്ട് സ്ഥിരീകരിക്കുക.",
                    "Krishi Bhavan Kerala"
            );

            // 5. COCONUT DISEASES
            Disease budRot = saveDisease(diseaseRepo, coconut,
                    "Bud Rot", "കൂമ്പ് ചീയൽ രോഗം", "Fungal",
                    "Yellowing and wilting of the central spindle (spear) leaf, which later turns brown and pulls out easily with a foul smell. Younger palms are especially vulnerable during monsoons.",
                    "നടുക്കുള്ള കൂമ്പോല മഞ്ഞളിച്ച് വാടി തവിട്ടുനിറമാകുന്നു. വലിച്ചാൽ ദുർഗന്ധത്തോടെ എളുപ്പത്തിൽ ഇളകി വരും. ചെറുതെങ്ങുകളെയാണ് മഴക്കാലത്ത് കൂടുതലായി ബാധിക്കുന്നത്.",
                    "Water-mold pathogen (Phytophthora palmivora) favored by wet crown conditions.",
                    "Heavy continuous rainfall, high humidity, low-lying waterlogged plots, and poor crown aeration.",
                    "Keep coconut crowns clean before monsoon, maintain good drainage around basins, and avoid crowding palms with thick shade.",
                    "SW & NE Monsoon (Jun–Nov)",
                    "ICAR-CPCRI / KAU",
                    "spindle leaf yellowing,rotting bud,foul smell,wilting crown,brown central leaf"
            );
            addTreatments(treatmentRepo, budRot,
                    "Pre-Monsoon Crown Sanitation", "Cultural",
                    "Clean dried spathes, leaf bases, and debris from the crown before heavy rains start so rainwater does not stagnate around the tender growing bud.",
                    "മഴ തുടങ്ങുന്നതിന് മുമ്പ് തെങ്ങിന്റെ മണ്ടയിലെ ചണ്ടിപ്പൂക്കളും ഉണങ്ങിയ മടലുകളും നീക്കം ചെയ്ത് വെള്ളം കെട്ടിനിൽക്കാതെ സൂക്ഷിക്കുക.",
                    "ICAR-CPCRI Advisory",
                    "Urgent Expert Inspection", "Expert Consultation",
                    "Because Bud Rot can kill the growing point quickly, consult your local Krishi Bhavan or Coconut Development Board officer immediately for approved protective treatment.",
                    "കൂമ്പ് ചീയൽ തെങ്ങിനെ പെട്ടെന്ന് നശിപ്പിക്കുന്നതിനാൽ ഉടൻ തന്നെ കൃഷിഭവനെയോ നാളികേര വികസന ബോർഡിനെയോ സമീപിക്കുക.",
                    "ICAR-CPCRI / Kerala Dept. of Agriculture"
            );

            Disease rootWilt = saveDisease(diseaseRepo, coconut,
                    "Root (Wilt) Disease", "കാറ്റുവീഴ്ച / വേര് വാട്ടം", "Phytoplasma",
                    "Characteristic inward flaccidity (ribbing) of leaflets giving leaves a drooping silhouette, accompanied by pale yellowing of older leaves and marginal necrosis. Palms gradually lose yield.",
                    "ഓലക്കാലുകൾ അകത്തേക്ക് വളഞ്ഞ് (മടിച്ച്) തൂങ്ങിനിൽക്കുന്നത് പ്രധാന ലക്ഷണമാണ്. പ്രായമായ ഓലകളിൽ മഞ്ഞളിപ്പും അറ്റം ഉണങ്ങലും കാണപ്പെടും. വിളവ് കുറഞ്ഞുവരുന്നു.",
                    "Phytoplasma organism associated with sucking insect vectors in affected Kerala districts.",
                    "Nutrient-deficient soils, poor drainage, and presence of severely weakened palms in endemic areas.",
                    "Adopt integrated palm nutrition (organic manure, balanced fertilizers, green manuring), improve drainage, grow suitable intercrops, and plant tolerant varieties where recommended.",
                    "Year-round",
                    "ICAR-CPCRI Kayamkulam / KAU",
                    "flaccid leaflets,ribbed leaves,leaf yellowing,marginal drying,yield drop"
            );
            addTreatments(treatmentRepo, rootWilt,
                    "Integrated Nutrient & Basin Management", "Cultural",
                    "Root (Wilt) is managed rather than cured: apply balanced soil-test-based nutrition, organic compost, neem cake, and green manure basins to keep palms productive.",
                    "മണ്ണുപരിശോധനയുടെ അടിസ്ഥാനത്തിൽ ജൈവവളങ്ങളും പിണ്ണാക്കുകളും പച്ചിലവളങ്ങളും നൽകി തെങ്ങിന്റെ പ്രതിരോധശേഷി നിലനിർത്തുക.",
                    "ICAR-CPCRI Integrated Management",
                    "Intercropping & Replanting Planning", "Prevention",
                    "Grow compatible intercrops (banana, pepper, tubers) and discuss tolerant seedling varieties with your Krishi Bhavan when planning replacements.",
                    "അനുയോജ്യമായ ഇടവിളകൾ കൃഷി ചെയ്യുക. പുതിയ തൈകൾ നടാൻ കൃഷിഭവനിൽ നിന്ന് പ്രതിരോധശേഷിയുള്ള ഇനങ്ങൾ തിരഞ്ഞെടുക്കുക.",
                    "ICAR-CPCRI / KAU"
            );

            Disease grayLeafSpot = saveDisease(diseaseRepo, coconut,
                    "Gray Leaf Spot (Leaf Blight)", "ഓലപ്പുള്ളി രോഗം", "Fungal",
                    "Small yellow-brown spots on older leaflets that expand into grayish-white oval lesions with dark brown borders, causing premature drying of lower fronds.",
                    "പ്രായമായ ഓലക്കാലുകളിൽ ചെറിയ മഞ്ഞ-തവിട്ട് പാടുകൾ ഉണ്ടായി പിന്നീട് കടുത്ത തവിട്ട് അരികുകളുള്ള ചാരനിറത്തിലുള്ള പാടുകളായി മാറുന്നു.",
                    "Fungal infection (Pestalotiopsis palmarum) often aggravated by potassium deficiency.",
                    "Weak palms, potassium deficiency, water stress, or prolonged damp weather.",
                    "Remove severely blighted lower fronds, maintain balanced potassium nutrition, and ensure adequate soil moisture and drainage.",
                    "Post-Monsoon & Summer stress",
                    "ICAR-CPCRI / KAU",
                    "gray spots,brown border spots,leaf drying,yellowing,lower frond blight"
            );
            addTreatments(treatmentRepo, grayLeafSpot,
                    "Frond Sanitation & Potassium Nutrition", "Cultural",
                    "Trim heavily blighted lower leaves to reduce inoculum and improve balanced potassium & organic fertilization to strengthen leaf tissue.",
                    "രോഗബാധയേറ്റ താഴത്തെ ഓലകൾ വെട്ടി മാറ്റി വൃത്തിയാക്കുക. ശരിയായ തോതിൽ പൊട്ടാസ്യം വളവും ജൈവവളവും നൽകുക.",
                    "ICAR-CPCRI General Guidance"
            );

            // 6. BLACK PEPPER DISEASES
            Disease quickWilt = saveDisease(diseaseRepo, pepper,
                    "Quick Wilt (Foot Rot)", "ദ്രുതവാട്ടം", "Fungal",
                    "Sudden yellowing and drooping of leaves across the vine, black water-soaked spots on leaves with fimbriate margins, dark rotting near the collar/stem base, and rapid vine death during monsoons.",
                    "ഇലകളിൽ കറുത്ത നനഞ്ഞ പാടുകൾ പ്രത്യക്ഷപ്പെടുകയും ഇലകൾ പെട്ടെന്ന് മഞ്ഞളിച്ച് വാടി വീഴുകയും ചെയ്യുന്നു. തണ്ടിന്റെ ചുവട് കറുത്ത് ചീഞ്ഞ് ചെടി വേഗം നശിക്കുന്നു.",
                    "Water-mold pathogen (Phytophthora capsici) spreading rapidly through splashing rainwater and runoff.",
                    "Heavy monsoon rain, soil waterlogging, dense shade, and splash contact between lower runners and soil.",
                    "Provide proper drainage trenches, keep soil mulch slightly away from the collar, tie up or prune low runner shoots before monsoon, and regulate shade of support trees.",
                    "SW Monsoon (Jun–Sep)",
                    "ICAR-IISR Kozhikode / KAU",
                    "black leaf spots,water soaked spots,sudden wilting,collar rot,leaf drop,yellowing"
            );
            addTreatments(treatmentRepo, quickWilt,
                    "Pre-Monsoon Drainage & Shade Regulation", "Prevention",
                    "Clear drainage channels so water never pools near vine bases. Prune excess branches of support standards before June to let sunlight penetrate and reduce dampness.",
                    "മഴക്കാലത്തിന് മുമ്പ് നീർവാർച്ചാ ചാലുകൾ വൃത്തിയാക്കി വെള്ളക്കെട്ട് ഒഴിവാക്കുക. താങ്ങുമരങ്ങളുടെ ശിഖരങ്ങൾ വെട്ടി വെളിച്ചവും വായുസഞ്ചാരവും ഉറപ്പാക്കുക.",
                    "ICAR-IISR Kozhikode Advisory",
                    "Biocontrol Soil Enrichment", "Biological",
                    "Apply well-decomposed organic manure enriched with Trichoderma around the root zone (as recommended by ICAR-IISR / KAU) before and during the onset of monsoon.",
                    "കാർഷിക ഗവേഷണ കേന്ദ്രങ്ങളുടെ നിർദ്ദേശപ്രകാരം മഴക്കാലത്തിന്റെ തുടക്കത്തിൽ ട്രൈക്കോഡെർമ സമ്പുഷ്ടീകരിച്ച ജൈവവളം തടത്തിൽ ചേർക്കുക.",
                    "ICAR-IISR Biocontrol Protocol",
                    "Officer Advice for Disease-Affected Vines", "Expert Consultation",
                    "Contact your local Krishi Bhavan promptly if dark stem lesions or sudden leaf drop appear so you receive approved, safe local recommendations.",
                    "തണ്ടിൽ കറുത്ത പാടുകളോ പെട്ടെന്നുള്ള ഇലകൊഴിച്ചിലോ കണ്ടാൽ ഉടൻ കൃഷിഭവനുമായി ബന്ധപ്പെട്ട് അംഗീകൃത പ്രതിരോധ മാർഗ്ഗങ്ങൾ സ്വീകരിക്കുക.",
                    "Krishi Bhavan / ICAR-IISR"
            );

            Disease slowWilt = saveDisease(diseaseRepo, pepper,
                    "Slow Wilt (Pepper Yellows)", "മന്ദവാട്ടം", "Physiological",
                    "Gradual yellowing of foliage followed by slow defoliation, sparse spike production, and dieback of branches over months or years; roots show necrosis or nematode galls.",
                    "ഇലകൾ പതുക്കെ മഞ്ഞളിച്ച് കൊഴിയുകയും ചെടിയുടെ വളർച്ചയും കായ്ഫലവും കുറയുകയും ചെയ്യുന്നു. വേരുകൾ ചീഞ്ഞഴുകുകയോ മുഴകൾ കാണപ്പെടുകയോ ചെയ്യാം.",
                    "Complex involving root-knot/burrowing nematodes, root-rotting fungi, soil moisture stress, and nutrient deficiency.",
                    "Light sandy soils, poor organic matter, drought stress during summer, and weakened root systems.",
                    "Incorporate organic compost and neem cake, maintain moisture-conserving mulch in summer, avoid damaging surface roots during weeding, and monitor root health.",
                    "Post-Monsoon & Summer (Oct–May)",
                    "ICAR-IISR / KAU",
                    "gradual yellowing,slow leaf drop,poor spikes,branch dieback,weak roots"
            );
            addTreatments(treatmentRepo, slowWilt,
                    "Organic Mulching & Root-Zone Care", "Cultural",
                    "Mulch vine basins carefully to conserve summer moisture and improve organic matter. Avoid deep digging close to the vine base so feeding roots are not injured.",
                    "വേനൽക്കാലത്ത് ഈർപ്പം നിലനിർത്താൻ പുതയിടുക. ചെടിയുടെ ചുവട്ടിൽ ആഴത്തിൽ കിളച്ച് വേരുകൾക്ക് കേടുവരുത്തരുത്.",
                    "ICAR-IISR Management Guide",
                    "Soil & Root Check", "Expert Consultation",
                    "Request soil and root-nematode guidance from your Krishi Bhavan or ICAR-IISR advisory clinic before selecting biological or corrective inputs.",
                    "മണ്ണും വേരും പരിശോധിപ്പിക്കുന്നതിനായി കൃഷിഭവനിലെ വിദഗ്ധരുടെ സഹായം തേടുക.",
                    "ICAR-IISR / Krishi Bhavan"
            );

            Disease anthracnose = saveDisease(diseaseRepo, pepper,
                    "Anthracnose (Pollu Disease)", "പൊള്ളു രോഗം", "Fungal",
                    "Brown to black irregular spots on leaves with yellow halos, darkening and shedding of flower spikes, and hollow, shriveled black berries ('pollu').",
                    "ഇലകളിൽ മഞ്ഞ വലയത്തോടുകൂടിയ തവിട്ട്/കറുപ്പ് പാടുകൾ കാണപ്പെടുന്നു. കുരുമുളക് തിരികൾ കറുത്ത് കൊഴിയുകയും മണികൾ ഉള്ളിൽ പൊള്ളയായി ഉണങ്ങുകയും ചെയ്യുന്നു.",
                    "Fungal pathogen (Colletotrichum gloeosporioides) favored by humid shade.",
                    "High humidity, dense shade, poor air movement, and wet monsoon/post-monsoon weather.",
                    "Regulate support-tree shade, prune dead or heavily infected twigs, improve airflow, and keep plantation sanitation high after harvest.",
                    "Monsoon & Berry Development (Jul–Dec)",
                    "ICAR-IISR / KAU",
                    "brown spots,black spots,yellow halo,hollow berries,spike shedding"
            );
            addTreatments(treatmentRepo, anthracnose,
                    "Shade Management & Pruning", "Cultural",
                    "Open up dense canopy shade on support standards and remove dried or infected spikes/twigs to reduce fungal spread inside the vine.",
                    "താങ്ങുമരങ്ങളുടെ അമിതമായ തണൽ കുറയ്ക്കുകയും ഉണങ്ങിയതും രോഗം ബാധിച്ചതുമായ തിരികളും ചില്ലകളും മുറിച്ചുമാറ്റുകയും ചെയ്യുക.",
                    "ICAR-IISR Advisory"
            );

            // 7. AGRICULTURAL KNOWLEDGE & KERALA FARMING CALENDAR
            knowledgeRepo.save(new AgriculturalKnowledge(
                    banana,
                    "Banana Yellowing: Quick Diagnostic Checklist",
                    "വാഴയില മഞ്ഞളിക്കുന്നതിനുള്ള പ്രധാന കാരണങ്ങൾ",
                    "FAQ",
                    "Yellow banana leaves can come from several distinct causes: (1) Waterlogging or poor drainage around roots, (2) Nitrogen or potassium deficiency, (3) Sigatoka leaf spot (spots with yellow halos), or (4) Panama wilt (older leaf margins yellowing and drooping). Inspect leaf undersides, soil wetness, and whether spots are present before choosing action.",
                    "വാഴയില മഞ്ഞളിക്കുന്നതിന് പല കാരണങ്ങളുണ്ടാകാം: (1) വേരുകൾക്ക് ചുറ്റുമുള്ള വെള്ളക്കെട്ട്, (2) നൈട്രജൻ അല്ലെങ്കിൽ പൊട്ടാസ്യം കുറവ്, (3) സിഗറ്റോക്ക ഇലപ്പുള്ളി രോഗം, (4) പാനമ വാട്ടം. ഇലകളിൽ പാടുകളുണ്ടോ എന്നും മണ്ണിലെ ഈർപ്പവും ആദ്യം പരിശോധിക്കുക.",
                    "banana yellow yellowing leaves വാഴ ഇല മഞ്ഞ മഞ്ഞളിപ്പ് drainage nutrition sigatoka panama",
                    "Year-round",
                    "KAU Extension Notes"
            ));
            knowledgeRepo.save(new AgriculturalKnowledge(
                    coconut,
                    "Preventing Coconut Diseases in Kerala",
                    "തെങ്ങിലെ രോഗങ്ങൾ എങ്ങനെ തടയാം?",
                    "Prevention",
                    "Healthy coconut palms resist disease better. Clean crowns before monsoon to prevent bud rot, open basins for proper drainage and organic manure, add balanced potassium and magnesium based on soil tests, and monitor regularly for spindle leaf yellowing or pest holes.",
                    "മഴക്കാലത്തിന് മുമ്പ് തെങ്ങിന്റെ മണ്ട വൃത്തിയാക്കുന്നത് കൂമ്പ് ചീയൽ തടയും. നീർവാർച്ച ഉറപ്പാക്കുക, മണ്ണുപരിശോധനയ്ക്ക് ശേഷം ജൈവവളവും പൊട്ടാസ്യവും ചേർക്കുക, കൂമ്പോലയിലെ മാറ്റങ്ങൾ പതിവായി നിരീക്ഷിക്കുക.",
                    "coconut prevent disease prevention തെങ്ങ് രോഗം തടയാം bud rot crown cleaning monsoon",
                    "Pre-Monsoon & Monsoon",
                    "ICAR-CPCRI"
            ));
            knowledgeRepo.save(new AgriculturalKnowledge(
                    pepper,
                    "Black Pepper Leaf Spots & Monsoon Care",
                    "കുരുമുളക് ഇലയിലെ പാടുകളും മഴക്കാല പരിചരണവും",
                    "Monsoon Advisory",
                    "Spots on black pepper leaves during Kerala's rainy season are commonly linked to Quick Wilt (water-soaked black spots with fimbriate margins) or Anthracnose (irregular brown/black spots with yellow halos). Keep drainage trenches clear, tie up ground runners, regulate shade, and inspect vines weekly from June to September.",
                    "മഴക്കാലത്ത് കുരുമുളക് ഇലയിൽ കാണുന്ന കറുത്തതോ തവിട്ടോ ആയ പാടുകൾ ദ്രുതവാട്ടത്തിന്റെയോ പൊള്ളു രോഗത്തിന്റെയോ ലക്ഷണമാകാം. വെള്ളക്കെട്ട് ഒഴിവാക്കുക, തണൽ കുറയ്ക്കുക, ആഴ്ചയിലൊരിക്കൽ വള്ളികൾ പരിശോധിക്കുക.",
                    "black pepper leaf spots കുരുമുളക് ഇല പാടുകൾ കാരണം quick wilt anthracnose monsoon",
                    "SW Monsoon (Jun–Sep)",
                    "ICAR-IISR Kozhikode"
            ));
            knowledgeRepo.save(new AgriculturalKnowledge(
                    null,
                    "Pre-Monsoon Calendar (April – May)",
                    "മഴക്കാലപൂർവ്വ കൃഷി കലണ്ടർ (ഏപ്രിൽ – മേയ്)",
                    "Calendar",
                    "Prepare Kerala farms before the South-West monsoon: clear drainage channels, clean coconut crowns, prune excess shade on pepper support trees, collect soil samples for pH/nutrient testing, and arrange Trichoderma-enriched organic manure.",
                    "കാലവർഷത്തിന് മുമ്പ് നീർവാർച്ചാ ചാലുകൾ തുറക്കുക, തെങ്ങിന്റെ മണ്ട വൃത്തിയാക്കുക, കുരുമുളക് താങ്ങുമരങ്ങളുടെ ശിഖരങ്ങൾ വെട്ടുക, മണ്ണുപരിശോധന നടത്തുക, ജൈവവളങ്ങൾ തയ്യാറാക്കുക.",
                    "calendar april may pre-monsoon drainage soil test മഴക്കാലം മുൻകരുതൽ",
                    "Pre-Monsoon (Apr–May)",
                    "Kerala Dept. of Agriculture"
            ));
            knowledgeRepo.save(new AgriculturalKnowledge(
                    null,
                    "SW Monsoon Calendar (June – September)",
                    "കാലവർഷ കൃഷി കലണ്ടർ (ജൂൺ – സെപ്റ്റംബർ)",
                    "Calendar",
                    "Monitor weekly for waterlogging, black pepper Quick Wilt, banana Sigatoka, and coconut Bud Rot. Avoid walking through waterlogged root zones when unnecessary and remove severely infected fallen leaves cleanly from the plot.",
                    "വെള്ളക്കെട്ട്, കുരുമുളക് ദ്രുതവാട്ടം, വാഴയിലെ ഇലപ്പുള്ളി, തെങ്ങിലെ കൂമ്പ് ചീയൽ എന്നിവ ആഴ്ചതോറും നിരീക്ഷിക്കുക. രോഗബാധിത ഇലകൾ തോട്ടത്തിൽ നിന്ന് നീക്കം ചെയ്യുക.",
                    "calendar june july august september monsoon monitoring",
                    "SW Monsoon (Jun–Sep)",
                    "Kerala Dept. of Agriculture"
            ));
            knowledgeRepo.save(new AgriculturalKnowledge(
                    null,
                    "Post-Monsoon & Summer Care (October – March)",
                    "തുലാവർഷ/വേനൽക്കാല പരിചരണം (ഒക്ടോബർ – മാർച്ച്)",
                    "Calendar",
                    "Apply organic mulch around banana mats, pepper basins, and coconut palms to retain soil moisture and protect surface roots from heat stress. Plan balanced nutrient application and drip/basin irrigation schedules.",
                    "മണ്ണിലെ ഈർപ്പം നിലനിർത്താനും വേരുകളെ ചൂടിൽ നിന്ന് സംരക്ഷിക്കാനും വാഴ, തെങ്ങ്, കുരുമുളക് തടങ്ങളിൽ പുതയിടുക. ക്രമീകൃത നനയും വളപ്രയോഗവും ആസൂത്രണം ചെയ്യുക.",
                    "calendar october november december january february march summer mulch irrigation",
                    "Post-Monsoon & Summer (Oct–Mar)",
                    "KAU Package of Practices"
            ));
            knowledgeRepo.save(new AgriculturalKnowledge(
                    null,
                    "When to Visit Your Local Krishi Bhavan",
                    "എപ്പോഴാണ് കൃഷിഭവനിലെ വിദഗ്ധരെ സമീപിക്കേണ്ടത്?",
                    "Crop Care",
                    "Seek expert confirmation whenever symptoms spread across multiple plants, stem/collar rotting appears, AI or symptom checks are uncertain, or before applying any chemical fungicide or pesticide. Bring clear daylight photos of both upper and lower leaf surfaces.",
                    "ഒന്നിലധികം ചെടികളിൽ രോഗം പടരുമ്പോൾ, തണ്ട് ചീയുമ്പോൾ, രോഗനിർണ്ണയത്തിൽ സംശയമുണ്ടെങ്കിൽ, അല്ലെങ്കിൽ രാസകീടനാശിനികൾ ഉപയോഗിക്കുന്നതിന് മുമ്പ് കൃഷിഭവനുമായി ബന്ധപ്പെടുക. ഇലകളുടെ മുകളിലും താഴെയും നിന്നുള്ള വ്യക്തമായ ചിത്രങ്ങൾ കരുതുക.",
                    "krishi bhavan expert officer help disclaimer chemical safety കൃഷിഭവൻ",
                    "Year-round",
                    "KrishiVision AI Safety Policy"
            ));
        };
    }

    private Disease saveDisease(
            DiseaseRepository repo, Crop crop, String name, String ml, String category,
            String symptoms, String symptomsMl, String causes, String favorable,
            String prevention, String season, String source, String keywords
    ) {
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
        return repo.save(d);
    }

    private void addTreatments(TreatmentRepository repo, Disease d, String... triples) {
        // Each treatment takes 5 strings: title, type, guidance, guidanceMl, source
        for (int i = 0; i + 4 < triples.length; i += 5) {
            repo.save(new Treatment(d, triples[i], triples[i + 1], triples[i + 2], triples[i + 3], triples[i + 4]));
        }
    }
}
