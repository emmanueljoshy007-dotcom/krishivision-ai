package com.krishivision.controller;

import com.krishivision.dto.AgriDtos.*;
import com.krishivision.entity.*;
import com.krishivision.exception.ApiException;
import com.krishivision.repository.*;
import com.krishivision.service.AiClientService;
import com.krishivision.service.DtoMapper;
import com.krishivision.service.StorageService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ScanController {

    private final ScanRepository scanRepo;
    private final DiagnosisRepository diagnosisRepo;
    private final FollowUpRepository followUpRepo;
    private final ScanFeedbackRepository feedbackRepo;
    private final CropRepository cropRepo;
    private final DiseaseRepository diseaseRepo;
    private final ModelVersionRepository modelVersionRepo;
    private final UserRepository userRepo;
    private final StorageService storageService;
    private final AiClientService aiClientService;
    private final DtoMapper mapper;

    public ScanController(
            ScanRepository scanRepo,
            DiagnosisRepository diagnosisRepo,
            FollowUpRepository followUpRepo,
            ScanFeedbackRepository feedbackRepo,
            CropRepository cropRepo,
            DiseaseRepository diseaseRepo,
            ModelVersionRepository modelVersionRepo,
            UserRepository userRepo,
            StorageService storageService,
            AiClientService aiClientService,
            DtoMapper mapper
    ) {
        this.scanRepo = scanRepo;
        this.diagnosisRepo = diagnosisRepo;
        this.followUpRepo = followUpRepo;
        this.feedbackRepo = feedbackRepo;
        this.cropRepo = cropRepo;
        this.diseaseRepo = diseaseRepo;
        this.modelVersionRepo = modelVersionRepo;
        this.userRepo = userRepo;
        this.storageService = storageService;
        this.aiClientService = aiClientService;
        this.mapper = mapper;
    }

    @PostMapping("/scans")
    public ResponseEntity<ScanDto> uploadScan(
            Authentication auth,
            @RequestParam("image") MultipartFile image,
            @RequestParam(value = "cropId", required = false) Long cropId,
            @RequestParam(value = "notes", required = false) String notes
    ) throws IOException {
        User user = requireUser(auth);
        Crop crop = cropId != null
                ? cropRepo.findById(cropId).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Crop not found."))
                : null;

        String savedFilename = storageService.storeImage(image);
        byte[] rawBytes = image.getBytes();

        Map<String, Object> aiResult = aiClientService.predict(
                rawBytes,
                image.getOriginalFilename(),
                image.getContentType(),
                crop != null ? crop.getName() : null
        );

        String aiStatus = String.valueOf(aiResult.getOrDefault("status", "MODEL_NOT_TRAINED"));
        boolean uncertain = Boolean.parseBoolean(String.valueOf(aiResult.getOrDefault("isUncertain", "true")));
        String severity = String.valueOf(aiResult.getOrDefault("severity", "Severity assessment unavailable"));
        String message = String.valueOf(aiResult.getOrDefault("message", ""));
        String modelTag = String.valueOf(aiResult.getOrDefault("modelVersion", "untrained-phase1"));

        Scan scan = new Scan();
        scan.setUser(user);
        scan.setCrop(crop);
        scan.setImageFilename(savedFilename);
        scan.setOriginalFilename(image.getOriginalFilename());
        scan.setContentType(image.getContentType());
        scan.setFarmerNotes(notes);
        scan.setStatus(aiStatus);
        scan = scanRepo.save(scan);

        ModelVersion mv = modelVersionRepo.findByVersionTag(modelTag)
                .orElseGet(() -> modelVersionRepo.findFirstByActiveTrueOrderByCreatedAtDesc().orElse(null));

        Diagnosis diagnosis = new Diagnosis();
        diagnosis.setScan(scan);
        diagnosis.setModelVersion(mv);
        diagnosis.setSeverity(severity);
        diagnosis.setUncertain(uncertain);
        diagnosis.setPrimaryResult(true);
        diagnosis.setMessage(message);

        if (aiResult.get("confidence") instanceof Number confNum) {
            diagnosis.setConfidence(confNum.doubleValue());
        }
        Object diseaseObj = aiResult.get("disease");
        if (diseaseObj != null && !String.valueOf(diseaseObj).isBlank() && !"null".equals(String.valueOf(diseaseObj))) {
            String predictedName = String.valueOf(diseaseObj);
            diagnosis.setPredictedLabel(predictedName);
            if (crop != null) {
                diseaseRepo.findByCropIdAndNameIgnoreCase(crop.getId(), predictedName)
                        .ifPresent(diagnosis::setDisease);
            }
        }
        diagnosisRepo.save(diagnosis);

        return ResponseEntity.status(HttpStatus.CREATED).body(mapper.toScanDto(scan));
    }

    @GetMapping("/scans/history")
    public List<ScanDto> history(Authentication auth) {
        User user = requireUser(auth);
        return scanRepo.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(mapper::toScanDto)
                .toList();
    }

    @GetMapping("/scans/{id}")
    public ScanDto getScan(Authentication auth, @PathVariable Long id) {
        User user = requireUser(auth);
        Scan scan = scanRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Scan not found."));
        if (!scan.getUser().getId().equals(user.getId()) && user.getRole() != Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied.");
        }
        return mapper.toScanDto(scan);
    }

    @GetMapping("/diagnoses/{id}")
    public DiagnosisDto getDiagnosis(@PathVariable Long id) {
        Diagnosis d = diagnosisRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Diagnosis not found."));
        return mapper.toDiagnosisDto(d);
    }

    @GetMapping("/diagnoses/{id}/treatments")
    public List<TreatmentDto> getDiagnosisTreatments(@PathVariable Long id) {
        Diagnosis d = diagnosisRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Diagnosis not found."));
        return mapper.toDiagnosisDto(d).treatments();
    }

    @PostMapping("/diagnoses/{id}/feedback")
    public ResponseEntity<Map<String, Object>> submitFeedback(
            Authentication auth,
            @PathVariable Long id,
            @RequestBody FeedbackRequest req
    ) {
        User user = requireUser(auth);
        Diagnosis d = diagnosisRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Diagnosis not found."));
        ScanFeedback fb = new ScanFeedback();
        fb.setDiagnosis(d);
        fb.setUser(user);
        fb.setHelpful(req.helpful());
        fb.setComment(req.comment());
        feedbackRepo.save(fb);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("saved", true, "id", fb.getId()));
    }

    @PostMapping("/followups")
    public ResponseEntity<FollowUpDto> addFollowUp(
            Authentication auth,
            @RequestParam("scanId") Long scanId,
            @RequestParam("observations") String observations,
            @RequestParam(value = "selfReportedStatus", required = false) String status,
            @RequestParam(value = "image", required = false) MultipartFile image
    ) {
        User user = requireUser(auth);
        Scan scan = scanRepo.findById(scanId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Scan not found."));
        if (!scan.getUser().getId().equals(user.getId()) && user.getRole() != Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied.");
        }
        FollowUp fu = new FollowUp();
        fu.setScan(scan);
        fu.setObservations(observations);
        fu.setSelfReportedStatus(status != null && !status.isBlank() ? status : "Observing");
        if (image != null && !image.isEmpty()) {
            fu.setImageFilename(storageService.storeImage(image));
        }
        fu = followUpRepo.save(fu);
        return ResponseEntity.status(HttpStatus.CREATED).body(mapper.toFollowUpDto(fu));
    }

    @GetMapping("/scans/{id}/followups")
    public List<FollowUpDto> listFollowUps(Authentication auth, @PathVariable Long id) {
        User user = requireUser(auth);
        Scan scan = scanRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Scan not found."));
        if (!scan.getUser().getId().equals(user.getId()) && user.getRole() != Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied.");
        }
        return followUpRepo.findByScanIdOrderByCreatedAtDesc(id).stream()
                .map(mapper::toFollowUpDto)
                .toList();
    }

    private User requireUser(Authentication auth) {
        if (auth == null || auth.getName() == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Authentication required.");
        }
        return userRepo.findByEmailIgnoreCase(auth.getName())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found."));
    }
}
