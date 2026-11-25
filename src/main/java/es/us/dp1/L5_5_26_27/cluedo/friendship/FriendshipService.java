package es.us.dp1.L5_5_26_27.cluedo.friendship;

import java.util.List;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import es.us.dp1.L5_5_26_27.cluedo.user.User;
import es.us.dp1.L5_5_26_27.cluedo.user.UserService;

@Service
public class FriendshipService {

    private final FriendshipRepository repository;
    private final UserService userService;

    public FriendshipService(FriendshipRepository repository, UserService userService) {
        this.repository = repository;
        this.userService = userService;
    }

    @Transactional
    public FriendshipResponse sendRequest(Integer recipientId) {
        User sender = userService.findCurrentUser();
        if (sender.getId().equals(recipientId)) {
            throw new IllegalArgumentException("No puedes enviarte una solicitud de amistad.");
        }
        User recipient = userService.findUser(recipientId);
        Friendship request = new Friendship(sender, recipient);
        try {
            repository.saveAndFlush(request);
        } catch (DataIntegrityViolationException ex) {
            throw new IllegalArgumentException("No se ha podido enviar la solicitud. Comprueba si ya sois amigos o hay una solicitud pendiente.", ex);
        }
        return FriendshipResponse.of(request);
    }

    @Transactional(readOnly = true)
    public List<FriendshipResponse> findMine() {
        User current = userService.findCurrentUser();
        return repository.findBySenderOrRecipientOrderByIdDesc(current, current).stream()
                .map(FriendshipResponse::of).toList();
    }
}
