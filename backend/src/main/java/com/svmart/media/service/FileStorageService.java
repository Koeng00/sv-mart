package com.svmart.media.service;

import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

public interface FileStorageService {
    String providerName();
    String store(MultipartFile file, String folder);
    Resource load(String storageKey);
    void delete(String storageKey);
}
