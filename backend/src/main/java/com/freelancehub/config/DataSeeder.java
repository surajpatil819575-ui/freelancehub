package com.freelancehub.config;

import com.freelancehub.project.Project;
import com.freelancehub.project.ProjectRepository;
import com.freelancehub.project.ProjectStatus;
import com.freelancehub.user.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

/**
 * Seeds a handful of demo accounts + one open project on first boot (H2 is in-memory,
 * so this re-seeds on every restart). Disable via app.seed.enabled=false.
 *
 * Demo logins (password for all: "password123"):
 *   admin@freelancehub.dev        (ADMIN)
 *   nimbus@freelancehub.dev       (COMPANY  — Nimbus Logistics)
 *   aiko@freelancehub.dev         (FREELANCER — Aiko Tanaka)
 *   diego@freelancehub.dev        (FREELANCER — Diego Ramirez)
 */
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

  private final UserRepository userRepository;
  private final CompanyProfileRepository companyProfileRepository;
  private final FreelancerProfileRepository freelancerProfileRepository;
  private final ProjectRepository projectRepository;
  private final PasswordEncoder passwordEncoder;

  @Value("${app.seed.enabled:true}")
  private boolean enabled;

  @Override
  @Transactional
  public void run(String... args) {
    if (!enabled || userRepository.count() > 0) return;

    User admin = newUser("Admin", "admin@freelancehub.dev", Role.ADMIN);
    admin.setVerificationStatus(VerificationStatus.VERIFIED);
    userRepository.save(admin);

    User nimbus = newUser("Priya Menon", "nimbus@freelancehub.dev", Role.COMPANY);
    nimbus.setVerificationStatus(VerificationStatus.VERIFIED);
    nimbus = userRepository.save(nimbus);
    CompanyProfile companyProfile = new CompanyProfile();
    companyProfile.setUser(nimbus);
    companyProfile.setCompanyName("Nimbus Logistics");
    companyProfile.setIndustry("Logistics & Supply Chain");
    companyProfile.setDescription("Freight visibility software for mid-size carriers.");
    companyProfileRepository.save(companyProfile);

    User aiko = newUser("Aiko Tanaka", "aiko@freelancehub.dev", Role.FREELANCER);
    aiko.setVerificationStatus(VerificationStatus.VERIFIED);
    aiko = userRepository.save(aiko);
    FreelancerProfile aikoProfile = new FreelancerProfile();
    aikoProfile.setUser(aiko);
    aikoProfile.setTitle("Senior Full-Stack Engineer");
    aikoProfile.setBio("8 years building logistics and fintech dashboards.");
    aikoProfile.setSkills(List.of("Angular", "Spring Boot", "PostgreSQL"));
    aikoProfile.setHourlyRate(new BigDecimal("55"));
    aikoProfile.setRatingAvg(4.9);
    aikoProfile.setRatingCount(31);
    aikoProfile.setCompletedProjects(28);
    freelancerProfileRepository.save(aikoProfile);

    User diego = newUser("Diego Ramirez", "diego@freelancehub.dev", Role.FREELANCER);
    diego.setVerificationStatus(VerificationStatus.VERIFIED);
    diego = userRepository.save(diego);
    FreelancerProfile diegoProfile = new FreelancerProfile();
    diegoProfile.setUser(diego);
    diegoProfile.setTitle("React & Node Developer");
    diegoProfile.setBio("Fast turnaround on real-time dashboards and APIs.");
    diegoProfile.setSkills(List.of("React", "Node.js", "MongoDB"));
    diegoProfile.setHourlyRate(new BigDecimal("38"));
    diegoProfile.setRatingAvg(4.6);
    diegoProfile.setRatingCount(19);
    diegoProfile.setCompletedProjects(15);
    freelancerProfileRepository.save(diegoProfile);

    Project project = new Project();
    project.setCompany(nimbus);
    project.setTitle("Real-Time Freight Tracking Dashboard");
    project.setDescription("Build a live map + ETA dashboard for our carrier fleet, consuming our existing telemetry API.");
    project.setCategory("Web Development");
    project.setTechnologies(List.of("Angular", "WebSockets", "Maps API"));
    project.setBudgetMin(new BigDecimal("4000"));
    project.setBudgetMax(new BigDecimal("7000"));
    project.setDeadline(Instant.now().plus(45, ChronoUnit.DAYS));
    project.setBiddingDeadline(Instant.now().plus(3, ChronoUnit.DAYS));
    project.setStatus(ProjectStatus.OPEN);
    projectRepository.save(project);
  }

  private User newUser(String name, String email, Role role) {
    User user = new User();
    user.setName(name);
    user.setEmail(email);
    user.setPasswordHash(passwordEncoder.encode("password123"));
    user.setRole(role);
    return user;
  }
}
