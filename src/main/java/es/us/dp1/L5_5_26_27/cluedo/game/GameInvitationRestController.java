package es.us.dp1.L5_5_26_27.cluedo.game;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import es.us.dp1.L5_5_26_27.cluedo.player.CharacterType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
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

    @GetMapping("/invitations")
    public List<GameInvitationResponse> received() {
        return invitations.findReceived();
    }

    record AcceptInvitationRequest(@NotNull CharacterType character) {}

    @PostMapping("/invitations/{id}/accept")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void accept(@PathVariable Integer id, @RequestBody @Valid AcceptInvitationRequest request) {
        invitations.accept(id, request.character());
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> invalidCharacter() {
        return Map.of("message", "Indica un personaje válido para aceptar la invitación.");
    }

    @DeleteMapping("/invitations/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reject(@PathVariable Integer id) {
        invitations.reject(id);
    }
}
