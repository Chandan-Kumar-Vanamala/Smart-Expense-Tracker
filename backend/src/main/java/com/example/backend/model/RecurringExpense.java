package com.example.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class RecurringExpense {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String description;
    private Double amount;
    private String category;

    /** Day of month to auto-generate (1-28) */
    private Integer dayOfMonth;

    /** e.g. MONTHLY, WEEKLY */
    private String frequency;

    /** Whether this subscription is currently active */
    private Boolean active;

    /** When this recurring expense was first created */
    private LocalDate startDate;

    /** Optional end date */
    private LocalDate endDate;
}
