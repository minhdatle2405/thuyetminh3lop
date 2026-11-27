package com.example.video_narration.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.video_narration.dto.TranslationJobRequest;
import com.example.video_narration.dto.TranslationJobResponse;
import com.example.video_narration.entity.ProcessingConfig;
import com.example.video_narration.entity.TranslationJob;
import com.example.video_narration.entity.TranslationJob.JobStatus;
import com.example.video_narration.entity.VideoSource;
import com.example.video_narration.exception.ResourceConflictException;
import com.example.video_narration.exception.ResourceNotFoundException;
import com.example.video_narration.repository.ProcessingConfigRepository;
import com.example.video_narration.repository.TranslationJobRepository;
import com.example.video_narration.repository.VideoSourceRepository;

@Service
public class TranslationJobService {

    private final TranslationJobRepository translationJobRepository;
    private final VideoSourceRepository videoSourceRepository;
    private final ProcessingConfigRepository processingConfigRepository;

    public TranslationJobService(
            TranslationJobRepository translationJobRepository,
            VideoSourceRepository videoSourceRepository,
            ProcessingConfigRepository processingConfigRepository) {
        this.translationJobRepository = translationJobRepository;
        this.videoSourceRepository = videoSourceRepository;
        this.processingConfigRepository = processingConfigRepository;
    }

    @Transactional
    public TranslationJobResponse create(TranslationJobRequest request) {
        VideoSource video = videoSourceRepository.findById(request.getVideoId())
                .orElseThrow(() -> new ResourceNotFoundException("VideoSource not found: " + request.getVideoId()));
        ProcessingConfig config = processingConfigRepository.findById(request.getConfigId())
                .orElseThrow(() -> new ResourceNotFoundException("ProcessingConfig not found: " + request.getConfigId()));

        TranslationJob job = new TranslationJob();
        job.setVideoSource(video);
        job.setProcessingConfig(config);
        job.setStatus(request.getStatus() != null ? request.getStatus() : JobStatus.PENDING);
        job.setProgressPercent(request.getProgressPercent() != null ? request.getProgressPercent() : 0);
        job.setErrorMessage(request.getErrorMessage());

        TranslationJob saved = translationJobRepository.save(job);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<TranslationJobResponse> findAll() {
        return translationJobRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public TranslationJobResponse findById(Long id) {
        return toResponse(getById(id));
    }

    @Transactional
    public TranslationJobResponse updateStatus(Long id, JobStatus status, Short progressPercent, String errorMessage) {
        TranslationJob job = getById(id);
        job.setStatus(status);

        if (progressPercent != null) {
            job.setProgressPercent(progressPercent);
        }

        if (errorMessage != null) {
            job.setErrorMessage(errorMessage);
        }

        if (status == JobStatus.PROCESSING && job.getStartedAt() == null) {
            job.setStartedAt(LocalDateTime.now());
        } else if (status == JobStatus.COMPLETED || status == JobStatus.FAILED || status == JobStatus.CANCELLED) {
            job.setCompletedAt(LocalDateTime.now());
        }

        TranslationJob saved = translationJobRepository.save(job);
        return toResponse(saved);
    }

    @Transactional
    public void delete(Long id) {
        TranslationJob entity = getById(id);
        try {
            translationJobRepository.delete(entity);
            translationJobRepository.flush();
        } catch (DataIntegrityViolationException ex) {
            throw new ResourceConflictException("TranslationJob is in use and cannot be deleted: " + id, ex);
        }
    }

    public TranslationJob getById(Long id) {
        return translationJobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("TranslationJob not found: " + id));
    }

    private TranslationJobResponse toResponse(TranslationJob entity) {
        TranslationJobResponse response = new TranslationJobResponse();
        response.setJobId(entity.getJobId());
        if (entity.getVideoSource() != null) {
            response.setVideoId(entity.getVideoSource().getVideoId());
            response.setVideoName(entity.getVideoSource().getOriginalName());
        }
        if (entity.getProcessingConfig() != null) {
            response.setConfigId(entity.getProcessingConfig().getConfigId());
            response.setConfigName(entity.getProcessingConfig().getConfigName());
        }
        response.setStatus(entity.getStatus());
        response.setProgressPercent(entity.getProgressPercent());
        response.setErrorMessage(entity.getErrorMessage());
        response.setCreatedAt(entity.getCreatedAt());
        response.setStartedAt(entity.getStartedAt());
        response.setCompletedAt(entity.getCompletedAt());
        return response;
    }
}
