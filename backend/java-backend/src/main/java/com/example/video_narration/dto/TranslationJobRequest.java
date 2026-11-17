package com.example.video_narration.dto;

import com.example.video_narration.entity.TranslationJob.JobStatus;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class TranslationJobRequest {

    @NotNull(message = "videoId is required")
    private Long videoId;

    @NotNull(message = "configId is required")
    private Long configId;

    private JobStatus status = JobStatus.PENDING;

    @Min(value = 0, message = "progressPercent must be between 0 and 100")
    @Max(value = 100, message = "progressPercent must be between 0 and 100")
    private Short progressPercent = 0;

    private String errorMessage;

    public TranslationJobRequest() {}

    public Long getVideoId() {
        return videoId;
    }

    public void setVideoId(Long videoId) {
        this.videoId = videoId;
    }

    public Long getConfigId() {
        return configId;
    }

    public void setConfigId(Long configId) {
        this.configId = configId;
    }

    public JobStatus getStatus() {
        return status;
    }

    public void setStatus(JobStatus status) {
        this.status = status;
    }

    public Short getProgressPercent() {
        return progressPercent;
    }

    public void setProgressPercent(Short progressPercent) {
        this.progressPercent = progressPercent;
    }

    public String getErrorMessage() {
        return errorMessage;
    }

    public void setErrorMessage(String errorMessage) {
        this.errorMessage = errorMessage;
    }
}
