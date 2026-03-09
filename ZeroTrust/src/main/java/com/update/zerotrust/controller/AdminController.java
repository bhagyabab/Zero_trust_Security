package com.update.zerotrust.controller;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.update.zerotrust.entity.Faculty;
import com.update.zerotrust.entity.Student;
import com.update.zerotrust.entity.UploadDetails;
import com.update.zerotrust.repository.FacultyRepository;
import com.update.zerotrust.repository.FileMetadataRepository;
import com.update.zerotrust.repository.StudentRepository;
import com.update.zerotrust.repository.UploadDetailsRepository;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private FacultyRepository facultyRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private UploadDetailsRepository uploadDetailsRepository;

    @Autowired
    private FileMetadataRepository fileMetadataRepository;

    @Autowired
    private ReputationService reputationService;

    // ============ USER MANAGEMENT ============

    @GetMapping("/all-users")
    public ResponseEntity<?> getAllUsers() {
        List<Faculty> faculties = facultyRepository.findAll();
        List<Student> students = studentRepository.findAll();

        Map<String, Object> users = new HashMap<>();
        users.put("faculties", faculties);
        users.put("students", students);

        return ResponseEntity.ok(users);
    }

    @GetMapping("/pending-users")
    public ResponseEntity<?> getPendingUsers() {
        List<Faculty> pendingFaculties = facultyRepository.findByIsActive(false);
        List<Student> pendingStudents = studentRepository.findByIsActive(false);

        Map<String, Object> pendingUsers = new HashMap<>();
        pendingUsers.put("faculties", pendingFaculties);
        pendingUsers.put("students", pendingStudents);

        return ResponseEntity.ok(pendingUsers);
    }

    // SMART CONTRACT: User approval triggers positive behavior
    @PostMapping("/approve-faculty/{id}")
    public ResponseEntity<?> approveFaculty(@PathVariable Long id) {
        Optional<Faculty> facultyOpt = facultyRepository.findById(id);

        if (facultyOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Faculty not found"));
        }

        Faculty faculty = facultyOpt.get();
        faculty.setIsActive(true);
        facultyRepository.save(faculty);

        // Auto-record positive behavior: registration approved
        reputationService.recordPositiveBehavior(id, "FACULTY", "REGISTRATION_APPROVED");

        return ResponseEntity.ok(Map.of(
            "message", "Faculty approved", 
            "faculty", faculty,
            "reputationUpdated", true
        ));
    }

    @PostMapping("/approve-student/{id}")
    public ResponseEntity<?> approveStudent(@PathVariable Long id) {
        Optional<Student> studentOpt = studentRepository.findById(id);

        if (studentOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Student not found"));
        }

        Student student = studentOpt.get();
        student.setIsActive(true);
        studentRepository.save(student);

        // Auto-record positive behavior: registration approved
        reputationService.recordPositiveBehavior(id, "STUDENT", "REGISTRATION_APPROVED");

        return ResponseEntity.ok(Map.of(
            "message", "Student approved", 
            "student", student,
            "reputationUpdated", true
        ));
    }

    // SMART CONTRACT: User rejection triggers negative behavior
    @PostMapping("/reject-user/{role}/{id}")
    public ResponseEntity<?> rejectUser(@PathVariable String role, @PathVariable Long id) {
        // Record negative behavior before deletion
        reputationService.recordNegativeBehavior(id, role, "REGISTRATION_REJECTED");

        if ("FACULTY".equalsIgnoreCase(role)) {
            facultyRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "Faculty rejected and deleted"));
        } else if ("STUDENT".equalsIgnoreCase(role)) {
            studentRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "Student rejected and deleted"));
        }

        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("message", "Invalid role"));
    }

    @PostMapping("/suspend-user/{role}/{id}")
    public ResponseEntity<?> suspendUser(@PathVariable String role, @PathVariable Long id) {
        // Record negative behavior: account suspended
        reputationService.recordNegativeBehavior(id, role, "ACCOUNT_SUSPENDED");

        if ("FACULTY".equalsIgnoreCase(role)) {
            Optional<Faculty> facultyOpt = facultyRepository.findById(id);
            if (facultyOpt.isPresent()) {
                Faculty faculty = facultyOpt.get();
                faculty.setIsActive(false);
                facultyRepository.save(faculty);
                return ResponseEntity.ok(Map.of("message", "Faculty suspended", "reputationPenalized", true));
            }
        } else if ("STUDENT".equalsIgnoreCase(role)) {
            Optional<Student> studentOpt = studentRepository.findById(id);
            if (studentOpt.isPresent()) {
                Student student = studentOpt.get();
                student.setIsActive(false);
                studentRepository.save(student);
                return ResponseEntity.ok(Map.of("message", "Student suspended", "reputationPenalized", true));
            }
        }

        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("message", "User not found"));
    }

    @PostMapping("/activate-user/{role}/{id}")
    public ResponseEntity<?> activateUser(@PathVariable String role, @PathVariable Long id) {
        // Record positive behavior: account reactivated
        reputationService.recordPositiveBehavior(id, role, "ACCOUNT_REACTIVATED");

        if ("FACULTY".equalsIgnoreCase(role)) {
            Optional<Faculty> facultyOpt = facultyRepository.findById(id);
            if (facultyOpt.isPresent()) {
                Faculty faculty = facultyOpt.get();
                faculty.setIsActive(true);
                facultyRepository.save(faculty);
                return ResponseEntity.ok(Map.of("message", "Faculty activated", "reputationRewarded", true));
            }
        } else if ("STUDENT".equalsIgnoreCase(role)) {
            Optional<Student> studentOpt = studentRepository.findById(id);
            if (studentOpt.isPresent()) {
                Student student = studentOpt.get();
                student.setIsActive(true);
                studentRepository.save(student);
                return ResponseEntity.ok(Map.of("message", "Student activated", "reputationRewarded", true));
            }
        }

        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("message", "User not found"));
    }

    // Manual reputation update (admin override)
    @PutMapping("/update-reputation")
    public ResponseEntity<?> updateReputation(@RequestBody Map<String, Object> data) {
        Long userId = ((Number) data.get("userId")).longValue();
        String role = (String) data.get("role");
        Double newReputation = ((Number) data.get("newReputation")).doubleValue();

        if ("FACULTY".equalsIgnoreCase(role)) {
            Optional<Faculty> facultyOpt = facultyRepository.findById(userId);
            if (facultyOpt.isPresent()) {
                Faculty faculty = facultyOpt.get();
                faculty.setReputationScore(newReputation);
                facultyRepository.save(faculty);
                return ResponseEntity.ok(Map.of("message", "Faculty reputation updated (admin override)", "faculty", faculty));
            }
        } else if ("STUDENT".equalsIgnoreCase(role)) {
            Optional<Student> studentOpt = studentRepository.findById(userId);
            if (studentOpt.isPresent()) {
                Student student = studentOpt.get();
                student.setReputationScore(newReputation);
                studentRepository.save(student);
                return ResponseEntity.ok(Map.of("message", "Student reputation updated (admin override)", "student", student));
            }
        }

        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("message", "User not found"));
    }

    // ============ FILE MANAGEMENT (with Smart Contract) ============

    @GetMapping("/all-files")
    public ResponseEntity<?> getAllFiles() {
        List<UploadDetails> files = uploadDetailsRepository.findAll();
        return ResponseEntity.ok(files);
    }

    @GetMapping("/pending-files")
    public ResponseEntity<?> getPendingFiles() {
        List<UploadDetails> pendingFiles = uploadDetailsRepository.findByStatus("PENDING");
        return ResponseEntity.ok(pendingFiles);
    }

    // SMART CONTRACT: File approval triggers uploader reward
    @PostMapping("/approve-file/{fileName}")
    public ResponseEntity<?> approveFile(@PathVariable String fileName) {
        Optional<UploadDetails> uploadOpt = uploadDetailsRepository.findByFileName(fileName);

        if (uploadOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "File not found"));
        }

        UploadDetails upload = uploadOpt.get();
        upload.setStatus("APPROVED");
        upload.setApprovedAt(LocalDateTime.now());
        uploadDetailsRepository.save(upload);

        // SMART CONTRACT: Reward uploader with positive behavior
        reputationService.recordPositiveBehavior(
            upload.getUploaderId(), 
            upload.getUploaderRole(), 
            "FILE_APPROVED"
        );

        return ResponseEntity.ok(Map.of(
            "message", "File approved", 
            "file", upload,
            "uploaderRewarded", true
        ));
    }

    // SMART CONTRACT: File rejection triggers uploader penalty
    @PostMapping("/reject-file/{fileName}")
    public ResponseEntity<?> rejectFile(@PathVariable String fileName) {
        Optional<UploadDetails> uploadOpt = uploadDetailsRepository.findByFileName(fileName);

        if (uploadOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "File not found"));
        }

        UploadDetails upload = uploadOpt.get();
        upload.setStatus("REJECTED");
        uploadDetailsRepository.save(upload);

        // SMART CONTRACT: Penalize uploader with negative behavior
        reputationService.recordNegativeBehavior(
            upload.getUploaderId(), 
            upload.getUploaderRole(), 
            "FILE_REJECTED"
        );

        return ResponseEntity.ok(Map.of(
            "message", "File rejected",
            "uploaderPenalized", true
        ));
    }

    @DeleteMapping("/delete-file/{fileName}")
    public ResponseEntity<?> deleteFile(@PathVariable String fileName) {
        uploadDetailsRepository.deleteByFileName(fileName);
        fileMetadataRepository.deleteByFileName(fileName);

        return ResponseEntity.ok(Map.of("message", "File deleted permanently"));
    }

    // ============ ANALYTICS ============

    @GetMapping("/analytics")
    public ResponseEntity<?> getAnalytics() {
        long totalFaculty = facultyRepository.count();
        long totalStudents = studentRepository.count();
        long totalFiles = uploadDetailsRepository.count();
        long pendingFiles = uploadDetailsRepository.findByStatus("PENDING").size();

        List<Faculty> faculties = facultyRepository.findAll();
        double avgFacultyReputation = faculties.stream()
                .mapToDouble(Faculty::getReputationScore)
                .average()
                .orElse(0.0);

        List<Student> students = studentRepository.findAll();
        double avgStudentReputation = students.stream()
                .mapToDouble(Student::getReputationScore)
                .average()
                .orElse(0.0);

        // Warning nodes count
        long warningNodesCount = faculties.stream()
                .filter(f -> f.getReputationScore() < 0.3)
                .count() +
            students.stream()
                .filter(s -> s.getReputationScore() < 0.3)
                .count();

        Map<String, Object> analytics = new HashMap<>();
        analytics.put("totalFaculty", totalFaculty);
        analytics.put("totalStudents", totalStudents);
        analytics.put("totalFiles", totalFiles);
        analytics.put("pendingFiles", pendingFiles);
        analytics.put("avgFacultyReputation", avgFacultyReputation);
        analytics.put("avgStudentReputation", avgStudentReputation);
        analytics.put("warningNodes", warningNodesCount);

        return ResponseEntity.ok(analytics);
    }

    @GetMapping("/categories")
    public ResponseEntity<?> getAllCategories() {
        List<UploadDetails> allFiles = uploadDetailsRepository.findAll();
        List<String> categories = allFiles.stream()
                .map(UploadDetails::getCategory)
                .filter(cat -> cat != null && !cat.isEmpty())
                .distinct()
                .collect(java.util.stream.Collectors.toList());

        return ResponseEntity.ok(categories);
    }
}