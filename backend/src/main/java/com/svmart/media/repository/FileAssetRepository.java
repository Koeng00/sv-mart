package com.svmart.media.repository;

import com.svmart.media.entity.FileAsset;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface FileAssetRepository extends JpaRepository<FileAsset, Long> {
    Optional<FileAsset> findByPublicId(UUID publicId);
}
