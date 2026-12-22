package com.krishivision.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public class AgriDtos {

    public record CropDto(
            Long id,
            String name,
            String localNameMl,
            String scientificName,
            String description,
            String descriptionMl,
            String growingSeason,
            String idealConditions,
            int diseaseCount
    ) {}

    public record TreatmentDto(
            Long id,
            Long diseaseId,
            String title,
            String treatmentType,
            String guidance,
            String guidanceMl,
            String referenceSource
    ) {}

    public record DiseaseDto(
            Long id,
            Long cropId,
            String cropName,
            String cropLocalNameMl,
            String name,
            String localNameMl,
            String category,
            String symptoms,
            String symptomsMl,
            String causes,
            String favorableConditions,
            String preventionMethods,
            String riskSeason,
            String referenceSource,
            List<String> symptomKeywords,
            List<TreatmentDto> treatments
    ) {}

    public record KnowledgeDto(
            Long id,
            Long cropId,
            String cropName,
            String title,
            String titleMl,
            String topic,
            String content,
            String contentMl,
            String season,
            String referenceSource
    ) {}

    public record DiagnosisDto(
            Long id,
            Long scanId,
            Long diseaseId,
            String diseaseName,
            String diseaseLocalNameMl,
            String predictedLabel,
            Double confidence,
            String severity,
            boolean uncertain,
            boolean primaryResult,
            String message,
            String modelVersion,
            Instant createdAt,
            List<TreatmentDto> treatments
    ) {}

    public record FollowUpDto(
            Long id,
            Long scanId,
            String imageUrl,
            String observations,
            String selfReportedStatus,
            Instant createdAt
    ) {}

    public record ScanDto(
            Long id,
            Long userId,
            String userName,
            Long cropId,
            String cropName,
            String imageUrl,
            String originalFilename,
            String farmerNotes,
            String status,
            Instant createdAt,
            DiagnosisDto primaryDiagnosis,
            int followUpCount
    ) {}

    public record FeedbackRequest(
            boolean helpful,
            String comment
    ) {}

    public record SymptomCheckRequest(
            @NotNull Long cropId,
            List<String> symptoms
    ) {}

    public record SymptomMatchDto(
            DiseaseDto disease,
            int matchedCount,
            int totalSelected,
            List<String> matchedSymptoms,
            double matchScore,
            String note
    ) {}

    public record AssistantRequest(
            @NotBlank(message = "Question cannot be empty") String question,
            String language
    ) {}

    public record AssistantSourceDto(
            String type,
            String title,
            String cropName,
            String snippet,
            String referenceSource
    ) {}

    public record AssistantResponse(
            String answer,
            String language,
            boolean foundRelevantKnowledge,
            List<AssistantSourceDto> sources,
            String disclaimer
    ) {}

    public record CreateCropRequest(
            @NotBlank String name,
            String localNameMl,
            String scientificName,
            String description,
            String descriptionMl,
            String growingSeason,
            String idealConditions
    ) {}

    public record CreateDiseaseRequest(
            @NotNull Long cropId,
            @NotBlank String name,
            String localNameMl,
            String category,
            String symptoms,
            String symptomsMl,
            String causes,
            String favorableConditions,
            String preventionMethods,
            String riskSeason,
            String referenceSource,
            String symptomKeywords
    ) {}

    public record CreateTreatmentRequest(
            @NotNull Long diseaseId,
            @NotBlank String title,
            String treatmentType,
            @NotBlank String guidance,
            String guidanceMl,
            String referenceSource
    ) {}

    public record AdminDashboardDto(
            long totalFarmers,
            long totalCrops,
            long totalDiseases,
            long totalTreatments,
            long totalKnowledgeEntries,
            long totalScans,
            long uncertainDiagnoses,
            long totalFeedback,
            Map<String, Long> diseasesByCrop,
            Map<String, Long> diseasesByCategory,
            Map<String, Long> scansByCrop
    ) {}
}
