package es.us.dp1.lx_xy_24_25.your_game_name.suggestion;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import es.us.dp1.lx_xy_24_25.your_game_name.board.BoardService;
import es.us.dp1.lx_xy_24_25.your_game_name.board.Box;
import es.us.dp1.lx_xy_24_25.your_game_name.board.RoomType;
import es.us.dp1.lx_xy_24_25.your_game_name.card.BonusCard;
import es.us.dp1.lx_xy_24_25.your_game_name.card.BonusCardEffect;
import es.us.dp1.lx_xy_24_25.your_game_name.card.CardService;
import es.us.dp1.lx_xy_24_25.your_game_name.card.CharacterCard;
import es.us.dp1.lx_xy_24_25.your_game_name.card.GameCard;
import es.us.dp1.lx_xy_24_25.your_game_name.card.RoomCard;
import es.us.dp1.lx_xy_24_25.your_game_name.card.WeaponCard;
import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;
import es.us.dp1.lx_xy_24_25.your_game_name.game.GameRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.game.GameStatus;
import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;
import es.us.dp1.lx_xy_24_25.your_game_name.player.PlayerRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.Turn;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.TurnRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.TurnService;
import es.us.dp1.lx_xy_24_25.your_game_name.turn.TurnStatus;
import es.us.dp1.lx_xy_24_25.your_game_name.user.User;
import es.us.dp1.lx_xy_24_25.your_game_name.user.UserService;
import es.us.dp1.lx_xy_24_25.your_game_name.weapon.WeaponTokenService;

@Service
public class SuggestionService {

	private final GameRepository gameRepository;
	private final PlayerRepository playerRepository;
	private final TurnRepository turnRepository;
	private final SuggestionRepository suggestionRepository;
	private final BoardService boardService;
	private final WeaponTokenService weaponTokenService;
	private final CardService cardService;
	private final UserService userService;
	private final TurnService turnService;

	public SuggestionService(
			GameRepository gameRepository,
			PlayerRepository playerRepository,
			TurnRepository turnRepository,
			SuggestionRepository suggestionRepository,
			BoardService boardService,
			WeaponTokenService weaponTokenService,
			CardService cardService,
			UserService userService,
			TurnService turnService) {
		this.gameRepository = gameRepository;
		this.playerRepository = playerRepository;
		this.turnRepository = turnRepository;
		this.suggestionRepository = suggestionRepository;
		this.boardService = boardService;
		this.weaponTokenService = weaponTokenService;
		this.cardService = cardService;
		this.userService = userService;
		this.turnService = turnService;
	}

