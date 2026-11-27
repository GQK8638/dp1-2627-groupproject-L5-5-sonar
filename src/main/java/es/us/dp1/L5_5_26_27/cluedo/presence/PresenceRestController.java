package es.us.dp1.L5_5_26_27.cluedo.presence;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import es.us.dp1.L5_5_26_27.cluedo.configuration.jwt.JwtSession;
import es.us.dp1.L5_5_26_27.cluedo.configuration.services.UserDetailsImpl;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
@RequestMapping("/api/v1/community/presence")
@SecurityRequirement(name = "bearerAuth")
public class PresenceRestController {

    private final PresenceService presence;

    public PresenceRestController(PresenceService presence) {
        this.presence = presence;
    }

    @PutMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void heartbeat(@AuthenticationPrincipal UserDetailsImpl player,
                          @RequestAttribute(JwtSession.ATTRIBUTE) JwtSession session) {
        presence.heartbeat(player.getId(), session);
    }

    @GetMapping("/friends")
    public List<FriendPresence> friends(@AuthenticationPrincipal UserDetailsImpl player) {
        return presence.findFriends(player.getId());
    }
}
