package es.us.dp1.L5_5_26_27.cluedo.achievement;

import static org.hamcrest.Matchers.contains;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import es.us.dp1.lx_xy_24_25.your_game_name.testing.ControllerTest;
import es.us.dp1.lx_xy_24_25.your_game_name.testing.SociableTest;
import io.qameta.allure.Story;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureTestDatabase
@Transactional
@ControllerTest
@SociableTest
@Story("HU-037: Consultar el catálogo de logros disponibles")
class AchievementCatalogTests {

    private static final String URL = "/api/v1/achievements";
    @Autowired private MockMvc mvc;
    @Autowired private AchievementRepository achievements;

    @Test
    void playerCanReadInitialCatalog() throws Exception {
        mvc.perform(get(URL).with(user("BYP5449").authorities(() -> "PLAYER")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", contains("Detective Novato", "Maestro del Misterio",
                        "Caso resuelto", "Habitual de la mansión", "Veterano de la mansión")))
                .andExpect(jsonPath("$[*].metric", contains("GAMES_PLAYED", "GAMES_WON", "GAMES_WON",
                        "GAMES_PLAYED", "GAMES_PLAYED")))
                .andExpect(jsonPath("$[*].threshold", contains(1, 5, 1, 5, 20)));
    }

    @Test
    void playerCanReadCurrentRequirements() throws Exception {
        Achievement novice = achievements.findAllByOrderByIdAsc().get(0);
        novice.setThreshold(3);
        mvc.perform(get(URL).with(user("BYP5449").authorities(() -> "PLAYER")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(novice.getId()))
                .andExpect(jsonPath("$[0].name").value("Detective Novato"))
                .andExpect(jsonPath("$[0].description").value("Participa en tu primera partida."))
                .andExpect(jsonPath("$[0].metric").value("GAMES_PLAYED"))
                .andExpect(jsonPath("$[0].threshold").value(3))
                .andExpect(jsonPath("$[1].metric").value("GAMES_WON"))
                .andExpect(jsonPath("$[1].threshold").value(5));
    }

    @Test
    void emptyCatalogReturnsAnEmptyList() throws Exception {
        achievements.deleteAll();
        mvc.perform(get(URL).with(user("BYP5449").authorities(() -> "PLAYER")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void catalogRequiresLoginAndPlayersCannotCreateAchievements() throws Exception {
        mvc.perform(get(URL)).andExpect(status().isUnauthorized());
        mvc.perform(post(URL).with(user("BYP5449").authorities(() -> "PLAYER")))
                .andExpect(status().isForbidden());
    }
}
