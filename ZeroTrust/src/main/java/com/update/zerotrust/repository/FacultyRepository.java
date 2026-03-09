package com.update.zerotrust.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.update.zerotrust.entity.Faculty;

@Repository
public interface FacultyRepository extends JpaRepository<Faculty, Long> {

	Optional<Faculty> findByEmail(String email);

	Optional<Faculty> findByUsername(String username);

	List<Faculty> findByIsActive(boolean b);

}