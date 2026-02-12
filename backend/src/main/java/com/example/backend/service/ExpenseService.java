package com.example.backend.service;

import com.example.backend.model.Expense;
import com.example.backend.repository.ExpenseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ExpenseService {

    @Autowired
    private ExpenseRepository expenseRepository;

    private static final Map<String, String[]> CATEGORY_KEYWORDS = new HashMap<>();

    static {
        CATEGORY_KEYWORDS.put("Food", new String[] { "starbucks", "mcdonalds", "burger", "pizza", "coffee",
                "restaurant", "lunch", "dinner" });
        CATEGORY_KEYWORDS.put("Transport",
                new String[] { "uber", "lyft", "taxi", "bus", "train", "flight", "gas", "fuel" });
        CATEGORY_KEYWORDS.put("Groceries",
                new String[] { "walmart", "whole foods", "trader joes", "costco", "market", "grocery" });
        CATEGORY_KEYWORDS.put("Utilities", new String[] { "electric", "water", "internet", "phone", "bill" });
        CATEGORY_KEYWORDS.put("Entertainment", new String[] { "netflix", "spotify", "movie", "cinema", "game" });
    }

    public List<Expense> getAllExpenses() {
        return expenseRepository.findAll();
    }

    public Expense createExpense(Expense expense) {
        if (expense.getDate() != null && expense.getDate().isAfter(LocalDate.now())) {
            throw new IllegalArgumentException("Future dates are not allowed");
        }
        if (expense.getCategory() == null || expense.getCategory().isEmpty()) {
            expense.setCategory(categorizeExpense(expense.getDescription()));
        }
        return expenseRepository.save(expense);
    }

    public Expense updateExpense(Long id, Expense expenseDetails) {
        Expense expense = expenseRepository.findById(id).orElseThrow(() -> new RuntimeException("Expense not found"));
        expense.setDescription(expenseDetails.getDescription());
        expense.setAmount(expenseDetails.getAmount());
        expense.setDate(expenseDetails.getDate());
        if (expenseDetails.getCategory() != null && !expenseDetails.getCategory().isEmpty()) {
            expense.setCategory(expenseDetails.getCategory());
        } else {
            // Re-categorize if description changed and category not provided
            expense.setCategory(categorizeExpense(expenseDetails.getDescription()));
        }
        return expenseRepository.save(expense);
    }

    public void deleteExpense(Long id) {
        expenseRepository.deleteById(id);
    }

    public Map<String, Double> getCategoryTotals() {
        List<Expense> expenses = getAllExpenses();
        Map<String, Double> totals = new HashMap<>();
        for (Expense expense : expenses) {
            totals.put(expense.getCategory(), totals.getOrDefault(expense.getCategory(), 0.0) + expense.getAmount());
        }
        return totals;
    }

    private String categorizeExpense(String description) {
        if (description == null)
            return "Other";
        String lowerDesc = description.toLowerCase();
        for (Map.Entry<String, String[]> entry : CATEGORY_KEYWORDS.entrySet()) {
            for (String keyword : entry.getValue()) {
                if (lowerDesc.contains(keyword)) {
                    return entry.getKey();
                }
            }
        }
        return "Other";
    }

    public Map<String, Double> getMonthlySpending() {
        List<Expense> expenses = getAllExpenses();
        Map<String, Double> monthlyTotals = new java.util.TreeMap<>();
        for (Expense expense : expenses) {
            if (expense.getDate() != null) {
                String key = expense.getDate().getYear() + "-"
                        + String.format("%02d", expense.getDate().getMonthValue());
                monthlyTotals.put(key, monthlyTotals.getOrDefault(key, 0.0) + expense.getAmount());
            }
        }
        return monthlyTotals;
    }

    public Map<String, Double> getDailySpending() {
        LocalDate now = LocalDate.now();
        LocalDate startOfMonth = now.withDayOfMonth(1);
        List<Expense> expenses = expenseRepository.findByDateBetween(startOfMonth, now);
        Map<String, Double> dailyTotals = new java.util.TreeMap<>();
        for (Expense expense : expenses) {
            if (expense.getDate() != null) {
                String key = expense.getDate().toString();
                dailyTotals.put(key, dailyTotals.getOrDefault(key, 0.0) + expense.getAmount());
            }
        }
        return dailyTotals;
    }

    public Map<String, Double> getCategorySpendingByMonth(int year, int month) {
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());
        List<Expense> expenses = expenseRepository.findByDateBetween(start, end);
        Map<String, Double> totals = new HashMap<>();
        for (Expense expense : expenses) {
            totals.put(expense.getCategory(),
                    totals.getOrDefault(expense.getCategory(), 0.0) + expense.getAmount());
        }
        return totals;
    }

    public List<Expense> getTopExpenses(int limit) {
        List<Expense> expenses = getAllExpenses();
        return expenses.stream()
                .sorted((a, b) -> Double.compare(b.getAmount(), a.getAmount()))
                .limit(limit)
                .collect(java.util.stream.Collectors.toList());
    }
}
