package com.krishivision.controller;

import com.krishivision.dto.AgriDtos.*;
import com.krishivision.entity.Crop;
import com.krishivision.entity.Disease;
import com.krishivision.exception.ApiException;
import com.krishivision.repository.CropRepository;
import com.krishivision.repository.DiseaseRepository;
import com.krishivision.repository.TreatmentRepository;
import com.krishivision.service.DtoMapper;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CropController {

    private final CropRepository cropRepo;
    private final DiseaseRepository diseaseRepo;
    private final TreatmentRepository treatmentRepo;
    private final DtoMapper mapper;

    public CropController(
            CropRepository cropRepo,
            DiseaseRepository diseaseRepo,
            TreatmentRepository treatmentRepo,
            DtoMapper mapper
    ) {
        this.cropRepo = cropRepo;
        this.diseaseRepo = diseaseRepo;
        this.treatmentRepo = treatmentRepo;
        this.mapper = mapper;
    }

    @GetMapping("/crops")
    public List<CropDto> listCrops() {
        return cropRepo.findAll().stream().map(mapper::toCropDto).toList();
    }

    @GetMapping("/crops/{id}")
    public CropDto getCrop(@PathVariable Long id) {
        Crop crop = cropRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Crop not found."));
        return mapper.toCropDto(crop);
    }

    @GetMapping("/crops/{id}/diseases")
    public List<DiseaseDto> listDiseasesByCrop(@PathVariable Long id) {
        if (!cropRepo.existsById(id)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Crop not found.");
        }
        return diseaseRepo.findByCropIdOrderByNameAsc(id).stream().map(mapper::toDiseaseDto).toList();
    }

    @GetMapping("/diseases")
    public List<DiseaseDto> listAllDiseases(@RequestParam(required = false) String q) {
        List<Disease> list = diseaseRepo.findAll();
        if (q != null && !q.isBlank()) {
            String query = q.toLowerCase();
            list = list.stream().filter(d ->
                    (d.getName() != null && d.getName().toLowerCase().contains(query))
                    || (d.getLocalNameMl() != null && d.getLocalNameMl().toLowerCase().contains(query))
                    || (d.getSymptoms() != null && d.getSymptoms().toLowerCase().contains(query))
                    || (d.getCrop().getName().toLowerCase().contains(query))
                    || (d.getCategory() != null && d.getCategory().toLowerCase().contains(query))
            ).toList();
        }
        return list.stream().map(mapper::toDiseaseDto).toList();
    }

    @GetMapping("/diseases/{id}")
    public DiseaseDto getDisease(@PathVariable Long id) {
        Disease d = diseaseRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Disease not found."));
        return mapper.toDiseaseDto(d);
    }

    @GetMapping("/diseases/{id}/treatments")
    public List<TreatmentDto> getDiseaseTreatments(@PathVariable Long id) {
        if (!diseaseRepo.existsById(id)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Disease not found.");
        }
        return treatmentRepo.findByDiseaseIdOrderByIdAsc(id).stream().map(mapper::toTreatmentDto).toList();
    }
}
