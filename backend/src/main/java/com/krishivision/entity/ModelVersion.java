package com.krishivision.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "model_versions")
public class ModelVersion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 80)
    private String versionTag;

    @Column(length = 120)
    private String architecture;

    @Column(nullable = false)
    private boolean active = false;

    @Column(nullable = false)
    private boolean trained = false;

    @Column(length = 1000)
    private String notes;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public ModelVersion() {}

    public ModelVersion(String versionTag, String architecture, boolean active, boolean trained, String notes) {
        this.versionTag = versionTag;
        this.architecture = architecture;
        this.active = active;
        this.trained = trained;
        this.notes = notes;
    }

    public Long getId() { return id; }
    public String getVersionTag() { return versionTag; }
    public void setVersionTag(String versionTag) { this.versionTag = versionTag; }
    public String getArchitecture() { return architecture; }
    public void setArchitecture(String architecture) { this.architecture = architecture; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public boolean isTrained() { return trained; }
    public void setTrained(boolean trained) { this.trained = trained; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public Instant getCreatedAt() { return createdAt; }
}
