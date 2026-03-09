package com.update.zerotrust.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.update.zerotrust.entity.Faculty;
import com.update.zerotrust.entity.UploadDetails;
import com.update.zerotrust.repository.FacultyRepository;
import com.update.zerotrust.repository.UploadDetailsRepository;

@RestController
@RequestMapping("/api/faculty")
@CrossOrigin(origins = "*")
public class FacultyController {

    @Autowired
    private FacultyRepository facultyRepository;

    @Autowired
    private UploadDetailsRepository uploadDetailsRepository;

    // Faculty Registration
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Faculty faculty) {
        if (facultyRepository.findByEmail(faculty.getEmail()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Email already registered"));
        }

        if (facultyRepository.findByUsername(faculty.getUsername()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Username already taken"));
        }

        facultyRepository.save(faculty);
        return ResponseEntity.ok(Map.of("message", "Registration successful. Wait for admin approval."));
    }

    // Get Faculty Profile
    @GetMapping("/profile/{id}")
    public ResponseEntity<?> getProfile(@PathVariable Long id) {
        Optional<Faculty> facultyOpt = facultyRepository.findById(id);

        if (facultyOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Faculty not found"));
        }

        return ResponseEntity.ok(facultyOpt.get());
    }

    // Update Faculty Profile
    @PutMapping("/profile/{id}")
    public ResponseEntity<?> updateProfile(@PathVariable Long id, @RequestBody Map<String, String> updates) {
        Optional<Faculty> facultyOpt = facultyRepository.findById(id);

        if (facultyOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Faculty not found"));
        }

        Faculty faculty = facultyOpt.get();

        if (updates.containsKey("username")) {
            faculty.setUsername(updates.get("username"));
        }
        if (updates.containsKey("department")) {
            faculty.setDepartment(updates.get("department"));
        }
        if (updates.containsKey("bio")) {
            faculty.setBio(updates.get("bio"));
        }

        facultyRepository.save(faculty);
        return ResponseEntity.ok(faculty);
    }

    // Get Faculty's Uploaded Files
    @GetMapping("/my-uploads/{facultyId}")
    public ResponseEntity<?> getMyUploads(@PathVariable Long facultyId) {
        List<UploadDetails> uploads = uploadDetailsRepository.findByUploaderId(facultyId);
        return ResponseEntity.ok(uploads);
    }

    // Update File Settings
    @PutMapping("/update-file-settings/{fileName}")
    public ResponseEntity<?> updateFileSettings(@PathVariable String fileName, @RequestBody Map<String, Object> settings) {
        Optional<UploadDetails> uploadOpt = uploadDetailsRepository.findByFileName(fileName);

        if (uploadOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "File not found"));
        }

        UploadDetails upload = uploadOpt.get();

        if (settings.containsKey("isPublic")) {
            upload.setIsPublic((Boolean) settings.get("isPublic"));
        }
        if (settings.containsKey("reputationThreshold")) {
            upload.setReputationThreshold(((Number) settings.get("reputationThreshold")).doubleValue());
        }

        uploadDetailsRepository.save(upload);
        return ResponseEntity.ok(upload);
    }

    // Get Faculty Stats
    @GetMapping("/stats/{facultyId}")
    public ResponseEntity<?> getStats(@PathVariable Long facultyId) {
        List<UploadDetails> uploads = uploadDetailsRepository.findByUploaderId(facultyId);

        int totalUploads = uploads.size();
        int totalDownloads = uploads.stream().mapToInt(UploadDetails::getAccessCount).sum();

        Optional<Faculty> facultyOpt = facultyRepository.findById(facultyId);
        double reputation = facultyOpt.isPresent() ? facultyOpt.get().getReputationScore() : 0.0;

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUploads", totalUploads);
        stats.put("totalDownloads", totalDownloads);
        stats.put("reputation", reputation);

        return ResponseEntity.ok(stats);
    }
}