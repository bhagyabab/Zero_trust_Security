package com.update.zerotrust.controller;

import com.update.zerotrust.entity.FileMetadata;
import com.update.zerotrust.entity.UploadDetails;
import com.update.zerotrust.repository.FileMetadataRepository;
import com.update.zerotrust.repository.UploadDetailsRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;


@RestController
@RequestMapping("/api/data")
@CrossOrigin(origins = "*")
public class DataUploadController {

    private static final Logger logger = LoggerFactory.getLogger(DataUploadController.class);

    @Autowired
    private S3Service s3Service;

    @Autowired
    private FileMetadataRepository fileMetadataRepository;

    @Autowired
    private UploadDetailsRepository uploadDetailsRepository;

    @Autowired
    private ReputationService reputationService;

    // ============ MERKLE FOREST LOGIC (Paper Section IV-A) ============

    // Generate SHA-256 hash for blockchain integrity
    private String generateSHA256Hash(byte[] data) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        byte[] hashBytes = digest.digest(data);
        StringBuilder hexString = new StringBuilder();
        for (byte b : hashBytes) {
            String hex = Integer.toHexString(0xff & b);
            if (hex.length() == 1) hexString.append('0');
            hexString.append(hex);
        }
        return hexString.toString();
    }

    // Combine two hashes (Merkle node)
    private String combineHashes(String leftHash, String rightHash) throws Exception {
        String combined = leftHash + rightHash;
        return generateSHA256Hash(combined.getBytes(StandardCharsets.UTF_8));
    }

    // Build Merkle Tree from file hashes (returns root)
    private String buildMerkleTree(List<String> fileHashes) throws Exception {
        if (fileHashes == null || fileHashes.isEmpty()) {
            return "";
        }

        if (fileHashes.size() == 1) {
            return fileHashes.get(0);
        }

        List<String> currentLevel = new ArrayList<>(fileHashes);

        while (currentLevel.size() > 1) {
            List<String> nextLevel = new ArrayList<>();

            if (currentLevel.size() % 2 != 0) {
                currentLevel.add(currentLevel.get(currentLevel.size() - 1));
            }

            for (int i = 0; i < currentLevel.size(); i += 2) {
                String combinedHash = combineHashes(currentLevel.get(i), currentLevel.get(i + 1));
                nextLevel.add(combinedHash);
            }

            currentLevel = nextLevel;
        }

        return currentLevel.get(0);
    }

    // Get root hash for category (one Merkle Tree)
    private String getCategoryRootHash(String category) throws Exception {
        List<UploadDetails> categoryFiles = uploadDetailsRepository.findByCategory(category);

        List<String> fileHashes = categoryFiles.stream()
                .filter(f -> f.getFileHash() != null)
                .map(UploadDetails::getFileHash)
                .collect(Collectors.toList());

        if (fileHashes.isEmpty()) {
            return "";
        }

        return buildMerkleTree(fileHashes);
    }

    // ============ UPLOAD FILE (with Smart Contract supervision) ============

    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam("uploaderId") Long uploaderId,
            @RequestParam("uploaderRole") String uploaderRole,
            @RequestParam("uploaderName") String uploaderName,
            @RequestParam("uploaderEmail") String uploaderEmail,
            @RequestParam("category") String category,
            @RequestParam("description") String description,
            @RequestParam("secretKey") String secretKey,
            @RequestParam(value = "isPublic", defaultValue = "false") Boolean isPublic,
            @RequestParam(value = "reputationThreshold", defaultValue = "0.0") Double reputationThreshold) {

        try {
            // SMART CONTRACT RULE 1: Reputation Verification (Paper Section IV-C.1)
            if (reputationService.isWarningNode(uploaderId, uploaderRole)) {
                logger.warn("Upload blocked - Warning node: {} ({})", uploaderName, uploaderRole);
                
                // Record negative behavior
                reputationService.recordNegativeBehavior(uploaderId, uploaderRole, "UPLOAD_BLOCKED_LOW_REPUTATION");
                
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("message", "Upload blocked: Reputation too low (Warning Node)"));
            }

            String fileName = file.getOriginalFilename();

            // Check if file already exists
            if (fileMetadataRepository.findByFileName(fileName) != null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("message", "File with this name already exists"));
            }

            // Generate SHA-256 hash (BLOCKCHAIN INTEGRITY)
            byte[] fileBytes = file.getBytes();
            String fileHash = generateSHA256Hash(fileBytes);
            logger.info("Generated SHA-256 hash for file {}: {}", fileName, fileHash);

            // Upload to S3 with AES encryption (CLOUD STORAGE)
            ResponseEntity<String> s3Response = s3Service.uploadFile(file, uploaderEmail, secretKey);

            if (s3Response.getStatusCode() != HttpStatus.OK) {
                return s3Response;
            }

            // Save to UploadDetails with fileHash (MERKLE FOREST)
            UploadDetails uploadDetails = new UploadDetails();
            uploadDetails.setFileName(fileName);
            uploadDetails.setUploaderId(uploaderId);
            uploadDetails.setUploaderRole(uploaderRole);
            uploadDetails.setUploaderName(uploaderName);
            uploadDetails.setCategory(category);
            uploadDetails.setFileSize(file.getSize());
            uploadDetails.setDescription(description);
            uploadDetails.setIsPublic(isPublic);
            uploadDetails.setReputationThreshold(reputationThreshold);
            uploadDetails.setStatus("PENDING");
            uploadDetails.setFileHash(fileHash); // SHA-256 for blockchain
            uploadDetailsRepository.save(uploadDetails);

            // Update Merkle Tree root hash for category
            String newRootHash = getCategoryRootHash(category);
            logger.info("Updated Merkle root hash for category {}: {}", category, newRootHash);

            // SMART CONTRACT RULE 2: Record positive behavior (Paper Section IV-C.2)
            reputationService.recordPositiveBehavior(uploaderId, uploaderRole, "FILE_UPLOAD_SUCCESS");

            logger.info("File uploaded: {} | Hash: {} | Category: {} | MerkleRoot: {}",
                    fileName, fileHash, category, newRootHash);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "File uploaded successfully. Waiting for admin approval.");
            response.put("fileHash", fileHash);
            response.put("merkleRootHash", newRootHash);
            response.put("category", category);
            response.put("behaviorRecorded", true);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Error during file upload: ", e);
            
            // Record negative behavior on failure
            reputationService.recordNegativeBehavior(uploaderId, uploaderRole, "FILE_UPLOAD_FAILED");
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Error during file upload: " + e.getMessage()));
        }
    }

    // ============ DOWNLOAD FILE (with integrity check & reputation) ============

    @GetMapping("/download/{fileName}")
    public ResponseEntity<?> downloadFile(
            @PathVariable String fileName,
            @RequestHeader(value = "userId", required = false) Long userId,
            @RequestHeader(value = "userRole", required = false) String userRole,
            @RequestHeader(value = "userName", required = false) String userName) {

        try {
            Optional<UploadDetails> uploadOpt = uploadDetailsRepository.findByFileName(fileName);

            if (uploadOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "File not found"));
            }

            UploadDetails upload = uploadOpt.get();

            // SMART CONTRACT RULE 3: Check file status (Paper Section IV-C.3)
            if (!"APPROVED".equals(upload.getStatus())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("message", "File is not approved yet"));
            }

            // Download from S3
            ByteArrayInputStream fileStream = s3Service.downloadFile(fileName);

            if (fileStream == null) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(Map.of("message", "Error downloading file from S3"));
            }

            // BLOCKCHAIN INTEGRITY CHECK (Paper Section IV-C)
            byte[] downloadedBytes = fileStream.readAllBytes();
            String downloadedHash = generateSHA256Hash(downloadedBytes);

            if (!downloadedHash.equals(upload.getFileHash())) {
                logger.error("FILE INTEGRITY CHECK FAILED for: {}", fileName);
                
                // SMART CONTRACT RULE 4: Punishment Decision (Paper Section IV-C.3)
                // Uploader is penalized for file tampering
                reputationService.recordNegativeBehavior(
                    upload.getUploaderId(), 
                    upload.getUploaderRole(), 
                    "FILE_INTEGRITY_FAILED"
                );
                
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of(
                            "message", "File integrity check failed! File may be tampered.",
                            "uploaderPenalized", true
                        ));
            }

            logger.info("File integrity verified for: {}", fileName);

            // Access tracking
            upload.setAccessCount(upload.getAccessCount() + 1);
            uploadDetailsRepository.save(upload);

            // SMART CONTRACT RULE 5: Record successful download (positive behavior)
            if (userId != null && userRole != null) {
                reputationService.recordPositiveBehavior(userId, userRole, "FILE_DOWNLOAD_SUCCESS");
            }

            logger.info("File accessed: {} | By: {} ({}) | Count: {}",
                    fileName, userName, userRole, upload.getAccessCount());

            HttpHeaders headers = new HttpHeaders();
            headers.add(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + fileName);

            return ResponseEntity.ok()
                    .headers(headers)
                    .contentType(MediaType.APPLICATION_OCTET_STREAM)
                    .body(new InputStreamResource(new ByteArrayInputStream(downloadedBytes)));

        } catch (Exception e) {
            logger.error("Error during file download: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Error during file download: " + e.getMessage()));
        }
    }

    // ============ MERKLE FOREST ENDPOINTS (Paper Section IV-A) ============

    @GetMapping("/merkle/forest")
    public ResponseEntity<?> getMerkleForest() {
        try {
            List<UploadDetails> allFiles = uploadDetailsRepository.findAll();

            Map<String, List<UploadDetails>> categoryMap = allFiles.stream()
                    .filter(f -> f.getCategory() != null)
                    .collect(Collectors.groupingBy(UploadDetails::getCategory));

            List<Map<String, Object>> forest = new ArrayList<>();

            for (Map.Entry<String, List<UploadDetails>> entry : categoryMap.entrySet()) {
                String category = entry.getKey();
                List<UploadDetails> files = entry.getValue();

                List<String> fileHashes = files.stream()
                        .filter(f -> f.getFileHash() != null)
                        .map(UploadDetails::getFileHash)
                        .collect(Collectors.toList());

                String rootHash = buildMerkleTree(fileHashes);

                Map<String, Object> tree = new HashMap<>();
                tree.put("category", category);
                tree.put("rootHash", rootHash);
                tree.put("fileCount", files.size());
                tree.put("files", files.stream().map(f -> {
                    Map<String, Object> fileInfo = new HashMap<>();
                    fileInfo.put("fileName", f.getFileName());
                    fileInfo.put("fileHash", f.getFileHash());
                    fileInfo.put("status", f.getStatus());
                    fileInfo.put("uploadedAt", f.getUploadedAt());
                    return fileInfo;
                }).collect(Collectors.toList()));

                forest.add(tree);
            }

            Map<String, Object> response = new HashMap<>();
            response.put("totalTrees", forest.size());
            response.put("totalFiles", allFiles.size());
            response.put("forest", forest);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Error getting Merkle forest: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Error getting Merkle forest: " + e.getMessage()));
        }
    }

    @GetMapping("/merkle/tree/{category}")
    public ResponseEntity<?> getMerkleTree(@PathVariable String category) {
        try {
            List<UploadDetails> categoryFiles = uploadDetailsRepository.findByCategory(category);

            if (categoryFiles.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "No files found in category: " + category));
            }

            List<String> fileHashes = categoryFiles.stream()
                    .filter(f -> f.getFileHash() != null)
                    .map(UploadDetails::getFileHash)
                    .collect(Collectors.toList());

            String rootHash = buildMerkleTree(fileHashes);

            Map<String, Object> response = new HashMap<>();
            response.put("category", category);
            response.put("rootHash", rootHash);
            response.put("fileCount", categoryFiles.size());
            response.put("files", categoryFiles);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Error getting Merkle tree: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Error getting Merkle tree: " + e.getMessage()));
        }
    }

    @GetMapping("/merkle/verify/{fileName}")
    public ResponseEntity<?> verifyFileIntegrity(@PathVariable String fileName) {
        try {
            Optional<UploadDetails> uploadOpt = uploadDetailsRepository.findByFileName(fileName);

            if (uploadOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "File not found"));
            }

            UploadDetails upload = uploadOpt.get();

            ByteArrayInputStream fileStream = s3Service.downloadFile(fileName);

            if (fileStream == null) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(Map.of("message", "Error downloading file for verification"));
            }

            byte[] fileBytes = fileStream.readAllBytes();
            String currentHash = generateSHA256Hash(fileBytes);
            boolean isValid = currentHash.equals(upload.getFileHash());

            Map<String, Object> response = new HashMap<>();
            response.put("fileName", fileName);
            response.put("storedHash", upload.getFileHash());
            response.put("currentHash", currentHash);
            response.put("isValid", isValid);
            response.put("message", isValid ? "File integrity verified!" : "File integrity FAILED!");

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Error verifying file: " + e.getMessage()));
        }
    }

    // ============ OTHER ENDPOINTS ============

    @GetMapping("/search")
    public ResponseEntity<?> searchFiles(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String uploaderRole) {

        List<UploadDetails> allFiles = uploadDetailsRepository.findByStatus("APPROVED");

        if (keyword != null && !keyword.isEmpty()) {
            allFiles = allFiles.stream()
                    .filter(file -> file.getFileName().toLowerCase().contains(keyword.toLowerCase()) ||
                            (file.getDescription() != null &&
                             file.getDescription().toLowerCase().contains(keyword.toLowerCase())))
                    .collect(Collectors.toList());
        }

        if (category != null && !category.isEmpty()) {
            allFiles = allFiles.stream()
                    .filter(file -> category.equals(file.getCategory()))
                    .collect(Collectors.toList());
        }

        if (uploaderRole != null && !uploaderRole.isEmpty()) {
            allFiles = allFiles.stream()
                    .filter(file -> uploaderRole.equalsIgnoreCase(file.getUploaderRole()))
                    .collect(Collectors.toList());
        }

        return ResponseEntity.ok(allFiles);
    }
    @GetMapping("/merkle/traversal-stats")
    public ResponseEntity<?> getMerkleTraversalStats() {
        try {
            List<UploadDetails> allFiles = uploadDetailsRepository.findByStatus("APPROVED");
            
            Map<String, List<UploadDetails>> byCategory = allFiles.stream()
                .collect(Collectors.groupingBy(f -> f.getCategory() != null ? f.getCategory() : "General"));
            
            List<Map<String, Object>> stats = new ArrayList<>();
            for (Map.Entry<String, List<UploadDetails>> entry : byCategory.entrySet()) {
                String category = entry.getKey();
                List<UploadDetails> files = entry.getValue();
                
                Map<String, Object> stat = new HashMap<>();
                stat.put("category", category);
                stat.put("fileCount", files.size());
                stat.put("rootHash", getCategoryRootHash(category));
                stat.put("treeDepth", (int) Math.ceil(Math.log(Math.max(files.size(), 1)) / Math.log(2)) + 1);
                stat.put("totalNodes", files.size() == 0 ? 0 : (2 * files.size() - 1));
                stats.add(stat);
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("categories", stats);
            result.put("totalFiles", allFiles.size());
            result.put("totalTrees", byCategory.size());
            
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }
}