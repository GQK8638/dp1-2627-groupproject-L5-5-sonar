package es.us.dp1.lx_xy_24_25.your_game_name.card;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.Random;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import es.us.dp1.lx_xy_24_25.your_game_name.board.RoomType;
import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;
import es.us.dp1.lx_xy_24_25.your_game_name.player.CharacterType;
import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;
import es.us.dp1.lx_xy_24_25.your_game_name.player.PlayerRepository;
import es.us.dp1.lx_xy_24_25.your_game_name.weapon.WeaponType;

@Service
public class CardService {

	private final GameCardRepository gameCardRepository;
	private final GameDeckRepository gameDeckRepository;
	private final BonusCardRepository bonusCardRepository;
	private final BonusDeckRepository bonusDeckRepository;
	private final BonusCardRevealRepository bonusCardRevealRepository;
	private final SolutionRepository solutionRepository;
	private final PlayerRepository playerRepository;
	private final Random random = new Random();

	@Autowired
	public CardService(
			GameCardRepository gameCardRepository,
			GameDeckRepository gameDeckRepository,
			BonusCardRepository bonusCardRepository,
			BonusDeckRepository bonusDeckRepository,
			BonusCardRevealRepository bonusCardRevealRepository,
			SolutionRepository solutionRepository,
			PlayerRepository playerRepository) {
		this.gameCardRepository = gameCardRepository;
		this.gameDeckRepository = gameDeckRepository;
		this.bonusCardRepository = bonusCardRepository;
		this.bonusDeckRepository = bonusDeckRepository;
		this.bonusCardRevealRepository = bonusCardRevealRepository;
		this.solutionRepository = solutionRepository;
		this.playerRepository = playerRepository;
	}

	@Transactional
	public void createAndDealCards(Game game) {
		// 1. Crear el Mazo de Juego
		GameDeck gameDeck = new GameDeck();
		gameDeck.setGame(game);
		gameDeck = gameDeckRepository.save(gameDeck);

		// 2. Generar las 21 cartas del juego (6 personajes, 6 armas, 9 salas)
		List<CharacterCard> characterCards = new ArrayList<>();
		for (CharacterType character : CharacterType.values()) {
			CharacterCard card = new CharacterCard(character);
			card.setDeck(gameDeck);
			characterCards.add(card);
		}

		List<WeaponCard> weaponCards = new ArrayList<>();
		for (WeaponType weapon : WeaponType.values()) {
			WeaponCard card = new WeaponCard(weapon);
			card.setDeck(gameDeck);
			weaponCards.add(card);
		}

		List<RoomCard> roomCards = new ArrayList<>();
		for (RoomType room : RoomType.values()) {
			if (!room.isCardRoom()) {
				continue;
			}
			RoomCard card = new RoomCard(room);
			card.setDeck(gameDeck);
			roomCards.add(card);
		}

		// 3. Seleccionar aleatoriamente 1 carta de cada tipo para la Solución (el sobre) - RN-3
		Collections.shuffle(characterCards, random);
		Collections.shuffle(weaponCards, random);
		Collections.shuffle(roomCards, random);

		CharacterCard secretCharacter = characterCards.remove(0);
		WeaponCard secretWeapon = weaponCards.remove(0);
		RoomCard secretRoom = roomCards.remove(0);

		Solution solution = new Solution();
		solution.setGame(game);
		solution.setCharacterSolution(secretCharacter.getCharacter());
		solution.setWeaponSolution(secretWeapon.getWeapon());
		solution.setRoomSolution(secretRoom.getRoom());
		solutionRepository.save(solution);

		// 4. Agrupar las 18 cartas restantes para el reparto
		List<GameCard> cardsToDeal = new ArrayList<>();
		cardsToDeal.addAll(characterCards);
		cardsToDeal.addAll(weaponCards);
		cardsToDeal.addAll(roomCards);
		Collections.shuffle(cardsToDeal, random);

		List<Player> players = game.getPlayers();
		int numPlayers = players.size();

		// 5. Aplicar reglas de reparto:
		if (numPlayers == 2) {
			// RN-4: En partidas de dos jugadores, se apartan 4 cartas boca abajo en una zona neutral
			// Las 4 cartas neutrales quedan con owner = null y no se muestran en el estado público.
			for (int i = 0; i < 4; i++) {
				cardsToDeal.get(i).setHidden(true);
			}

			// El resto (14 cartas) se reparte a partes iguales (7 para cada uno)
			int playerIndex = 0;
			for (int i = 4; i < cardsToDeal.size(); i++) {
				GameCard card = cardsToDeal.get(i);
				Player owner = players.get(playerIndex % numPlayers);
				card.setOwner(owner);
				owner.getHand().add(card);
				playerIndex++;
			}
		} else {
			// RN-3: Partidas clásicas (3-6 jugadores)
			// Se reparte a partes iguales. Si sobran cartas, quedan visibles para todos (owner = null)
			int cardsPerPlayer = cardsToDeal.size() / numPlayers;
			int totalDealableCards = cardsPerPlayer * numPlayers;

			for (int i = 0; i < totalDealableCards; i++) {
				Player owner = players.get(i % numPlayers);
				GameCard card = cardsToDeal.get(i);
				card.setOwner(owner);
				owner.getHand().add(card);
			}
			// Las cartas desde totalDealableCards hasta cardsToDeal.size() se quedan con owner = null (visibles)
		}

		// 6. Persistir únicamente las 18 cartas en juego (las manos de los jugadores y las sobrantes)
		// Las 3 cartas de la solución quedan custodiadas exclusivamente en la entidad Solution (sobre confidencial)
		// para evitar cualquier filtración o confusión con cartas sobrantes.
		gameCardRepository.saveAll(cardsToDeal);
		playerRepository.saveAll(players);
	}

