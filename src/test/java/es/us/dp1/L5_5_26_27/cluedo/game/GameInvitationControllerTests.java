package es.us.dp1.L5_5_26_27.cluedo.game;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.anonymous;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.http.MediaType;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import es.us.dp1.L5_5_26_27.cluedo.friendship.Friendship;
import es.us.dp1.L5_5_26_27.cluedo.friendship.FriendshipRepository;
import es.us.dp1.L5_5_26_27.cluedo.player.CharacterType;
import es.us.dp1.L5_5_26_27.cluedo.player.Player;
import es.us.dp1.L5_5_26_27.cluedo.player.PlayerRepository;
import es.us.dp1.L5_5_26_27.cluedo.user.User;
import es.us.dp1.L5_5_26_27.cluedo.user.UserService;
import es.us.dp1.lx_xy_24_25.your_game_name.testing.ControllerTest;
import es.us.dp1.lx_xy_24_25.your_game_name.testing.SociableTest;
import io.qameta.allure.Story;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureTestDatabase
@ControllerTest
@SociableTest
@Transactional
@WithMockUser(username = "BYP5449", authorities = "PLAYER")
@Story("HU-036: Invitaciones directas a amigos para unirse a partidas")
class GameInvitationControllerTests {

    @Autowired private MockMvc mvc;
    @Autowired private GameService games;
    @Autowired private GameRepository gameRepository;
    @Autowired private TransactionTemplate transactions;
    @Autowired private UserService users;
    @Autowired private FriendshipRepository friendships;
    @Autowired private GameInvitationRepository invitations;
    @Autowired private PlayerRepository players;

    private Game game;
    private User nico;
    private User friend;

    @BeforeEach
    void setUpLobby() {
        game = games.createGame("Sala de Nico", 3, CharacterType.AMAPOLA);
        nico = game.getHost();
        friend = users.findUser("player2");
    }

    private void befriend(User sender, User recipient) {
        Friendship request = friendships.save(new Friendship(sender, recipient));
        friendships.acceptPending(request.getId(), recipient);
    }

    private MockHttpServletRequestBuilder invite() {
        return post("/api/v1/games/{code}/invitations/{id}", game.getCode(), friend.getId());
    }

    private void addPlayer(User user) {
        Player player = new Player();
        player.setUser(user);
        player.setGame(game);
        player.setCharacter(CharacterType.RUBIO);
        players.save(player);
        game.getPlayers().add(player);
    }

    @ParameterizedTest
    @ValueSource(booleans = {true, false})
    void sendsOneInvitationWithoutAddingTheFriend(boolean nicoSentFriendRequest) throws Exception {
        if (nicoSentFriendRequest) befriend(nico, friend);
        else befriend(friend, nico);

        mvc.perform(invite()).andExpect(status().isCreated());

        var saved = invitations.findAll();
        assertEquals(1, saved.size());
        assertEquals(game.getId(), saved.get(0).getGame().getId());
        assertEquals(friend.getId(), saved.get(0).getRecipient().getId());
        assertEquals(1, players.findByGameOrderByIdAsc(game).size());
        mvc.perform(invite()).andExpect(status().isBadRequest());
    }

    @Test
    void onlyTheHostCanInvite() throws Exception {
        addPlayer(users.findUser("player3"));
        befriend(nico, friend);
        mvc.perform(invite().with(user("player3").authorities(() -> "PLAYER"))).andExpect(status().isForbidden());
        mvc.perform(invite().with(anonymous())).andExpect(status().isUnauthorized());
        assertEquals(0, invitations.count());
    }

    @Test
    void doesNotInviteStrangersOrPendingFriends() throws Exception {
        mvc.perform(invite()).andExpect(status().isBadRequest());
        friendships.save(new Friendship(nico, friend));
        mvc.perform(invite()).andExpect(status().isBadRequest());
        assertEquals(0, invitations.count());
    }

    @Test
    void cannotInviteSomeoneAlreadyInTheLobby() throws Exception {
        befriend(nico, friend);
        addPlayer(friend);
        mvc.perform(invite()).andExpect(status().isBadRequest());
        assertEquals(0, invitations.count());
    }

    @Test
    void cannotInviteWhenTheLobbyIsFull() throws Exception {
        befriend(nico, friend);
        game.setMaxPlayers(2);
        addPlayer(users.findUser("player3"));
        mvc.perform(invite()).andExpect(status().isBadRequest());
        assertEquals(0, invitations.count());
    }

    @ParameterizedTest
    @EnumSource(value = GameStatus.class, names = {"STARTED", "ENDED"})
    void cannotInviteAfterTheGameStarts(GameStatus status) throws Exception {
        befriend(nico, friend);
        game.setStatus(status);
        mvc.perform(invite()).andExpect(status().isBadRequest());
        assertEquals(0, invitations.count());
    }

    private static final String INBOX = "/api/v1/games/invitations";

    private MockHttpServletRequestBuilder accept(int id, String username, String character) {
        return post(INBOX + "/{id}/accept", id).with(user(username).authorities(() -> "PLAYER"))
                .contentType(MediaType.APPLICATION_JSON).content("{\"character\":\"" + character + "\"}");
    }

