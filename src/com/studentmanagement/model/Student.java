package com.studentmanagement.model;

import java.util.ArrayList;
import java.util.List;

public abstract class Student extends Person {
    public static final int SUBJECT_COUNT = 5;
    private final int id;
    private String email;
    private List<Integer> marks;

    protected Student(int id, String name, int age, String email, List<Integer> marks) {
        super(name, age);
        if (id <= 0) {
            throw new IllegalArgumentException("Student ID must be positive.");
        }
        this.id = id;
        setEmail(email);
        setMarks(marks);
    }

    public int getId() {
        return id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        if (email == null || !email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            throw new IllegalArgumentException("Enter a valid email address.");
        }
        this.email = email.trim();
    }

    public List<Integer> getMarks() {
        return List.copyOf(marks);
    }

    public void setMarks(List<Integer> marks) {
        if (marks == null || marks.size() != SUBJECT_COUNT) {
            throw new IllegalArgumentException("Exactly 5 subject marks are required.");
        }
        for (int mark : marks) {
            if (mark < 0 || mark > 100) {
                throw new IllegalArgumentException("Each mark must be between 0 and 100.");
            }
        }
        this.marks = new ArrayList<>(marks);
    }

    public int calculateTotalMarks() {
        return marks.stream().mapToInt(Integer::intValue).sum();
    }

    public double calculatePercentage() {
        return calculateTotalMarks() / (double) (SUBJECT_COUNT * 100) * 100;
    }

    public abstract String calculateGrade();

    public abstract String getStudentType();

    @Override
    public String toString() {
        return String.format("ID: %d | Name: %s | Type: %s | Age: %d | Email: %s | Total: %d/%d | Percentage: %.2f%% | Grade: %s",
                id, getName(), getStudentType(), getAge(), email, calculateTotalMarks(), SUBJECT_COUNT * 100,
                calculatePercentage(), calculateGrade());
    }
}