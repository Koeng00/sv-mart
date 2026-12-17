package com.svmart.media.controller;

import com.svmart.common.api.ApiResponse;
import com.svmart.common.exception.BusinessException;
import com.svmart.media.dto.FileAssetResponse;
import com.svmart.media.entity.FileAsset;
import com.svmart.media.repository.FileAssetRepository;
import com.svmart.media.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/files")
@RequiredArgsConstructor
public class MediaController {

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg", "image/png", "image/webp", "application/pdf"
    );

    private final FileStorageService storageService;
    private final FileAssetRepository fileAssetRepository;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<FileAssetResponse>> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folder", defaultValue = "general") String folder) {

        if (file.isEmpty()) {
            throw new BusinessException("EMPTY_FILE", "Uploaded file is empty", HttpStatus.BAD_REQUEST);
        }
        String contentType = file.getContentType() != null ? file.getContentType() : "application/octet-stream";
        if (!ALLOWED_TYPES.contains(contentType)) {
            throw new BusinessException("UNSUPPORTED_FILE_TYPE",
                    "Only JPEG, PNG, WebP, and PDF files are allowed", HttpStatus.BAD_REQUEST);
        }

        String storageKey = storageService.store(file, folder);

        var asset = new FileAsset();
        asset.setStorageProvider(storageService.providerName());
        asset.setStorageKey(storageKey);
        asset.setOriginalFilename(file.getOriginalFilename() != null ? file.getOriginalFilename() : "upload");
        asset.setMimeType(contentType);
        asset.setFileSizeBytes(file.getSize());
        asset = fileAssetRepository.save(asset);

        var response = new FileAssetResponse(
                asset.getPublicId(),
                asset.getOriginalFilename(),
                asset.getMimeType(),
                asset.getFileSizeBytes(),
                "/api/v1/files/" + asset.getPublicId() + "/content",
                asset.getCreatedAt()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(response));
    }

    @GetMapping("/{publicId}/content")
    public ResponseEntity<Resource> download(@PathVariable UUID publicId) {
        FileAsset asset = fileAssetRepository.findByPublicId(publicId)
                .orElseThrow(() -> new BusinessException("FILE_NOT_FOUND", "File not found", HttpStatus.NOT_FOUND));

        Resource resource = storageService.load(asset.getStorageKey());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(asset.getMimeType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + asset.getOriginalFilename() + "\"")
                .body(resource);
    }
}
