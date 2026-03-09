package com.update.zerotrust.controller;


import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.update.zerotrust.entity.Faculty;
import com.update.zerotrust.entity.Student;
import com.update.zerotrust.repository.FacultyRepository;
import com.update.zerotrust.repository.StudentRepository;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private FacultyRepository facultyRepository;

    @Autowired
    private StudentRepository studentRepository;

    // Admin Login (Hardcoded credentials)
    @PostMapping("/admin-login")
    public ResponseEntity<?> adminLogin(@RequestBody Map<String, String> credentials) {
        String username = credentials.get("username");
        String password = credentials.get("password");

        if ("admin@gmail.com".equals(username) && "admin123".equals(password)) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Admin login successful");
            response.put("role", "ADMIN");
            response.put("username", username);
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid admin credentials"));
        }
    }

    // Faculty Login
    @PostMapping("/faculty-login")
    public ResponseEntity<?> facultyLogin(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");

        Optional<Faculty> facultyOpt = facultyRepository.findByEmail(email);

        if (facultyOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Faculty not found"));
        }

        Faculty faculty = facultyOpt.get();

        if (!faculty.getPassword().equals(password)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid password"));
        }

        if (!faculty.getIsActive()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Account pending admin approval"));
        }

        return ResponseEntity.ok(faculty);
    }

    // Student Login
    @PostMapping("/student-login")
    public ResponseEntity<?> studentLogin(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");

        Optional<Student> studentOpt = studentRepository.findByEmail(email);

        if (studentOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Student not found"));
        }

        Student student = studentOpt.get();

        if (!student.getPassword().equals(password)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid password"));
        }

        if (!student.getIsActive()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Account pending admin approval"));
        }

        return ResponseEntity.ok(student);
    }

    // Logout
    @PostMapping("/logout")
    public ResponseEntity<?> logout(@RequestBody Map<String, String> logoutData) {
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }
}