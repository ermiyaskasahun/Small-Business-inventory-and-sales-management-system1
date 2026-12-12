package com.sbisms.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

/**
 * Maps to MySQL `customers` table.
 * Columns: customer_id | full_name | phone | email | address
 */
@Entity
@Table(name = "customers")
@Getter
@Setter
@NoArgsConstructor
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    // Maps to existing MySQL PK column `customer_id` while keeping JSON property `id`
    @Column(name = "customer_id")
    private Long id;

    @Column(name = "full_name")
    private String fullName;

    private String phone;

    private String email;

    private String address;

    public Customer(String fullName, String phone,
                    String email, String address) {
        this.fullName = fullName;
        this.phone = phone;
        this.email = email;
        this.address = address;
    }
}