	@Transactional
	public void createBonusDeck(Game game) {
		if (game.getPlayers().size() == 2) {
			return;
		}

		BonusDeck bonusDeck = new BonusDeck();
		bonusDeck.setGame(game);
		bonusDeck = bonusDeckRepository.save(bonusDeck);

		// Cada partida recibe una carta de cada uno de los seis efectos.
		List<BonusCard> cards = new ArrayList<>();
		cards.add(new BonusCard(BonusCardEffect.PEEK_CARD, false, 0));
		cards.add(new BonusCard(BonusCardEffect.EXTRA_DICE_6, false, 0));
		cards.add(new BonusCard(BonusCardEffect.EXTRA_TURN, false, 0));
		cards.add(new BonusCard(BonusCardEffect.TELEPORT_ANY_ROOM, true, 0));
		cards.add(new BonusCard(BonusCardEffect.EXTRA_QUESTION, true, 0));
		cards.add(new BonusCard(BonusCardEffect.REVEAL_CARD, true, 0));

		Collections.shuffle(cards, random);

		for (int i = 0; i < cards.size(); i++) {
			BonusCard card = cards.get(i);
			card.setDeck(bonusDeck);
			card.setDeckOrder(i);
		}

		bonusCardRepository.saveAll(cards);
	}

	@Transactional(readOnly = true)
	public List<GameCard> getHandForPlayer(Player player) {
		return gameCardRepository.findByOwner(player);
	}

	@Transactional(readOnly = true)
	public List<BonusCard> getBonusHandForPlayer(Player player) {
		return bonusCardRepository.findByHolderAndUsedFalse(player);
	}

	@Transactional
	public BonusCard drawBonusCard(Game game, Player player) {
		if (game.getPlayers().size() == 2) {
			return null;
		}

		BonusDeck deck = bonusDeckRepository.findByGame(game).orElse(null);
		if (deck == null) {
			createBonusDeck(game);
			deck = bonusDeckRepository.findByGame(game)
					.orElseThrow(() -> new IllegalStateException("No se pudo crear el mazo bonus de la partida"));
		}

		Optional<BonusCard> nextCard = bonusCardRepository
				.findByDeckAndHolderIsNullAndUsedFalseOrderByDeckOrderAsc(deck).stream().findFirst();
		if (nextCard.isEmpty()) {
			return null;
		}

		BonusCard card = nextCard.get();
		card.setHolder(player);
		return bonusCardRepository.save(card);
	}

	@Transactional(readOnly = true)
	public BonusCard findBonusCardForPlayer(Integer cardId, Player player) {
		BonusCard card = bonusCardRepository.findById(cardId)
				.orElseThrow(() -> new IllegalArgumentException("La carta bonus no existe"));
		if (card.isUsed() || card.getHolder() == null || !card.getHolder().getId().equals(player.getId())) {
			throw new IllegalArgumentException("La carta bonus no pertenece a tu mano");
		}
		return card;
	}

	@Transactional
	public void discardBonusCard(BonusCard card) {
		card.setHolder(null);
		card.setUsed(true);
		bonusCardRepository.save(card);
	}

