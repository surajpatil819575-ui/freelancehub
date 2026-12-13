package com.freelancehub.user;

import com.freelancehub.common.ApiException;
import com.freelancehub.security.JwtService;
import com.freelancehub.user.dto.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

  private final UserRepository userRepository;
  private final CompanyProfileRepository companyProfileRepository;
  private final FreelancerProfileRepository freelancerProfileRepository;
  private final PasswordEncoder passwordEncoder;
  private final JwtService jwtService;
  private final AuthenticationManager authenticationManager;

  @Transactional
  public AuthResponse register(RegisterRequest req) {
    if (userRepository.existsByEmail(req.email())) {
      throw ApiException.conflict("An account with this email already exists");
    }
    if (req.role() == Role.ADMIN) {
      throw ApiException.badRequest("Cannot self-register as admin");
    }

    User user = new User();
    user.setName(req.name());
    user.setEmail(req.email());
    user.setPasswordHash(passwordEncoder.encode(req.password()));
    user.setRole(req.role());
    user = userRepository.save(user);

    if (req.role() == Role.COMPANY) {
      CompanyProfile profile = new CompanyProfile();
      profile.setUser(user);
      profile.setCompanyName(req.companyName() != null ? req.companyName() : req.name());
      companyProfileRepository.save(profile);
    } else {
      FreelancerProfile profile = new FreelancerProfile();
      profile.setUser(user);
      profile.setTitle(req.title() != null ? req.title() : "");
      freelancerProfileRepository.save(profile);
    }

    return new AuthResponse(issueToken(user), toResponse(user));
  }

  public AuthResponse login(LoginRequest req) {
    authenticationManager.authenticate(
        new UsernamePasswordAuthenticationToken(req.email(), req.password()));

    User user = userRepository.findByEmail(req.email())
        .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

    if (user.isSuspended()) {
      throw ApiException.forbidden("This account has been suspended");
    }

    return new AuthResponse(issueToken(user), toResponse(user));
  }

  private String issueToken(User user) {
    Map<String, Object> claims = new HashMap<>();
    claims.put("userId", user.getId());
    claims.put("role", user.getRole().name());
    return jwtService.generateToken(user.getEmail(), claims);
  }

  public UserResponse toResponse(User user) {
    String companyName = null;
    String title = null;
    Double ratingAvg = null;
    Integer ratingCount = null;

    if (user.getRole() == Role.COMPANY) {
      companyName = companyProfileRepository.findById(user.getId()).map(CompanyProfile::getCompanyName).orElse(null);
    } else if (user.getRole() == Role.FREELANCER) {
      var fp = freelancerProfileRepository.findById(user.getId()).orElse(null);
      if (fp != null) {
        title = fp.getTitle();
        ratingAvg = fp.getRatingAvg();
        ratingCount = fp.getRatingCount();
      }
    }

    return new UserResponse(
        user.getId(), user.getName(), user.getEmail(), user.getRole(),
        user.getVerificationStatus(), user.isSuspended(),
        companyName, title, ratingAvg, ratingCount
    );
  }
}
