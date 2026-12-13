package com.freelancehub.security;

import com.freelancehub.common.ApiException;
import com.freelancehub.user.User;
import com.freelancehub.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/** Small helper to resolve the authenticated User entity for the current request. */
@Component
@RequiredArgsConstructor
public class CurrentUser {

  private final UserRepository userRepository;

  public User get() {
    Authentication auth = SecurityContextHolder.getContext().getAuthentication();
    if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
      throw new ApiException(HttpStatus.UNAUTHORIZED, "Not authenticated");
    }
    String email = auth.getName();
    return userRepository.findByEmail(email)
        .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found"));
  }
}