	@Transactional
	public BonusCardReveal createPublicReveal(Game game, Player requester, Integer targetPlayerId, BonusCard card) {
		if (card.getEffect() != BonusCardEffect.REVEAL_CARD) {
			throw new IllegalArgumentException("La carta no permite solicitar que otro jugador revele una carta");
		}
		Player target = game.getPlayers().stream()
				.filter(candidate -> candidate.getId().equals(targetPlayerId))
				.findFirst()
				.orElseThrow(() -> new IllegalArgumentException("El jugador elegido no pertenece a la partida"));
		if (target.isEliminated()) {
			throw new IllegalArgumentException("No puedes elegir a un jugador eliminado");
		}
		if (target.getId().equals(requester.getId())) {
			throw new IllegalArgumentException("Debes elegir a otro jugador");
		}

		BonusCardReveal reveal = new BonusCardReveal();
		reveal.setGame(game);
		reveal.setRequester(requester);
		reveal.setTarget(target);
		bonusCardRevealRepository.save(reveal);
		return reveal;
	}

	@Transactional
	public BonusCardReveal revealCardToEveryone(Integer revealId, Game game, Player target, Integer cardId) {
		BonusCardReveal reveal = bonusCardRevealRepository.findByIdAndGame(revealId, game)
				.orElseThrow(() -> new IllegalArgumentException("No hay una solicitud de revelación pendiente"));
		if (!reveal.getTarget().getId().equals(target.getId())) {
			throw new IllegalArgumentException("Esta solicitud no está dirigida a ti");
		}
		if (reveal.getRevealedCard() != null) {
			throw new IllegalArgumentException("La solicitud ya ha sido resuelta");
		}
		GameCard card = gameCardRepository.findById(cardId)
				.orElseThrow(() -> new IllegalArgumentException("La carta no existe"));
		if (card.getOwner() == null || !card.getOwner().getId().equals(target.getId())) {
			throw new IllegalArgumentException("Debes elegir una carta de tu mano");
		}

		reveal.setRevealedCard(card);
		return bonusCardRevealRepository.save(reveal);
	}

	@Transactional(readOnly = true)
	public List<BonusCardRevealResponse> getPendingPublicReveals(Game game, Player target) {
		return bonusCardRevealRepository.findByGameAndTargetAndRevealedCardIsNull(game, target).stream()
				.map(BonusCardRevealResponse::from)
				.toList();
	}

	@Transactional(readOnly = true)
	public List<BonusCardRevealResponse> getPublicReveals(Game game) {
		return bonusCardRevealRepository.findByGameAndRevealedCardIsNotNull(game).stream()
				.map(BonusCardRevealResponse::from)
				.toList();
	}

	@Transactional(readOnly = true)
	public List<GameCard> getFaceUpCards(Game game) {
		GameDeck deck = gameDeckRepository.findByGame(game).orElse(null);
		if (deck == null) {
			return List.of();
		}
		return gameCardRepository.findByDeckAndOwnerIsNullAndHiddenFalse(deck);
	}

	@Transactional(readOnly = true)
	public List<GameCard> getHiddenCardsMatching(Game game, es.us.dp1.lx_xy_24_25.your_game_name.player.CharacterType character,
			es.us.dp1.lx_xy_24_25.your_game_name.weapon.WeaponType weapon,
			RoomType room) {
		if (game.getPlayers().size() != 2) {
			return List.of();
		}
		GameDeck deck = gameDeckRepository.findByGame(game)
				.orElseThrow(() -> new IllegalArgumentException("La partida no tiene mazo"));
		return gameCardRepository.findByDeckAndOwnerIsNullAndHiddenTrue(deck).stream()
				.filter(card -> matchesSuggestion(card, character, weapon, room))
				.toList();
	}

	@Transactional(readOnly = true)
	public Optional<GameCard> findCard(Integer cardId) {
		return gameCardRepository.findById(cardId);
	}

	@Transactional(readOnly = true)
	public List<GameCard> getMatchingCardsForPlayer(Player player, CharacterType character,
			WeaponType weapon,
			RoomType room) {
		return getHandForPlayer(player).stream()
				.filter(card -> matchesSuggestion(card, character, weapon, room))
				.toList();
	}

	public boolean matchesSuggestion(GameCard card, CharacterType character, WeaponType weapon, RoomType room) {
		return (card instanceof CharacterCard characterCard && characterCard.getCharacter() == character)
				|| (card instanceof WeaponCard weaponCard && weaponCard.getWeapon() == weapon)
				|| (card instanceof RoomCard roomCard && roomCard.getRoom() == room);
	}
}
