package com.krishivision.controller;

import com.krishivision.dto.AgriDtos.AssistantRequest;
import com.krishivision.dto.AgriDtos.AssistantResponse;
import com.krishivision.dto.AgriDtos.KnowledgeDto;
import com.krishivision.entity.AgriculturalKnowledge;
import com.krishivision.repository.AgriculturalKnowledgeRepository;
import com.krishivision.service.AssistantService;
import com.krishivision.service.DtoMapper;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class KnowledgeAndAssistantController {

    private final AgriculturalKnowledgeRepository knowledgeRepo;
    private final AssistantService assistantService;
    private final DtoMapper mapper;

    public KnowledgeAndAssistantController(
            AgriculturalKnowledgeRepository knowledgeRepo,
            AssistantService assistantService,
            DtoMapper mapper
    ) {
        this.knowledgeRepo = knowledgeRepo;
        this.assistantService = assistantService;
        this.mapper = mapper;
    }

    @GetMapping("/knowledge")
    public List<KnowledgeDto> listKnowledge(
            @RequestParam(required = false) Long cropId,
            @RequestParam(required = false) String topic
    ) {
        List<AgriculturalKnowledge> list;
        if (cropId != null) {
            list = knowledgeRepo.findByCropIdOrderByTopicAscIdAsc(cropId);
        } else if (topic != null && !topic.isBlank()) {
            list = knowledgeRepo.findByTopicIgnoreCaseOrderByIdAsc(topic);
        } else {
            list = knowledgeRepo.findAll();
        }
        return list.stream().map(mapper::toKnowledgeDto).toList();
    }

    @PostMapping("/assistant/chat")
    public AssistantResponse chat(@Valid @RequestBody AssistantRequest req) {
        return assistantService.answerQuestion(req.question(), req.language());
    }
}
