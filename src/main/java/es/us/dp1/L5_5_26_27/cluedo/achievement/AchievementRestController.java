package es.us.dp1.L5_5_26_27.cluedo.achievement;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
@RequestMapping("/api/v1/achievements")
@SecurityRequirement(name = "bearerAuth")
class AchievementRestController {

    private final AchievementRepository achievements;

    AchievementRestController(AchievementRepository achievements) {
        this.achievements = achievements;
    }

    @GetMapping
    public List<Achievement> catalog() {
        return achievements.findAllByOrderByIdAsc();
    }
}
