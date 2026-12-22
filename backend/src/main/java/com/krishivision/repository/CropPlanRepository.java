package com.krishivision.repository;

import com.krishivision.entity.CropPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CropPlanRepository extends JpaRepository<CropPlan, Long> {
    List<CropPlan> findByUserIdOrderByCreatedAtDesc(Long userId);
}
