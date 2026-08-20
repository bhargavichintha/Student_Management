package com.studentmanagement.model;

import java.util.List;

public class ManagementStudent extends Student {
    public ManagementStudent(int id, String name, int age, String email, List<Integer> marks) {
        super(id, name, age, email, marks);
    }

    @Override
    public String calculateGrade() {
        double percentage = calculatePercentage();
        if (percentage >= 85) return "A+";
        if (percentage >= 75) return "A";
        if (percentage >= 65) return "B";
        if (percentage >= 55) return "C";
        if (percentage >= 45) return "D";
        return "F";
    }

    @Override
    public String getStudentType() {
        return "Management";
    }
}