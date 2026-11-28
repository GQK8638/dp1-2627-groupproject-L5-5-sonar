package es.us.dp1.L5_5_26_27.cluedo.game;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.anonymous;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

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
import org.springframework.transaction.annotation.Transactional;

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
}
