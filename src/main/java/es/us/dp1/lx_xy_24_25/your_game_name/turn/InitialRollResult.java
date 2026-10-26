package es.us.dp1.lx_xy_24_25.your_game_name.turn;

import java.util.List;

public record InitialRollResult(Integer playerId, Integer diceResult, boolean orderDetermined, List<PlayerRoll> players) {
}
