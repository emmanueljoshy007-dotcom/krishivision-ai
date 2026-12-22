package com.krishivision.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "crop_plan_tasks")
public class CropPlanTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "crop_plan_id", nullable = false)
    private CropPlan cropPlan;

    @Column(nullable = false, length = 120)
    private String stageName;

    @Column(nullable = false, length = 50)
    private String category; // Land Prep | Planting | Irrigation | Nutrition | Hormone / Flowering | Pest & Disease Care | Harvest & Ratoon

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 1800)
    private String description;

    @Column(nullable = false)
    private int startMonth;

    @Column(nullable = false)
    private int endMonth;

    @Column(nullable = false)
    private LocalDate dueDate;

    @Column(length = 800)
    private String safetyNote;

    @Column(nullable = false)
    private boolean completed = false;

    private Instant completedAt;

    public CropPlanTask() {}

    public Long getId() { return id; }
    public CropPlan getCropPlan() { return cropPlan; }
    public void setCropPlan(CropPlan cropPlan) { this.cropPlan = cropPlan; }
    public String getStageName() { return stageName; }
    public void setStageName(String stageName) { this.stageName = stageName; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public int getStartMonth() { return startMonth; }
    public void setStartMonth(int startMonth) { this.startMonth = startMonth; }
    public int getEndMonth() { return endMonth; }
    public void setEndMonth(int endMonth) { this.endMonth = endMonth; }
    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
    public String getSafetyNote() { return safetyNote; }
    public void setSafetyNote(String safetyNote) { this.safetyNote = safetyNote; }
    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
    public Instant getCompletedAt() { return completedAt; }
    public void setCompletedAt(Instant completedAt) { this.completedAt = completedAt; }
}
