package com.freelancehub.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.Map;
import java.util.function.Function;

@Service
public class JwtService {

  private final SecretKey key;
  private final long expirationMs;

  public JwtService(@Value("${app.jwt.secret}") String secret,
                     @Value("${app.jwt.expiration-ms}") long expirationMs) {
    // Pads/derives a valid HMAC-SHA key from the configured secret string.
    this.key = Keys.hmacShaKeyFor(pad(secret));
    this.expirationMs = expirationMs;
  }

  private static byte[] pad(String secret) {
    byte[] bytes = secret.getBytes();
    if (bytes.length >= 32) return bytes;
    byte[] padded = new byte[32];
    System.arraycopy(bytes, 0, padded, 0, bytes.length);
    return padded;
  }

  public String generateToken(String subjectEmail, Map<String, Object> claims) {
    Date now = new Date();
    Date expiry = new Date(now.getTime() + expirationMs);
    return Jwts.builder()
        .claims(claims)
        .subject(subjectEmail)
        .issuedAt(now)
        .expiration(expiry)
        .signWith(key)
        .compact();
  }

  public String extractEmail(String token) {
    return extractClaim(token, Claims::getSubject);
  }

  public Long extractUserId(String token) {
    Object v = extractAllClaims(token).get("userId");
    if (v == null) return null;
    return Long.valueOf(v.toString());
  }

  public String extractRole(String token) {
    return extractAllClaims(token).get("role", String.class);
  }

  public boolean isValid(String token, String expectedEmail) {
    final String email = extractEmail(token);
    return email.equals(expectedEmail) && !isExpired(token);
  }

  private boolean isExpired(String token) {
    return extractClaim(token, Claims::getExpiration).before(new Date());
  }

  private <T> T extractClaim(String token, Function<Claims, T> resolver) {
    return resolver.apply(extractAllClaims(token));
  }

  private Claims extractAllClaims(String token) {
    return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
  }
}
