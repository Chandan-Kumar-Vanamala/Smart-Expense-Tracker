package com.example.backend.controller;

import com.example.backend.model.Budget;
import com.example.backend.service.BudgetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/budgets")
@CrossOrigin(origins = "http://localhost:5173")
public class BudgetController {

    @Autowired
    private BudgetService budgetService;

    @GetMapping
    public List<Budget> getAllBudgets() {
        return budgetService.getAllBudgets();
    }

    @PostMapping
    public Budget setBudget(@RequestBody Budget budget) {
        return budgetService.setBudget(budget);
    }

    @DeleteMapping("/{category}")
    public void deleteBudget(@PathVariable String category) {
        budgetService.deleteBudget(category);
    }

    @GetMapping("/comparison")
    public List<Map<String, Object>> getBudgetComparison() {
        return budgetService.getBudgetComparison();
    }
}
