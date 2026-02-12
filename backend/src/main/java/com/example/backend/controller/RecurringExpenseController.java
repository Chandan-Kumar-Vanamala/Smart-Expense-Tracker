package com.example.backend.controller;

import com.example.backend.model.RecurringExpense;
import com.example.backend.service.RecurringExpenseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recurring")
@CrossOrigin(origins = "http://localhost:5173")
public class RecurringExpenseController {

    @Autowired
    private RecurringExpenseService recurringService;

    @GetMapping
    public List<RecurringExpense> getAll() {
        return recurringService.getAll();
    }

    @PostMapping
    public RecurringExpense create(@RequestBody RecurringExpense recurring) {
        return recurringService.create(recurring);
    }

    @PutMapping("/{id}")
    public RecurringExpense update(@PathVariable Long id, @RequestBody RecurringExpense recurring) {
        return recurringService.update(id, recurring);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        recurringService.delete(id);
    }

    @PatchMapping("/{id}/toggle")
    public void toggleActive(@PathVariable Long id) {
        recurringService.toggleActive(id);
    }

    @PostMapping("/generate")
    public Map<String, Object> generateExpenses() {
        int count = recurringService.generateExpenses();
        return Map.of("generated", count, "message", count + " expense(s) generated");
    }

    @GetMapping("/total")
    public Map<String, Double> getMonthlyTotal() {
        return Map.of("monthlyTotal", recurringService.getMonthlyTotal());
    }
}
