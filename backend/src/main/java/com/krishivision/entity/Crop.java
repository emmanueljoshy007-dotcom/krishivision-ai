package com.krishivision.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "crops")
public class Crop {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 80)
    private String name;

    @Column(length = 120)
    private String localNameMl;

    @Column(length = 120)
    private String scientificName;

    @Column(length = 1500)
    private String description;

    @Column(length = 1500)
    private String descriptionMl;

    @Column(length = 500)
    private String growingSeason;

    @Column(length = 500)
    private String idealConditions;

    public Crop() {}

    public Crop(String name, String localNameMl, String scientificName, String description,
                String descriptionMl, String growingSeason, String idealConditions) {
        this.name = name;
        this.localNameMl = localNameMl;
        this.scientificName = scientificName;
        this.description = description;
        this.descriptionMl = descriptionMl;
        this.growingSeason = growingSeason;
        this.idealConditions = idealConditions;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getLocalNameMl() { return localNameMl; }
    public void setLocalNameMl(String localNameMl) { this.localNameMl = localNameMl; }
    public String getScientificName() { return scientificName; }
    public void setScientificName(String scientificName) { this.scientificName = scientificName; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getDescriptionMl() { return descriptionMl; }
    public void setDescriptionMl(String descriptionMl) { this.descriptionMl = descriptionMl; }
    public String getGrowingSeason() { return growingSeason; }
    public void setGrowingSeason(String growingSeason) { this.growingSeason = growingSeason; }
    public String getIdealConditions() { return idealConditions; }
    public void setIdealConditions(String idealConditions) { this.idealConditions = idealConditions; }
}