	@Transactional
	public SuggestionResponse suggest(String code, SuggestionRequest request) {
		String normalizedCode = normalizeCode(code);
		Game game = gameRepository.findByCode(normalizedCode)
				.orElseThrow(() -> new IllegalArgumentException("Partida no encontrada"));
		if (game.getStatus() != GameStatus.STARTED) {
			throw new IllegalArgumentException("La partida no está en curso");
		}

		User currentUser = userService.findCurrentUser();
		Player player = playerRepository.findByGameAndUser(game, currentUser)
				.orElseThrow(() -> new IllegalArgumentException("No perteneces a esta partida"));
		if (player.isEliminated()) {
			throw new IllegalArgumentException("El jugador eliminado no puede formular una sugerencia");
		}

		Turn turn = turnRepository.findFirstByGameAndStatusOrderByTurnNumberDesc(game, TurnStatus.ACTIVE)
				.orElseThrow(() -> new IllegalArgumentException("No hay un turno activo"));
		if (!turn.getPlayer().getId().equals(player.getId())) {
			throw new IllegalArgumentException("No es tu turno");
		}
		turnService.validateAction(turn);

		Box currentBox = player.getCurrentBox();
		if (currentBox == null || currentBox.getRoom() == null || !currentBox.getRoom().isCardRoom()) {
			throw new IllegalArgumentException("Solo puedes formular una sugerencia desde una habitación");
		}

		RoomType currentRoom = currentBox.getRoom();
		if (request.room() != null && request.room() != currentRoom) {
			throw new IllegalArgumentException(
					"Solo puedes formular una sugerencia en la habitación en la que te encuentras");
		}

		if (suggestionRepository.findByTurn(turn).isPresent() || turn.getSuggestion() != null) {
			throw new IllegalArgumentException("Ya has formulado una sugerencia en este turno");
		}

		weaponTokenService.teleportWeaponToRoom(game, request.weapon(), currentRoom);
		playerRepository.findByGameAndCharacter(game, request.character())
				.ifPresent(suspectPlayer -> boardService.teleportPlayerToRoom(suspectPlayer, currentRoom));

		List<Player> activePlayers = playerRepository.findByGameOrderByIdAsc(game).stream()
				.filter(p -> !p.isEliminated() && p.getTurnOrder() != null)
				.sorted(Comparator.comparing(Player::getTurnOrder))
				.toList();

		int currentIndex = activePlayers.indexOf(player);
		Player firstResponder = null;
		SuggestionStatus status = SuggestionStatus.NOT_REFUTED;
		if (activePlayers.size() > 1 && currentIndex >= 0) {
			firstResponder = activePlayers.get((currentIndex + 1) % activePlayers.size());
			status = SuggestionStatus.PENDING;
			turn.setExpiresAt(Instant.now().plusSeconds(25));
		} else {
			turn.setExpiresAt(Instant.now().plusSeconds(35));
		}

		Suggestion suggestion = new Suggestion();
		suggestion.setTurn(turn);
		suggestion.setRoom(currentRoom);
		suggestion.setCharacter(request.character());
		suggestion.setWeapon(request.weapon());
		suggestion.setStatus(status);
		suggestion.setFinalAccusation(false);
		suggestion.setCurrentResponder(firstResponder);

		Suggestion saved = suggestionRepository.save(suggestion);
		turn.setSuggestion(saved);
		turnRepository.save(turn);

		return SuggestionResponse.from(saved, currentUser.getId());
	}

	@Transactional
	public SuggestionResponse refute(String code, RefuteRequest request) {
		String normalizedCode = normalizeCode(code);
		Game game = gameRepository.findByCode(normalizedCode)
				.orElseThrow(() -> new IllegalArgumentException("Partida no encontrada"));
		if (game.getStatus() != GameStatus.STARTED) {
			throw new IllegalArgumentException("La partida no está en curso");
		}

		User currentUser = userService.findCurrentUser();
		Player player = playerRepository.findByGameAndUser(game, currentUser)
				.orElseThrow(() -> new IllegalArgumentException("No perteneces a esta partida"));

		Turn turn = turnRepository.findFirstByGameAndStatusOrderByTurnNumberDesc(game, TurnStatus.ACTIVE)
				.orElseThrow(() -> new IllegalArgumentException("No hay un turno activo"));

		Suggestion suggestion = suggestionRepository.findByTurn(turn)
				.orElseThrow(() -> new IllegalArgumentException("No hay ninguna hipótesis pendiente en este turno"));

		if (suggestion.getStatus() != SuggestionStatus.PENDING) {
			throw new IllegalArgumentException("La sugerencia ya ha sido resuelta");
		}

		if (suggestion.getCurrentResponder() == null
				|| !suggestion.getCurrentResponder().getId().equals(player.getId())) {
			throw new IllegalArgumentException("No es tu turno de refutar");
		}

		GameCard card = cardService.findCard(request.cardId())
				.orElseThrow(() -> new IllegalArgumentException("Carta no encontrada"));

		if (card.getOwner() == null || !card.getOwner().getId().equals(player.getId())) {
			throw new IllegalArgumentException("La carta no te pertenece");
		}

		boolean matches = (card instanceof CharacterCard characterCard
				&& characterCard.getCharacter() == suggestion.getCharacter())
				|| (card instanceof WeaponCard weaponCard && weaponCard.getWeapon() == suggestion.getWeapon())
				|| (card instanceof RoomCard roomCard && roomCard.getRoom() == suggestion.getRoom());

		if (!matches) {
			throw new IllegalArgumentException(
					"La carta seleccionada no coincide con ningún elemento de la sugerencia");
		}

		suggestion.setStatus(SuggestionStatus.REFUTED);
		suggestion.setShownCard(card);
		suggestion.setCurrentResponder(player);
		turn.setExpiresAt(Instant.now().plusSeconds(35));

		suggestionRepository.save(suggestion);
		turnRepository.save(turn);

		return SuggestionResponse.from(suggestion, currentUser.getId());
	}

