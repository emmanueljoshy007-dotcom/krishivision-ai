package com.krishivision.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "follow_ups")
public class FollowUp {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "scan_id", nullable = false)
    private Scan scan;

    @Column(length = 300)
    private String imageFilename;

    @Column(nullable = false, length = 1500)
    private String observations;

    @Column(length = 80)
    private String selfReportedStatus; // Farmer-reported note only (NOT AI comparison)

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public FollowUp() {}

    public Long getId() { return id; }
    public Scan getScan() { return scan; }
    public void setScan(Scan scan) { this.scan = scan; }
    public String getImageFilename() { return imageFilename; }
    public void setImageFilename(String imageFilename) { this.imageFilename = imageFilename; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
    public String getSelfReportedStatus() { return selfReportedStatus; }
    public void setSelfReportedStatus(String selfReportedStatus) { this.selfReportedStatus = selfReportedStatus; }
    public Instant getCreatedAt() { return createdAt; }
}
