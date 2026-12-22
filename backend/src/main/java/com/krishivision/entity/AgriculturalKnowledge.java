package com.krishivision.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "agricultural_knowledge")
public class AgriculturalKnowledge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "crop_id")
    private Crop crop;

    @Column(nullable = false, length = 180)
    private String title;

    @Column(length = 220)
    private String titleMl;

    @Column(nullable = false, length = 60)
    private String topic; // Crop Care, Monsoon Advisory, Soil & Nutrition, Prevention, FAQ, Calendar

    @Column(nullable = false, length = 2500)
    private String content;

    @Column(length = 2500)
    private String contentMl;

    @Column(length = 800)
    private String keywords; // Lowercase English + Malayalam terms for retrieval-based assistant

    @Column(length = 500)
    private String season; // e.g., Pre-Monsoon (Apr-May), SW Monsoon (Jun-Sep), Year-round

    @Column(length = 500)
    private String referenceSource;

    public AgriculturalKnowledge() {}

    public AgriculturalKnowledge(Crop crop, String title, String titleMl, String topic, String content,
                                 String contentMl, String keywords, String season, String referenceSource) {
        this.crop = crop;
        this.title = title;
        this.titleMl = titleMl;
        this.topic = topic;
        this.content = content;
        this.contentMl = contentMl;
        this.keywords = keywords;
        this.season = season;
        this.referenceSource = referenceSource;
    }

    public Long getId() { return id; }
    public Crop getCrop() { return crop; }
    public void setCrop(Crop crop) { this.crop = crop; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getTitleMl() { return titleMl; }
    public void setTitleMl(String titleMl) { this.titleMl = titleMl; }
    public String getTopic() { return topic; }
    public void setTopic(String topic) { this.topic = topic; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public String getContentMl() { return contentMl; }
    public void setContentMl(String contentMl) { this.contentMl = contentMl; }
    public String getKeywords() { return keywords; }
    public void setKeywords(String keywords) { this.keywords = keywords; }
    public String getSeason() { return season; }
    public void setSeason(String season) { this.season = season; }
    public String getReferenceSource() { return referenceSource; }
    public void setReferenceSource(String referenceSource) { this.referenceSource = referenceSource; }
}
