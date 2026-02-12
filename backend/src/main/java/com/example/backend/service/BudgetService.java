package com.example.backend.service;

import com.example.backend.model.Budget;
import com.example.backend.model.Expense;
import com.example.backend.repository.BudgetRepository;
import com.example.backend.repository.ExpenseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
public class BudgetService {

    @Autowired
    private BudgetRepository budgetRepository;

    @Autowired
    private ExpenseRepository expenseRepository;

    public List<Budget> getAllBudgets() {
        return budgetRepository.findAll();
    }

    public Budget setBudget(Budget budget) {
        // Upsert: update if category exists, create otherwise
        Optional<Budget> existing = budgetRepository.findByCategory(budget.getCategory());
        if (existing.isPresent()) {
            Budget b = existing.get();
            b.setMonthlyLimit(budget.getMonthlyLimit());
            return budgetRepository.save(b);
        }
        return budgetRepository.save(budget);
    }

    @Transactional
    public void deleteBudget(String category) {
        budgetRepository.deleteByCategory(category);
    }

    public List<Map<String, Object>> getBudgetComparison() {
        List<Budget> budgets = budgetRepository.findAll();
        LocalDate now = LocalDate.now();
        LocalDate startOfMonth = now.withDayOfMonth(1);
        List<Expense> monthlyExpenses = expenseRepository.findByDateBetween(startOfMonth, now);

        // Calculate actual spending by category
        Map<String, Double> actualSpending = new HashMap<>();
        for (Expense expense : monthlyExpenses) {
            actualSpending.put(expense.getCategory(),
                    actualSpending.getOrDefault(expense.getCategory(), 0.0) + expense.getAmount());
        }

        List<Map<String, Object>> comparison = new ArrayList<>();
        for (Budget budget : budgets) {
            Map<String, Object> entry = new LinkedHashMap<>();
            double actual = actualSpending.getOrDefault(budget.getCategory(), 0.0);
            double limit = budget.getMonthlyLimit();
            double percentage = limit > 0 ? (actual / limit) * 100 : 0;

            entry.put("category", budget.getCategory());
            entry.put("monthlyLimit", limit);
            entry.put("actualSpent", actual);
            entry.put("remaining", limit - actual);
            entry.put("percentage", Math.round(percentage * 100.0) / 100.0);
            entry.put("status", percentage >= 100 ? "OVER" : percentage >= 80 ? "WARNING" : "OK");

            comparison.add(entry);
        }

        return comparison;
    }
}
