package com.sbisms.controller;

import com.sbisms.entity.Category;
import com.sbisms.service.CategoryService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/categories")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping
    public ResponseEntity<List<Category>> getAll() {
        return ResponseEntity.ok(categoryService.getAllCategories());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Category> getOne(@PathVariable Long id) {
        return ResponseEntity.ok(categoryService.getCategoryById(id));
    }

    @PostMapping
    public ResponseEntity<Category> create(@RequestBody Map<String, String> body) {
        Category cat = new Category();
        cat.setName(body.get("name"));
        cat.setDescription(body.get("description"));
        cat.setActive(true);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(categoryService.saveCategory(cat));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Category> update(@PathVariable Long id,
                                           @RequestBody Map<String, String> body) {
        Category cat = categoryService.getCategoryById(id);
        if (body.get("name")        != null) cat.setName(body.get("name"));
        if (body.get("description") != null) cat.setDescription(body.get("description"));
        return ResponseEntity.ok(categoryService.saveCategory(cat));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        categoryService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }
}
