package com.freelancehub.user;

import com.freelancehub.security.CurrentUser;
import com.freelancehub.user.dto.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

  private final AuthService authService;
  private final ProfileService profileService;
  private final CurrentUser currentUser;

  @PostMapping("/register")
  public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
    return authService.register(request);
  }

  @PostMapping("/login")
  public AuthResponse login(@Valid @RequestBody LoginRequest request) {
    return authService.login(request);
  }

  @GetMapping("/me")
  public UserResponse me() {
    return authService.toResponse(currentUser.get());
  }

  @PutMapping("/me")
  public UserResponse updateMe(@RequestBody UpdateProfileRequest request) {
    User user = currentUser.get();
    return profileService.updateProfile(user, request);
  }
}
