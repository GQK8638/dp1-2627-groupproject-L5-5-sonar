package es.us.dp1.L5_5_26_27.cluedo.model;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Set;
import java.util.stream.Stream;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;

import es.us.dp1.L5_5_26_27.cluedo.accusation.AccusationRequest;
import es.us.dp1.L5_5_26_27.cluedo.board.RoomType;
import es.us.dp1.L5_5_26_27.cluedo.boxMovement.MoveRequest;
import es.us.dp1.L5_5_26_27.cluedo.player.CharacterType;
import es.us.dp1.L5_5_26_27.cluedo.weapon.WeaponType;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;

class RequestValidationTests {

	private static Validator validator;

	@BeforeAll
	static void setUpValidator() {
		LocalValidatorFactoryBean factory = new LocalValidatorFactoryBean();
		factory.afterPropertiesSet();
		validator = factory;
	}

	static Stream<Arguments> requiredAccusationFields() {
		return Stream.of(
				Arguments.of(new AccusationRequest(null, WeaponType.PISTOLA, RoomType.KITCHEN), "character"),
				Arguments.of(new AccusationRequest(CharacterType.AMAPOLA, null, RoomType.KITCHEN), "weapon"),
				Arguments.of(new AccusationRequest(CharacterType.AMAPOLA, WeaponType.PISTOLA, null), "room"));
	}

	@ParameterizedTest(name = "null accusation field {1} is rejected")
	@MethodSource("requiredAccusationFields")
	void shouldRejectEachMissingAccusationField(AccusationRequest request, String field) {
		Set<ConstraintViolation<AccusationRequest>> violations = validator.validate(request);

		assertThat(violations).anyMatch(violation -> violation.getPropertyPath().toString().equals(field));
	}

	@ParameterizedTest(name = "dice roll {0} is rejected")
	@MethodSource("invalidDiceRolls")
	void shouldRejectDiceRollOutsideItsLowerBoundary(int diceRoll) {
		Set<ConstraintViolation<MoveRequest>> violations = validator.validate(new MoveRequest(1, diceRoll));

		assertThat(violations).anyMatch(violation -> violation.getPropertyPath().toString().equals("diceRoll"));
	}

	static Stream<Integer> invalidDiceRolls() {
		return Stream.of(0, -1);
	}

	@ParameterizedTest(name = "valid dice roll {0} is accepted")
	@MethodSource("validDiceRolls")
	void shouldAcceptDiceRollAtOrAboveItsLowerBoundary(int diceRoll) {
		assertThat(validator.validate(new MoveRequest(1, diceRoll))).isEmpty();
	}

	static Stream<Integer> validDiceRolls() {
		return Stream.of(1, 6);
	}
}
