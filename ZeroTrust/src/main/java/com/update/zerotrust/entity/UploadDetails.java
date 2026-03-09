package com.update.zerotrust.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "file_details")
public class UploadDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String fileName;

    private Long uploaderId;

    private String uploaderRole;

    private String uploaderName;

    private String category;

    private Long fileSize;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private LocalDateTime uploadedAt = LocalDateTime.now();

    private LocalDateTime approvedAt;

    private String encryptedKeyStore;

    @Column(nullable = false)
    private Boolean isPublic = false;

    @Column(nullable = false)
    private Double reputationThreshold = 0.0;

    @Column(nullable = false)
    private Integer accessCount = 0;

    @Column(nullable = false)
    private String status = "PENDING";

    // MERKLE FOREST - SHA-256 hash for blockchain integrity
    @Column(length = 64)
    private String fileHash; // SHA-256 hash of file

    // BEHAVIOR TRACKING (Paper Section IV-B)
    @Column(nullable = false)
    private Integer positiveActions = 0; // Count of positive behaviors
    
    @Column(nullable = false)
    private Integer negativeActions = 0; // Count of negative behaviors
    
    @Column(length = 2000)
    private String behaviorHistory; // JSON string: [{type, timestamp, weight}]

    // Constructors
    public UploadDetails() {
    }

    public UploadDetails(String fileName, Long uploaderId, String uploaderRole, String uploaderName,
                      String category, Long fileSize, String description, String encryptedKeyStore) {
        this.fileName = fileName;
        this.uploaderId = uploaderId;
        this.uploaderRole = uploaderRole;
        this.uploaderName = uploaderName;
        this.category = category;
        this.fileSize = fileSize;
        this.description = description;
        this.encryptedKeyStore = encryptedKeyStore;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public Long getUploaderId() {
        return uploaderId;
    }

    public void setUploaderId(Long uploaderId) {
        this.uploaderId = uploaderId;
    }

    public String getUploaderRole() {
        return uploaderRole;
    }

    public void setUploaderRole(String uploaderRole) {
        this.uploaderRole = uploaderRole;
    }

    public String getUploaderName() {
        return uploaderName;
    }

    public void setUploaderName(String uploaderName) {
        this.uploaderName = uploaderName;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public void setFileSize(Long fileSize) {
        this.fileSize = fileSize;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }

    public void setUploadedAt(LocalDateTime uploadedAt) {
        this.uploadedAt = uploadedAt;
    }

    public LocalDateTime getApprovedAt() {
        return approvedAt;
    }

    public void setApprovedAt(LocalDateTime approvedAt) {
        this.approvedAt = approvedAt;
    }

    public String getEncryptedKeyStore() {
        return encryptedKeyStore;
    }

    public void setEncryptedKeyStore(String encryptedKeyStore) {
        this.encryptedKeyStore = encryptedKeyStore;
    }

    public Boolean getIsPublic() {
        return isPublic;
    }

    public void setIsPublic(Boolean isPublic) {
        this.isPublic = isPublic;
    }

    public Double getReputationThreshold() {
        return reputationThreshold;
    }

    public void setReputationThreshold(Double reputationThreshold) {
        this.reputationThreshold = reputationThreshold;
    }

    public Integer getAccessCount() {
        return accessCount;
    }

    public void setAccessCount(Integer accessCount) {
        this.accessCount = accessCount;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getFileHash() {
        return fileHash;
    }

    public void setFileHash(String fileHash) {
        this.fileHash = fileHash;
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

    public String getBehaviorHistory() {
        return behaviorHistory;
    }

    public void setBehaviorHistory(String behaviorHistory) {
        this.behaviorHistory = behaviorHistory;
    }

    @Override
    public String toString() {
        return "UploadDetails [id=" + id + ", fileName=" + fileName + ", uploaderId=" + uploaderId +
               ", uploaderRole=" + uploaderRole + ", uploaderName=" + uploaderName +
               ", category=" + category + ", fileSize=" + fileSize + ", uploadedAt=" + uploadedAt +
               ", approvedAt=" + approvedAt + ", status=" + status + ", isPublic=" + isPublic +
               ", reputationThreshold=" + reputationThreshold + ", accessCount=" + accessCount +
               ", fileHash=" + fileHash + ", positiveActions=" + positiveActions + 
               ", negativeActions=" + negativeActions + "]";
    }
}