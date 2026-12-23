package com.svmart.catalog.service;

import com.svmart.catalog.dto.CatalogDtos.*;
import com.svmart.catalog.entity.*;
import com.svmart.catalog.repository.*;
import com.svmart.common.exception.BusinessException;
import com.svmart.media.entity.FileAsset;
import com.svmart.media.repository.FileAssetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CatalogService {

    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final UnitRepository unitRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final FileAssetRepository fileAssetRepository;

    @Transactional
    public CategoryResponse createCategory(CreateCategoryRequest req) {
        Category parent = null;
        if (req.parentPublicId() != null) {
            parent = categoryRepository.findByPublicId(req.parentPublicId())
                    .orElseThrow(() -> new BusinessException("CATEGORY_NOT_FOUND", "Parent category not found", HttpStatus.NOT_FOUND));
        }

        var cat = new Category();
        cat.setParentCategory(parent);
        cat.setName(req.name().trim());
        cat.setDescription(req.description());
        cat = categoryRepository.save(cat);

        return new CategoryResponse(cat.getPublicId(), parent != null ? parent.getPublicId() : null,
                cat.getName(), cat.getDescription(), cat.isActive());
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listCategories() {
        return categoryRepository.findAll().stream()
                .map(c -> new CategoryResponse(
                        c.getPublicId(),
                        c.getParentCategory() != null ? c.getParentCategory().getPublicId() : null,
                        c.getName(),
                        c.getDescription(),
                        c.isActive()
                ))
                .toList();
    }

    @Transactional
    public BrandResponse createBrand(CreateBrandRequest req) {
        String trimmed = req.name().trim();
        if (brandRepository.existsByNameIgnoreCase(trimmed)) {
            throw new BusinessException("BRAND_EXISTS", "Brand already exists", HttpStatus.CONFLICT);
        }
        var brand = new Brand();
        brand.setName(trimmed);
        brand = brandRepository.save(brand);
        return new BrandResponse(brand.getPublicId(), brand.getName(), brand.isActive());
    }

    @Transactional(readOnly = true)
    public List<BrandResponse> listBrands() {
        return brandRepository.findAll().stream()
                .map(b -> new BrandResponse(b.getPublicId(), b.getName(), b.isActive()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<UnitResponse> listUnits() {
        return unitRepository.findAll().stream()
                .map(u -> new UnitResponse(u.getPublicId(), u.getCode(), u.getName(), u.isAllowsFraction()))
                .toList();
    }

    @Transactional
    public ProductResponse createProduct(CreateProductRequest req) {
        Category category = categoryRepository.findByPublicId(req.categoryPublicId())
                .orElseThrow(() -> new BusinessException("CATEGORY_NOT_FOUND", "Category not found", HttpStatus.NOT_FOUND));

        Brand brand = null;
        if (req.brandPublicId() != null) {
            brand = brandRepository.findByPublicId(req.brandPublicId())
                    .orElseThrow(() -> new BusinessException("BRAND_NOT_FOUND", "Brand not found", HttpStatus.NOT_FOUND));
        }

        FileAsset productImage = resolveFile(req.imagePublicId());

        var product = new Product();
        product.setCategory(category);
        product.setBrand(brand);
        product.setImageFile(productImage);
        product.setName(req.name().trim());
        product.setDescription(req.description());
        product = productRepository.save(product);

        for (VariantInput v : req.variants()) {
            String sku = v.sku().trim().toUpperCase();
            if (variantRepository.existsBySkuIgnoreCase(sku)) {
                throw new BusinessException("SKU_EXISTS", "SKU already in use: " + sku, HttpStatus.CONFLICT);
            }
            if (v.barcode() != null && !v.barcode().isBlank() && variantRepository.existsByBarcode(v.barcode().trim())) {
                throw new BusinessException("BARCODE_EXISTS", "Barcode already in use: " + v.barcode(), HttpStatus.CONFLICT);
            }
            if ((v.wholesalePrice() != null) != (v.wholesaleMinQuantity() != null)) {
                throw new BusinessException("INVALID_WHOLESALE_RULE",
                        "Wholesale price and minimum quantity must both be provided or both omitted", HttpStatus.BAD_REQUEST);
            }

            Unit unit = unitRepository.findByPublicId(v.unitPublicId())
                    .orElseThrow(() -> new BusinessException("UNIT_NOT_FOUND", "Unit not found", HttpStatus.NOT_FOUND));

            var variant = new ProductVariant();
            variant.setProduct(product);
            variant.setUnit(unit);
            variant.setImageFile(resolveFile(v.imagePublicId()));
            variant.setSku(sku);
            variant.setBarcode(v.barcode() != null && !v.barcode().isBlank() ? v.barcode().trim() : null);
            variant.setVariantName(v.variantName());
            variant.setRetailPrice(v.retailPrice());
            variant.setWholesalePrice(v.wholesalePrice());
            variant.setWholesaleMinQuantity(v.wholesaleMinQuantity());
            variant.setReorderLevel(v.reorderLevel());
            variant.setTrackExpiry(v.trackExpiry());
            variantRepository.save(variant);
        }

        return toProductResponse(product);
    }

    @Transactional(readOnly = true)
    public Page<ProductResponse> listProducts(Pageable pageable) {
        return productRepository.findAll(pageable).map(this::toProductResponse);
    }

    @Transactional(readOnly = true)
    public ProductResponse getProductByPublicId(UUID publicId) {
        Product product = productRepository.findByPublicId(publicId)
                .orElseThrow(() -> new BusinessException("PRODUCT_NOT_FOUND", "Product not found", HttpStatus.NOT_FOUND));
        return toProductResponse(product);
    }

    @Transactional(readOnly = true)
    public VariantResponse findVariantByBarcode(String barcode) {
        ProductVariant variant = variantRepository.findByBarcode(barcode.trim())
                .orElseThrow(() -> new BusinessException("VARIANT_NOT_FOUND", "No variant found for barcode", HttpStatus.NOT_FOUND));
        return toVariantResponse(variant);
    }

    private FileAsset resolveFile(UUID filePublicId) {
        if (filePublicId == null) return null;
        return fileAssetRepository.findByPublicId(filePublicId)
                .orElseThrow(() -> new BusinessException("FILE_NOT_FOUND", "Image file asset not found", HttpStatus.NOT_FOUND));
    }

    private ProductResponse toProductResponse(Product p) {
        List<VariantResponse> variants = variantRepository.findAllByProduct_ProductId(p.getProductId())
                .stream()
                .map(this::toVariantResponse)
                .toList();

        return new ProductResponse(
                p.getPublicId(),
                p.getCategory().getPublicId(),
                p.getCategory().getName(),
                p.getBrand() != null ? p.getBrand().getPublicId() : null,
                p.getBrand() != null ? p.getBrand().getName() : null,
                p.getImageFile() != null ? p.getImageFile().getPublicId() : null,
                p.getName(),
                p.getDescription(),
                p.isActive(),
                variants
        );
    }

    private VariantResponse toVariantResponse(ProductVariant v) {
        return new VariantResponse(
                v.getPublicId(),
                v.getUnit().getCode(),
                v.getImageFile() != null ? v.getImageFile().getPublicId() : null,
                v.getSku(),
                v.getBarcode(),
                v.getVariantName(),
                v.getRetailPrice(),
                v.getWholesalePrice(),
                v.getWholesaleMinQuantity(),
                v.getReorderLevel(),
                v.isTrackExpiry(),
                v.isActive()
        );
    }
}
