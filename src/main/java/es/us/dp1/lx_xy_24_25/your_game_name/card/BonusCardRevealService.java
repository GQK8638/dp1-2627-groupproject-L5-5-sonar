package es.us.dp1.lx_xy_24_25.your_game_name.card;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import es.us.dp1.lx_xy_24_25.your_game_name.exceptions.AccessDeniedException;
import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;
import es.us.dp1.lx_xy_24_25.your_game_name.game.GameRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;
import es.us.dp1.lx_xy_24_25.your_game_name.player.PlayerRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.user.UserService;

@Service
public class BonusCardRevealService {

	private final GameRepository gameRepository;
	private final PlayerRepository playerRepository;
	private final UserService userService;
	private final CardService cardService;

	public BonusCardRevealService(
			GameRepository gameRepository,
			PlayerRepository playerRepository,
			UserService userService,
			CardService cardService) {
		this.gameRepository = gameRepository;
		this.playerRepository = playerRepository;
		this.userService = userService;
		this.cardService = cardService;
	}

	@Transactional
	public BonusCardRevealResponse reveal(String code, Integer revealId, Integer cardId) {
		String normalizedCode = normalizeCode(code);
		Game game = gameRepository.findByCode(normalizedCode)
				.orElseThrow(() -> new IllegalArgumentException("Partida no encontrada"));
		Player player = playerRepository.findByGameAndUser(game, userService.findCurrentUser())
				.orElseThrow(() -> new AccessDeniedException("No perteneces a esta partida"));
		return BonusCardRevealResponse.from(
				cardService.revealCardToEveryone(revealId, game, player, cardId));
	}

	private String normalizeCode(String code) {
		if (code == null || code.isBlank()) {
			throw new IllegalArgumentException("El código de la partida es obligatorio");
		}
		String normalized = code.trim().toUpperCase();
		return normalized.startsWith("#") ? normalized.substring(1) : normalized;
	}
}
