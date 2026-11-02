package es.us.dp1.lx_xy_24_25.your_game_name.board;

public record MoveResponse(
		Integer boxId,
		int x,
		int y,
		BoxType type,
		RoomType room,
		String message) {
}

