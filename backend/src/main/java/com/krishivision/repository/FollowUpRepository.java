package com.krishivision.repository;

import com.krishivision.entity.FollowUp;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FollowUpRepository extends JpaRepository<FollowUp, Long> {
    List<FollowUp> findByScanIdOrderByCreatedAtDesc(Long scanId);
}
