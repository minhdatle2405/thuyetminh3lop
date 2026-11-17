package com.example.video_narration.service;

import java.util.List;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.video_narration.dto.VideoSourceRequest;
import com.example.video_narration.dto.VideoSourceResponse;
import com.example.video_narration.entity.VideoSource;
import com.example.video_narration.exception.ResourceConflictException;
import com.example.video_narration.exception.ResourceNotFoundException;
import com.example.video_narration.repository.VideoSourceRepository;

@Service
public class VideoSourceService {

    private final VideoSourceRepository videoSourceRepository;

    public VideoSourceService(VideoSourceRepository videoSourceRepository) {
        this.videoSourceRepository = videoSourceRepository;
    }

    @Transactional
    public VideoSourceResponse create(VideoSourceRequest request) {
        VideoSource entity = new VideoSource();
        applyRequest(entity, request);
        VideoSource saved = videoSourceRepository.save(entity);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<VideoSourceResponse> findAll() {
        return videoSourceRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public VideoSourceResponse findById(Long id) {
        return toResponse(getById(id));
    }

    @Transactional
    public VideoSourceResponse update(Long id, VideoSourceRequest request) {
        VideoSource entity = getById(id);
        applyRequest(entity, request);
        VideoSource saved = videoSourceRepository.save(entity);
        return toResponse(saved);
    }

    @Transactional
    public void delete(Long id) {
        VideoSource entity = getById(id);
        try {
            videoSourceRepository.delete(entity);
            videoSourceRepository.flush();
        } catch (DataIntegrityViolationException ex) {
            throw new ResourceConflictException(
                    "VideoSource is in use and cannot be deleted: " + id, ex);
        }
    }

    public VideoSource getById(Long id) {
        return videoSourceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("VideoSource not found: " + id));
    }

    private void applyRequest(VideoSource entity, VideoSourceRequest request) {
        entity.setSourceType(request.getSourceType());
        entity.setOriginalName(request.getOriginalName());
        entity.setSourceUrl(request.getSourceUrl());
        entity.setSourceFilePath(request.getSourceFilePath());
        entity.setDurationSeconds(request.getDurationSeconds());
    }

    private VideoSourceResponse toResponse(VideoSource entity) {
        VideoSourceResponse response = new VideoSourceResponse();
        response.setVideoId(entity.getVideoId());
        response.setSourceType(entity.getSourceType());
        response.setOriginalName(entity.getOriginalName());
        response.setSourceUrl(entity.getSourceUrl());
        response.setSourceFilePath(entity.getSourceFilePath());
        response.setDurationSeconds(entity.getDurationSeconds());
        response.setCreatedAt(entity.getCreatedAt());
        return response;
    }
}
