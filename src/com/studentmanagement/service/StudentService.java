package com.studentmanagement.service;

import com.studentmanagement.exceptions.StudentNotFoundException;
import com.studentmanagement.interfaces.StudentOperations;
import com.studentmanagement.model.Student;
import java.util.ArrayList;
import java.util.List;

public class StudentService implements StudentOperations {
    private final List<Student> students = new ArrayList<>();

    @Override
    public void addStudent(Student student) {
        if (student == null) {
            throw new IllegalArgumentException("Student cannot be null.");
        }
        students.stream()
                .filter(existing -> existing.getId() == student.getId())
                .findFirst()
                .ifPresent(existing -> {
                    throw new IllegalArgumentException("A student with this ID already exists.");
                });
        students.add(student);
    }

    @Override
    public List<Student> getAllStudents() {
        return List.copyOf(students);
    }

    @Override
    public Student findStudentById(int id) throws StudentNotFoundException {
        return students.stream()
                .filter(student -> student.getId() == id)
                .findFirst()
                .orElseThrow(() -> new StudentNotFoundException(id));
    }

    @Override
    public void updateStudent(int id, String name, int age, String email, List<Integer> marks)
            throws StudentNotFoundException {
        Student student = findStudentById(id);
        student.setName(name);
        student.setAge(age);
        student.setEmail(email);
        student.setMarks(marks);
    }

    @Override
    public void deleteStudent(int id) throws StudentNotFoundException {
        students.remove(findStudentById(id));
    }
}