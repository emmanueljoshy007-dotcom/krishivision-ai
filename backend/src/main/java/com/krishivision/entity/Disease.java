package com.krishivision.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "diseases")
public class Disease {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "crop_id", nullable = false)
    private Crop crop;

    @Column(nullable = false, length = 140)
    private String name;

    @Column(length = 180)
    private String localNameMl;

    @Column(length = 80)
    private String category; // Fungal, Viral, Bacterial, Physiological, Phytoplasma

    @Column(length = 2000)
    private String symptoms;

    @Column(length = 2000)
    private String symptomsMl;

    @Column(length = 1500)
    private String causes;

    @Column(length = 1200)
    private String favorableConditions;

    @Column(length = 1800)
    private String preventionMethods;

    @Column(length = 600)
    private String riskSeason; // e.g., Monsoon, Post-Monsoon, Year-round

    @Column(length = 600)
    private String referenceSource;

    @Column(length = 800)
    private String symptomKeywords; // Comma-separated normalized symptom tags for symptom checker

    public Disease() {}

    public Long getId() { return id; }
    public Crop getCrop() { return crop; }
    public void setCrop(Crop crop) { this.crop = crop; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getLocalNameMl() { return localNameMl; }
    public void setLocalNameMl(String localNameMl) { this.localNameMl = localNameMl; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getSymptoms() { return symptoms; }
    public void setSymptoms(String symptoms) { this.symptoms = symptoms; }
    public String getSymptomsMl() { return symptomsMl; }
    public void setSymptomsMl(String symptomsMl) { this.symptomsMl = symptomsMl; }
    public String getCauses() { return causes; }
    public void setCauses(String causes) { this.causes = causes; }
    public String getFavorableConditions() { return favorableConditions; }
    public void setFavorableConditions(String favorableConditions) { this.favorableConditions = favorableConditions; }
    public String getPreventionMethods() { return preventionMethods; }
    public void setPreventionMethods(String preventionMethods) { this.preventionMethods = preventionMethods; }
    public String getRiskSeason() { return riskSeason; }
    public void setRiskSeason(String riskSeason) { this.riskSeason = riskSeason; }
    public String getReferenceSource() { return referenceSource; }
    public void setReferenceSource(String referenceSource) { this.referenceSource = referenceSource; }
    public String getSymptomKeywords() { return symptomKeywords; }
    public void setSymptomKeywords(String symptomKeywords) { this.symptomKeywords = symptomKeywords; }
}
