package com.krishivision.service;

import com.krishivision.dto.AgriDtos.*;
import com.krishivision.entity.*;
import com.krishivision.repository.AgriculturalKnowledgeRepository;
import com.krishivision.repository.DiseaseRepository;
import com.krishivision.repository.TreatmentRepository;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * Retrieval-based agricultural assistant grounded strictly in verified database records.
 * Supports English and Malayalam queries and never fabricates chemical dosages.
 */
@Service
public class AssistantService {

    private static final String DISCLAIMER_EN =
            "Informational guidance retrieved from KrishiVision AI's agricultural knowledge base. "
            + "Always confirm with your local Krishi Bhavan / qualified agricultural officer before applying treatments.";

    private static final String DISCLAIMER_ML =
            "കൃഷിവിഷൻ AI-യിലെ കാർഷിക വിവരശേഖരത്തിൽ നിന്നുള്ള വിവരങ്ങളാണിത്. "
            + "ഏതെങ്കിലും പ്രതിരോധ/ചികിത്സാ നടപടികൾ സ്വീകരിക്കുന്നതിന് മുമ്പ് നിങ്ങളുടെ അടുത്തുള്ള കൃഷിഭവനുമായി ബന്ധപ്പെട്ട് സ്ഥിരീകരിക്കുക.";

    private final AgriculturalKnowledgeRepository knowledgeRepo;
    private final DiseaseRepository diseaseRepo;
    private final TreatmentRepository treatmentRepo;

    public AssistantService(
            AgriculturalKnowledgeRepository knowledgeRepo,
            DiseaseRepository diseaseRepo,
            TreatmentRepository treatmentRepo
    ) {
        this.knowledgeRepo = knowledgeRepo;
        this.diseaseRepo = diseaseRepo;
        this.treatmentRepo = treatmentRepo;
    }

    public AssistantResponse answerQuestion(String question, String requestedLang) {
        String lang = detectLanguage(question, requestedLang);
        String qLower = question.toLowerCase(Locale.ROOT).trim();
        Set<String> tokens = extractTokens(qLower);

        List<ScoredResult> scored = new ArrayList<>();

        for (Disease d : diseaseRepo.findAll()) {
            String haystack = String.join(" ",
                    safe(d.getName()), safe(d.getLocalNameMl()),
                    safe(d.getCrop().getName()), safe(d.getCrop().getLocalNameMl()),
                    safe(d.getSymptoms()), safe(d.getSymptomsMl()),
                    safe(d.getCauses()), safe(d.getSymptomKeywords()),
                    safe(d.getPreventionMethods()), safe(d.getRiskSeason())
            ).toLowerCase(Locale.ROOT);
            int score = scoreMatch(qLower, tokens, haystack, d.getCrop().getName(), d.getCrop().getLocalNameMl());
            if (score > 0) {
                List<Treatment> treatments = treatmentRepo.findByDiseaseIdOrderByIdAsc(d.getId());
                String snippet = "ml".equals(lang) && !safe(d.getSymptomsMl()).isBlank()
                        ? d.getSymptomsMl()
                        : safe(d.getSymptoms()) + " Prevention: " + safe(d.getPreventionMethods());
                if (!treatments.isEmpty()) {
                    Treatment first = treatments.get(0);
                    String trText = "ml".equals(lang) && !safe(first.getGuidanceMl()).isBlank()
                            ? first.getGuidanceMl()
                            : first.getGuidance();
                    snippet = snippet + " | " + first.getTitle() + ": " + trText;
                }
                scored.add(new ScoredResult(
                        score + 1,
                        new AssistantSourceDto(
                                "Disease Guide",
                                "ml".equals(lang) && !safe(d.getLocalNameMl()).isBlank()
                                        ? d.getName() + " (" + d.getLocalNameMl() + ")"
                                        : d.getName(),
                                d.getCrop().getName(),
                                truncate(snippet, 420),
                                d.getReferenceSource()
                        )
                ));
            }
        }

        for (AgriculturalKnowledge k : knowledgeRepo.findAll()) {
            String cropName = k.getCrop() != null ? k.getCrop().getName() : "General Kerala Agriculture";
            String cropMl = k.getCrop() != null ? safe(k.getCrop().getLocalNameMl()) : "";
            String haystack = String.join(" ",
                    safe(k.getTitle()), safe(k.getTitleMl()),
                    safe(k.getKeywords()), safe(k.getTopic()),
                    safe(k.getContent()), safe(k.getContentMl()),
                    cropName, cropMl
            ).toLowerCase(Locale.ROOT);
            int score = scoreMatch(qLower, tokens, haystack, cropName, cropMl);
            if (score > 0) {
                String title = "ml".equals(lang) && !safe(k.getTitleMl()).isBlank() ? k.getTitleMl() : k.getTitle();
                String body = "ml".equals(lang) && !safe(k.getContentMl()).isBlank() ? k.getContentMl() : k.getContent();
                scored.add(new ScoredResult(
                        score,
                        new AssistantSourceDto(k.getTopic(), title, cropName, truncate(body, 420), k.getReferenceSource())
                ));
            }
        }

        scored.sort((a, b) -> Integer.compare(b.score(), a.score()));
        List<AssistantSourceDto> topSources = scored.stream()
                .limit(3)
                .map(ScoredResult::source)
                .toList();

        if (topSources.isEmpty()) {
            String fallback = "ml".equals(lang)
                    ? "ഈ ചോദ്യത്തിന് കൃത്യമായ വിവരങ്ങൾ നിലവിലെ വിവരശേഖരത്തിൽ കണ്ടെത്താനായില്ല. വാഴ, തെങ്ങ്, കുരുമുളക് എന്നിവയിലെ രോഗലക്ഷണങ്ങൾ, പരിചരണം, മഴക്കാല മുൻകരുതലുകൾ എന്നിവയെക്കുറിച്ച് ചോദിക്കാം, അല്ലെങ്കിൽ നിങ്ങളുടെ അടുത്തുള്ള കൃഷിഭവനുമായി ബന്ധപ്പെടുക."
                    : "I couldn't find verified guidance directly matching that question in the current knowledge base. Try asking about Banana, Coconut, or Black Pepper diseases, yellowing leaves, spots, wilt, soil care, or monsoon prevention — or consult your local Krishi Bhavan officer.";
            return new AssistantResponse(
                    fallback,
                    lang,
                    false,
                    List.of(),
                    "ml".equals(lang) ? DISCLAIMER_ML : DISCLAIMER_EN
            );
        }

        StringBuilder answer = new StringBuilder();
        if ("ml".equals(lang)) {
            answer.append("കാർഷിക വിവരശേഖരത്തിൽ നിന്ന് കണ്ടെത്തിയ പ്രസക്തമായ വിവരങ്ങൾ:\n\n");
        } else {
            answer.append("Here is verified guidance retrieved from the KrishiVision AI agricultural database:\n\n");
        }

        int i = 1;
        for (AssistantSourceDto s : topSources) {
            answer.append(i++).append(". **").append(s.title()).append("** (").append(s.cropName()).append(")\n")
                    .append(s.snippet()).append("\n\n");
        }

        return new AssistantResponse(
                answer.toString().trim(),
                lang,
                true,
                topSources,
                "ml".equals(lang) ? DISCLAIMER_ML : DISCLAIMER_EN
        );
    }

