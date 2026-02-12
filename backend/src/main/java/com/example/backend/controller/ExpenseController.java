package com.example.backend.controller;

import com.example.backend.model.Expense;
import com.example.backend.service.ExpenseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import jakarta.servlet.http.HttpServletResponse;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/expenses")
@CrossOrigin(origins = "http://localhost:5173", exposedHeaders = "Content-Disposition")
public class ExpenseController {

    @Autowired
    private ExpenseService expenseService;

    @GetMapping
    public List<Expense> getAllExpenses() {
        return expenseService.getAllExpenses();
    }

    @PostMapping
    public Expense createExpense(@RequestBody Expense expense) {
        return expenseService.createExpense(expense);
    }

    @PutMapping("/{id}")
    public Expense updateExpense(@PathVariable Long id, @RequestBody Expense expense) {
        return expenseService.updateExpense(id, expense);
    }

    @DeleteMapping("/{id}")
    public void deleteExpense(@PathVariable Long id) {
        expenseService.deleteExpense(id);
    }

    @GetMapping("/stats")
    public Map<String, Double> getStats() {
        return expenseService.getCategoryTotals();
    }

    @GetMapping("/stats/monthly")
    public Map<String, Double> getMonthlySpending() {
        return expenseService.getMonthlySpending();
    }

    @GetMapping("/stats/daily")
    public Map<String, Double> getDailySpending() {
        return expenseService.getDailySpending();
    }

    @GetMapping("/stats/category/{year}/{month}")
    public Map<String, Double> getCategoryByMonth(@PathVariable int year, @PathVariable int month) {
        return expenseService.getCategorySpendingByMonth(year, month);
    }

    @GetMapping("/top")
    public List<Expense> getTopExpenses(@RequestParam(defaultValue = "5") int limit) {
        return expenseService.getTopExpenses(limit);
    }

    @GetMapping(value = "/export", produces = "text/csv")
    public void exportToCsv(HttpServletResponse response) {
        try {
            response.setContentType("text/csv; charset=UTF-8");
            response.setCharacterEncoding("UTF-8");
            response.setHeader("Content-Disposition", "attachment; filename=\"expenses.csv\"");
            response.setHeader("Access-Control-Expose-Headers", "Content-Disposition");

            List<Expense> expenses = expenseService.getAllExpenses();
            PrintWriter writer = response.getWriter();

            writer.println("Date,Description,Amount,Category");

            for (Expense e : expenses) {
                String desc = e.getDescription() != null ? e.getDescription().replace("\"", "\"\"") : "";
                String cat = e.getCategory() != null ? e.getCategory() : "";
                String date = e.getDate() != null ? e.getDate().toString() : "";
                double amount = e.getAmount() != null ? e.getAmount() : 0.0;
                writer.printf(java.util.Locale.US, "\"%s\",\"%s\",%.2f,\"%s\"%n", date, desc, amount, cat);
            }
            writer.flush();
        } catch (Exception ex) {
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
        }
    }

    @PostMapping("/import")
    public Map<String, Object> importFromCsv(@RequestParam("file") MultipartFile file) throws Exception {
        List<Expense> imported = new ArrayList<>();
        List<String> errors = new ArrayList<>();

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), java.nio.charset.StandardCharsets.UTF_8))) {
            String line;
            boolean header = true;
            int lineNum = 0;
            while ((line = reader.readLine()) != null) {
                lineNum++;
                // Strip BOM from first line
                if (lineNum == 1) {
                    line = line.replaceAll("^\uFEFF", "");
                }
                if (header) {
                    header = false;
                    continue;
                }
                if (line.trim().isEmpty())
                    continue;

                try {
                    String[] parts = parseCsvLine(line);
                    if (parts.length < 3) {
                        errors.add("Line " + lineNum + ": not enough fields");
                        continue;
                    }

                    String dateStr = parts[0].trim();
                    String desc = parts[1].trim();
                    String amountStr = parts[2].trim();
                    // Handle amount with comma as decimal separator
                    amountStr = amountStr.replace(",", ".");

                    Expense expense = new Expense();
                    expense.setDate(parseFlexibleDate(dateStr));
                    expense.setDescription(desc);
                    expense.setAmount(Double.parseDouble(amountStr));
                    if (parts.length >= 4 && !parts[3].trim().isEmpty()) {
                        expense.setCategory(parts[3].trim());
                    }
                    imported.add(expenseService.createExpense(expense));
                } catch (Exception e) {
                    errors.add("Line " + lineNum + ": " + e.getMessage());
                }
            }
        }

        return Map.of("imported", imported.size(), "skipped", errors.size(), "errors", errors);
    }

    /** Simple CSV line parser that handles quoted fields with commas */
    private String[] parseCsvLine(String line) {
        List<String> fields = new ArrayList<>();
        boolean inQuotes = false;
        StringBuilder current = new StringBuilder();

        for (char c : line.toCharArray()) {
            if (c == '"') {
                inQuotes = !inQuotes;
            } else if (c == ',' && !inQuotes) {
                fields.add(current.toString());
                current = new StringBuilder();
            } else {
                current.append(c);
            }
        }
        fields.add(current.toString());
        return fields.toArray(new String[0]);
    }

    /** Try multiple date formats: yyyy-MM-dd, M/d/yyyy, MM/dd/yyyy, d-M-yyyy */
    private LocalDate parseFlexibleDate(String dateStr) {
        // Try ISO format first (yyyy-MM-dd)
        try {
            return LocalDate.parse(dateStr);
        } catch (DateTimeParseException ignored) {
        }

        // Try common US and other formats
        String[] patterns = { "M/d/yyyy", "MM/dd/yyyy", "d-M-yyyy", "dd-MM-yyyy", "M-d-yyyy" };
        for (String pattern : patterns) {
            try {
                return LocalDate.parse(dateStr, DateTimeFormatter.ofPattern(pattern));
            } catch (DateTimeParseException ignored) {
            }
        }
        throw new IllegalArgumentException("Unrecognized date format: " + dateStr);
    }
}
