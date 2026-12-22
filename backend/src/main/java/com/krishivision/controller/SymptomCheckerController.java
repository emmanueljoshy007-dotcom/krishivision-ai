package com.krishivision.controller;

import com.krishivision.dto.AgriDtos.*;
import com.krishivision.entity.Disease;
import com.krishivision.repository.DiseaseRepository;
import com.krishivision.service.DtoMapper;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.*;

/**
 * Preliminary symptom-based disease lookup grounded strictly in the seeded database.
 * Explicitly labeled as an educational agronomy guide, NOT an AI image diagnosis.
 */
@RestController
@RequestMapping("/api/symptom-checker")
public class SymptomCheckerController {

    private final DiseaseRepository diseaseRepo;
    private final DtoMapper mapper;

    public SymptomCheckerController(DiseaseRepository diseaseRepo, DtoMapper mapper) {
        this.diseaseRepo = diseaseRepo;
        this.mapper = mapper;
    }

    @GetMapping("/options/{cropId}")
    public List<String> getSymptomOptions(@PathVariable Long cropId) {
        Set<String> symptoms = new TreeSet<>();
        for (Disease d : diseaseRepo.findByCropIdOrderByNameAsc(cropId)) {
            if (d.getSymptomKeywords() == null) continue;
            for (String s : d.getSymptomKeywords().split(",")) {
                String trimmed = s.trim();
                if (!trimmed.isEmpty()) symptoms.add(trimmed);
            }
        }
        return new ArrayList<>(symptoms);
    }

    @PostMapping("/evaluate")
    public List<SymptomMatchDto> evaluate(@Valid @RequestBody SymptomCheckRequest req) {
        List<String> selected = req.symptoms() == null ? List.of() : req.symptoms().stream()
                .map(s -> s.trim().toLowerCase(Locale.ROOT))
                .filter(s -> !s.isEmpty())
                .distinct()
                .toList();

        if (selected.isEmpty()) return List.of();

        List<Disease> diseases = diseaseRepo.findByCropIdOrderByNameAsc(req.cropId());
        List<SymptomMatchDto> results = new ArrayList<>();

        for (Disease d : diseases) {
            List<String> tags = d.getSymptomKeywords() == null ? List.of()
                    : Arrays.stream(d.getSymptomKeywords().split(","))
                            .map(String::trim)
                            .filter(s -> !s.isEmpty())
                            .toList();
            List<String> matched = tags.stream()
                    .filter(tag -> selected.contains(tag.toLowerCase(Locale.ROOT)))
                    .toList();
            if (!matched.isEmpty()) {
                double score = Math.round(((double) matched.size() / selected.size()) * 100.0) / 100.0;
                results.add(new SymptomMatchDto(
                        mapper.toDiseaseDto(d),
                        matched.size(),
                        selected.size(),
                        matched,
                        score,
                        "Preliminary symptom match only — confirm with your local Krishi Bhavan officer."
                ));
            }
        }

        results.sort((a, b) -> Integer.compare(b.matchedCount(), a.matchedCount()));
        return results;
    }
}
