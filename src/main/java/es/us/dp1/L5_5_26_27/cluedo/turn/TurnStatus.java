package es.us.dp1.L5_5_26_27.cluedo.turn;

import com.fasterxml.jackson.annotation.JsonValue;

/** State del ciclo de vida de un turno. Cada valor está representado por una clase concreta. */
public interface TurnStatus {

	TurnStatus PENDING = new PendingTurnState();
	TurnStatus ACTIVE = new ActiveTurnState();
	TurnStatus FINISHED = new FinishedTurnState();
	TurnStatus TIMEOUT = new TimedOutTurnState();

	/** Código estable usado en la base de datos y en la API. */
	@JsonValue
	String getCode();

	boolean isActive();

	default void activate(Turn turn) {
		throw new IllegalStateException("No se puede activar un turno en estado " + getCode());
	}

	default void finish(Turn turn) {
		throw new IllegalStateException("No se puede finalizar un turno en estado " + getCode());
	}

	default void timeout(Turn turn) {
		throw new IllegalStateException("No se puede expirar un turno en estado " + getCode());
	}

	static TurnStatus fromCode(String code) {
		return switch (code) {
			case "PENDING" -> PENDING;
			case "ACTIVE" -> ACTIVE;
			case "FINISHED" -> FINISHED;
			case "TIMEOUT" -> TIMEOUT;
			default -> throw new IllegalArgumentException("Estado de turno desconocido: " + code);
		};
	}
}
