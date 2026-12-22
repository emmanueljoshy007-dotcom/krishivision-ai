package com.krishivision.repository;

import com.krishivision.entity.CropPlanTask;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CropPlanTaskRepository extends JpaRepository<CropPlanTask, Long> {
    List<CropPlanTask> findByCropPlanIdOrderByStartMonthAscIdAsc(Long cropPlanId);
}
