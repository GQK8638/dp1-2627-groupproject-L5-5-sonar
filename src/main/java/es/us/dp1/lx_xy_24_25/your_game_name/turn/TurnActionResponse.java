package es.us.dp1.lx_xy_24_25.your_game_name.turn;

import es.us.dp1.lx_xy_24_25.your_game_name.card.BonusCardResponse;

public record TurnActionResponse(Turn turn, BonusCardResponse drawnBonusCard, boolean landedOnBonus) {
}
