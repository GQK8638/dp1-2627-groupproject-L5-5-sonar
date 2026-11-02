package es.us.dp1.lx_xy_24_25.your_game_name.card;

public record BonusCardResponse(Integer id, BonusCardEffect effect, boolean immediate) {

	public static BonusCardResponse from(BonusCard card) {
		return card == null ? null : new BonusCardResponse(card.getId(), card.getEffect(), card.isImmediate());
	}
}
