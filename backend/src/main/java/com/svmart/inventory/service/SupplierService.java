package com.svmart.inventory.service;

import com.svmart.common.api.PageResponse;
import com.svmart.common.exception.BusinessException;
import com.svmart.inventory.dto.SupplierDtos.*;
import com.svmart.inventory.entity.Supplier;
import com.svmart.inventory.repository.SupplierRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.UUID;

@Service
public class SupplierService {

    private final SupplierRepository supplierRepository;

    public SupplierService(SupplierRepository supplierRepository) {
        this.supplierRepository = supplierRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<SupplierResponse> listSuppliers(Boolean active, String search, Pageable pageable) {
        String searchPattern = (search == null || search.isBlank())
                ? null
                : "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
        Page<Supplier> page = supplierRepository.searchSuppliers(active, searchPattern, pageable);
        return PageResponse.from(page, this::toResponse);
    }

    @Transactional(readOnly = true)
    public SupplierResponse getSupplier(UUID publicId) {
        return toResponse(findByPublicId(publicId));
    }

    @Transactional
    public SupplierResponse createSupplier(CreateSupplierRequest req) {
        Supplier supplier = new Supplier();
        supplier.setName(req.name().trim());
        supplier.setContactPhone(normalizeBlank(req.contactPhone()));
        supplier.setEmail(normalizeBlank(req.email()));
        supplier.setActive(true);
        return toResponse(supplierRepository.save(supplier));
    }

    @Transactional
    public SupplierResponse updateSupplier(UUID publicId, UpdateSupplierRequest req) {
        Supplier supplier = findByPublicId(publicId);

        if (req.name() != null) {
            String name = req.name().trim();
            if (name.isEmpty()) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_NAME", "Supplier name cannot be blank");
            }
            supplier.setName(name);
        }
        if (req.contactPhone() != null) {
            supplier.setContactPhone(normalizeBlank(req.contactPhone()));
        }
        if (req.email() != null) {
            supplier.setEmail(normalizeBlank(req.email()));
        }
        if (req.active() != null) {
            supplier.setActive(req.active());
        }
        return toResponse(supplierRepository.save(supplier));
    }

    @Transactional
    public void deactivateSupplier(UUID publicId) {
        Supplier supplier = findByPublicId(publicId);
        supplier.setActive(false);
        supplierRepository.save(supplier);
    }

    private Supplier findByPublicId(UUID publicId) {
        return supplierRepository.findByPublicId(publicId)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "SUPPLIER_NOT_FOUND", "Supplier not found"));
    }

    private String normalizeBlank(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private SupplierResponse toResponse(Supplier s) {
        return new SupplierResponse(
                s.getPublicId(),
                s.getName(),
                s.getContactPhone(),
                s.getEmail(),
                s.isActive(),
                s.getCreatedAt(),
                s.getUpdatedAt()
        );
    }
}
