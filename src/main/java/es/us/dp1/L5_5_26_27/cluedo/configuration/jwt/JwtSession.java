package es.us.dp1.L5_5_26_27.cluedo.configuration.jwt;

import java.time.Instant;

public record JwtSession(String id, Instant expiresAt) {
    static final String CLAIM = "sid";
    public static final String ATTRIBUTE = "jwtSession";
}
