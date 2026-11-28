package es.us.dp1.L5_5_26_27.cluedo.game;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
@RequestMapping("/api/v1/games")
@SecurityRequirement(name = "bearerAuth")
class GameInvitationRestController {

    private final GameInvitationService invitations;

    GameInvitationRestController(GameInvitationService invitations) {
        this.invitations = invitations;
    }

    @PostMapping("/{code}/invitations/{recipientId}")
    @ResponseStatus(HttpStatus.CREATED)
    public void send(@PathVariable String code, @PathVariable Integer recipientId) {
        invitations.send(code, recipientId);
    }
}
