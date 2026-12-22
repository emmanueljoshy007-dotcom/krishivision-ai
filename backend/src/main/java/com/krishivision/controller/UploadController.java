package com.krishivision.controller;

import com.krishivision.service.StorageService;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/uploads")
public class UploadController {

    private final StorageService storageService;

    public UploadController(StorageService storageService) {
        this.storageService = storageService;
    }

    @GetMapping("/{filename}")
    public ResponseEntity<Resource> serveImage(@PathVariable String filename) {
        Resource resource = storageService.loadAsResource(filename);
        MediaType type = MediaType.IMAGE_JPEG;
        if (filename.toLowerCase().endsWith(".png")) type = MediaType.IMAGE_PNG;
        else if (filename.toLowerCase().endsWith(".webp")) type = MediaType.parseMediaType("image/webp");
        return ResponseEntity.ok().contentType(type).body(resource);
    }
}
