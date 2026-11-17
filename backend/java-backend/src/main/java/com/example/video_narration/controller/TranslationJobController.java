package com.example.video_narration.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import com.example.video_narration.dto.TranslationJobRequest;
import com.example.video_narration.dto.TranslationJobResponse;
import com.example.video_narration.entity.TranslationJob.JobStatus;
import com.example.video_narration.service.TranslationJobService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/jobs")
public class TranslationJobController {

    private final TranslationJobService translationJobService;

    public TranslationJobController(TranslationJobService translationJobService) {
        this.translationJobService = translationJobService;
    }

    @PostMapping
    public ResponseEntity<TranslationJobResponse> create(
            @Valid @RequestBody TranslationJobRequest request) {
        TranslationJobResponse created = translationJobService.create(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(created.getJobId())
                .toUri();
        return ResponseEntity.created(location).body(created);
    }

    @GetMapping
    public List<TranslationJobResponse> findAll() {
        return translationJobService.findAll();
    }

    @GetMapping("/{id}")
    public TranslationJobResponse findById(@PathVariable Long id) {
        return translationJobService.findById(id);
    }

    @PatchMapping("/{id}/status")
    public TranslationJobResponse updateStatus(
            @PathVariable Long id,
            @RequestParam JobStatus status,
            @RequestParam(required = false) Short progressPercent,
            @RequestParam(required = false) String errorMessage) {
        return translationJobService.updateStatus(id, status, progressPercent, errorMessage);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        translationJobService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
