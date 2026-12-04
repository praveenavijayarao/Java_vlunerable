
package com.demo.demo.service;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;

import com.demo.demo.dto.EmployeeRequestDto;
import com.demo.demo.repository.EmployeeRepository;
import com.demo.demo.entity.EmployeeEntity;
import com.demo.demo.repository.EmployeeRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final EmployeeRepository employeeRepository;

    public EmployeeRequestDto createEmployee(EmployeeRequestDto dto) {

        EmployeeEntity employee = EmployeeEntity.builder()
                .employeeCode(dto.getEmployeeCode())
                .firstName(dto.getFirstName())
                .lastName(dto.getLastName())
                .email(dto.getEmail())
                .phone(dto.getPhone())
                .gender(dto.getGender())
                .dateOfBirth(dto.getDateOfBirth())
                .joiningDate(dto.getJoiningDate())
                .salary(dto.getSalary())
                .designation(dto.getDesignation())
                .employmentType(dto.getEmploymentType())
                .status(dto.getStatus())
                .departmentId(dto.getDepartmentId())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        EmployeeEntity savedEmployee = employeeRepository.save(employee);

        return EmployeeRequestDto.builder()
                .id(savedEmployee.getId())
                .employeeCode(savedEmployee.getEmployeeCode())
                .firstName(savedEmployee.getFirstName())
                .lastName(savedEmployee.getLastName())
                .email(savedEmployee.getEmail())
                .phone(savedEmployee.getPhone())
                .salary(savedEmployee.getSalary())
                .designation(savedEmployee.getDesignation())
                .status(savedEmployee.getStatus())
                .build();
    }
}
