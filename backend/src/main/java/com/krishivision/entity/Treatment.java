package com.krishivision.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "treatments")
public class Treatment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "disease_id", nullable = false)
    private Disease disease;

    @Column(nullable = false, length = 160)
    private String title;

    @Column(length = 40)
    private String treatmentType; // Cultural, Biological, Prevention, Expert Consultation

    @Column(length = 2000)
    private String guidance;

    @Column(length = 2000)
    private String guidanceMl;

    @Column(length = 600)
    private String referenceSource;

    public Treatment() {}

    public Treatment(Disease disease, String title, String treatmentType, String guidance,
                     String guidanceMl, String referenceSource) {
        this.disease = disease;
        this.title = title;
        this.treatmentType = treatmentType;
        this.guidance = guidance;
        this.guidanceMl = guidanceMl;
        this.referenceSource = referenceSource;
    }

    public Long getId() { return id; }
    public Disease getDisease() { return disease; }
    public void setDisease(Disease disease) { this.disease = disease; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getTreatmentType() { return treatmentType; }
    public void setTreatmentType(String treatmentType) { this.treatmentType = treatmentType; }
    public String getGuidance() { return guidance; }
    public void setGuidance(String guidance) { this.guidance = guidance; }
    public String getGuidanceMl() { return guidanceMl; }
    public void setGuidanceMl(String guidanceMl) { this.guidanceMl = guidanceMl; }
    public String getReferenceSource() { return referenceSource; }
    public void setReferenceSource(String referenceSource) { this.referenceSource = referenceSource; }
}
