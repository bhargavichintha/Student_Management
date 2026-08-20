package com.studentmanagement.interfaces;

import com.studentmanagement.exceptions.StudentNotFoundException;
import com.studentmanagement.model.Student;
import java.util.List;

public interface StudentOperations {
    void addStudent(Student student);
    List<Student> getAllStudents();
    Student findStudentById(int id) throws StudentNotFoundException;
    void updateStudent(int id, String name, int age, String email, List<Integer> marks)
            throws StudentNotFoundException;
    void deleteStudent(int id) throws StudentNotFoundException;
}