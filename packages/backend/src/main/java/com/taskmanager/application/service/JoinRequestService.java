package com.taskmanager.application.service;

import com.taskmanager.domain.model.Company;
import com.taskmanager.domain.model.JoinRequest;
import com.taskmanager.domain.enums.RequestStatus;
import com.taskmanager.domain.model.User;
import com.taskmanager.domain.enums.NotificationType;
import com.taskmanager.domain.repository.CompanyRepository;
import com.taskmanager.domain.repository.JoinRequestRepository;
import com.taskmanager.domain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class JoinRequestService {
    private final JoinRequestRepository joinRequestRepository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final UserService userService;

    public JoinRequest createRequest(Long userId, String secretCode) {
        Company company = companyRepository.findBySecretCode(secretCode)
                .orElseThrow(() -> new RuntimeException("Código inválido"));
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        if (joinRequestRepository.existsByUserIdAndCompanyIdAndStatus(userId, company.getId(), RequestStatus.PENDING)) {
            throw new RuntimeException("Ya tienes una solicitud pendiente para esta compañía");
        }

        JoinRequest request = new JoinRequest();
        request.setUser(user);
        request.setCompany(company);
        request.setStatus(RequestStatus.PENDING);
        
        JoinRequest savedRequest = joinRequestRepository.save(request);

        // notificacion de los admins
        List<User> admins = userService.getAdminsByCompany(company.getId());
        for (User admin : admins) {
            notificationService.createNotification(
                admin,
                "Nueva solicitud de ingreso",
                user.getName() + " desea unirse a la compañía.",
                NotificationType.JOIN_REQUEST,
                savedRequest.getId()
            );
        }
        
        return savedRequest;
    }

    public List<JoinRequest> getPendingRequests(Long companyId) {
        return joinRequestRepository.findByCompanyIdAndStatus(companyId, RequestStatus.PENDING);
    }

    public void approveRequest(Long requestId) {
        JoinRequest request = joinRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Solicitud no encontrada"));
        
        request.setStatus(RequestStatus.APPROVED);
        joinRequestRepository.save(request);

        // actualizacion compañia
        User user = request.getUser();
        user.setCompany(request.getCompany());
        userRepository.save(user);
    }

    public void rejectRequest(Long requestId) {
        JoinRequest request = joinRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Solicitud no encontrada"));
        request.setStatus(RequestStatus.REJECTED);
        joinRequestRepository.save(request);
    }
}
