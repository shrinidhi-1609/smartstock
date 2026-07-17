package com.smartstock.inventory.service;
import com.smartstock.inventory.entity.Category;
import com.smartstock.inventory.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import java.util.List;
@Service
public class CategoryService {
    private final CategoryRepository categoryRepository;
    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }
    public List<Category> getAllCategories(String businessType) {
        if (businessType == null || businessType.isBlank()) {
            return categoryRepository.findAll();
        }
        return categoryRepository.findByBusinessType(businessType);
    }
    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));
    }
    public Category createCategory(Category category) {
        return categoryRepository.save(category);
    }
    public Category updateCategory(Long id, Category category) {
        Category existing = getCategoryById(id);
        existing.setCategoryName(category.getCategoryName());
        existing.setDescription(category.getDescription());
        return categoryRepository.save(existing);
    }
    public void deleteCategory(Long id) {
        categoryRepository.deleteById(id);
    }
}