    @Test
    void onlyTheRecipientCanReadAndAnswerAnInvitation() throws Exception {
        int id = invitations.save(new GameInvitation(game, friend)).getId();
        mvc.perform(get(INBOX).with(user("player2").authorities(() -> "PLAYER")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(id)).andExpect(jsonPath("$[0].gameCode").value(game.getCode()))
                .andExpect(jsonPath("$[0].gameName").value("Sala de Nico"))
                .andExpect(jsonPath("$[0].hostUsername").value("BYP5449"));
        mvc.perform(get(INBOX)).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(accept(id, "player3", "RUBIO")).andExpect(status().isNotFound());
        mvc.perform(delete(INBOX + "/{id}", id)).andExpect(status().isNotFound());
        mvc.perform(get(INBOX).with(anonymous())).andExpect(status().isUnauthorized());

        mvc.perform(delete(INBOX + "/{id}", id).with(user("player2").authorities(() -> "PLAYER")))
                .andExpect(status().isNoContent());
        mvc.perform(accept(id, "player2", "RUBIO")).andExpect(status().isNotFound());
        assertEquals(0, invitations.count());
        assertEquals(1, players.findByGameOrderByIdAsc(game).size());
    }

    @Test
    void canRetryWithAnotherCharacterAndJoinOnlyOnce() throws Exception {
        int id = invitations.save(new GameInvitation(game, friend)).getId();
        mvc.perform(accept(id, "player2", "DESCONOCIDO")).andExpect(status().isBadRequest());
        mvc.perform(accept(id, "player2", "AMAPOLA")).andExpect(status().isBadRequest());
        assertEquals(1, invitations.count());

        mvc.perform(accept(id, "player2", "RUBIO")).andExpect(status().isNoContent());
        mvc.perform(accept(id, "player2", "RUBIO")).andExpect(status().isNotFound());
        assertEquals(CharacterType.RUBIO, players.findByGameAndUser(game, friend).orElseThrow().getCharacter());
        assertEquals(2, players.findByGameOrderByIdAsc(game).size());
        assertEquals(0, invitations.count());
    }

    @ParameterizedTest
    @EnumSource(value = GameStatus.class, names = {"STARTED", "ENDED"})
    void cannotAcceptAfterTheLobbyCloses(GameStatus newStatus) throws Exception {
        int id = invitations.save(new GameInvitation(game, friend)).getId();
        game.setStatus(newStatus);
        mvc.perform(accept(id, "player2", "RUBIO")).andExpect(status().isBadRequest());
        assertTrue(players.findByGameAndUser(game, friend).isEmpty());
    }

    @Test
    void cannotAcceptAfterTheLastSeatIsTaken() throws Exception {
        game.setMaxPlayers(2);
        int id = invitations.save(new GameInvitation(game, friend)).getId();
        addPlayer(users.findUser("player3"));
        mvc.perform(accept(id, "player2", "BLANCO")).andExpect(status().isBadRequest());
        assertEquals(2, players.findByGameOrderByIdAsc(game).size());
        assertTrue(players.findByGameAndUser(game, friend).isEmpty());
    }

    @Test
    void joiningByCodeAlsoClearsTheInvitation() throws Exception {
        int id = invitations.save(new GameInvitation(game, friend)).getId();
        mvc.perform(post("/api/v1/games/{code}/players", game.getCode())
                .with(user("player2").authorities(() -> "PLAYER"))
                .contentType(MediaType.APPLICATION_JSON).content("{\"character\":\"RUBIO\"}"))
                .andExpect(status().isCreated());
        mvc.perform(accept(id, "player2", "RUBIO")).andExpect(status().isNotFound());
        assertEquals(0, invitations.count());
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void invitationAndCodeCompeteForTheSameLastSeat() throws Exception {
        try (var executor = Executors.newFixedThreadPool(2)) {
            game.setMaxPlayers(2);
            gameRepository.save(game);
            int id = invitations.save(new GameInvitation(game, friend)).getId();
            var start = new CyclicBarrier(2);
            var invited = executor.submit(() -> {
                start.await(10, TimeUnit.SECONDS);
                return mvc.perform(accept(id, "player2", "RUBIO")).andReturn().getResponse().getStatus();
            });
            var byCode = executor.submit(() -> {
                start.await(10, TimeUnit.SECONDS);
                return mvc.perform(post("/api/v1/games/{code}/players", game.getCode())
                        .with(user("player3").authorities(() -> "PLAYER"))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"character\":\"BLANCO\"}"))
                        .andReturn().getResponse().getStatus();
            });
            int invitedStatus = invited.get(20, TimeUnit.SECONDS);
            int byCodeStatus = byCode.get(20, TimeUnit.SECONDS);
            assertTrue((invitedStatus == 204 && byCodeStatus == 400) || (invitedStatus == 400 && byCodeStatus == 201),
                    "Invitación: " + invitedStatus + ", código: " + byCodeStatus);
            assertEquals(2, players.findByGameOrderByIdAsc(game).size());
        } finally {
            transactions.executeWithoutResult(status -> {
                invitations.removeForPlayer(game, friend);
                players.deleteAll(players.findByGameOrderByIdAsc(game));
                gameRepository.deleteById(game.getId());
            });
        }
    }
}
