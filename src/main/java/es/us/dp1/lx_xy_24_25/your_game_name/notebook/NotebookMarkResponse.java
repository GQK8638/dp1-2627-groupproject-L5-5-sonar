package es.us.dp1.lx_xy_24_25.your_game_name.notebook;

import es.us.dp1.lx_xy_24_25.your_game_name.board.RoomType;
import es.us.dp1.lx_xy_24_25.your_game_name.player.CharacterType;
import es.us.dp1.lx_xy_24_25.your_game_name.weapon.WeaponType;

public record NotebookMarkResponse(
		Integer id,
		NotebookCategory category,
		CharacterType character,
		WeaponType weapon,
		RoomType room,
		NotebookMarkValue value) {

	public static NotebookMarkResponse from(NotebookMark mark) {
		return new NotebookMarkResponse(
				mark.getId(),
				mark.getCategory(),
				mark.getCharacter(),
				mark.getWeapon(),
				mark.getRoom(),
				mark.getValue());
	}
}
