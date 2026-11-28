package es.us.dp1.L5_5_26_27.cluedo.game;

import java.util.List;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import es.us.dp1.L5_5_26_27.cluedo.exceptions.AccessDeniedException;
import es.us.dp1.L5_5_26_27.cluedo.exceptions.GameRuleException.GameFullException;
import es.us.dp1.L5_5_26_27.cluedo.exceptions.ResourceNotFoundException;
import es.us.dp1.L5_5_26_27.cluedo.player.CharacterType;
import es.us.dp1.L5_5_26_27.cluedo.friendship.FriendshipRepository;
import es.us.dp1.L5_5_26_27.cluedo.user.User;
import es.us.dp1.L5_5_26_27.cluedo.user.UserService;

@Service
class GameInvitationService {

    private final GameService games;
    private final UserService users;
    private final FriendshipRepository friendships;
    private final GameInvitationRepository invitations;

    GameInvitationService(GameService games, UserService users, FriendshipRepository friendships,
                          GameInvitationRepository invitations) {
        this.games = games;
        this.users = users;
        this.friendships = friendships;
        this.invitations = invitations;
    }

    @Transactional
    public void send(String code, Integer recipientId) {
        Game game = games.findWaitingGameForUpdate(code);
        User current = users.findCurrentUser();
        if (!game.getHost().getId().equals(current.getId())) {
            throw new AccessDeniedException("Solo el anfitrión puede invitar amigos a esta partida.");
        }
        if (game.getPlayers().size() >= game.getMaxPlayers()) {
            throw new GameFullException();
        }
        User friend = friendships.findAcceptedFriend(current, recipientId)
                .orElseThrow(() -> new IllegalArgumentException("Solo puedes invitar a tus amigos."));
        if (game.getPlayers().stream().anyMatch(player -> player.getUser().getId().equals(recipientId))) {
            throw new IllegalArgumentException("Tu amigo ya está en esta partida.");
        }
        try {
            invitations.saveAndFlush(new GameInvitation(game, friend));
        } catch (DataIntegrityViolationException ex) {
            throw new IllegalArgumentException("No se ha podido enviar la invitación. Comprueba si ya tiene una pendiente.", ex);
        }
    }

    @Transactional(readOnly = true)
    public List<GameInvitationResponse> findReceived() {
        return invitations.findReceived(users.findCurrentUser());
    }

    @Transactional
    public void accept(Integer id, CharacterType character) {
        User recipient = users.findCurrentUser();
        String code = invitations.findGameCode(id, recipient).orElseThrow(this::invitationNotFound);
        Game game = games.findWaitingGameForUpdate(code);
        games.addPlayer(game, recipient, character);
        removeReceived(id, recipient);
    }

    @Transactional
    public void reject(Integer id) {
        removeReceived(id, users.findCurrentUser());
    }

    private void removeReceived(Integer id, User recipient) {
        if (invitations.removeReceived(id, recipient) == 0) {
            throw invitationNotFound();
        }
    }

    private ResourceNotFoundException invitationNotFound() {
        return new ResourceNotFoundException("No se ha encontrado esa invitación entre tus invitaciones pendientes.");
    }
}
