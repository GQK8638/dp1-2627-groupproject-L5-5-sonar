package es.us.dp1.L5_5_26_27.cluedo.presence;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Instant;
import java.util.Map;

import com.fasterxml.jackson.databind.ObjectMapper;
import es.us.dp1.lx_xy_24_25.your_game_name.testing.ControllerTest;
import es.us.dp1.lx_xy_24_25.your_game_name.testing.SociableTest;
import io.qameta.allure.Story;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureTestDatabase
@Transactional
@ControllerTest
@SociableTest
@Story("HU-035: Notificación de amigos en línea en el inicio")
class PresenceControllerTests {

    private static final String PRESENCE = "/api/v1/community/presence";
    private static final String FRIENDSHIPS = "/api/v1/community/friendships";

    @Autowired private MockMvc mvc;
    @Autowired private ObjectMapper mapper;
    @Autowired private EntityManager entities;

    private String signIn(String username, String password) throws Exception {
        String response = mvc.perform(post("/api/v1/auth/signin").contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("username", username, "password", password))))
            .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return "Bearer " + mapper.readTree(response).get("token").asText();
    }

    private int invite(String sender, int recipientId) throws Exception {
        String response = mvc.perform(post(FRIENDSHIPS + "/{id}", recipientId).header("Authorization", sender))
            .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return mapper.readTree(response).get("id").asInt();
    }

    private int befriendNico(String sender, String nico) throws Exception {
        int id = invite(sender, 19);
        mvc.perform(patch(FRIENDSHIPS + "/requests/{id}/accept", id).header("Authorization", nico))
            .andExpect(status().isNoContent());
        return id;
    }

    private void heartbeat(String token) throws Exception {
        mvc.perform(put(PRESENCE).header("Authorization", token)).andExpect(status().isNoContent());
    }

    private void expectFriend(String viewer, String name, boolean online) throws Exception {
        mvc.perform(get(PRESENCE + "/friends").header("Authorization", viewer))
            .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1))
            .andExpect(jsonPath("$[0].username").value(name)).andExpect(jsonPath("$[0].online").value(online));
    }

    @Test
    void onlyAcceptedFriendsCanSeeEachOthersPresence() throws Exception {
        String nico = signIn("BYP5449", "0wn3r");
        String friend = signIn("player2", "0wn3r");
        String stranger = signIn("player3", "0wn3r");
        int friendship = befriendNico(friend, nico);
        invite(nico, 6);
        heartbeat(stranger);
        heartbeat(nico);
        mvc.perform(get(PRESENCE + "/friends").header("Authorization", nico))
            .andExpect(jsonPath("$[0].id").value(5));
        expectFriend(nico, "player2", false);
        expectFriend(friend, "BYP5449", true);
        mvc.perform(get(PRESENCE + "/friends").header("Authorization", stranger))
            .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(delete(FRIENDSHIPS + "/{id}", friendship).header("Authorization", friend))
            .andExpect(status().isNoContent());
        mvc.perform(get(PRESENCE + "/friends").header("Authorization", nico))
            .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void signOutClosesOnlyOneSessionAndLateHeartbeatsDoNotReactivateIt() throws Exception {
        String nico = signIn("BYP5449", "0wn3r");
        String first = signIn("player2", "0wn3r");
        String second = signIn("player2", "0wn3r");
        assertNotEquals(first, second);
        befriendNico(first, nico);
        heartbeat(first);
        heartbeat(second);
        mvc.perform(post("/api/v1/auth/signout").header("Authorization", first)).andExpect(status().isOk());
        expectFriend(nico, "player2", true);
        mvc.perform(post("/api/v1/auth/signout").header("Authorization", second)).andExpect(status().isOk());
        heartbeat(first);
        expectFriend(nico, "player2", false);
    }

    @Test
    void aHeartbeatExtendsPresenceForNinetySecondsAndRestoresAnInactiveSession() throws Exception {
        String friend = signIn("player2", "0wn3r");
        String nico = signIn("BYP5449", "0wn3r");
        befriendNico(friend, nico);
        Instant before = Instant.now();
        heartbeat(friend);
        Instant after = Instant.now();
        Instant deadline = entities.createQuery("select s.onlineUntil from PresenceSession s", Instant.class)
            .getSingleResult();
        assertFalse(deadline.isBefore(before.plusSeconds(90)));
        assertFalse(deadline.isAfter(after.plusSeconds(90)));
        entities.createQuery("update PresenceSession s set s.onlineUntil = :past")
            .setParameter("past", before).executeUpdate();
        entities.clear();
        expectFriend(nico, "player2", false);
        heartbeat(friend);
        expectFriend(nico, "player2", true);
    }

    @Test
    void renewingTheProfileTokenKeepsTheSamePresenceSession() throws Exception {
        String nico = signIn("BYP5449", "0wn3r");
        String friend = signIn("player2", "0wn3r");
        befriendNico(friend, nico);
        heartbeat(nico);
        String response = mvc.perform(put("/api/v1/profile").header("Authorization", nico)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"NicoPrueba\",\"email\":\"nico@example.test\"}"))
            .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        expectFriend(friend, "NicoPrueba", true);
        String renewed = "Bearer " + mapper.readTree(response).get("token").asText();
        mvc.perform(post("/api/v1/auth/signout").header("Authorization", renewed)).andExpect(status().isOk());
        expectFriend(friend, "NicoPrueba", false);
    }

    @Test
    void presenceIsAvailableOnlyToAuthenticatedPlayers() throws Exception {
        mvc.perform(get(PRESENCE + "/friends")).andExpect(status().isUnauthorized());
        mvc.perform(put(PRESENCE)).andExpect(status().isUnauthorized());
        String admin = signIn("admin1", "4dm1n");
        mvc.perform(get(PRESENCE + "/friends").header("Authorization", admin)).andExpect(status().isForbidden());
        mvc.perform(put(PRESENCE).header("Authorization", admin)).andExpect(status().isForbidden());
    }
}
