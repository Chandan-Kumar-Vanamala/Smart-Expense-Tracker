package com.example.backend.service;

import com.example.backend.model.Expense;
import com.example.backend.model.RecurringExpense;
import com.example.backend.repository.ExpenseRepository;
import com.example.backend.repository.RecurringExpenseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class RecurringExpenseService {

    @Autowired
    private RecurringExpenseRepository recurringRepo;

    @Autowired
    private ExpenseRepository expenseRepo;

    public List<RecurringExpense> getAll() {
        return recurringRepo.findAll();
    }

    public List<RecurringExpense> getActive() {
        return recurringRepo.findByActiveTrue();
    }

    public RecurringExpense create(RecurringExpense recurring) {
        if (recurring.getActive() == null) {
            recurring.setActive(true);
        }
        if (recurring.getStartDate() == null) {
            recurring.setStartDate(LocalDate.now());
        }
        if (recurring.getFrequency() == null) {
            recurring.setFrequency("MONTHLY");
        }
        if (recurring.getDayOfMonth() == null) {
            recurring.setDayOfMonth(1);
        }
        return recurringRepo.save(recurring);
    }

    public RecurringExpense update(Long id, RecurringExpense details) {
        RecurringExpense existing = recurringRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Recurring expense not found"));
        existing.setDescription(details.getDescription());
        existing.setAmount(details.getAmount());
        existing.setCategory(details.getCategory());
        existing.setDayOfMonth(details.getDayOfMonth());
        existing.setFrequency(details.getFrequency());
        existing.setActive(details.getActive());
        existing.setEndDate(details.getEndDate());
        return recurringRepo.save(existing);
    }

    public void delete(Long id) {
        recurringRepo.deleteById(id);
    }

    public void toggleActive(Long id) {
        RecurringExpense existing = recurringRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Recurring expense not found"));
        existing.setActive(!existing.getActive());
        recurringRepo.save(existing);
    }

    /**
     * Generate actual expense entries from all active recurring expenses for today.
     * Call this endpoint manually or schedule it via a cron job.
     */
    public int generateExpenses() {
        List<RecurringExpense> active = recurringRepo.findByActiveTrue();
        LocalDate today = LocalDate.now();
        int generated = 0;

        for (RecurringExpense recurring : active) {
            // Check if endDate has passed
            if (recurring.getEndDate() != null && today.isAfter(recurring.getEndDate())) {
                recurring.setActive(false);
                recurringRepo.save(recurring);
                continue;
            }

            // For MONTHLY: generate if today matches the dayOfMonth
            if ("MONTHLY".equals(recurring.getFrequency())
                    && today.getDayOfMonth() == recurring.getDayOfMonth()) {
                Expense expense = new Expense();
                expense.setDescription(recurring.getDescription() + " (Recurring)");
                expense.setAmount(recurring.getAmount());
                expense.setCategory(recurring.getCategory());
                expense.setDate(today);
                expenseRepo.save(expense);
                generated++;
            }
        }
        return generated;
    }

    /** Get the total monthly cost of all active subscriptions */
    public Double getMonthlyTotal() {
        return recurringRepo.findByActiveTrue().stream()
                .mapToDouble(RecurringExpense::getAmount)
                .sum();
    }
}
