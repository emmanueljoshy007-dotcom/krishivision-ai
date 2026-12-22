package com.krishivision.repository;

import com.krishivision.entity.Disease;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DiseaseRepository extends JpaRepository<Disease, Long> {
    List<Disease> findByCropIdOrderByNameAsc(Long cropId);
    Optional<Disease> findByCropIdAndNameIgnoreCase(Long cropId, String name);
}
