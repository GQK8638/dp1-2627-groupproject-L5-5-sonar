package es.us.dp1.lx_xy_24_25.your_game_name.suggestion;

import es.us.dp1.lx_xy_24_25.your_game_name.board.RoomType;
import es.us.dp1.lx_xy_24_25.your_game_name.player.CharacterType;
import es.us.dp1.lx_xy_24_25.your_game_name.weapon.WeaponType;
import jakarta.validation.constraints.NotNull;

public record ExtraQuestionRequest(
		@NotNull Integer bonusCardId,
		@NotNull CharacterType character,
		@NotNull WeaponType weapon,
		@NotNull RoomType room) {
}
