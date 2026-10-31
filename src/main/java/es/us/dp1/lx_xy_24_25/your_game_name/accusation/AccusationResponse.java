package es.us.dp1.lx_xy_24_25.your_game_name.accusation;

import java.util.List;

import es.us.dp1.lx_xy_24_25.your_game_name.card.GameCard;
import es.us.dp1.lx_xy_24_25.your_game_name.game.GameStatus;
import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;

public record AccusationResponse(
		boolean correct,
		GameStatus gameStatus,
		Player winner,
		List<GameCard> revealedHiddenCards) {
}
