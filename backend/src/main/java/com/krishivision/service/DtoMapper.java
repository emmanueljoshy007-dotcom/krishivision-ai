package com.krishivision.service;

import com.krishivision.dto.AgriDtos.*;
import com.krishivision.dto.AuthDtos.UserProfileResponse;
import com.krishivision.entity.*;
import com.krishivision.repository.*;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class DtoMapper {

    private final DiseaseRepository diseaseRepo;
    private final TreatmentRepository treatmentRepo;
    private final DiagnosisRepository diagnosisRepo;
    private final FollowUpRepository followUpRepo;

    public DtoMapper(
            DiseaseRepository diseaseRepo,
            TreatmentRepository treatmentRepo,
            DiagnosisRepository diagnosisRepo,
            FollowUpRepository followUpRepo
    ) {
        this.diseaseRepo = diseaseRepo;
        this.treatmentRepo = treatmentRepo;
        this.diagnosisRepo = diagnosisRepo;
        this.followUpRepo = followUpRepo;
    }

    public UserProfileResponse toUserProfile(User user, FarmerProfile profile) {
        return new UserProfileResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole().name(),
                profile != null ? profile.getPhone() : null,
                profile != null ? profile.getLocation() : null,
                profile != null ? profile.getPreferredLanguage() : "en",
                profile != null ? profile.getFarmInfo() : null
        );
    }

    public CropDto toCropDto(Crop crop) {
        int count = diseaseRepo.findByCropIdOrderByNameAsc(crop.getId()).size();
        return new CropDto(
                crop.getId(),
                crop.getName(),
                crop.getLocalNameMl(),
                crop.getScientificName(),
                crop.getDescription(),
                crop.getDescriptionMl(),
                crop.getGrowingSeason(),
                crop.getIdealConditions(),
                count
        );
    }

    public TreatmentDto toTreatmentDto(Treatment t) {
        return new TreatmentDto(
                t.getId(),
                t.getDisease().getId(),
                t.getTitle(),
                t.getTreatmentType(),
                t.getGuidance(),
                t.getGuidanceMl(),
                t.getReferenceSource()
        );
    }

    public DiseaseDto toDiseaseDto(Disease d) {
        List<TreatmentDto> treatments = treatmentRepo.findByDiseaseIdOrderByIdAsc(d.getId())
                .stream()
                .map(this::toTreatmentDto)
                .toList();
        List<String> keywords = d.getSymptomKeywords() == null || d.getSymptomKeywords().isBlank()
                ? List.of()
                : Arrays.stream(d.getSymptomKeywords().split(","))
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .toList();
        return new DiseaseDto(
                d.getId(),
                d.getCrop().getId(),
                d.getCrop().getName(),
                d.getCrop().getLocalNameMl(),
                d.getName(),
                d.getLocalNameMl(),
                d.getCategory(),
                d.getSymptoms(),
                d.getSymptomsMl(),
                d.getCauses(),
                d.getFavorableConditions(),
                d.getPreventionMethods(),
                d.getRiskSeason(),
                d.getReferenceSource(),
                keywords,
                treatments
        );
    }

    public KnowledgeDto toKnowledgeDto(AgriculturalKnowledge k) {
        return new KnowledgeDto(
                k.getId(),
                k.getCrop() != null ? k.getCrop().getId() : null,
                k.getCrop() != null ? k.getCrop().getName() : "General Kerala Agriculture",
                k.getTitle(),
                k.getTitleMl(),
                k.getTopic(),
                k.getContent(),
                k.getContentMl(),
                k.getSeason(),
                k.getReferenceSource()
        );
    }

    public DiagnosisDto toDiagnosisDto(Diagnosis d) {
        List<TreatmentDto> treatments = d.getDisease() == null
                ? List.of()
                : treatmentRepo.findByDiseaseIdOrderByIdAsc(d.getDisease().getId())
                        .stream()
                        .map(this::toTreatmentDto)
                        .toList();
        return new DiagnosisDto(
                d.getId(),
                d.getScan().getId(),
                d.getDisease() != null ? d.getDisease().getId() : null,
                d.getDisease() != null ? d.getDisease().getName() : null,
                d.getDisease() != null ? d.getDisease().getLocalNameMl() : null,
                d.getPredictedLabel(),
                d.getConfidence(),
                d.getSeverity(),
                d.isUncertain(),
                d.isPrimaryResult(),
                d.getMessage(),
                d.getModelVersion() != null ? d.getModelVersion().getVersionTag() : "unknown",
                d.getCreatedAt(),
                treatments
        );
    }

    public FollowUpDto toFollowUpDto(FollowUp f) {
        return new FollowUpDto(
                f.getId(),
                f.getScan().getId(),
                f.getImageFilename() != null ? "/api/uploads/" + f.getImageFilename() : null,
                f.getObservations(),
                f.getSelfReportedStatus(),
                f.getCreatedAt()
        );
    }

    public ScanDto toScanDto(Scan s) {
        DiagnosisDto primary = diagnosisRepo.findFirstByScanIdAndPrimaryResultTrue(s.getId())
                .map(this::toDiagnosisDto)
                .orElse(null);
        int followUps = followUpRepo.findByScanIdOrderByCreatedAtDesc(s.getId()).size();
        return new ScanDto(
                s.getId(),
                s.getUser().getId(),
                s.getUser().getName(),
                s.getCrop() != null ? s.getCrop().getId() : null,
                s.getCrop() != null ? s.getCrop().getName() : "Unspecified",
                "/api/uploads/" + s.getImageFilename(),
                s.getOriginalFilename(),
                s.getFarmerNotes(),
                s.getStatus(),
                s.getCreatedAt(),
                primary,
                followUps
        );
    }
}
