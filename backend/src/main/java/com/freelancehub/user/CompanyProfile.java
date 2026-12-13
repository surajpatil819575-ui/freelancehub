package com.freelancehub.user;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "company_profile")
@Getter
@Setter
@NoArgsConstructor
public class CompanyProfile {

  @Id
  private Long id; // shares PK with User (id of the owning user)

  @OneToOne(fetch = FetchType.LAZY)
  @MapsId
  @JoinColumn(name = "id")
  private User user;

  private String companyName;
  private String industry;
  private String website;

  @Column(length = 2000)
  private String description;
}
