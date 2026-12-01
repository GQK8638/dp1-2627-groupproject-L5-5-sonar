package es.us.dp1.L5_5_26_27.cluedo.achievement;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

interface AchievementRepository extends JpaRepository<Achievement, Integer> {

    List<Achievement> findAllByOrderByIdAsc();
}
