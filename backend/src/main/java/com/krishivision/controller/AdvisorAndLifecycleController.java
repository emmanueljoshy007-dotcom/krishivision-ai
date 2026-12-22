package com.krishivision.controller;

import com.krishivision.entity.CropPlan;
import com.krishivision.entity.CropPlanTask;
import com.krishivision.entity.User;
import com.krishivision.exception.ApiException;
import com.krishivision.repository.CropPlanRepository;
import com.krishivision.repository.CropPlanTaskRepository;
import com.krishivision.repository.UserRepository;
import com.krishivision.service.CropAdvisorService;
import com.krishivision.service.CropAdvisorService.CropSuitabilityResult;
import com.krishivision.service.CropAdvisorService.SuitabilityRequest;
import com.krishivision.service.CropLifecycleService;
import com.krishivision.service.CropLifecycleService.LifecycleTemplate;
import com.krishivision.service.CropLifecycleService.PreviewTask;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api")
public class AdvisorAndLifecycleController {

    private final CropAdvisorService advisorService;
    private final CropLifecycleService lifecycleService;
    private final CropPlanRepository planRepo;
    private final CropPlanTaskRepository taskRepo;
    private final UserRepository userRepo;

    public AdvisorAndLifecycleController(
            CropAdvisorService advisorService,
            CropLifecycleService lifecycleService,
            CropPlanRepository planRepo,
            CropPlanTaskRepository taskRepo,
            UserRepository userRepo
    ) {
        this.advisorService = advisorService;
        this.lifecycleService = lifecycleService;
        this.planRepo = planRepo;
        this.taskRepo = taskRepo;
        this.userRepo = userRepo;
    }

    // --- 1. Soil & Climate Crop Suitability Advisor ---

    @PostMapping("/advisor/crop-suitability")
    public Map<String, Object> evaluateSuitability(@RequestBody SuitabilityRequest request) {
        List<CropSuitabilityResult> rankings = advisorService.evaluate(request);
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("engineType", "Rule-Based Agronomic Suitability Engine");
        res.put("disclaimer", "Based on general published Kerala Agricultural University / ICAR optimal ranges. Always confirm soil testing and local micro-climate with your Krishi Bhavan officer.");
        res.put("recommendations", rankings);
        return res;
    }

    // --- 2. Crop Lifecycle Planner ---

    public record PreviewRequest(String templateKey, LocalDate plantingDate) {}

    public record CreatePlanRequest(
            String templateKey,
            String plotName,
            String variety,
            LocalDate plantingDate,
            String notes
    ) {}

    @GetMapping("/lifecycle/templates")
    public List<LifecycleTemplate> listTemplates() {
        return lifecycleService.listTemplates();
    }

    @PostMapping("/lifecycle/preview")
    public Map<String, Object> previewPlan(@RequestBody PreviewRequest req) {
        LifecycleTemplate template;
        try {
            template = lifecycleService.getTemplate(req.templateKey());
        } catch (IllegalArgumentException ex) {
            throw new ApiException(HttpStatus.NOT_FOUND, ex.getMessage());
        }
        LocalDate start = req.plantingDate() != null ? req.plantingDate() : LocalDate.now();
        List<PreviewTask> tasks = lifecycleService.generateDatedTasks(template, start);
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("template", template);
        res.put("plantingDate", start);
        res.put("expectedEndDate", start.plusMonths(template.durationMonths()));
        res.put("tasks", tasks);
        return res;
    }

