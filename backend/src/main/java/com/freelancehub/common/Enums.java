package com.freelancehub.common;

public final class Enums {
  private Enums() {
  }

  /** Parses client input into an enum; missing or unknown values become a 400 instead of a 500. */
  public static <E extends Enum<E>> E parse(Class<E> type, String value) {
    if (value == null || value.isBlank()) {
      throw ApiException.badRequest(type.getSimpleName() + " value is required");
    }
    try {
      return Enum.valueOf(type, value.trim().toUpperCase());
    } catch (IllegalArgumentException e) {
      throw ApiException.badRequest("Unknown " + type.getSimpleName() + ": " + value);
    }
  }
}
