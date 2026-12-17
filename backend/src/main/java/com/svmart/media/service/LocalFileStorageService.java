package com.svmart.media.service;

import com.svmart.common.exception.BusinessException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.util.UUID;

@Service
@ConditionalOnProperty(name = "app.storage.provider", havingValue = "LOCAL", matchIfMissing = true)
public class LocalFileStorageService implements FileStorageService {

    private final Path rootDir;

    public LocalFileStorageService(@Value("${app.storage.local-path:../data/uploads}") String localPath) {
        this.rootDir = Path.of(localPath).toAbsolutePath().normalize();
    }

    @Override
    public String providerName() {
        return "LOCAL";
    }

    @Override
    public String store(MultipartFile file, String folder) {
        String safeFolder = folder.replaceAll("[^a-zA-Z0-9_-]", "");
        String ext = extractExtension(file.getOriginalFilename());
        LocalDate today = LocalDate.now();
        String storageKey = "%s/%d/%02d/%s%s".formatted(
                safeFolder, today.getYear(), today.getMonthValue(), UUID.randomUUID(), ext);

        Path target = rootDir.resolve(storageKey).normalize();
        if (!target.startsWith(rootDir)) {
            throw new BusinessException("INVALID_FILE_PATH", "Invalid storage path", HttpStatus.BAD_REQUEST);
        }

        try {
            Files.createDirectories(target.getParent());
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            return storageKey;
        } catch (IOException e) {
            throw new BusinessException("FILE_STORAGE_ERROR", "Failed to store uploaded file", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Override
    public Resource load(String storageKey) {
        try {
            Path file = rootDir.resolve(storageKey).normalize();
            if (!file.startsWith(rootDir) || !Files.exists(file)) {
                throw new BusinessException("FILE_NOT_FOUND", "File not found", HttpStatus.NOT_FOUND);
            }
            return new UrlResource(file.toUri());
        } catch (MalformedURLException e) {
            throw new BusinessException("FILE_NOT_FOUND", "File not found", HttpStatus.NOT_FOUND);
        }
    }

    @Override
    public void delete(String storageKey) {
        try {
            Path file = rootDir.resolve(storageKey).normalize();
            if (file.startsWith(rootDir)) {
                Files.deleteIfExists(file);
            }
        } catch (IOException ignored) {
        }
    }

    private String extractExtension(String filename) {
        if (filename == null || !filename.contains(".")) return "";
        String ext = filename.substring(filename.lastIndexOf('.')).toLowerCase();
        return ext.matches("\\.[a-z0-9]{1,8}") ? ext : "";
    }
}