    @PostMapping("/lifecycle/plans")
    public ResponseEntity<Map<String, Object>> createPlan(
            Authentication auth,
            @RequestBody CreatePlanRequest req
    ) {
        User user = requireUser(auth);
        LifecycleTemplate template;
        try {
            template = lifecycleService.getTemplate(req.templateKey());
        } catch (IllegalArgumentException ex) {
            throw new ApiException(HttpStatus.NOT_FOUND, ex.getMessage());
        }

        LocalDate start = req.plantingDate() != null ? req.plantingDate() : LocalDate.now();
        CropPlan plan = new CropPlan();
        plan.setUser(user);
        plan.setCropName(template.cropName());
        plan.setLocalNameMl(template.localNameMl());
        plan.setVariety(req.variety() != null && !req.variety().isBlank() ? req.variety().trim() : template.defaultVariety());
        plan.setPlotName(req.plotName() != null && !req.plotName().isBlank() ? req.plotName().trim() : template.cropName() + " Plot");
        plan.setPlantingDate(start);
        plan.setDurationMonths(template.durationMonths());
        plan.setNotes(req.notes());
        plan = planRepo.save(plan);

        List<PreviewTask> generated = lifecycleService.generateDatedTasks(template, start);
        for (PreviewTask pt : generated) {
            CropPlanTask task = new CropPlanTask();
            task.setCropPlan(plan);
            task.setStageName(pt.stageName());
            task.setCategory(pt.category());
            task.setTitle(pt.title());
            task.setDescription(pt.description());
            task.setStartMonth(pt.startMonth());
            task.setEndMonth(pt.endMonth());
            task.setDueDate(pt.dueDate());
            task.setSafetyNote(pt.safetyNote());
            taskRepo.save(task);
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(toPlanResponse(plan));
    }

    @GetMapping("/lifecycle/plans")
    public List<Map<String, Object>> listMyPlans(Authentication auth) {
        User user = requireUser(auth);
        return planRepo.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(this::toPlanResponse)
                .toList();
    }

    @PatchMapping("/lifecycle/tasks/{taskId}/toggle")
    public Map<String, Object> toggleTask(Authentication auth, @PathVariable Long taskId) {
        User user = requireUser(auth);
        CropPlanTask task = taskRepo.findById(taskId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Task not found."));
        if (!task.getCropPlan().getUser().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied.");
        }
        boolean next = !task.isCompleted();
        task.setCompleted(next);
        task.setCompletedAt(next ? Instant.now() : null);
        task = taskRepo.save(task);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("id", task.getId());
        res.put("completed", task.isCompleted());
        res.put("completedAt", task.getCompletedAt());
        return res;
    }

    @DeleteMapping("/lifecycle/plans/{planId}")
    public ResponseEntity<Map<String, Object>> deletePlan(Authentication auth, @PathVariable Long planId) {
        User user = requireUser(auth);
        CropPlan plan = planRepo.findById(planId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Crop plan not found."));
        if (!plan.getUser().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied.");
        }
        List<CropPlanTask> tasks = taskRepo.findByCropPlanIdOrderByStartMonthAscIdAsc(plan.getId());
        taskRepo.deleteAll(tasks);
        planRepo.delete(plan);
        return ResponseEntity.ok(Map.of("deleted", true));
    }

    private Map<String, Object> toPlanResponse(CropPlan plan) {
        List<CropPlanTask> tasks = taskRepo.findByCropPlanIdOrderByStartMonthAscIdAsc(plan.getId());
        long completedCount = tasks.stream().filter(CropPlanTask::isCompleted).count();

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", plan.getId());
        map.put("cropName", plan.getCropName());
        map.put("localNameMl", plan.getLocalNameMl());
        map.put("variety", plan.getVariety());
        map.put("plotName", plan.getPlotName());
        map.put("plantingDate", plan.getPlantingDate());
        map.put("expectedEndDate", plan.getPlantingDate().plusMonths(plan.getDurationMonths()));
        map.put("durationMonths", plan.getDurationMonths());
        map.put("notes", plan.getNotes());
        map.put("completedTasks", completedCount);
        map.put("totalTasks", tasks.size());
        map.put("tasks", tasks.stream().map(t -> {
            Map<String, Object> tm = new LinkedHashMap<>();
            tm.put("id", t.getId());
            tm.put("stageName", t.getStageName());
            tm.put("category", t.getCategory());
            tm.put("title", t.getTitle());
            tm.put("description", t.getDescription());
            tm.put("startMonth", t.getStartMonth());
            tm.put("endMonth", t.getEndMonth());
            tm.put("dueDate", t.getDueDate());
            tm.put("safetyNote", t.getSafetyNote());
            tm.put("completed", t.isCompleted());
            return tm;
        }).toList());
        return map;
    }

    private User requireUser(Authentication auth) {
        if (auth == null || auth.getName() == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Authentication required.");
        }
        return userRepo.findByEmailIgnoreCase(auth.getName())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found."));
    }
}
