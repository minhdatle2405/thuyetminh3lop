package com.example.video_narration.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import com.example.video_narration.dto.VoiceProfileRequest;
import com.example.video_narration.dto.VoiceProfileResponse;
import com.example.video_narration.service.VoiceProfileService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/voices")
public class VoiceProfileController {

    private final VoiceProfileService voiceProfileService;

    public VoiceProfileController(VoiceProfileService voiceProfileService) {
        this.voiceProfileService = voiceProfileService;
    }

    @PostMapping
    public ResponseEntity<VoiceProfileResponse> create(
            @Valid @RequestBody VoiceProfileRequest request) {
        VoiceProfileResponse created = voiceProfileService.create(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(created.getVoiceId())
                .toUri();
        return ResponseEntity.created(location).body(created);
    }

    @GetMapping
    public List<VoiceProfileResponse> findAll() {
        return voiceProfileService.findAll();
    }

    @GetMapping("/{id}")
    public VoiceProfileResponse findById(@PathVariable Long id) {
        return voiceProfileService.findById(id);
    }

    @PutMapping("/{id}")
    public VoiceProfileResponse update(
            @PathVariable Long id,
            @Valid @RequestBody VoiceProfileRequest request) {
        return voiceProfileService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        voiceProfileService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
