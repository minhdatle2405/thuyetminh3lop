package com.example.video_narration.dto;

import com.example.video_narration.entity.VideoSource.SourceType;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public class VideoSourceRequest {

    @NotNull(message = "sourceType is required")
    private SourceType sourceType;

    @NotBlank(message = "originalName is required")
    @Size(max = 255, message = "originalName must not exceed 255 characters")
    private String originalName;

    @Size(max = 2048, message = "sourceUrl must not exceed 2048 characters")
    private String sourceUrl;

    @Size(max = 1000, message = "sourceFilePath must not exceed 1000 characters")
    private String sourceFilePath;

    @PositiveOrZero(message = "durationSeconds must be greater than or equal to 0")
    private Integer durationSeconds;

    public VideoSourceRequest() {}

    public SourceType getSourceType() {
        return sourceType;
    }

    public void setSourceType(SourceType sourceType) {
        this.sourceType = sourceType;
    }

    public String getOriginalName() {
        return originalName;
    }

    public void setOriginalName(String originalName) {
        this.originalName = originalName;
    }

    public String getSourceUrl() {
        return sourceUrl;
    }

    public void setSourceUrl(String sourceUrl) {
        this.sourceUrl = sourceUrl;
    }

    public String getSourceFilePath() {
        return sourceFilePath;
    }

    public void setSourceFilePath(String sourceFilePath) {
        this.sourceFilePath = sourceFilePath;
    }

    public Integer getDurationSeconds() {
        return durationSeconds;
    }

    public void setDurationSeconds(Integer durationSeconds) {
        this.durationSeconds = durationSeconds;
    }
}
