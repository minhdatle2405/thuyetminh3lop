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

import com.example.video_narration.dto.VideoSourceRequest;
import com.example.video_narration.dto.VideoSourceResponse;
import com.example.video_narration.service.VideoSourceService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/videos")
public class VideoSourceController {

    private final VideoSourceService videoSourceService;

    public VideoSourceController(VideoSourceService videoSourceService) {
        this.videoSourceService = videoSourceService;
    }

    @PostMapping
    public ResponseEntity<VideoSourceResponse> create(
            @Valid @RequestBody VideoSourceRequest request) {
        VideoSourceResponse created = videoSourceService.create(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(created.getVideoId())
                .toUri();
        return ResponseEntity.created(location).body(created);
    }

    @GetMapping
    public List<VideoSourceResponse> findAll() {
        return videoSourceService.findAll();
    }

    @GetMapping("/{id}")
    public VideoSourceResponse findById(@PathVariable Long id) {
        return videoSourceService.findById(id);
    }

    @PutMapping("/{id}")
    public VideoSourceResponse update(
            @PathVariable Long id,
            @Valid @RequestBody VideoSourceRequest request) {
        return videoSourceService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        videoSourceService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
