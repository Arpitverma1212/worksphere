package com.worksphere.backend.service;

import com.worksphere.backend.entity.Task;
import com.worksphere.backend.repository.ProjectRepository;
import com.worksphere.backend.repository.TaskRepository;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class TaskServiceTest {

    private final TaskRepository taskRepository =
            mock(TaskRepository.class);

    private final ProjectRepository projectRepository =
            mock(ProjectRepository.class);

    private final TaskService service =
            new TaskService(taskRepository, projectRepository);

    @Test
    void shouldCompleteTask() {

        Task task = new Task("Build payroll", null);

        when(taskRepository.findByIdAndProjectId(1L, 1L))
                .thenReturn(Optional.of(task));

        when(taskRepository.save(task)).thenReturn(task);

        Task result = service.completeTask(1L, 1L);

        assertTrue(result.isCompleted());

        verify(taskRepository).save(task);
    }

    @Test
    void shouldReturnNotFoundForMissingTask() {

        when(taskRepository.findByIdAndProjectId(99L, 1L))
                .thenReturn(Optional.empty());

        assertThrows(
                ResponseStatusException.class,
                () -> service.completeTask(1L, 99L)
        );
    }
}