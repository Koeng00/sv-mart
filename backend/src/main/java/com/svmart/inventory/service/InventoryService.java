package com.svmart.inventory.service;

import com.svmart.auth.entity.User;
import com.svmart.auth.repository.UserRepository;
import com.svmart.auth.security.AuthenticatedUser;
import com.svmart.catalog.dto.ProductDtos.ProductResponse;
import com.svmart.catalog.entity.Product;
import com.svmart.catalog.repository.ProductRepository;
import com.svmart.catalog.service.ProductService;
import com.svmart.common.api.PageResponse;
import com.svmart.common.exception.BusinessException;
import com.svmart.inventory.dto.InventoryDtos.*;
import com.svmart.inventory.entity.StockLog;
import com.svmart.inventory.entity.StockLogType;
import com.svmart.inventory.entity.Supplier;
import com.svmart.inventory.repository.StockLogRepository;
import com.svmart.inventory.repository.SupplierRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class InventoryService {

    private final ProductRepository productRepository;
    private final SupplierRepository supplierRepository;
    private final StockLogRepository stockLogRepository;
    private final UserRepository userRepository;
    private final ProductService productService;

    public InventoryService(
            ProductRepository productRepository,
            SupplierRepository supplierRepository,
            StockLogRepository stockLogRepository,
            UserRepository userRepository,
            ProductService productService
    ) {
        this.productRepository = productRepository;
        this.supplierRepository = supplierRepository;
        this.stockLogRepository = stockLogRepository;
        this.userRepository = userRepository;
        this.productService = productService;
    }

    @Transactional
    public StockLogResponse restock(RestockRequest req, AuthenticatedUser actor) {
        Product product = lockProduct(req.productId());
        Supplier supplier = null;
        if (req.supplierId() != null) {
            supplier = supplierRepository.findByPublicId(req.supplierId())
                    .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "SUPPLIER_NOT_FOUND", "Supplier not found"));
        }

        product.setStockQty(product.getStockQty() + req.quantity());
        productRepository.save(product);

        User user = userRepository.getReferenceById(actor.userId());
        StockLog saved = writeLog(product, supplier, user, req.quantity(), StockLogType.RESTOCK, req.note());
        return toResponse(saved, user.getPublicId(), user.getUsername());
    }

    @Transactional
    public StockLogResponse adjust(AdjustStockRequest req, AuthenticatedUser actor) {
        if (req.changeQty() == 0) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_QUANTITY", "Adjustment quantity cannot be zero");
        }

        Product product = lockProduct(req.productId());
        int updatedQty = product.getStockQty() + req.changeQty();
        if (updatedQty < 0) {
            throw new BusinessException(
                    HttpStatus.CONFLICT,
                    "INSUFFICIENT_STOCK",
                    "Adjustment would result in negative stock for product: " + product.getName()
            );
        }

        product.setStockQty(updatedQty);
        productRepository.save(product);

        User user = userRepository.getReferenceById(actor.userId());
        StockLog saved = writeLog(product, null, user, req.changeQty(), StockLogType.ADJUSTMENT, req.note());
        return toResponse(saved, user.getPublicId(), user.getUsername());
    }

    @Transactional
    public StockLogResponse recordReturn(ReturnStockRequest req, AuthenticatedUser actor) {
        Product product = lockProduct(req.productId());
        product.setStockQty(product.getStockQty() + req.quantity());
        productRepository.save(product);

        User user = userRepository.getReferenceById(actor.userId());
        StockLog saved = writeLog(product, null, user, req.quantity(), StockLogType.RETURN, req.note());
        return toResponse(saved, user.getPublicId(), user.getUsername());
    }

    @Transactional(readOnly = true)
    public PageResponse<StockLogResponse> listStockLogs(
            UUID productId,
            StockLogType type,
            Instant from,
            Instant to,
            Pageable pageable
    ) {
        Page<StockLog> page = stockLogRepository.searchStockLogs(productId, type, from, to, pageable);
        return PageResponse.from(page, sl -> toResponse(sl, sl.getCreatedBy().getPublicId(), sl.getCreatedBy().getUsername()));
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> listLowStockProducts() {
        return productRepository.findLowStockProducts().stream()
                .map(productService::toResponse)
                .toList();
    }

    private Product lockProduct(UUID publicId) {
        return productRepository.findByPublicIdForUpdate(publicId)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "PRODUCT_NOT_FOUND", "Product not found"));
    }

    private StockLog writeLog(Product product, Supplier supplier, User createdBy, int changeQty, StockLogType type, String note) {
        StockLog log = new StockLog();
        log.setProduct(product);
        log.setSupplier(supplier);
        log.setCreatedBy(createdBy);
        log.setChangeQty(changeQty);
        log.setType(type);
        log.setNote(note != null && note.length() > 255 ? note.substring(0, 255) : note);
        return stockLogRepository.save(log);
    }

    private StockLogResponse toResponse(StockLog sl, UUID createdById, String createdByUsername) {
        return new StockLogResponse(
                sl.getPublicId(),
                sl.getProduct().getPublicId(),
                sl.getProduct().getSku(),
                sl.getProduct().getName(),
                sl.getSupplier() != null ? sl.getSupplier().getPublicId() : null,
                sl.getSupplier() != null ? sl.getSupplier().getName() : null,
                createdById,
                createdByUsername,
                sl.getChangeQty(),
                sl.getType(),
                sl.getNote(),
                sl.getCreatedAt()
        );
    }
}
