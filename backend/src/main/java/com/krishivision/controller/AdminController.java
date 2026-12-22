package com.krishivision.controller;

import com.krishivision.dto.AgriDtos.*;
import com.krishivision.dto.AuthDtos.UserProfileResponse;
import com.krishivision.entity.*;
import com.krishivision.exception.ApiException;
import com.krishivision.repository.*;
import com.krishivision.service.DtoMapper;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepo;
    private final FarmerProfileRepository profileRepo;
    private final CropRepository cropRepo;
    private final DiseaseRepository diseaseRepo;
    private final TreatmentRepository treatmentRepo;
    private final AgriculturalKnowledgeRepository knowledgeRepo;
    private final ScanRepository scanRepo;
    private final DiagnosisRepository diagnosisRepo;
    private final ScanFeedbackRepository feedbackRepo;
    private final DtoMapper mapper;

    public AdminController(
            UserRepository userRepo,
            FarmerProfileRepository profileRepo,
            CropRepository cropRepo,
            DiseaseRepository diseaseRepo,
            TreatmentRepository treatmentRepo,
            AgriculturalKnowledgeRepository knowledgeRepo,
            ScanRepository scanRepo,
            DiagnosisRepository diagnosisRepo,
            ScanFeedbackRepository feedbackRepo,
            DtoMapper mapper
    ) {
        this.userRepo = userRepo;
        this.profileRepo = profileRepo;
        this.cropRepo = cropRepo;
        this.diseaseRepo = diseaseRepo;
        this.treatmentRepo = treatmentRepo;
        this.knowledgeRepo = knowledgeRepo;
        this.scanRepo = scanRepo;
        this.diagnosisRepo = diagnosisRepo;
        this.feedbackRepo = feedbackRepo;
        this.mapper = mapper;
    }

    @GetMapping("/dashboard")
    public AdminDashboardDto dashboard() {
        List<Crop> crops = cropRepo.findAll();
        List<Disease> diseases = diseaseRepo.findAll();
        List<Scan> scans = scanRepo.findAll();

        Map<String, Long> diseasesByCrop = new LinkedHashMap<>();
        for (Crop c : crops) {
            diseasesByCrop.put(c.getName(), diseases.stream().filter(d -> d.getCrop().getId().equals(c.getId())).count());
        }

        Map<String, Long> diseasesByCategory = new LinkedHashMap<>();
        for (Disease d : diseases) {
            String cat = d.getCategory() != null ? d.getCategory() : "Other";
            diseasesByCategory.merge(cat, 1L, Long::sum);
        }

        Map<String, Long> scansByCrop = new LinkedHashMap<>();
        for (Scan s : scans) {
            String name = s.getCrop() != null ? s.getCrop().getName() : "Unspecified";
            scansByCrop.merge(name, 1L, Long::sum);
        }

        long farmerCount = userRepo.findAll().stream().filter(u -> u.getRole() == Role.FARMER).count();

        return new AdminDashboardDto(
                farmerCount,
                crops.size(),
                diseases.size(),
                treatmentRepo.count(),
                knowledgeRepo.count(),
                scans.size(),
                diagnosisRepo.countByUncertainTrue(),
                feedbackRepo.count(),
                diseasesByCrop,
                diseasesByCategory,
                scansByCrop
        );
    }

    @GetMapping("/farmers")
    public List<UserProfileResponse> listFarmers() {
        return userRepo.findAll().stream()
                .filter(u -> u.getRole() == Role.FARMER)
                .map(u -> mapper.toUserProfile(u, profileRepo.findByUserId(u.getId()).orElse(null)))
                .toList();
    }

    @GetMapping("/scans")
    public List<ScanDto> listAllScans() {
        return scanRepo.findAllByOrderByCreatedAtDesc().stream().map(mapper::toScanDto).toList();
    }

    @GetMapping("/feedback")
    public List<Map<String, Object>> listFeedback() {
        return feedbackRepo.findAllByOrderByCreatedAtDesc().stream().map(fb -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", fb.getId());
            m.put("diagnosisId", fb.getDiagnosis().getId());
            m.put("scanId", fb.getDiagnosis().getScan().getId());
            m.put("cropName", fb.getDiagnosis().getScan().getCrop() != null
                    ? fb.getDiagnosis().getScan().getCrop().getName()
                    : "Unspecified");
            m.put("userName", fb.getUser().getName());
            m.put("helpful", fb.isHelpful());
            m.put("comment", fb.getComment());
            m.put("createdAt", fb.getCreatedAt().toString());
            return m;
        }).toList();
    }

    @PostMapping("/crops")
    public ResponseEntity<CropDto> createCrop(@Valid @RequestBody CreateCropRequest req) {
        if (cropRepo.findByNameIgnoreCase(req.name().trim()).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "Crop already exists.");
        }
        Crop crop = new Crop(
                req.name().trim(), req.localNameMl(), req.scientificName(),
                req.description(), req.descriptionMl(), req.growingSeason(), req.idealConditions()
        );
        crop = cropRepo.save(crop);
        return ResponseEntity.status(HttpStatus.CREATED).body(mapper.toCropDto(crop));
    }

    @PostMapping("/diseases")
    public ResponseEntity<DiseaseDto> createDisease(@Valid @RequestBody CreateDiseaseRequest req) {
        Crop crop = cropRepo.findById(req.cropId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Crop not found."));
        Disease d = new Disease();
        d.setCrop(crop);
        applyDisease(d, req);
        d = diseaseRepo.save(d);
        return ResponseEntity.status(HttpStatus.CREATED).body(mapper.toDiseaseDto(d));
    }

    @PutMapping("/diseases/{id}")
    public DiseaseDto updateDisease(@PathVariable Long id, @Valid @RequestBody CreateDiseaseRequest req) {
        Disease d = diseaseRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Disease not found."));
        Crop crop = cropRepo.findById(req.cropId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Crop not found."));
        d.setCrop(crop);
        applyDisease(d, req);
        d = diseaseRepo.save(d);
        return mapper.toDiseaseDto(d);
    }

    @PostMapping("/treatments")
    public ResponseEntity<TreatmentDto> createTreatment(@Valid @RequestBody CreateTreatmentRequest req) {
        Disease d = diseaseRepo.findById(req.diseaseId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Disease not found."));
        Treatment t = new Treatment(
                d, req.title().trim(), req.treatmentType(),
                req.guidance(), req.guidanceMl(), req.referenceSource()
        );
        t = treatmentRepo.save(t);
        return ResponseEntity.status(HttpStatus.CREATED).body(mapper.toTreatmentDto(t));
    }

    private void applyDisease(Disease d, CreateDiseaseRequest req) {
        d.setName(req.name().trim());
        d.setLocalNameMl(req.localNameMl());
        d.setCategory(req.category());
        d.setSymptoms(req.symptoms());
        d.setSymptomsMl(req.symptomsMl());
        d.setCauses(req.causes());
        d.setFavorableConditions(req.favorableConditions());
        d.setPreventionMethods(req.preventionMethods());
        d.setRiskSeason(req.riskSeason());
        d.setReferenceSource(req.referenceSource());
        d.setSymptomKeywords(req.symptomKeywords());
    }
}
