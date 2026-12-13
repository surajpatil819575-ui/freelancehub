package com.freelancehub.project;

import jakarta.persistence.Embeddable;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
public class ProjectDocument {
  private String name;
  private long sizeKb;
  private String type;

  public ProjectDocument(String name, long sizeKb, String type) {
    this.name = name;
    this.sizeKb = sizeKb;
    this.type = type;
  }
}
