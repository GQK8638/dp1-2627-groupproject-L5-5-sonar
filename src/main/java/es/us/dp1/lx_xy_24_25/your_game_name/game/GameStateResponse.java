package es.us.dp1.lx_xy_24_25.your_game_name.game;

import java.util.List;

import es.us.dp1.lx_xy_24_25.your_game_name.board.Board;
import es.us.dp1.lx_xy_24_25.your_game_name.card.GameCard;
import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.Turn;
import es.us.dp1.lx_xy_24_25.your_game_name.user.User;
import es.us.dp1.lx_xy_24_25.your_game_name.weapon.WeaponToken;

public record GameStateResponse(
		Integer id,
		String name,
		String code,
		Integer maxPlayers,
		GameStatus status,
		User host,
		List<Player> players,
		Board board,
		Turn activeTurn,
		List<WeaponToken> weaponTokens,
		List<GameCard> myHand,
		List<GameCard> faceUpCards,
		boolean solutionSaved,
		Player winner) {

	public static GameStateResponse from(
			Game game,
			Turn activeTurn,
			List<WeaponToken> weaponTokens,
			List<GameCard> myHand,
			List<GameCard> faceUpCards) {
		return new GameStateResponse(
				game.getId(),
				game.getName(),
				game.getCode(),
				game.getMaxPlayers(),
				game.getStatus(),
				game.getHost(),
				game.getPlayers(),
				game.getBoard(),
				activeTurn,
				weaponTokens,
				myHand,
				faceUpCards,
				game.getSolution() != null,
				game.getWinner());
	}
}
