package com.update.zerotrust.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.update.zerotrust.entity.FileMetadata;

@Repository
public interface FileMetadataRepository extends JpaRepository<FileMetadata, Long>{

	List<FileMetadata> findByEmail(String email);

	FileMetadata findByFileName(String filename);

	void deleteByFileName(String fileName);

}
