package es.us.dp1.L5_5_26_27.cluedo.friendship;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.ObjectMapper;

import es.us.dp1.lx_xy_24_25.your_game_name.testing.ControllerTest;
import es.us.dp1.lx_xy_24_25.your_game_name.testing.SociableTest;
import io.qameta.allure.Story;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureTestDatabase
@ControllerTest
@SociableTest
@Story("HU-034: Gestión del listado de amistades")
class FriendshipManagementTests {

    private static final String URL = "/api/v1/community/friendships";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper mapper;

    @Autowired
    private FriendshipRepository repository;

    @AfterEach
    void cleanRequests() {
        repository.deleteAll();
    }

    private int send(String sender, int recipientId) throws Exception {
        String body = mvc.perform(post(URL + "/" + recipientId).with(user(sender).authorities(() -> "PLAYER")))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.id").isNumber())
                .andReturn().getResponse().getContentAsString();
        return mapper.readTree(body).get("id").asInt();
    }

    @ParameterizedTest
    @ValueSource(strings = { "BYP5449", "player2" })
    void bothFriendsSeeTheFriendshipAndEitherCanRemoveIt(String member) throws Exception {
        int id = send("BYP5449", 5);
        mvc.perform(patch(URL + "/requests/{id}/accept", id).with(user("player2")))
                .andExpect(status().isNoContent());
        for (String username : new String[] { "BYP5449", "player2" }) {
            mvc.perform(get(URL).with(user(username))).andExpect(status().isOk())
                    .andExpect(jsonPath("$.length()").value(1))
                    .andExpect(jsonPath("$[0].id").value(id))
                    .andExpect(jsonPath("$[0].status").value("ACCEPTED"));
        }
        mvc.perform(delete(URL + "/requests/{id}", id).with(user("player2"))).andExpect(status().isNotFound());
        mvc.perform(delete(URL + "/{id}", id).with(user("player3"))).andExpect(status().isNotFound());
        mvc.perform(delete(URL + "/{id}", id).with(user(member))).andExpect(status().isNoContent());
        for (String username : new String[] { "BYP5449", "player2" }) {
            mvc.perform(get(URL).with(user(username))).andExpect(jsonPath("$.length()").value(0));
        }
        send("BYP5449", 5);
    }

    @Test
    void onlyRecipientCanRejectAndInviteAgain() throws Exception {
        int id = send("BYP5449", 5);
        for (String username : new String[] { "BYP5449", "player3" }) {
            mvc.perform(patch(URL + "/requests/{id}/accept", id).with(user(username))).andExpect(status().isNotFound());
            mvc.perform(delete(URL + "/requests/{id}", id).with(user(username))).andExpect(status().isNotFound());
        }
        mvc.perform(delete(URL + "/{id}", id).with(user("BYP5449"))).andExpect(status().isNotFound());
        mvc.perform(delete(URL + "/requests/{id}", id).with(user("player2"))).andExpect(status().isNoContent());
        int newId = send("player2", 19);
        mvc.perform(patch(URL + "/requests/{id}/accept", id).with(user("player2"))).andExpect(status().isNotFound());
        mvc.perform(get(URL).with(user("BYP5449"))).andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(newId)).andExpect(jsonPath("$[0].status").value("PENDING"));
    }

    @Test
    void anonymousUsersCannotManageFriendships() throws Exception {
        mvc.perform(patch(URL + "/requests/1/accept")).andExpect(status().isUnauthorized());
        mvc.perform(delete(URL + "/requests/1")).andExpect(status().isUnauthorized());
        mvc.perform(delete(URL + "/1")).andExpect(status().isUnauthorized());
    }
}
