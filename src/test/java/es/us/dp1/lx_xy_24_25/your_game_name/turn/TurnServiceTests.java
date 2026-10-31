package es.us.dp1.lx_xy_24_25.your_game_name.turn;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;

import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;
import es.us.dp1.lx_xy_24_25.your_game_name.game.GameService;
import es.us.dp1.lx_xy_24_25.your_game_name.player.CharacterType;
import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;
import es.us.dp1.lx_xy_24_25.your_game_name.player.PlayerRepository;
import io.qameta.allure.Epic;
import io.qameta.allure.Feature;
import io.qameta.allure.Owner;

@Epic("Turn Module")
@Feature("Initial Roll & Turn Order")
@Owner("DP1-team")
@SpringBootTest
@AutoConfigureTestDatabase
class TurnServiceTests {

    @Autowired
    private TurnService turnService;

    @Autowired
    private GameService gameService;

    @Autowired
    private PlayerRepository playerRepository;

    @Autowired
    private TurnRepository turnRepository;

    private void asUser(String username) {
        var auth = new UsernamePasswordAuthenticationToken(
                username, "0wn3r",
                List.of(new SimpleGrantedAuthority("PLAYER")));
        var context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
    }

    private Game createAndStartGame(String roomName) {
        asUser("player1");
        Game game = gameService.createGame(roomName, 3, CharacterType.AMAPOLA);
        String code = game.getCode();

        asUser("player2");
        gameService.joinGame(code, CharacterType.RUBIO);

        asUser("player3");
        gameService.joinGame(code, CharacterType.BLANCO);

        asUser("player1");
        return gameService.startGame(code);
    }

    @Test
    @Transactional
    void shouldPerformInitialRoll() {
        Game game = createAndStartGame("SalaTestTirada1");
        String code = game.getCode();

        asUser("player1");
        InitialRollResult result = turnService.initialRoll(code);

        assertNotNull(result);
        assertNotNull(result.diceResult());
        assertTrue(result.diceResult() >= 2 && result.diceResult() <= 12);
        assertFalse(result.orderDetermined());

        Player p1 = playerRepository.findByGameAndUser(game, game.getHost()).orElseThrow();
        assertNotNull(p1.getInitialDiceOne());
        assertNotNull(p1.getInitialDiceTwo());
        assertEquals(result.diceResult(), p1.getInitialDiceResult());
    }

    @Test
    @Transactional
    void shouldFailWhenPlayerRollsTwice() {
        Game game = createAndStartGame("SalaTestTirada2");
        String code = game.getCode();

        asUser("player1");
        turnService.initialRoll(code);

        assertThrows(IllegalArgumentException.class, () -> turnService.initialRoll(code));
    }

    @Test
    @Transactional
    void shouldDetermineOrderAndStartFirstTurnWhenAllPlayersRoll() {
        Game game = createAndStartGame("SalaTestTirada3");
        String code = game.getCode();

        asUser("player1");
        InitialRollResult r1 = turnService.initialRoll(code);
        assertFalse(r1.orderDetermined());

        asUser("player2");
        InitialRollResult r2 = turnService.initialRoll(code);
        assertFalse(r2.orderDetermined());

        asUser("player3");
        InitialRollResult r3 = turnService.initialRoll(code);
        assertTrue(r3.orderDetermined());

        List<Player> players = playerRepository.findByGameOrderByIdAsc(game);
        for (Player p : players) {
            assertNotNull(p.getInitialDiceResult());
            assertNotNull(p.getTurnOrder());
            assertTrue(p.getTurnOrder() >= 1 && p.getTurnOrder() <= 3);
        }

        // El turno activo debe estar creado para el jugador con turnOrder 1
        Turn activeTurn = turnRepository.findFirstByGameAndStatusOrderByTurnNumberDesc(game, TurnStatus.ACTIVE)
                .orElse(null);
        assertNotNull(activeTurn);
        assertEquals(1, activeTurn.getTurnNumber());
        assertEquals(1, activeTurn.getPlayer().getTurnOrder());
    }
}

