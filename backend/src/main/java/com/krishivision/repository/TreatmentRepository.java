package com.krishivision.repository;

import com.krishivision.entity.Treatment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TreatmentRepository extends JpaRepository<Treatment, Long> {
    List<Treatment> findByDiseaseIdOrderByIdAsc(Long diseaseId);
}
