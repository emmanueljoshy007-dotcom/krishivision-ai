package com.krishivision.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "farmer_profiles")
public class FarmerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(length = 30)
    private String phone;

    @Column(length = 120)
    private String location;

    @Column(length = 10, nullable = false)
    private String preferredLanguage = "en";

    @Column(length = 1000)
    private String farmInfo;

    public FarmerProfile() {}

    public FarmerProfile(User user, String phone, String location, String preferredLanguage, String farmInfo) {
        this.user = user;
        this.phone = phone;
        this.location = location;
        this.preferredLanguage = preferredLanguage == null ? "en" : preferredLanguage;
        this.farmInfo = farmInfo;
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getPreferredLanguage() { return preferredLanguage; }
    public void setPreferredLanguage(String preferredLanguage) { this.preferredLanguage = preferredLanguage; }
    public String getFarmInfo() { return farmInfo; }
    public void setFarmInfo(String farmInfo) { this.farmInfo = farmInfo; }
}
