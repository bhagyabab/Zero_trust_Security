package com.update.zerotrust.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.update.zerotrust.entity.Faculty;
import com.update.zerotrust.entity.Student;
import com.update.zerotrust.repository.FacultyRepository;
import com.update.zerotrust.repository.StudentRepository;

import java.util.Optional;

@Service

public class ReputationService {

    @Autowired
    private FacultyRepository facultyRepository;

    @Autowired
    private StudentRepository studentRepository;

    // Paper's reputation formula parameters (Section IV-B, Equation 3)
    private static final double ALPHA1 = 2.0;     // Reward factor
    private static final double ALPHA2 = 0.01;    // Penalty factor
    private static final double BETA1 = 0.5;      // Positive growth rate
    private static final double BETA2 = 0.5;      // Negative growth rate

    // Behavior weights (Table III in paper)
    private static final double WEIGHT_FILE_UPLOAD = 1.0;
    private static final double WEIGHT_FILE_APPROVED = 2.0;
    private static final double WEIGHT_DATA_INTEGRITY = 3.0;
    private static final double WEIGHT_TIMELY_SHARING = 0.5;
    
    private static final double WEIGHT_FILE_REJECTED = -2.0;
    private static final double WEIGHT_INTEGRITY_FAIL = -5.0;
    private static final double WEIGHT_DELAYED_SHARING = -1.0;

    /**
     * Calculate reputation using paper's formula (Eq. 3)
     */
    public double calculateReputation(int positiveCount, int negativeCount) {
        // PHQi - weighted positive behaviors
        double phqi = positiveCount * WEIGHT_FILE_UPLOAD;
        
        // NHQi - weighted negative behaviors  
        double nhqi = negativeCount * Math.abs(WEIGHT_FILE_REJECTED);
        
        // Ri = α1·ln(β1·PHQi + 1) - α2·e^(β2·NHQi)
        double positiveImpact = ALPHA1 * Math.log(BETA1 * phqi + 1);
        double negativeImpact = ALPHA2 * Math.exp(BETA2 * nhqi);
        
        double reputation = positiveImpact - negativeImpact;
        
        // Clamp between 0 and 5.0
        return Math.max(0.0, Math.min(5.0, reputation));
    }

    /**
     * Record POSITIVE behavior and auto-update reputation
     */
    public void recordPositiveBehavior(Long userId, String role, String behaviorType) {
        if ("FACULTY".equalsIgnoreCase(role)) {
            updateFacultyReputation(userId, 1, 0);
        } else if ("STUDENT".equalsIgnoreCase(role)) {
            updateStudentReputation(userId, 1, 0);
        }
    }

    /**
     * Record NEGATIVE behavior and auto-update reputation
     */
    public void recordNegativeBehavior(Long userId, String role, String behaviorType) {
        if ("FACULTY".equalsIgnoreCase(role)) {
            updateFacultyReputation(userId, 0, 1);
        } else if ("STUDENT".equalsIgnoreCase(role)) {
            updateStudentReputation(userId, 0, 1);
        }
    }

    /**
     * Update Faculty reputation
     */
    private void updateFacultyReputation(Long facultyId, int positiveIncrement, int negativeIncrement) {
        Optional<Faculty> facultyOpt = facultyRepository.findById(facultyId);
        if (facultyOpt.isPresent()) {
            Faculty faculty = facultyOpt.get();
            
            // Increment behavior counters
            faculty.setPositiveActions(faculty.getPositiveActions() + positiveIncrement);
            faculty.setNegativeActions(faculty.getNegativeActions() + negativeIncrement);
            
            // Recalculate reputation using paper's formula
            double newReputation = calculateReputation(
                faculty.getPositiveActions(),
                faculty.getNegativeActions()
            );
            
            // Ensure minimum baseline (faculty start at 1.0)
            newReputation = Math.max(1.0, newReputation);
            
            faculty.setReputationScore(newReputation);
            facultyRepository.save(faculty);
        }
    }

    /**
     * Update Student reputation
     */
    private void updateStudentReputation(Long studentId, int positiveIncrement, int negativeIncrement) {
        Optional<Student> studentOpt = studentRepository.findById(studentId);
        if (studentOpt.isPresent()) {
            Student student = studentOpt.get();
            
            // Increment behavior counters
            student.setPositiveActions(student.getPositiveActions() + positiveIncrement);
            student.setNegativeActions(student.getNegativeActions() + negativeIncrement);
            
            // Recalculate reputation using paper's formula
            double newReputation = calculateReputation(
                student.getPositiveActions(),
                student.getNegativeActions()
            );
            
            // Ensure minimum baseline (students start at 0.5)
            newReputation = Math.max(0.5, newReputation);
            
            student.setReputationScore(newReputation);
            studentRepository.save(student);
        }
    }

    /**
     * Check if user is a "Warning Node" (Paper Definition 1)
     * LBaseline = minimum reputation threshold
     */
    public boolean isWarningNode(Long userId, String role) {
        final double L_BASELINE = 0.3; // Warning threshold
        
        if ("FACULTY".equalsIgnoreCase(role)) {
            Optional<Faculty> facultyOpt = facultyRepository.findById(userId);
            return facultyOpt.map(f -> f.getReputationScore() < L_BASELINE).orElse(false);
        } else if ("STUDENT".equalsIgnoreCase(role)) {
            Optional<Student> studentOpt = studentRepository.findById(userId);
            return studentOpt.map(s -> s.getReputationScore() < L_BASELINE).orElse(false);
        }
        
        return false;
    }
}