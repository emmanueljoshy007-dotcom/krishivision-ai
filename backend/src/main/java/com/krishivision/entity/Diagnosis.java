package com.krishivision.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "diagnoses")
public class Diagnosis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "scan_id", nullable = false)
    private Scan scan;

    @ManyToOne
    @JoinColumn(name = "disease_id")
    private Disease disease;

    @ManyToOne
    @JoinColumn(name = "model_version_id")
    private ModelVersion modelVersion;

    @Column(length = 120)
    private String predictedLabel;

    private Double confidence; // Classification confidence ONLY (not severity)

    @Column(nullable = false, length = 80)
    private String severity = "Severity assessment unavailable";

    @Column(nullable = false)
    private boolean uncertain = true;

    @Column(nullable = false)
    private boolean primaryResult = true;

    @Column(length = 1200)
    private String message;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Diagnosis() {}

    public Long getId() { return id; }
    public Scan getScan() { return scan; }
    public void setScan(Scan scan) { this.scan = scan; }
    public Disease getDisease() { return disease; }
    public void setDisease(Disease disease) { this.disease = disease; }
    public ModelVersion getModelVersion() { return modelVersion; }
    public void setModelVersion(ModelVersion modelVersion) { this.modelVersion = modelVersion; }
    public String getPredictedLabel() { return predictedLabel; }
    public void setPredictedLabel(String predictedLabel) { this.predictedLabel = predictedLabel; }
    public Double getConfidence() { return confidence; }
    public void setConfidence(Double confidence) { this.confidence = confidence; }
    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }
    public boolean isUncertain() { return uncertain; }
    public void setUncertain(boolean uncertain) { this.uncertain = uncertain; }
    public boolean isPrimaryResult() { return primaryResult; }
    public void setPrimaryResult(boolean primaryResult) { this.primaryResult = primaryResult; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public Instant getCreatedAt() { return createdAt; }
}
