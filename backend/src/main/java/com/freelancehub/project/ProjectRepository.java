package com.freelancehub.project;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {
  List<Project> findByCompanyId(Long companyId);

  @Query("select p from Project p where "
      + "(:status is null or p.status = :status) "
      + "and (:category is null or p.category = :category) "
      + "and (:search is null or lower(p.title) like lower(concat('%', cast(:search as string), '%')) or lower(p.description) like lower(concat('%', cast(:search as string), '%'))) "
      + "and (:minBudget is null or p.budgetMax >= :minBudget) "
      + "and (:maxBudget is null or p.budgetMin <= :maxBudget)")
  List<Project> search(ProjectStatus status, String category, String search,
                        java.math.BigDecimal minBudget, java.math.BigDecimal maxBudget);
}
