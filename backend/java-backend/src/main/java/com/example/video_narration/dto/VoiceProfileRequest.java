package com.example.video_narration.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class VoiceProfileRequest {

    @NotBlank(message = "voiceName is required")
    @Size(max = 100, message = "voiceName must not exceed 100 characters")
    private String voiceName;

    @NotBlank(message = "languageCode is required")
    @Size(max = 20, message = "languageCode must not exceed 20 characters")
    private String languageCode;

    @NotBlank(message = "providerName is required")
    @Size(max = 100, message = "providerName must not exceed 100 characters")
    private String providerName;

    @Size(max = 255, message = "providerVoiceId must not exceed 255 characters")
    private String providerVoiceId;

    private Boolean isActive = true;

    public VoiceProfileRequest() {}

    public String getVoiceName() {
        return voiceName;
    }

    public void setVoiceName(String voiceName) {
        this.voiceName = voiceName;
    }

    public String getLanguageCode() {
        return languageCode;
    }

    public void setLanguageCode(String languageCode) {
        this.languageCode = languageCode;
    }

    public String getProviderName() {
        return providerName;
    }

    public void setProviderName(String providerName) {
        this.providerName = providerName;
    }

    public String getProviderVoiceId() {
        return providerVoiceId;
    }

    public void setProviderVoiceId(String providerVoiceId) {
        this.providerVoiceId = providerVoiceId;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }
}
