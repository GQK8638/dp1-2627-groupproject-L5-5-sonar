package es.us.dp1.lx_xy_24_25.your_game_name.notebook;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.verify;

import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import es.us.dp1.lx_xy_24_25.your_game_name.board.RoomType;
import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;
import es.us.dp1.lx_xy_24_25.your_game_name.player.CharacterType;
import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;
import es.us.dp1.lx_xy_24_25.your_game_name.weapon.WeaponType;

@ExtendWith(MockitoExtension.class)
class NotebookServiceTests {

	@Mock
	private NotebookMarkRepository notebookMarkRepository;

	@InjectMocks
	private NotebookService notebookService;

	@Test
	void shouldCreateOneBlankMarkPerCardAndPlayer() {
		Player first = new Player();
		Player second = new Player();
		Game game = new Game();
		game.setPlayers(List.of(first, second));

		notebookService.initializeForGame(game);

		ArgumentCaptor<List<NotebookMark>> captor = ArgumentCaptor.forClass(List.class);
		verify(notebookMarkRepository).saveAll(captor.capture());
		List<NotebookMark> marks = captor.getValue();
		int marksPerPlayer = CharacterType.values().length + WeaponType.values().length
				+ (int) List.of(RoomType.values()).stream().filter(RoomType::isCardRoom).count();
		assertEquals(2 * marksPerPlayer, marks.size());
		assertTrue(marks.stream().allMatch(mark -> mark.getValue() == NotebookMarkValue.BLANK));
		assertTrue(marks.stream().allMatch(mark -> mark.getPlayer() == first || mark.getPlayer() == second));
		assertEquals(CharacterType.values().length * 2,
				marks.stream().filter(mark -> mark.getCategory() == NotebookCategory.SUSPECT).count());
		assertEquals(WeaponType.values().length * 2,
				marks.stream().filter(mark -> mark.getCategory() == NotebookCategory.WEAPON).count());
		assertEquals(List.of(RoomType.values()).stream().filter(RoomType::isCardRoom).count() * 2,
				marks.stream().filter(mark -> mark.getCategory() == NotebookCategory.ROOM).count());
		for (Player player : List.of(first, second)) {
			assertEquals(CharacterType.values().length,
					marks.stream().filter(mark -> mark.getPlayer() == player && mark.getCharacter() != null).count());
			assertEquals(WeaponType.values().length,
					marks.stream().filter(mark -> mark.getPlayer() == player && mark.getWeapon() != null).count());
			assertEquals(RoomType.values().length - 1,
					marks.stream().filter(mark -> mark.getPlayer() == player && mark.getRoom() != null).count());
		}
	}

	@Test
	void shouldSaveNoMarksForGameWithoutPlayers() {
		Game game = new Game();
		game.setPlayers(new ArrayList<>());

		notebookService.initializeForGame(game);

		verify(notebookMarkRepository).saveAll(anyList());
	}
}
