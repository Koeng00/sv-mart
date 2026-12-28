package com.svmart.catalog.service;

import com.svmart.catalog.dto.CategoryDtos.*;
import com.svmart.catalog.entity.Category;
import com.svmart.catalog.repository.CategoryRepository;
import com.svmart.common.exception.BusinessException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listCategories(Boolean active) {
        List<Category> categories = (active == null)
                ? categoryRepository.findAllByOrderByNameAsc()
                : categoryRepository.findAllByActiveOrderByNameAsc(active);
        return categories.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<PublicCategoryResponse> listPublicCategories() {
        return categoryRepository.findAllByActiveOrderByNameAsc(true).stream()
                .map(c -> new PublicCategoryResponse(c.getPublicId(), c.getName(), c.getDescription()))
                .toList();
    }

    @Transactional(readOnly = true)
    public CategoryResponse getCategory(UUID publicId) {
        return toResponse(findByPublicId(publicId));
    }

    @Transactional
    public CategoryResponse createCategory(CreateCategoryRequest req) {
        String name = req.name().trim();
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new BusinessException(HttpStatus.CONFLICT, "CATEGORY_EXISTS", "Category name already exists");
        }
        Category category = new Category();
        category.setName(name);
        category.setDescription(normalizeBlank(req.description()));
        category.setActive(true);
        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public CategoryResponse updateCategory(UUID publicId, UpdateCategoryRequest req) {
        Category category = findByPublicId(publicId);

        if (req.name() != null) {
            String name = req.name().trim();
            if (name.isEmpty()) {
                throw new BusinessException(HttpStatus.BAD_REQUEST, "INVALID_NAME", "Category name cannot be blank");
            }
            if (categoryRepository.existsByNameIgnoreCaseAndIdNot(name, category.getId())) {
                throw new BusinessException(HttpStatus.CONFLICT, "CATEGORY_EXISTS", "Category name already exists");
            }
            category.setName(name);
        }

        if (req.description() != null) {
            category.setDescription(normalizeBlank(req.description()));
        }

        if (req.active() != null) {
            category.setActive(req.active());
        }

        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public void deactivateCategory(UUID publicId) {
        Category category = findByPublicId(publicId);
        category.setActive(false);
        categoryRepository.save(category);
    }

    private Category findByPublicId(UUID publicId) {
        return categoryRepository.findByPublicId(publicId)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "CATEGORY_NOT_FOUND", "Category not found"));
    }

    private String normalizeBlank(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private CategoryResponse toResponse(Category category) {
        return new CategoryResponse(
                category.getPublicId(),
                category.getName(),
                category.getDescription(),
                category.isActive(),
                category.getCreatedAt(),
                category.getUpdatedAt()
        );
    }
}
