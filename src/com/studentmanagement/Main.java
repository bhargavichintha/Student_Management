package com.studentmanagement;

import com.studentmanagement.exceptions.StudentNotFoundException;
import com.studentmanagement.model.EngineeringStudent;
import com.studentmanagement.model.ManagementStudent;
import com.studentmanagement.model.Student;
import com.studentmanagement.service.StudentService;
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Main {
    private static final Scanner scanner = new Scanner(System.in);
    private static final StudentService service = new StudentService();

    public static void main(String[] args) {
        boolean running = true;
        while (running) {
            printMenu();
            try {
                switch (readInt("Enter your choice: ")) {
                    case 1 -> addStudent();
                    case 2 -> viewAllStudents();
                    case 3 -> searchStudent();
                    case 4 -> updateStudent();
                    case 5 -> deleteStudent();
                    case 6 -> displayPercentage();
                    case 7 -> displayGrade();
                    case 8 -> running = false;
                    default -> System.out.println("Choose an option from 1 to 8.");
                }
            } catch (StudentNotFoundException | IllegalArgumentException exception) {
                System.out.println("Error: " + exception.getMessage());
            }
            if (running) System.out.println();
        }
        System.out.println("Thank you for using the Student Management System.");
    }

    private static void printMenu() {
        System.out.println("========================================");
        System.out.println("       STUDENT MANAGEMENT SYSTEM");
        System.out.println("========================================");
        System.out.println("1. Add Student");
        System.out.println("2. View All Students");
        System.out.println("3. Search Student");
        System.out.println("4. Update Student");
        System.out.println("5. Delete Student");
        System.out.println("6. Calculate Percentage");
        System.out.println("7. Display Grade");
        System.out.println("8. Exit");
    }

    private static void addStudent() {
        int id = readInt("Student ID: ");
        String name = readText("Name: ");
        int age = readInt("Age: ");
        String email = readText("Email: ");
        int type = readInt("Type (1. Engineering, 2. Management): ");
        if (type != 1 && type != 2) throw new IllegalArgumentException("Choose type 1 or 2.");
        Student student = createStudent(type, id, name, age, email, readMarks());
        service.addStudent(student);
        System.out.println("Student added successfully.");
    }

    private static Student createStudent(int type, int id, String name, int age, String email, List<Integer> marks) {
        return type == 1 ? new EngineeringStudent(id, name, age, email, marks)
                : new ManagementStudent(id, name, age, email, marks);
    }

    private static void viewAllStudents() {
        List<Student> students = service.getAllStudents();
        if (students.isEmpty()) {
            System.out.println("No students registered.");
            return;
        }
        students.forEach(System.out::println);
    }

    private static void searchStudent() throws StudentNotFoundException {
        System.out.println(service.findStudentById(readInt("Student ID: ")));
    }

    private static void updateStudent() throws StudentNotFoundException {
        int id = readInt("Student ID to update: ");
        service.findStudentById(id);
        service.updateStudent(id, readText("New name: "), readInt("New age: "),
                readText("New email: "), readMarks());
        System.out.println("Student updated successfully.");
    }

    private static void deleteStudent() throws StudentNotFoundException {
        service.deleteStudent(readInt("Student ID to delete: "));
        System.out.println("Student deleted successfully.");
    }

    private static void displayPercentage() throws StudentNotFoundException {
        Student student = service.findStudentById(readInt("Student ID: "));
        System.out.printf("Percentage: %.2f%%%n", student.calculatePercentage());
    }

    private static void displayGrade() throws StudentNotFoundException {
        Student student = service.findStudentById(readInt("Student ID: "));
        System.out.println("Grade: " + student.calculateGrade());
    }

    private static List<Integer> readMarks() {
        List<Integer> marks = new ArrayList<>();
        for (int subject = 1; subject <= Student.SUBJECT_COUNT; subject++) {
            marks.add(readInt("Marks for subject " + subject + " (0-100): "));
        }
        return marks;
    }

    private static int readInt(String prompt) {
        System.out.print(prompt);
        String input = scanner.nextLine().trim();
        try {
            return Integer.parseInt(input);
        } catch (NumberFormatException exception) {
            throw new IllegalArgumentException("Enter a whole number.");
        }
    }

    private static String readText(String prompt) {
        System.out.print(prompt);
        return scanner.nextLine().trim();
    }
}