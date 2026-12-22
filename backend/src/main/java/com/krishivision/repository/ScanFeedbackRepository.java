package com.krishivision.repository;

import com.krishivision.entity.ScanFeedback;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ScanFeedbackRepository extends JpaRepository<ScanFeedback, Long> {
    List<ScanFeedback> findByDiagnosisIdOrderByCreatedAtDesc(Long diagnosisId);
    List<ScanFeedback> findAllByOrderByCreatedAtDesc();
}
