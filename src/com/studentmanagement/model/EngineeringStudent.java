package com.studentmanagement.model;

import java.util.List;

public class EngineeringStudent extends Student {
    public EngineeringStudent(int id, String name, int age, String email, List<Integer> marks) {
        super(id, name, age, email, marks);
    }

    @Override
    public String calculateGrade() {
        double percentage = calculatePercentage();
        if (percentage >= 90) return "A+";
        if (percentage >= 80) return "A";
        if (percentage >= 70) return "B";
        if (percentage >= 60) return "C";
        if (percentage >= 50) return "D";
        return "F";
    }

    @Override
    public String getStudentType() {
        return "Engineering";
    }
}