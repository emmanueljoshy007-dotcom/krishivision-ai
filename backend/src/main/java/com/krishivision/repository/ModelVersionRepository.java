package com.krishivision.repository;

import com.krishivision.entity.ModelVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ModelVersionRepository extends JpaRepository<ModelVersion, Long> {
    Optional<ModelVersion> findByVersionTag(String versionTag);
    Optional<ModelVersion> findFirstByActiveTrueOrderByCreatedAtDesc();
}
