package com.update.zerotrust.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.update.zerotrust.entity.UploadDetails;

@Repository
public interface UploadDetailsRepository extends JpaRepository<UploadDetails, Long> {

	List<UploadDetails> findByUploaderId(Long facultyId);

	Optional<UploadDetails> findByFileName(String fileName);

	List<UploadDetails> findByStatus(String string);

	void deleteByFileName(String fileName);

	List<UploadDetails> findByCategory(String category);

}