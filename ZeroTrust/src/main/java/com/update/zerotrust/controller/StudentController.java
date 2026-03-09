package com.update.zerotrust.controller;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.update.zerotrust.entity.Student;
import com.update.zerotrust.entity.UploadDetails;
import com.update.zerotrust.repository.StudentRepository;
import com.update.zerotrust.repository.UploadDetailsRepository;

@RestController
@RequestMapping("/api/student")
@CrossOrigin(origins = "*")
public class StudentController {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private UploadDetailsRepository uploadDetailsRepository;

    // Student Registration
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Student student) {
        if (studentRepository.findByEmail(student.getEmail()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Email already registered"));
        }

        if (studentRepository.findByUsername(student.getUsername()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Username already taken"));
        }

        studentRepository.save(student);
        return ResponseEntity.ok(Map.of("message", "Registration successful. Wait for admin approval."));
    }

    // Get Student Profile
    @GetMapping("/profile/{id}")
    public ResponseEntity<?> getProfile(@PathVariable Long id) {
        Optional<Student> studentOpt = studentRepository.findById(id);

        if (studentOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Student not found"));
        }

        return ResponseEntity.ok(studentOpt.get());
    }

    // Update Student Profile
    @PutMapping("/profile/{id}")
    public ResponseEntity<?> updateProfile(@PathVariable Long id, @RequestBody Map<String, String> updates) {
        Optional<Student> studentOpt = studentRepository.findById(id);

        if (studentOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Student not found"));
        }

        Student student = studentOpt.get();

        if (updates.containsKey("username")) {
            student.setUsername(updates.get("username"));
        }
        if (updates.containsKey("department")) {
            student.setDepartment(updates.get("department"));
        }
        if (updates.containsKey("bio")) {
            student.setBio(updates.get("bio"));
        }

        studentRepository.save(student);
        return ResponseEntity.ok(student);
    }

    // Browse Available Files
    @GetMapping("/browse-files")
    public ResponseEntity<?> browseFiles(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Double minReputation) {  

        List<UploadDetails> allFiles = uploadDetailsRepository.findByStatus("APPROVED");

        if (category != null && !category.isEmpty()) {
            allFiles = allFiles.stream()
                    .filter(file -> category.equals(file.getCategory()))
                    .collect(Collectors.toList());
        }

        if (minReputation != null) {  // <-- Only filter if param is provided
            allFiles = allFiles.stream()
                    .filter(file -> minReputation >= file.getReputationThreshold())
                    .collect(Collectors.toList());
        }

        return ResponseEntity.ok(allFiles);
    }

    // Get File Details
    @GetMapping("/file-details/{fileName}")
    public ResponseEntity<?> getFileDetails(@PathVariable String fileName) {
        Optional<UploadDetails> uploadOpt = uploadDetailsRepository.findByFileName(fileName);

        if (uploadOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "File not found"));
        }

        return ResponseEntity.ok(uploadOpt.get());
    }

    // Request Access to File
    @PostMapping("/request-access")
    public ResponseEntity<?> requestAccess(@RequestBody Map<String, Object> requestData) {
        String fileName = (String) requestData.get("fileName");
        Long studentId = ((Number) requestData.get("studentId")).longValue();

        Optional<UploadDetails> uploadOpt = uploadDetailsRepository.findByFileName(fileName);
        Optional<Student> studentOpt = studentRepository.findById(studentId);

        if (uploadOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "File not found"));
        }

        if (studentOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Student not found"));
        }

        UploadDetails upload = uploadOpt.get();
        Student student = studentOpt.get();

        if (student.getReputationScore() < upload.getReputationThreshold()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Reputation too low. Required: " + upload.getReputationThreshold()));
        }

        return ResponseEntity.ok(Map.of("message", "Access granted", "file", upload));
    }

    // Get Student Stats
    @GetMapping("/stats/{studentId}")
    public ResponseEntity<?> getStats(@PathVariable Long studentId) {
        Optional<Student> studentOpt = studentRepository.findById(studentId);

        if (studentOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Student not found"));
        }

        Student student = studentOpt.get();

        Map<String, Object> stats = Map.of(
                "reputation", student.getReputationScore(),
                "isActive", student.getIsActive()
        );

        return ResponseEntity.ok(stats);
    }
}