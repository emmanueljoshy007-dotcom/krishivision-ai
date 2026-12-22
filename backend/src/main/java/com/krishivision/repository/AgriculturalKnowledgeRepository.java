package com.krishivision.repository;

import com.krishivision.entity.AgriculturalKnowledge;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AgriculturalKnowledgeRepository extends JpaRepository<AgriculturalKnowledge, Long> {
    List<AgriculturalKnowledge> findByCropIdOrderByTopicAscIdAsc(Long cropId);
    List<AgriculturalKnowledge> findByTopicIgnoreCaseOrderByIdAsc(String topic);
}
