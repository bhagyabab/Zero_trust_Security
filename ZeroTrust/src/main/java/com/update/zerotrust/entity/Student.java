package com.update.zerotrust.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "student")
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    private String department;

    @Column(length = 500)
    private String bio;

    @Column(nullable = false)
    private Double reputationScore = 0.5;

    @Column(nullable = false)
    private Integer positiveActions = 0;
    
    @Column(nullable = false)
    private Integer negativeActions = 0; 

    @Column(nullable = false)
    private String role = "STUDENT";

    @Column(nullable = false)
    private Boolean isActive = false; 

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column
    private LocalDateTime lastReputationUpdate = LocalDateTime.now();

    // Constructors
    public Student() {
    }

    public Student(String username, String email, String password, String department, String bio) {
        this.username = username;
        this.email = email;
        this.password = password;
        this.department = department;
        this.bio = bio;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public Double getReputationScore() {
        return reputationScore;
    }

    public void setReputationScore(Double reputationScore) {
        this.reputationScore = reputationScore;
        this.lastReputationUpdate = LocalDateTime.now();
    }

    public Integer getPositiveActions() {
        return positiveActions;
    }

    public void setPositiveActions(Integer positiveActions) {
        this.positiveActions = positiveActions;
    }

    public Integer getNegativeActions() {
        return negativeActions;
    }

    public void setNegativeActions(Integer negativeActions) {
        this.negativeActions = negativeActions;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getLastReputationUpdate() {
        return lastReputationUpdate;
    }

    public void setLastReputationUpdate(LocalDateTime lastReputationUpdate) {
        this.lastReputationUpdate = lastReputationUpdate;
    }

    @Override
    public String toString() {
        return "Student [id=" + id + ", username=" + username + ", email=" + email + 
               ", department=" + department + ", reputationScore=" + reputationScore + 
               ", positiveActions=" + positiveActions + ", negativeActions=" + negativeActions +
               ", role=" + role + ", isActive=" + isActive + ", createdAt=" + createdAt + "]";
    }
}