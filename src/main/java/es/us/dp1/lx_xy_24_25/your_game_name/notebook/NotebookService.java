package es.us.dp1.lx_xy_24_25.your_game_name.notebook;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import es.us.dp1.lx_xy_24_25.your_game_name.board.RoomType;
import es.us.dp1.lx_xy_24_25.your_game_name.game.Game;
import es.us.dp1.lx_xy_24_25.your_game_name.player.CharacterType;
import es.us.dp1.lx_xy_24_25.your_game_name.player.Player;
import es.us.dp1.lx_xy_24_25.your_game_name.weapon.WeaponType;

@Service
public class NotebookService {

	private final NotebookMarkRepository notebookMarkRepository;

	public NotebookService(NotebookMarkRepository notebookMarkRepository) {
		this.notebookMarkRepository = notebookMarkRepository;
	}

	@Transactional
	public void initializeForGame(Game game) {
		List<NotebookMark> marks = new ArrayList<>();
		for (Player player : game.getPlayers()) {
			addCharacterMarks(marks, player);
			addWeaponMarks(marks, player);
			addRoomMarks(marks, player);
		}
		notebookMarkRepository.saveAll(marks);
	}

	private void addCharacterMarks(List<NotebookMark> marks, Player player) {
		for (CharacterType character : CharacterType.values()) {
			NotebookMark mark = newMark(player, NotebookCategory.SUSPECT);
			mark.setCharacter(character);
			marks.add(mark);
		}
	}

	private void addWeaponMarks(List<NotebookMark> marks, Player player) {
		for (WeaponType weapon : WeaponType.values()) {
			NotebookMark mark = newMark(player, NotebookCategory.WEAPON);
			mark.setWeapon(weapon);
			marks.add(mark);
		}
	}

	private void addRoomMarks(List<NotebookMark> marks, Player player) {
		for (RoomType room : RoomType.values()) {
			if (!room.isCardRoom()) {
				continue;
			}
			NotebookMark mark = newMark(player, NotebookCategory.ROOM);
			mark.setRoom(room);
			marks.add(mark);
		}
	}

	private NotebookMark newMark(Player player, NotebookCategory category) {
		NotebookMark mark = new NotebookMark();
		mark.setPlayer(player);
		mark.setCategory(category);
		mark.setValue(NotebookMarkValue.BLANK);
		return mark;
	}
}