    private String detectLanguage(String text, String requestedLang) {
        if (text != null) {
            for (char c : text.toCharArray()) {
                if (c >= '\u0D00' && c <= '\u0D7F') {
                    return "ml";
                }
            }
        }
        return "ml".equalsIgnoreCase(requestedLang) ? "ml" : "en";
    }

    private Set<String> extractTokens(String qLower) {
        Set<String> stopWords = Set.of(
                "the", "and", "for", "are", "how", "why", "what", "can", "from", "with", "that", "this",
                "my", "in", "on", "of", "to", "is", "it", "be", "do", "does", "about", "plant", "plants", "tree"
        );
        Set<String> tokens = new LinkedHashSet<>();
        for (String part : qLower.split("[\\s,.;:?!()/\"']+")) {
            String cleaned = part.trim();
            if (cleaned.length() >= 3 && !stopWords.contains(cleaned)) {
                tokens.add(cleaned);
            }
        }
        return tokens;
    }

    private int scoreMatch(String qLower, Set<String> tokens, String haystack, String cropName, String cropMl) {
        int score = 0;
        String cropLower = cropName.toLowerCase(Locale.ROOT);
        if (!cropLower.equals("general kerala agriculture") && qLower.contains(cropLower)) {
            score += 4;
        }
        if (!cropMl.isBlank() && qLower.contains(cropMl)) {
            score += 4;
        }
        // Check Malayalam root stems too
        if (qLower.contains("കുരുമുളക്") && haystack.contains("കുരുമുളക്")) score += 4;
        if (qLower.contains("വാഴ") && haystack.contains("വാഴ")) score += 4;
        if (qLower.contains("തെങ്ങ്") && haystack.contains("തെങ്ങ്")) score += 4;
        if (qLower.contains("പാട") && haystack.contains("പാട")) score += 3;
        if (qLower.contains("മഞ്ഞ") && haystack.contains("മഞ്ഞ")) score += 3;
        if (qLower.contains("വാട്ട") && haystack.contains("വാട്ട")) score += 3;

        for (String token : tokens) {
            if (haystack.contains(token)) {
                score += token.length() >= 6 ? 3 : 2;
            }
        }
        return score;
    }

    private String safe(String s) {
        return s == null ? "" : s;
    }

    private String truncate(String s, int max) {
        if (s.length() <= max) return s;
        return s.substring(0, max - 3) + "...";
    }

    private record ScoredResult(int score, AssistantSourceDto source) {}
}
