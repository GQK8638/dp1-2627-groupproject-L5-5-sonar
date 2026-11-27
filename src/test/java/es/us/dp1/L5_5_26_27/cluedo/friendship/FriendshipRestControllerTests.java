package es.us.dp1.L5_5_26_27.cluedo.friendship;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import es.us.dp1.lx_xy_24_25.your_game_name.testing.ControllerTest;
import es.us.dp1.lx_xy_24_25.your_game_name.testing.SociableTest;
import io.qameta.allure.Story;
import io.qameta.allure.Epic;
import io.qameta.allure.Feature;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureTestDatabase
@ControllerTest
@SociableTest
@Story("HU-033: Enviar una invitación de amistad a otro usuario")
@Epic("Friendship Module")
@Feature("Friend requests")
class FriendshipRestControllerTests {

    private static final String URL = "/api/v1/community/friendships";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private FriendshipRepository repository;

    @Autowired
    private JdbcTemplate jdbc;

    @AfterEach
    void cleanRequests() {
        repository.deleteAll();
    }

    private ResultActions send(String username, int recipientId) throws Exception {
        return mvc.perform(post(URL + "/" + recipientId).with(user(username).authorities(() -> "PLAYER")));
    }

    @Test
    void onlyParticipantsCanSeeTheirRequest() throws Exception {
        send("BYP5449", 5).andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"));
        for (String username : new String[] { "BYP5449", "player2" }) {
            mvc.perform(get(URL).with(user(username))).andExpect(status().isOk())
                    .andExpect(jsonPath("$.length()").value(1))
                    .andExpect(jsonPath("$[0].sender").value("BYP5449"))
                    .andExpect(jsonPath("$[0].recipient").value("player2"));
        }
        mvc.perform(get(URL).with(user("player3"))).andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void rejectsRequestsToSelfAndMissingUsers() throws Exception {
        send("BYP5449", 19).andExpect(status().isBadRequest());
        send("BYP5449", 999999).andExpect(status().isNotFound());
    }

    @Test
    void rejectsRepeatedAndReciprocalRequests() throws Exception {
        send("BYP5449", 5).andExpect(status().isCreated());
        send("BYP5449", 5).andExpect(status().isBadRequest());
        send("player2", 19).andExpect(status().isBadRequest());
        mvc.perform(get(URL).with(user("BYP5449"))).andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void cannotInviteAnExistingFriend() throws Exception {
        send("BYP5449", 5).andExpect(status().isCreated());
        int updated = jdbc.update("update friendship set status = 'ACCEPTED' where pair_key = ?", "5:19");
        assertEquals(1, updated);
        send("player2", 19).andExpect(status().isBadRequest());
    }

    @Test
    void anonymousUsersCannotReadOrSendRequests() throws Exception {
        mvc.perform(get(URL)).andExpect(status().isUnauthorized());
        mvc.perform(post(URL + "/5")).andExpect(status().isUnauthorized());
    }
}
