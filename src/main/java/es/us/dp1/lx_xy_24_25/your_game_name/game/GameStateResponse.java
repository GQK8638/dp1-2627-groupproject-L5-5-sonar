package es.us.dp1.lx_xy_24_25.your_game_name.game;

import java.util.List;

import es.us.dp1.lx_xy_24_25.your_game_name.board.Board;
import es.us.dp1.lx_xy_24_25.your_game_name.card.BonusCard;
import es.us.dp1.lx_xy_24_25.your_game_name.card.BonusCardRevealResponse;
import es.us.dp1.lx_xy_24_25.your_game_name.card.BonusCardResponse;
import es.us.dp1.lx_xy_24_25.your_game_name.card.GameCard;
import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;
import es.us.dp1.lx_xy_24_25.your_game_name.suggestion.SuggestionResponse;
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
		List<BonusCardResponse> myBonusCards,
		List<GameCard> faceUpCards,
		boolean solutionSaved,
		Player winner,
		SuggestionResponse activeSuggestion,
		List<BonusCardRevealResponse> pendingBonusReveals,
		List<BonusCardRevealResponse> publicBonusReveals) {

	public static GameStateResponse from(
			Game game,
			Turn activeTurn,
			List<WeaponToken> weaponTokens,
			List<GameCard> myHand,
			List<BonusCard> myBonusCards,
			List<GameCard> faceUpCards) {
		return from(game, activeTurn, weaponTokens, myHand, myBonusCards, faceUpCards, null, List.of(), List.of());
	}

	public static GameStateResponse from(
			Game game,
			Turn activeTurn,
			List<WeaponToken> weaponTokens,
			List<GameCard> myHand,
			List<BonusCard> myBonusCards,
			List<GameCard> faceUpCards,
			SuggestionResponse activeSuggestion) {
		return from(game, activeTurn, weaponTokens, myHand, myBonusCards, faceUpCards,
				activeSuggestion, List.of(), List.of());
	}

	public static GameStateResponse from(
			Game game,
			Turn activeTurn,
			List<WeaponToken> weaponTokens,
			List<GameCard> myHand,
			List<BonusCard> myBonusCards,
			List<GameCard> faceUpCards,
			SuggestionResponse activeSuggestion,
			List<BonusCardRevealResponse> pendingBonusReveals,
			List<BonusCardRevealResponse> publicBonusReveals) {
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
				myBonusCards.stream().map(BonusCardResponse::from).toList(),
				faceUpCards,
				game.getSolution() != null,
				game.getWinner(),
				activeSuggestion,
				pendingBonusReveals,
				publicBonusReveals);
	}
}
