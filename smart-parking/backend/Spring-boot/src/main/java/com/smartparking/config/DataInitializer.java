package com.smartparking.config;

import com.smartparking.model.User;
import com.smartparking.service.UserService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserService userService;

    public DataInitializer(UserService userService) {
        this.userService = userService;
    }

    @Override
    public void run(String... args) throws Exception {
        // create a default admin user if not exists
        String adminEmail = "admin@example.com";
        if (userService.findByEmail(adminEmail).isEmpty()) {
            User admin = new User();
            admin.setEmail(adminEmail);
            admin.setPasswordHash("admin123");
            admin.setRole(User.Role.ADMIN);
            userService.saveUser(admin, User.Role.ADMIN);
        }
        // create a default manager account if not exists
        String managerEmail = "manager@mail";
        if (userService.findByEmail(managerEmail).isEmpty()) {
            User manager = new User();
            manager.setEmail(managerEmail);
            manager.setPasswordHash("manager");
            // frontend treats manager/admin as ADMIN role, so use ADMIN here
            manager.setRole(User.Role.ADMIN);
            userService.saveUser(manager, User.Role.ADMIN);
        }
    }
}
