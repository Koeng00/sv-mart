package com.svmart.catalog.service;

import com.svmart.auth.entity.User;
import com.svmart.auth.repository.UserRepository;
import com.svmart.auth.security.AuthenticatedUser;
import com.svmart.catalog.dto.ProductDtos.*;
import com.svmart.catalog.entity.Category;
import com.svmart.catalog.entity.Product;
import com.svmart.catalog.repository.CategoryRepository;
import com.svmart.catalog.repository.ProductRepository;
import com.svmart.common.api.PageResponse;
import com.svmart.common.exception.BusinessException;
import com.svmart.common.util.MoneyUtils;
import com.svmart.inventory.entity.StockLog;
import com.svmart.inventory.entity.StockLogType;
import com.svmart.inventory.repository.StockLogRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.UUID;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final StockLogRepository stockLogRepository;
    private final UserRepository userRepository;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            StockLogRepository stockLogRepository,
            UserRepository userRepository
    ) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.stockLogRepository = stockLogRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> listProducts(
            Boolean active,
            UUID categoryId,
            boolean lowStockOnly,
            String search,
            Pageable pageable
    ) {
        Page<Product> page = productRepository.searchProducts(
                active, categoryId, lowStockOnly, toSearchPattern(search), pageable
        );
        return PageResponse.from(page, this::toResponse);
    }

    @Transactional(readOnly = true)
    public PageResponse<PublicProductResponse> listPublicProducts(
            UUID categoryId,
            String search,
            Pageable pageable
    ) {
        Page<Product> page = productRepository.searchProducts(
                true, categoryId, false, toSearchPattern(search), pageable
        );
        return PageResponse.from(page, this::toPublicResponse);
    }

    @Transactional(readOnly = true)
    public ProductResponse getProduct(UUID publicId) {
        return toResponse(findByPublicId(publicId));
    }

    @Transactional(readOnly = true)
    public PublicProductResponse getPublicProduct(UUID publicId) {
        Product product = productRepository.findByPublicIdAndActiveTrue(publicId)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "PRODUCT_NOT_FOUND", "Product not found"));
        return toPublicResponse(product);
    }

    @Transactional(readOnly = true)
    public ProductResponse getProductBySku(String sku) {
        Product product = productRepository.findBySkuIgnoreCase(sku.trim())
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "PRODUCT_NOT_FOUND", "Product not found for SKU"));
        return toResponse(product);
    }

    @Transactional
    public ProductResponse createProduct(CreateProductRequest req, AuthenticatedUser actor) {
        String sku = req.sku().trim();
        String name = req.name().trim();

        if (productRepository.existsBySkuIgnoreCase(sku)) {
            throw new BusinessException(HttpStatus.CONFLICT, "SKU_EXISTS", "Product SKU already exists");
        }

        Category category = categoryRepository.findByPublicId(req.categoryId())
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "CATEGORY_NOT_FOUND", "Category not found"));

        int initialStock = req.initialStock() != null ? req.initialStock() : 0;
        int lowStockThreshold = req.lowStockThreshold() != null ? req.lowStockThreshold() : 5;

        Product product = new Product();
        product.setCategory(category);
        product.setSku(sku);
        product.setName(name);
        product.setUnitPrice(MoneyUtils.scale(req.unitPrice()));
        product.setStockQty(initialStock);
        product.setLowStockThreshold(lowStockThreshold);
        product.setActive(true);

        Product saved = productRepository.save(product);

        if (initialStock > 0) {
            User createdBy = userRepository.getReferenceById(actor.userId());
            StockLog log = new StockLog();
            log.setProduct(saved);
            log.setCreatedBy(createdBy);
            log.setChangeQty(initialStock);
            log.setType(StockLogType.RESTOCK);
            log.setNote("Initial stock on product creation");
            stockLogRepository.save(log);
        }

        return toResponse(saved);
    }

    @Transactional
    public ProductResponse updateProduct(UUID publicId, UpdateProductRequest req) {
        Product product = findByPublicId(publicId);

        if (req.categoryId() != null) {
            Category category = categoryRepository.findByPublicId(req.categoryId())
                    .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "CATEGORY_NOT_FOUND", "Category not found"));
            product.setCategory(category);
        }

        if (req.sku() != null) {
            String sku = req.sku().trim();
            if (sku.isEmpty()) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_SKU", "SKU cannot be blank");
            }
            if (productRepository.existsBySkuIgnoreCaseAndIdNot(sku, product.getId())) {
                throw new BusinessException(HttpStatus.CONFLICT, "SKU_EXISTS", "Product SKU already exists");
            }
            product.setSku(sku);
        }

        if (req.name() != null) {
            String name = req.name().trim();
            if (name.isEmpty()) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_NAME", "Product name cannot be blank");
            }
            product.setName(name);
        }

        if (req.unitPrice() != null) {
            product.setUnitPrice(MoneyUtils.scale(req.unitPrice()));
        }

        if (req.lowStockThreshold() != null) {
            product.setLowStockThreshold(req.lowStockThreshold());
        }

        if (req.active() != null) {
            product.setActive(req.active());
        }

        return toResponse(productRepository.save(product));
    }

    @Transactional
    public void deactivateProduct(UUID publicId) {
        Product product = findByPublicId(publicId);
        product.setActive(false);
        productRepository.save(product);
    }

    public ProductResponse toResponse(Product p) {
        return new ProductResponse(
                p.getPublicId(),
                p.getCategory().getPublicId(),
                p.getCategory().getName(),
                p.getSku(),
                p.getName(),
                p.getUnitPrice(),
                p.getStockQty(),
                p.getLowStockThreshold(),
                p.getStockQty() <= p.getLowStockThreshold(),
                p.isActive(),
                p.getCreatedAt(),
                p.getUpdatedAt()
        );
    }

    private PublicProductResponse toPublicResponse(Product p) {
        return new PublicProductResponse(
                p.getPublicId(),
                p.getCategory().getPublicId(),
                p.getCategory().getName(),
                p.getSku(),
                p.getName(),
                p.getUnitPrice(),
                p.getStockQty(),
                p.getStockQty() > 0
        );
    }

    private Product findByPublicId(UUID publicId) {
        return productRepository.findByPublicId(publicId)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "PRODUCT_NOT_FOUND", "Product not found"));
    }

    private String toSearchPattern(String search) {
        if (search == null || search.isBlank()) return null;
        return "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
    }
}
