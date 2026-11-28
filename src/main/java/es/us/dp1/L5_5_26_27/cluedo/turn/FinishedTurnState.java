package es.us.dp1.L5_5_26_27.cluedo.turn;

/** Estado terminal de un turno finalizado por el jugador o por una acusación correcta. */
public final class FinishedTurnState implements TurnStatus {

	@Override
	public String getCode() {
		return "FINISHED";
	}

	@Override
	public boolean isActive() {
		return false;
	}
}
