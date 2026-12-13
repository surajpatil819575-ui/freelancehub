package com.freelancehub.project;

import jakarta.persistence.Embeddable;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
public class RequirementItem {
  private String label;
  private String details;
  private boolean mandatory;

  public RequirementItem(String label, String details, boolean mandatory) {
    this.label = label;
    this.details = details;
    this.mandatory = mandatory;
  }
}
