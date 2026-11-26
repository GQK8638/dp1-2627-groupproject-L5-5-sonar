package es.us.dp1.L5_5_26_27.cluedo.friendship;

public record FriendshipResponse(Integer id, String sender, String recipient, Friendship.Status status) {

    static FriendshipResponse of(Friendship friendship) {
        return new FriendshipResponse(friendship.getId(), friendship.getSender().getUsername(),
                friendship.getRecipient().getUsername(), friendship.getStatus());
    }
}
