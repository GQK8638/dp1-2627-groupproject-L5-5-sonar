package es.us.dp1.L5_5_26_27.cluedo.configuration.jwt;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import es.us.dp1.L5_5_26_27.cluedo.user.Authorities;
import es.us.dp1.lx_xy_24_25.your_game_name.testing.Layer;
import es.us.dp1.lx_xy_24_25.your_game_name.testing.IsolatedTest;
import io.qameta.allure.Story;
import io.qameta.allure.Epic;
import io.qameta.allure.Feature;

@Epic("Security Module")
@Feature("JWT authentication")
@Layer("security")
@IsolatedTest
class JwtUtilsTests {

	private static final String TEST_SECRET =
			"ZHAxLWdhbWUtZGV2ZWxvcG1lbnQta2V5LTIwMjYtMjAyNy1jaGFuZ2UtdGhpcy1pbi1wcm9kdWN0aW9uISEhISEh";

	private JwtUtils jwtUtils;

	@BeforeEach
	void setUp() {
		jwtUtils = new JwtUtils();
		ReflectionTestUtils.setField(jwtUtils, "jwtSecret", TEST_SECRET);
		ReflectionTestUtils.setField(jwtUtils, "jwtExpirationMs", 60_000);
	}

	@Test
	@Story("HU-025: Inicio de sesión en la aplicación web (Login)")
	void shouldGenerateAndValidateToken() {
		Authorities authority = new Authorities();
		authority.setAuthority("ADMIN");

		String token = jwtUtils.generateTokenFromUsername("admin", authority);

		assertTrue(jwtUtils.validateJwtToken(token));
		assertEquals("admin", jwtUtils.getUserNameFromJwtToken(token));
	}

	@Test
	@Story("HU-025: Inicio de sesión en la aplicación web (Login)")
	void shouldRejectMalformedToken() {
		assertFalse(jwtUtils.validateJwtToken("not-a-jwt"));
	}
}
