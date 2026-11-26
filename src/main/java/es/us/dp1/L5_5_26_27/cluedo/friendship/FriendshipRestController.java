package es.us.dp1.L5_5_26_27.cluedo.friendship;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
@RequestMapping("/api/v1/community/friendships")
@SecurityRequirement(name = "bearerAuth")
public class FriendshipRestController {

    private final FriendshipService friendshipService;

    public FriendshipRestController(FriendshipService friendshipService) {
        this.friendshipService = friendshipService;
    }

    @GetMapping
    public List<FriendshipResponse> findMine() {
        return friendshipService.findMine();
    }

    @PostMapping("/{recipientId}")
    @ResponseStatus(HttpStatus.CREATED)
    public FriendshipResponse sendRequest(@PathVariable Integer recipientId) {
        return friendshipService.sendRequest(recipientId);
    }

    @PatchMapping("/requests/{id}/accept")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void acceptRequest(@PathVariable Integer id) {
        friendshipService.acceptRequest(id);
    }

    @DeleteMapping("/requests/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void rejectRequest(@PathVariable Integer id) {
        friendshipService.rejectRequest(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeFriend(@PathVariable Integer id) {
        friendshipService.removeFriend(id);
    }
}
