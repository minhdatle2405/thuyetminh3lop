package com.example.video_narration.service;

import java.util.List;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.video_narration.dto.VoiceProfileRequest;
import com.example.video_narration.dto.VoiceProfileResponse;
import com.example.video_narration.entity.VoiceProfile;
import com.example.video_narration.exception.ResourceConflictException;
import com.example.video_narration.exception.ResourceNotFoundException;
import com.example.video_narration.repository.VoiceProfileRepository;

@Service
public class VoiceProfileService {

    private final VoiceProfileRepository voiceProfileRepository;

    public VoiceProfileService(VoiceProfileRepository voiceProfileRepository) {
        this.voiceProfileRepository = voiceProfileRepository;
    }

    @Transactional
    public VoiceProfileResponse create(VoiceProfileRequest request) {
        VoiceProfile entity = new VoiceProfile();
        applyRequest(entity, request);
        try {
            VoiceProfile saved = voiceProfileRepository.save(entity);
            return toResponse(saved);
        } catch (DataIntegrityViolationException ex) {
            throw new ResourceConflictException("VoiceProfile with provider credentials already exists", ex);
        }
    }

    @Transactional(readOnly = true)
    public List<VoiceProfileResponse> findAll() {
        return voiceProfileRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public VoiceProfileResponse findById(Long id) {
        return toResponse(getById(id));
    }

    @Transactional
    public VoiceProfileResponse update(Long id, VoiceProfileRequest request) {
        VoiceProfile entity = getById(id);
        applyRequest(entity, request);
        VoiceProfile saved = voiceProfileRepository.save(entity);
        return toResponse(saved);
    }

    @Transactional
    public void delete(Long id) {
        VoiceProfile entity = getById(id);
        try {
            voiceProfileRepository.delete(entity);
            voiceProfileRepository.flush();
        } catch (DataIntegrityViolationException ex) {
            throw new ResourceConflictException(
                    "VoiceProfile is in use and cannot be deleted: " + id, ex);
        }
    }

    public VoiceProfile getById(Long id) {
        return voiceProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("VoiceProfile not found: " + id));
    }

    private void applyRequest(VoiceProfile entity, VoiceProfileRequest request) {
        entity.setVoiceName(request.getVoiceName());
        entity.setLanguageCode(request.getLanguageCode());
        entity.setProviderName(request.getProviderName());
        entity.setProviderVoiceId(request.getProviderVoiceId());
        if (request.getIsActive() != null) {
            entity.setIsActive(request.getIsActive());
        }
    }

    private VoiceProfileResponse toResponse(VoiceProfile entity) {
        VoiceProfileResponse response = new VoiceProfileResponse();
        response.setVoiceId(entity.getVoiceId());
        response.setVoiceName(entity.getVoiceName());
        response.setLanguageCode(entity.getLanguageCode());
        response.setProviderName(entity.getProviderName());
        response.setProviderVoiceId(entity.getProviderVoiceId());
        response.setIsActive(entity.getIsActive());
        return response;
    }
}
