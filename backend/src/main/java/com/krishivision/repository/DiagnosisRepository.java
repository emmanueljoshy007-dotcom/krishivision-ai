package com.krishivision.repository;

import com.krishivision.entity.Diagnosis;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DiagnosisRepository extends JpaRepository<Diagnosis, Long> {
    List<Diagnosis> findByScanIdOrderByPrimaryResultDescConfidenceDesc(Long scanId);
    Optional<Diagnosis> findFirstByScanIdAndPrimaryResultTrue(Long scanId);
    long countByUncertainTrue();
}