	@Transactional
	public SuggestionResponse pass(String code, Integer bonusCardId) {
		String normalizedCode = normalizeCode(code);
		Game game = gameRepository.findByCode(normalizedCode)
				.orElseThrow(() -> new IllegalArgumentException("Partida no encontrada"));
		if (game.getStatus() != GameStatus.STARTED) {
			throw new IllegalArgumentException("La partida no está en curso");
		}

		User currentUser = userService.findCurrentUser();
		Player player = playerRepository.findByGameAndUser(game, currentUser)
				.orElseThrow(() -> new IllegalArgumentException("No perteneces a esta partida"));

		Turn turn = turnRepository.findFirstByGameAndStatusOrderByTurnNumberDesc(game, TurnStatus.ACTIVE)
				.orElseThrow(() -> new IllegalArgumentException("No hay un turno activo"));

		Suggestion suggestion = suggestionRepository.findByTurn(turn)
				.orElseThrow(() -> new IllegalArgumentException("No hay ninguna hipótesis pendiente en este turno"));

		if (suggestion.getStatus() != SuggestionStatus.PENDING) {
			throw new IllegalArgumentException("La sugerencia ya ha sido resuelta");
		}

		if (suggestion.getCurrentResponder() == null
				|| !suggestion.getCurrentResponder().getId().equals(player.getId())) {
			throw new IllegalArgumentException("No es tu turno de responder");
		}

		if (bonusCardId != null) {
			BonusCard bonusCard = cardService.findBonusCardForPlayer(bonusCardId, player);
			if (bonusCard.getEffect() != BonusCardEffect.SKIP_REFUTATION) {
				throw new IllegalArgumentException("La carta bonus no es de tipo SKIP_REFUTATION");
			}
			cardService.discardBonusCard(bonusCard);
		} else {
			List<GameCard> matching = cardService.getMatchingCardsForPlayer(
					player, suggestion.getCharacter(), suggestion.getWeapon(), suggestion.getRoom());
			if (!matching.isEmpty()) {
				throw new IllegalArgumentException(
						"Tienes al menos una carta que coincide y estás obligado a mostrarla");
			}
		}

		List<Player> activePlayers = playerRepository.findByGameOrderByIdAsc(game).stream()
				.filter(p -> !p.isEliminated() && p.getTurnOrder() != null)
				.sorted(Comparator.comparing(Player::getTurnOrder))
				.toList();

		int currentIndex = activePlayers.indexOf(player);
		Player nextResponder = activePlayers.get((currentIndex + 1) % activePlayers.size());

		if (nextResponder.getId().equals(turn.getPlayer().getId())) {
			suggestion.setStatus(SuggestionStatus.NOT_REFUTED);
			suggestion.setCurrentResponder(null);
			turn.setExpiresAt(Instant.now().plusSeconds(35));
		} else {
			suggestion.setCurrentResponder(nextResponder);
			turn.setExpiresAt(Instant.now().plusSeconds(25));
		}

		suggestionRepository.save(suggestion);
		turnRepository.save(turn);

		return SuggestionResponse.from(suggestion, currentUser.getId());
	}

	@Transactional(readOnly = true)
	public Optional<SuggestionResponse> getCurrentSuggestion(String code) {
		String normalizedCode = normalizeCode(code);
		Game game = gameRepository.findByCode(normalizedCode)
				.orElseThrow(() -> new IllegalArgumentException("Partida no encontrada"));

		User currentUser = userService.findCurrentUser();

		return turnRepository.findFirstByGameAndStatusOrderByTurnNumberDesc(game, TurnStatus.ACTIVE)
				.flatMap(suggestionRepository::findByTurn)
				.map(suggestion -> SuggestionResponse.from(suggestion, currentUser.getId()));
	}

	private String normalizeCode(String code) {
		if (code == null || code.isBlank()) {
			throw new IllegalArgumentException("El código de la partida es obligatorio");
		}
		String normalized = code.trim().toUpperCase();
		if (normalized.startsWith("#")) {
			normalized = normalized.substring(1);
		}
		return normalized;
	}
}

					
				
				
					