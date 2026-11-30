# Documento de diseño del sistema
**Asignatura:** Diseño y Pruebas (Grado en Ingeniería del Software, Universidad de Sevilla)  
**Curso académico:** 2026/2027<br>
**Grupo/Equipo:** L5-5<br>
**Nombre del proyecto:** Cluedo<br>
**Repositorio:** [<!-- URL del repo --> ](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5<br>) 
**Integrantes (máx. 6):** <br>
Javier Bonilla Fernández - javbonfer@alum.us.es <br>
Amalio Romero López - amaromlop@alum.us.es <br>
David Calzado Villalba - davcalvill@alum.us.es <br>
Pedro Larios Soler - pedlarsol@alum.us.es <br>
Alfonso Perea Morillo - alfpermor@alum.us.es <br>
Nicolas Martinez Adega - nicmarade@alum.us.es

_Esta es una plantilla que sirve como guía para realizar este entregable. Por favor, mantén las mismas secciones y los contenidos que se indican para poder hacer su revisión más ágil._ 

## Introducción

El proyecto tiene como objetivo el diseño e implementación del juego de mesa Cluedo la versión de 2012 con todas sus normas adicionales en forma digital. La aplicación permite a los usuarios crear partidas, unirse a ellas y disfrutar de una partida completa al Cluedo, garantizando el cumplimiento de las normas establecidas por el sistema.

El valor principal que nos aporta es la posibilidad de aprender y poner en práctica diferentes patrones de diseño y arquitecturas actuales. Además, gracias a la automatización del juego nos podemos olvidar de aspectos repetitivos como el reparto de cartas en cada partida, o el simple hecho de garantizar que nadie incumpla las normas.

Buscamos con su desarrollo conseguir que se pueda jugar una partida completa de principio a fin de manera fluida. Si surge un error en el backend o en la red, evitaremos que la aplicación se congele y redirigiremos a los jugadores a una página de error que les permita regresar a la partida en curso sin perder su progreso.

Además ,utilizaremos una arquitectura independiente (Spring Boot en el backend y React en el frontend), aplicando patrones de diseño en las mecánicas del juego y asegurar con pruebas unitarias y de integración que todo lo que no sea trivial funcione sin fallos. 

Las partidas están diseñadas para albergar un mínimo de 2 y un máximo de 6 jugadores. Para el modo especial de 2 jugadores, el sistema gestionará automáticamente el reparto inicial dejando 4 cartas boca abajo en el tablero que nadie posee inicialmente. Con 2 jugadores las cartas especiales no estarán habilitadas.

Comenzará a jugar el jugador que mayor número saque tirando ambos dados. La partida discurre de forma secuencial por turnos. Un jugador lanza los dados y desplaza su ficha por el tablero intentando alcanzar una habitación o una casilla de carta especial. Al entrar en una habitación, formula una sugerencia combinando un personaje, un arma y la sala actual. El sistema cede el control al resto de jugadores, en sentido horario, para que intenten refutar la teoría mostrando en secreto una carta al jugador que presentó la sugerencia. Los usuarios interactúan constantemente con una libreta de investigación integrada para registrar sus deducciones.

El juego concluye en el momento en que un participante reúne las pistas suficientes y formula una acusación final. Para ello, el jugador selecciona el trío definitivo de culpable, arma y lugar. Si las tres cartas seleccionadas coinciden exactamente con las que se escondieron en el sobre confidencial al inicio, el sistema detiene el juego, nombre a ese jugador como ganador y lo anuncia por pantalla. Si la acusación es incorrecta, el jugador queda eliminado de la investigación, por lo que no podrá volver a mover su ficha ni formular sugerencias, aunque sus cartas seguirán activas y visibles para poder refutar las preguntas del resto de jugadores.



[Enlace al vídeo de explicación de las reglas del juego / partida jugada por el grupo](https://youtu.be/_M9rlGXBljc)

## Diagrama(s) UML:

### Diagrama de Dominio/Diseño

El diagrama traduce el modelo conceptual a las clases Java que persisten la partida, y añade los DTO con los que la API recibe peticiones y devuelve respuestas. Cada atributo lleva el tipo del backend. Las restricciones simples del conceptual quedan en la nota de su clase. Controladores, servicios y repositorios no aparecen aquí: pertenecen al diagrama de capas.

Los DTO llevan el estereotipo `<<DTO>>`. Las clases `...Request` son el cuerpo de una petición y sus restricciones de Bean Validation están en su nota. Las clases `...Response`, junto con `ReachableBoxDto`, `InitialRollResult` y `PlayerRoll`, son lo que devuelve el servidor. No se persisten. Cuando un DTO contiene una entidad u otro DTO, se dibuja como asociación con el nombre del campo. La dependencia discontinua `from` indica que el DTO se construye a partir de esa entidad con su método estático `from(...)`. Los demás DTO copian los datos que necesitan y no guardan referencias.

`BaseEntity` es la clase base del marco y aporta `id: Integer`. Todas las entidades del diagrama la extienden (los DTO no), pero para no llenar el diagrama de flechas de herencia se muestra suelta, sin relaciones: se entiende que cada entidad hereda de ella. `NamedEntity` también pertenece al marco y añade `name`, pero ninguna entidad de Cluedo la especializa: el nombre de la sala está en `Game`, con su propio tamaño. El atributo conceptual `authority` deja de ser un texto suelto y pasa a ser la entidad `Authorities`.

La flecha simple indica que solo el origen guarda la referencia. La flecha doble indica que las dos clases se referencian: el agregado guarda la colección y el elemento guarda el agregado. El rombo sin punta de flecha es una composición bidireccional. `Box` no existe sin `Board`, y las cartas no existen sin su mazo. La cardinalidad está en los dos extremos. El número junto a una clase es cuántas instancias de esa clase se enlazan con una instancia de la otra.

No hay clases validadoras propias. La obligatoriedad, el tamaño y los rangos se declaran con Jakarta Bean Validation sobre los atributos, y la unicidad con restricciones de JPA. Por eso el diagrama no incluye dependencias `<<validates>>`.

Dos ajustes respecto al conceptual, ya visibles en las clases. Las tres cartas del sobre no se persisten como `GameCard`: `Solution` guarda los tres enumerados y el mazo de pista queda con 18 cartas. El mazo bonus no se crea en partidas de dos jugadores. `BonusDeck` sigue siendo `0..1` porque durante la espera no existe y, con dos jugadores, tampoco se crea.

```mermaid
classDiagram
    GameCard <|-- RoomCard
    GameCard <|-- WeaponCard
    GameCard <|-- CharacterCard
    User "0..*" --> "1" Authorities : authority
    Player "0..*" --> "1" User : participa
    Game "0..*" --> "1" User : anfitrion
    Game "1" <--> "1..6" Player : reune
    Game "0..1" --> "0..1" Player : ganador
    Game "1" <--> "0..1" Board : seJuegaEn
    Board "1" *-- "1..*" Box : contiene
    Box "0..1" --> "0..1" Box : pasadizo
    Player "0..*" --> "0..1" Box : ocupa
    Game "1" <--> "0..6" WeaponToken : coloca
    WeaponToken "0..*" --> "0..1" Box : reposa
    Game "1" <--> "0..6" CharacterToken : situa
    CharacterToken "0..*" --> "0..1" Box : seEncuentra
    Game "1" <--> "0..*" Turn : seDivideEn
    Turn "0..*" --> "1" Player : corresponde
    Turn "1" <--> "0..1" Suggestion : formula
    Suggestion "0..*" --> "0..1" Player : responde
    Suggestion "0..*" --> "0..1" Player : consulta
    Suggestion "0..*" --> "0..1" GameCard : muestra
    NeutralCardConsultation "0..1" --> "1" Turn : permite
    NeutralCardConsultation "0..*" --> "1" Player : consultaNeutral
    NeutralCardConsultation "0..*" --> "1" GameCard : examina
    Game "1" <--> "0..1" GameDeck : reparte
    GameDeck "1" *-- "0..18" GameCard : agrupa
    GameCard "0..*" <--> "0..1" Player : pertenece
    Game "1" <--> "0..1" BonusDeck : incluye
    BonusDeck "1" *-- "0..*" BonusCard : agrupa
    BonusCard "0..*" <--> "0..1" Player : guarda
    Game "1" <--> "0..1" Solution : oculta
    Player "1" <--> "0..*" NotebookMark : anota
    BonusCardReveal "0..*" --> "1" Game : registra
    BonusCardReveal "0..*" --> "1" Player : solicita
    BonusCardReveal "0..*" --> "1" Player : esConsultado
    BonusCardReveal "0..*" --> "0..1" GameCard : revela

    %% DTO de peticion y respuesta
    GameStateResponse "0..*" --> "1" User : host
    GameStateResponse "0..*" --> "1..6" Player : players
    GameStateResponse "0..*" --> "0..1" Player : winner
    GameStateResponse "0..*" --> "0..1" Board : board
    GameStateResponse "0..*" --> "0..1" Turn : activeTurn
    GameStateResponse "0..*" --> "0..6" WeaponToken : weaponTokens
    GameStateResponse "0..*" --> "0..6" CharacterToken : characterTokens
    GameStateResponse "0..*" --> "0..*" GameCard : myHand
    GameStateResponse "0..*" --> "0..*" GameCard : faceUpCards
    GameStateResponse "1" --> "0..*" BonusCardResponse : myBonusCards
    GameStateResponse "1" --> "0..1" SuggestionResponse : activeSuggestion
    GameStateResponse "1" --> "0..*" BonusCardRevealResponse : pendingBonusReveals
    GameStateResponse "1" --> "0..*" BonusCardRevealResponse : publicBonusReveals
    GameStateResponse "1" --> "0..1" GameSolutionResponse : solution
    AccusationResponse "0..*" --> "0..1" Player : winner
    AccusationResponse "0..*" --> "0..*" GameCard : revealedHiddenCards
    AccusationResponse "1" --> "0..1" GameSolutionResponse : solution
    SuggestionResponse "0..*" --> "0..1" GameCard : shownCard
    NeutralCardResponse "0..*" --> "1" GameCard : revealedCard
    BonusCardRevealResponse "0..*" --> "0..1" GameCard : revealedCard
    TurnActionResponse "0..*" --> "1" Turn : turn
    TurnActionResponse "1" --> "0..1" BonusCardResponse : drawnBonusCard
    InitialRollResult "1" --> "1..6" PlayerRoll : players
    ActiveGameResponse ..> Game : from
    GameHistoryResponse ..> Game : from
    GameStateResponse ..> Game : from
    SuggestionResponse ..> Suggestion : from
    GameSolutionResponse ..> Solution : from
    BonusCardResponse ..> BonusCard : from
    BonusCardRevealResponse ..> BonusCardReveal : from
    NotebookMarkResponse ..> NotebookMark : from

    class BaseEntity {
        Integer id
    }

    class NamedEntity {
        String name
    }

    class User {
        String username
        String password
        String email
        String avatar
        AccountStatus accountStatus
    }

    class Authorities {
        String authority
    }

    class Game {
        String name
        String code
        Integer maxPlayers
        Integer turnDurationSeconds
        GameStatus status
        Instant endedAt
    }

    class Player {
        CharacterType character
        Integer turnOrder
        Integer initialDiceResult
        Integer initialDiceOne
        Integer initialDiceTwo
        boolean eliminated
        RoomType lastSuggestionRoom
    }

    class Board {
        Integer width
        Integer height
    }

    class Box {
        Integer x
        Integer y
        BoxType type
        RoomType room
    }

    class WeaponToken {
        WeaponType weapon
    }

    class CharacterToken {
        CharacterType character
    }

    class Turn {
        Integer turnNumber
        TurnStatus status
        Integer diceResult
        Integer diceOne
        Integer diceTwo
        boolean hasMoved
        int movementBonus
        boolean extraTurn
        Instant startedAt
        Instant expiresAt
    }

    class Suggestion {
        RoomType room
        CharacterType character
        WeaponType weapon
        SuggestionStatus status
        boolean finalAccusation
    }

    class GameDeck

    class GameCard {
        <<abstract>>
        boolean hidden
    }

    class RoomCard {
        RoomType room
    }

    class WeaponCard {
        WeaponType weapon
    }

    class CharacterCard {
        CharacterType character
    }

    class BonusDeck

    class BonusCard {
        BonusCardEffect effect
        boolean immediate
        boolean used
        Integer deckOrder
    }

    class Solution {
        CharacterType characterSolution
        WeaponType weaponSolution
        RoomType roomSolution
    }

    class NotebookMark {
        NotebookCategory category
        NotebookMarkValue value
        CharacterType character
        WeaponType weapon
        RoomType room
    }

    class BonusCardReveal

    class NeutralCardConsultation

    class AccountStatus {
        <<enumeration>>
        ACTIVE
        SUSPENDED
        BLOCKED
    }

    class GameStatus {
        <<enumeration>>
        WAITING
        STARTED
        ENDED
    }

    class TurnStatus {
        <<enumeration>>
        PENDING
        ACTIVE
        FINISHED
        TIMEOUT
    }

    class SuggestionStatus {
        <<enumeration>>
        PENDING
        REFUTED
        NOT_REFUTED
    }

    class BoxType {
        <<enumeration>>
        PATH
        DOOR
        ROOM
        BONUS
        SECRET_PASSAGE
    }

    class BonusCardEffect {
        <<enumeration>>
        EXTRA_DICE_6
        EXTRA_TURN
        TELEPORT_ANY_ROOM
        PEEK_CARD
        EXTRA_QUESTION
        REVEAL_CARD
        SKIP_REFUTATION
    }

    class NotebookCategory {
        <<enumeration>>
        SUSPECT
        WEAPON
        ROOM
    }

    class NotebookMarkValue {
        <<enumeration>>
        BLANK
        X
        QUESTION
        CONFIRMED
    }

    class CharacterType {
        <<enumeration>>
        AMAPOLA
        RUBIO
        BLANCO
        PRADO
        CELESTE
        MORA
    }

    class WeaponType {
        <<enumeration>>
        CANDELABRO
        CUCHILLO
        TUBERIA_PLOMO
        PISTOLA
        CUERDA
        LLAVE_INGLESA
    }

    class RoomType {
        <<enumeration>>
        KITCHEN
        DINING_ROOM
        LOUNGE
        PATIO
        GAME_ROOM
        STUDY
        BEDROOM
        BATHROOM
        GARAGE
        CENTER
    }

    class LoginRequest {
        <<DTO>>
        String username
        String password
    }

    class SignupRequest {
        <<DTO>>
        String username
        String email
        String password
        String avatar
        String authority
    }

    class JwtResponse {
        <<DTO>>
        String token
        String type
        Integer id
        String username
        List~String~ roles
    }

    class MessageResponse {
        <<DTO>>
        String message
    }

    class ProfileUpdateRequest {
        <<DTO>>
        String username
        String email
        String avatar
    }

    class ProfileResponse {
        <<DTO>>
        Integer id
        String username
        String email
        String avatar
        String token
    }

    class PublicUserResponse {
        <<DTO>>
        Integer id
        String username
        String avatar
    }

    class AdminUserDetailResponse {
        <<DTO>>
        Integer id
        String username
        String email
        String avatar
        AccountStatus accountStatus
        String authority
        long finishedGames
        long wins
    }

    class ActiveGameResponse {
        <<DTO>>
        Integer id
        String name
        Integer participantCount
        Integer maxPlayers
        List~String~ players
        GameStatus status
    }

    class GameHistoryResponse {
        <<DTO>>
        Integer id
        String name
        Instant playedAt
        List~String~ participants
        boolean won
    }

    class GameStateResponse {
        <<DTO>>
        Integer id
        String name
        String code
        Integer maxPlayers
        GameStatus status
        boolean solutionSaved
    }

    class MoveRequest {
        <<DTO>>
        Integer targetBoxId
        int diceRoll
    }

    class MoveResponse {
        <<DTO>>
        Integer boxId
        int x
        int y
        BoxType type
        RoomType room
        String message
    }

    class ReachableBoxDto {
        <<DTO>>
        Integer id
        int x
        int y
        BoxType type
        RoomType room
    }

    class InitialRollResult {
        <<DTO>>
        Integer playerId
        Integer diceResult
        boolean orderDetermined
    }

    class PlayerRoll {
        <<DTO>>
        Integer playerId
        Integer diceResult
        Integer turnOrder
    }

    class TurnActionResponse {
        <<DTO>>
        boolean landedOnBonus
    }

    class SuggestionRequest {
        <<DTO>>
        CharacterType character
        WeaponType weapon
        RoomType room
    }

    class RefuteRequest {
        <<DTO>>
        Integer cardId
    }

    class SuggestionResponse {
        <<DTO>>
        Integer id
        Integer turnId
        RoomType room
        CharacterType character
        WeaponType weapon
        SuggestionStatus status
        Integer currentResponderId
        String currentResponderName
        Integer suggestedByPlayerId
        String suggestedByPlayerName
        Integer refutedByPlayerId
        String refutedByPlayerName
        boolean peekAvailable
    }

    class NeutralCardResponse {
        <<DTO>>
        Integer id
        boolean availableToConsult
    }

    class AccusationRequest {
        <<DTO>>
        CharacterType character
        WeaponType weapon
        RoomType room
    }

    class AccusationResponse {
        <<DTO>>
        boolean correct
        GameStatus gameStatus
    }

    class GameSolutionResponse {
        <<DTO>>
        CharacterType character
        WeaponType weapon
        RoomType room
    }

    class BonusCardResponse {
        <<DTO>>
        Integer id
        BonusCardEffect effect
        boolean immediate
    }

    class BonusCardRevealResponse {
        <<DTO>>
        Integer id
        Integer targetPlayerId
        String targetPlayerName
        Integer requesterPlayerId
        String requesterPlayerName
    }

    class RevealCardRequest {
        <<DTO>>
        Integer cardId
    }

    class ExtraQuestionRequest {
        <<DTO>>
        Integer bonusCardId
        CharacterType character
        WeaponType weapon
        RoomType room
    }

    class NotebookMarkUpdateRequest {
        <<DTO>>
        NotebookMarkValue value
    }

    class NotebookMarkResponse {
        <<DTO>>
        Integer id
        NotebookCategory category
        CharacterType character
        WeaponType weapon
        RoomType room
        NotebookMarkValue value
    }

    note for BaseEntity "id obligatorio tras persistir. Lo genera la secuencia entity_sequence. Todas las entidades del diagrama la extienden; los DTO no"
    note for NamedEntity "name longitud 3 a 50. Ninguna entidad de Cluedo extiende esta clase"
    note for User "username obligatorio, unico, longitud maxima 255. password obligatoria. email obligatorio, unico, formato de correo, longitud maxima 100. avatar opcional, longitud maxima 255. accountStatus obligatorio, ACTIVE por defecto. authority obligatorio: PLAYER o ADMIN"
    note for Authorities "authority obligatorio, unico y longitud maxima 20"
    note for Game "name obligatorio, longitud 3 a 40, no repetido entre partidas en WAITING. code obligatorio, unico, 6 caracteres A-Z o 0-9. maxPlayers obligatorio, minimo 2 y maximo 6. turnDurationSeconds obligatorio: 30, 60, 90, 120 o 150; 60 por defecto. status obligatorio. endedAt solo si status es ENDED"
    note for Player "character obligatorio y unico en la partida. El mismo usuario no se repite en la partida. eliminated obligatorio. turnOrder, si existe, minimo 1. Los dados iniciales son opcionales"
    note for Board "width y height obligatorios, minimo 1. La mansion es 21 por 19. Se crea al iniciar"
    note for Box "x e y obligatorios, minimo 0 y unicos en el tablero. type obligatorio. room solo si la casilla pertenece a una habitacion. En pasillo o puerta solo cabe una ficha; en habitacion caben varias"
    note for WeaponToken "weapon obligatorio y unico en la partida. Al iniciar hay una ficha por arma, en su habitacion inicial"
    note for CharacterToken "character obligatorio y unico en la partida. Al iniciar se crea una ficha por cada personaje, aunque nadie lo juegue, en su casilla de salida. Sigue al jugador que lo lleva y se traslada a la habitacion al ser sugerido"
    note for Turn "turnNumber obligatorio, minimo 1. status obligatorio. startedAt obligatorio. diceResult, si existe, minimo 0. hasMoved, movementBonus y extraTurn obligatorios. Como mucho una sugerencia por turno"
    note for Suggestion "room, character, weapon, status y finalAccusation obligatorios. room es la habitacion de la ficha. Quien responde y quien consulta son opcionales"
    note for GameDeck "Como mucho 18 cartas. Las 3 de la solucion no se guardan en el mazo"
    note for GameCard "hidden obligatorio. Sin propietario si es carta neutral o sobrante. En partidas de 2 se apartan 4 cartas ocultas sin propietario"
    note for RoomCard "room obligatorio. CENTER no es carta de habitacion"
    note for WeaponCard "weapon obligatorio"
    note for CharacterCard "character obligatorio"
    note for BonusDeck "Se crea al iniciar si hay mas de 2 jugadores. No existe durante la espera ni en el modo de dos"
    note for BonusCard "effect, immediate y used obligatorios. deckOrder registra el orden en el mazo. Sin jugador si sigue en el mazo o esta descartada"
    note for Solution "characterSolution, weaponSolution y roomSolution obligatorios. Una sola solucion por partida, creada al iniciar y oculta hasta la acusacion"
    note for NotebookMark "category y value obligatorios. Exactamente uno de character, weapon o room, segun category. Una sola marca por jugador y elemento"
    note for BonusCardReveal "La partida, quien solicita y quien es consultado son obligatorios. Quien solicita y quien es consultado son jugadores distintos. La carta revelada es opcional hasta resolverla"
    note for NeutralCardConsultation "Jugador, carta y turno obligatorios. Unica por jugador y turno. Solo en partidas de 2, tras una sugerencia NOT_REFUTED del jugador del turno. La carta es neutral: hidden y sin propietario. Un jugador no consulta dos veces la misma carta"
    note for RoomType "CENTER no es carta de habitacion. Es la sala desde la que se acusa"
    note for LoginRequest "username y password obligatorios"
    note for SignupRequest "username obligatorio, maximo 255. email obligatorio, formato de correo, maximo 100. password obligatoria, maximo 100. avatar opcional, maximo 255. authority opcional"
    note for ProfileUpdateRequest "username obligatorio, maximo 255. email obligatorio, formato de correo, maximo 100. avatar opcional, maximo 255"
    note for GameStateResponse "myHand y myBonusCards solo contienen las cartas del usuario que consulta. solution solo cuando la partida ha terminado"
    note for MoveRequest "targetBoxId obligatorio. diceRoll minimo 1"
    note for SuggestionRequest "character y weapon obligatorios. room opcional"
    note for RefuteRequest "cardId obligatorio"
    note for SuggestionResponse "shownCard solo se envia a quien sugiere, a quien refuta y a quien la ha espiado"
    note for AccusationRequest "character, weapon y room obligatorios"
    note for RevealCardRequest "cardId obligatorio"
    note for ExtraQuestionRequest "bonusCardId, character, weapon y room obligatorios"
    note for NotebookMarkUpdateRequest "value obligatorio"
```

El mismo diagrama, sin las notas de restricciones:

```mermaid
classDiagram
    GameCard <|-- RoomCard
    GameCard <|-- WeaponCard
    GameCard <|-- CharacterCard
    User "0..*" --> "1" Authorities : authority
    Player "0..*" --> "1" User : participa
    Game "0..*" --> "1" User : anfitrion
    Game "1" <--> "1..6" Player : reune
    Game "0..1" --> "0..1" Player : ganador
    Game "1" <--> "0..1" Board : seJuegaEn
    Board "1" *-- "1..*" Box : contiene
    Box "0..1" --> "0..1" Box : pasadizo
    Player "0..*" --> "0..1" Box : ocupa
    Game "1" <--> "0..6" WeaponToken : coloca
    WeaponToken "0..*" --> "0..1" Box : reposa
    Game "1" <--> "0..6" CharacterToken : situa
    CharacterToken "0..*" --> "0..1" Box : seEncuentra
    Game "1" <--> "0..*" Turn : seDivideEn
    Turn "0..*" --> "1" Player : corresponde
    Turn "1" <--> "0..1" Suggestion : formula
    Suggestion "0..*" --> "0..1" Player : responde
    Suggestion "0..*" --> "0..1" Player : consulta
    Suggestion "0..*" --> "0..1" GameCard : muestra
    NeutralCardConsultation "0..1" --> "1" Turn : permite
    NeutralCardConsultation "0..*" --> "1" Player : consultaNeutral
    NeutralCardConsultation "0..*" --> "1" GameCard : examina
    Game "1" <--> "0..1" GameDeck : reparte
    GameDeck "1" *-- "0..18" GameCard : agrupa
    GameCard "0..*" <--> "0..1" Player : pertenece
    Game "1" <--> "0..1" BonusDeck : incluye
    BonusDeck "1" *-- "0..*" BonusCard : agrupa
    BonusCard "0..*" <--> "0..1" Player : guarda
    Game "1" <--> "0..1" Solution : oculta
    Player "1" <--> "0..*" NotebookMark : anota
    BonusCardReveal "0..*" --> "1" Game : registra
    BonusCardReveal "0..*" --> "1" Player : solicita
    BonusCardReveal "0..*" --> "1" Player : esConsultado
    BonusCardReveal "0..*" --> "0..1" GameCard : revela

    %% DTO de peticion y respuesta
    GameStateResponse "0..*" --> "1" User : host
    GameStateResponse "0..*" --> "1..6" Player : players
    GameStateResponse "0..*" --> "0..1" Player : winner
    GameStateResponse "0..*" --> "0..1" Board : board
    GameStateResponse "0..*" --> "0..1" Turn : activeTurn
    GameStateResponse "0..*" --> "0..6" WeaponToken : weaponTokens
    GameStateResponse "0..*" --> "0..6" CharacterToken : characterTokens
    GameStateResponse "0..*" --> "0..*" GameCard : myHand
    GameStateResponse "0..*" --> "0..*" GameCard : faceUpCards
    GameStateResponse "1" --> "0..*" BonusCardResponse : myBonusCards
    GameStateResponse "1" --> "0..1" SuggestionResponse : activeSuggestion
    GameStateResponse "1" --> "0..*" BonusCardRevealResponse : pendingBonusReveals
    GameStateResponse "1" --> "0..*" BonusCardRevealResponse : publicBonusReveals
    GameStateResponse "1" --> "0..1" GameSolutionResponse : solution
    AccusationResponse "0..*" --> "0..1" Player : winner
    AccusationResponse "0..*" --> "0..*" GameCard : revealedHiddenCards
    AccusationResponse "1" --> "0..1" GameSolutionResponse : solution
    SuggestionResponse "0..*" --> "0..1" GameCard : shownCard
    NeutralCardResponse "0..*" --> "1" GameCard : revealedCard
    BonusCardRevealResponse "0..*" --> "0..1" GameCard : revealedCard
    TurnActionResponse "0..*" --> "1" Turn : turn
    TurnActionResponse "1" --> "0..1" BonusCardResponse : drawnBonusCard
    InitialRollResult "1" --> "1..6" PlayerRoll : players
    ActiveGameResponse ..> Game : from
    GameHistoryResponse ..> Game : from
    GameStateResponse ..> Game : from
    SuggestionResponse ..> Suggestion : from
    GameSolutionResponse ..> Solution : from
    BonusCardResponse ..> BonusCard : from
    BonusCardRevealResponse ..> BonusCardReveal : from
    NotebookMarkResponse ..> NotebookMark : from

    class BaseEntity {
        Integer id
    }

    class NamedEntity {
        String name
    }

    class User {
        String username
        String password
        String email
        String avatar
        AccountStatus accountStatus
    }

    class Authorities {
        String authority
    }

    class Game {
        String name
        String code
        Integer maxPlayers
        Integer turnDurationSeconds
        GameStatus status
        Instant endedAt
    }

    class Player {
        CharacterType character
        Integer turnOrder
        Integer initialDiceResult
        Integer initialDiceOne
        Integer initialDiceTwo
        boolean eliminated
        RoomType lastSuggestionRoom
    }

    class Board {
        Integer width
        Integer height
    }

    class Box {
        Integer x
        Integer y
        BoxType type
        RoomType room
    }

    class WeaponToken {
        WeaponType weapon
    }

    class CharacterToken {
        CharacterType character
    }

    class Turn {
        Integer turnNumber
        TurnStatus status
        Integer diceResult
        Integer diceOne
        Integer diceTwo
        boolean hasMoved
        int movementBonus
        boolean extraTurn
        Instant startedAt
        Instant expiresAt
    }

    class Suggestion {
        RoomType room
        CharacterType character
        WeaponType weapon
        SuggestionStatus status
        boolean finalAccusation
    }

    class GameDeck

    class GameCard {
        <<abstract>>
        boolean hidden
    }

    class RoomCard {
        RoomType room
    }

    class WeaponCard {
        WeaponType weapon
    }

    class CharacterCard {
        CharacterType character
    }

    class BonusDeck

    class BonusCard {
        BonusCardEffect effect
        boolean immediate
        boolean used
        Integer deckOrder
    }

    class Solution {
        CharacterType characterSolution
        WeaponType weaponSolution
        RoomType roomSolution
    }

    class NotebookMark {
        NotebookCategory category
        NotebookMarkValue value
        CharacterType character
        WeaponType weapon
        RoomType room
    }

    class BonusCardReveal

    class NeutralCardConsultation

    class AccountStatus {
        <<enumeration>>
        ACTIVE
        SUSPENDED
        BLOCKED
    }

    class GameStatus {
        <<enumeration>>
        WAITING
        STARTED
        ENDED
    }

    class TurnStatus {
        <<enumeration>>
        PENDING
        ACTIVE
        FINISHED
        TIMEOUT
    }

    class SuggestionStatus {
        <<enumeration>>
        PENDING
        REFUTED
        NOT_REFUTED
    }

    class BoxType {
        <<enumeration>>
        PATH
        DOOR
        ROOM
        BONUS
        SECRET_PASSAGE
    }

    class BonusCardEffect {
        <<enumeration>>
        EXTRA_DICE_6
        EXTRA_TURN
        TELEPORT_ANY_ROOM
        PEEK_CARD
        EXTRA_QUESTION
        REVEAL_CARD
        SKIP_REFUTATION
    }

    class NotebookCategory {
        <<enumeration>>
        SUSPECT
        WEAPON
        ROOM
    }

    class NotebookMarkValue {
        <<enumeration>>
        BLANK
        X
        QUESTION
        CONFIRMED
    }

    class CharacterType {
        <<enumeration>>
        AMAPOLA
        RUBIO
        BLANCO
        PRADO
        CELESTE
        MORA
    }

    class WeaponType {
        <<enumeration>>
        CANDELABRO
        CUCHILLO
        TUBERIA_PLOMO
        PISTOLA
        CUERDA
        LLAVE_INGLESA
    }

    class RoomType {
        <<enumeration>>
        KITCHEN
        DINING_ROOM
        LOUNGE
        PATIO
        GAME_ROOM
        STUDY
        BEDROOM
        BATHROOM
        GARAGE
        CENTER
    }

    class LoginRequest {
        <<DTO>>
        String username
        String password
    }

    class SignupRequest {
        <<DTO>>
        String username
        String email
        String password
        String avatar
        String authority
    }

    class JwtResponse {
        <<DTO>>
        String token
        String type
        Integer id
        String username
        List~String~ roles
    }

    class MessageResponse {
        <<DTO>>
        String message
    }

    class ProfileUpdateRequest {
        <<DTO>>
        String username
        String email
        String avatar
    }

    class ProfileResponse {
        <<DTO>>
        Integer id
        String username
        String email
        String avatar
        String token
    }

    class PublicUserResponse {
        <<DTO>>
        Integer id
        String username
        String avatar
    }

    class AdminUserDetailResponse {
        <<DTO>>
        Integer id
        String username
        String email
        String avatar
        AccountStatus accountStatus
        String authority
        long finishedGames
        long wins
    }

    class ActiveGameResponse {
        <<DTO>>
        Integer id
        String name
        Integer participantCount
        Integer maxPlayers
        List~String~ players
        GameStatus status
    }

    class GameHistoryResponse {
        <<DTO>>
        Integer id
        String name
        Instant playedAt
        List~String~ participants
        boolean won
    }

    class GameStateResponse {
        <<DTO>>
        Integer id
        String name
        String code
        Integer maxPlayers
        GameStatus status
        boolean solutionSaved
    }

    class MoveRequest {
        <<DTO>>
        Integer targetBoxId
        int diceRoll
    }

    class MoveResponse {
        <<DTO>>
        Integer boxId
        int x
        int y
        BoxType type
        RoomType room
        String message
    }

    class ReachableBoxDto {
        <<DTO>>
        Integer id
        int x
        int y
        BoxType type
        RoomType room
    }

    class InitialRollResult {
        <<DTO>>
        Integer playerId
        Integer diceResult
        boolean orderDetermined
    }

    class PlayerRoll {
        <<DTO>>
        Integer playerId
        Integer diceResult
        Integer turnOrder
    }

    class TurnActionResponse {
        <<DTO>>
        boolean landedOnBonus
    }

    class SuggestionRequest {
        <<DTO>>
        CharacterType character
        WeaponType weapon
        RoomType room
    }

    class RefuteRequest {
        <<DTO>>
        Integer cardId
    }

    class SuggestionResponse {
        <<DTO>>
        Integer id
        Integer turnId
        RoomType room
        CharacterType character
        WeaponType weapon
        SuggestionStatus status
        Integer currentResponderId
        String currentResponderName
        Integer suggestedByPlayerId
        String suggestedByPlayerName
        Integer refutedByPlayerId
        String refutedByPlayerName
        boolean peekAvailable
    }

    class NeutralCardResponse {
        <<DTO>>
        Integer id
        boolean availableToConsult
    }

    class AccusationRequest {
        <<DTO>>
        CharacterType character
        WeaponType weapon
        RoomType room
    }

    class AccusationResponse {
        <<DTO>>
        boolean correct
        GameStatus gameStatus
    }

    class GameSolutionResponse {
        <<DTO>>
        CharacterType character
        WeaponType weapon
        RoomType room
    }

    class BonusCardResponse {
        <<DTO>>
        Integer id
        BonusCardEffect effect
        boolean immediate
    }

    class BonusCardRevealResponse {
        <<DTO>>
        Integer id
        Integer targetPlayerId
        String targetPlayerName
        Integer requesterPlayerId
        String requesterPlayerName
    }

    class RevealCardRequest {
        <<DTO>>
        Integer cardId
    }

    class ExtraQuestionRequest {
        <<DTO>>
        Integer bonusCardId
        CharacterType character
        WeaponType weapon
        RoomType room
    }

    class NotebookMarkUpdateRequest {
        <<DTO>>
        NotebookMarkValue value
    }

    class NotebookMarkResponse {
        <<DTO>>
        Integer id
        NotebookCategory category
        CharacterType character
        WeaponType weapon
        RoomType room
        NotebookMarkValue value
    }
```

#### Vistas parciales del diagrama de dominio

El diagrama completo, con los DTO, es demasiado grande para leerlo de un vistazo. A continuación se descompone en ocho vistas que siguen las mismas áreas que las vistas del diagrama conceptual. La primera vista del conceptual se divide aquí en dos (usuarios y partidas), porque los DTO de autenticación y perfil son muchos. `GameStateResponse` tiene una vista propia porque reúne el estado de toda la partida.

Cada vista muestra con sus atributos las clases que le son propias, entidades, enumeraciones y DTO. Las clases de otras áreas aparecen sin atributos y solo sirven para situar las asociaciones; su detalle está en su propia vista. Las vistas no llevan notas: las restricciones están en el diagrama completo.

##### Vista 1: Usuarios y autenticación

Las cuentas de la plataforma y su rol. Los DTO de esta vista son los del registro, el inicio de sesión, el perfil propio y la gestión de usuarios por el administrador. Ninguno guarda referencias a entidades: copian los datos que necesitan.

```mermaid
classDiagram
    User "0..*" --> "1" Authorities : authority

    class User {
        String username
        String password
        String email
        String avatar
        AccountStatus accountStatus
    }

    class Authorities {
        String authority
    }

    class AccountStatus {
        <<enumeration>>
        ACTIVE
        SUSPENDED
        BLOCKED
    }

    class LoginRequest {
        <<DTO>>
        String username
        String password
    }

    class SignupRequest {
        <<DTO>>
        String username
        String email
        String password
        String avatar
        String authority
    }

    class JwtResponse {
        <<DTO>>
        String token
        String type
        Integer id
        String username
        List~String~ roles
    }

    class MessageResponse {
        <<DTO>>
        String message
    }

    class ProfileUpdateRequest {
        <<DTO>>
        String username
        String email
        String avatar
    }

    class ProfileResponse {
        <<DTO>>
        Integer id
        String username
        String email
        String avatar
        String token
    }

    class PublicUserResponse {
        <<DTO>>
        Integer id
        String username
        String avatar
    }

    class AdminUserDetailResponse {
        <<DTO>>
        Integer id
        String username
        String email
        String avatar
        AccountStatus accountStatus
        String authority
        long finishedGames
        long wins
    }
```

##### Vista 2: Partidas y participación

La partida, sus jugadores, el anfitrión y el ganador. Los DTO resumen una partida para el listado de partidas en curso y para el historial del usuario.

```mermaid
classDiagram
    Player "0..*" --> "1" User : participa
    Game "0..*" --> "1" User : anfitrion
    Game "1" <--> "1..6" Player : reune
    Game "0..1" --> "0..1" Player : ganador
    ActiveGameResponse ..> Game : from
    GameHistoryResponse ..> Game : from

    class Game {
        String name
        String code
        Integer maxPlayers
        Integer turnDurationSeconds
        GameStatus status
        Instant endedAt
    }

    class Player {
        CharacterType character
        Integer turnOrder
        Integer initialDiceResult
        Integer initialDiceOne
        Integer initialDiceTwo
        boolean eliminated
        RoomType lastSuggestionRoom
    }

    class GameStatus {
        <<enumeration>>
        WAITING
        STARTED
        ENDED
    }

    class ActiveGameResponse {
        <<DTO>>
        Integer id
        String name
        Integer participantCount
        Integer maxPlayers
        List~String~ players
        GameStatus status
    }

    class GameHistoryResponse {
        <<DTO>>
        Integer id
        String name
        Instant playedAt
        List~String~ participants
        boolean won
    }

    class User
```

##### Vista 3: Tablero y fichas

El tablero, sus casillas y las fichas que hay sobre ellas. Los DTO son la petición de movimiento, su resultado y las casillas alcanzables con la tirada.

```mermaid
classDiagram
    Game "1" <--> "0..1" Board : seJuegaEn
    Board "1" *-- "1..*" Box : contiene
    Box "0..1" --> "0..1" Box : pasadizo
    Player "0..*" --> "0..1" Box : ocupa
    Game "1" <--> "0..6" WeaponToken : coloca
    WeaponToken "0..*" --> "0..1" Box : reposa
    Game "1" <--> "0..6" CharacterToken : situa
    CharacterToken "0..*" --> "0..1" Box : seEncuentra

    class Board {
        Integer width
        Integer height
    }

    class Box {
        Integer x
        Integer y
        BoxType type
        RoomType room
    }

    class BoxType {
        <<enumeration>>
        PATH
        DOOR
        ROOM
        BONUS
        SECRET_PASSAGE
    }

    class WeaponToken {
        WeaponType weapon
    }

    class CharacterToken {
        CharacterType character
    }

    class MoveRequest {
        <<DTO>>
        Integer targetBoxId
        int diceRoll
    }

    class MoveResponse {
        <<DTO>>
        Integer boxId
        int x
        int y
        BoxType type
        RoomType room
        String message
    }

    class ReachableBoxDto {
        <<DTO>>
        Integer id
        int x
        int y
        BoxType type
        RoomType room
    }

    class Game

    class Player
```

##### Vista 4: Turnos, sugerencias y consulta neutral

El desarrollo de la partida por turnos. Los DTO cubren la tirada inicial que fija el orden, el resultado de una acción de turno, la sugerencia con su refutación y la consulta de una carta neutral.

```mermaid
classDiagram
    Game "1" <--> "0..*" Turn : seDivideEn
    Turn "0..*" --> "1" Player : corresponde
    Turn "1" <--> "0..1" Suggestion : formula
    Suggestion "0..*" --> "0..1" Player : responde
    Suggestion "0..*" --> "0..1" Player : consulta
    Suggestion "0..*" --> "0..1" GameCard : muestra
    NeutralCardConsultation "0..1" --> "1" Turn : permite
    NeutralCardConsultation "0..*" --> "1" Player : consultaNeutral
    NeutralCardConsultation "0..*" --> "1" GameCard : examina
    SuggestionResponse "0..*" --> "0..1" GameCard : shownCard
    NeutralCardResponse "0..*" --> "1" GameCard : revealedCard
    TurnActionResponse "0..*" --> "1" Turn : turn
    TurnActionResponse "1" --> "0..1" BonusCardResponse : drawnBonusCard
    InitialRollResult "1" --> "1..6" PlayerRoll : players
    SuggestionResponse ..> Suggestion : from

    class Turn {
        Integer turnNumber
        TurnStatus status
        Integer diceResult
        Integer diceOne
        Integer diceTwo
        boolean hasMoved
        int movementBonus
        boolean extraTurn
        Instant startedAt
        Instant expiresAt
    }

    class TurnStatus {
        <<enumeration>>
        PENDING
        ACTIVE
        FINISHED
        TIMEOUT
    }

    class Suggestion {
        RoomType room
        CharacterType character
        WeaponType weapon
        SuggestionStatus status
        boolean finalAccusation
    }

    class SuggestionStatus {
        <<enumeration>>
        PENDING
        REFUTED
        NOT_REFUTED
    }

    class NeutralCardConsultation

    class InitialRollResult {
        <<DTO>>
        Integer playerId
        Integer diceResult
        boolean orderDetermined
    }

    class PlayerRoll {
        <<DTO>>
        Integer playerId
        Integer diceResult
        Integer turnOrder
    }

    class TurnActionResponse {
        <<DTO>>
        boolean landedOnBonus
    }

    class SuggestionRequest {
        <<DTO>>
        CharacterType character
        WeaponType weapon
        RoomType room
    }

    class RefuteRequest {
        <<DTO>>
        Integer cardId
    }

    class SuggestionResponse {
        <<DTO>>
        Integer id
        Integer turnId
        RoomType room
        CharacterType character
        WeaponType weapon
        SuggestionStatus status
        Integer currentResponderId
        String currentResponderName
        Integer suggestedByPlayerId
        String suggestedByPlayerName
        Integer refutedByPlayerId
        String refutedByPlayerName
        boolean peekAvailable
    }

    class NeutralCardResponse {
        <<DTO>>
        Integer id
        boolean availableToConsult
    }

    class Game

    class Player

    class GameCard

    class BonusCardResponse
```

##### Vista 5: Cartas de juego, solución y acusación

El mazo de pistas, la solución oculta y la acusación final, que se compara con ella. La respuesta de la acusación revela la solución y las cartas ocultas.

```mermaid
classDiagram
    GameCard <|-- RoomCard
    GameCard <|-- WeaponCard
    GameCard <|-- CharacterCard
    Game "1" <--> "0..1" GameDeck : reparte
    GameDeck "1" *-- "0..18" GameCard : agrupa
    GameCard "0..*" <--> "0..1" Player : pertenece
    Game "1" <--> "0..1" Solution : oculta
    AccusationResponse "0..*" --> "0..1" Player : winner
    AccusationResponse "0..*" --> "0..*" GameCard : revealedHiddenCards
    AccusationResponse "1" --> "0..1" GameSolutionResponse : solution
    GameSolutionResponse ..> Solution : from

    class GameDeck

    class GameCard {
        <<abstract>>
        boolean hidden
    }

    class RoomCard {
        RoomType room
    }

    class WeaponCard {
        WeaponType weapon
    }

    class CharacterCard {
        CharacterType character
    }

    class Solution {
        CharacterType characterSolution
        WeaponType weaponSolution
        RoomType roomSolution
    }

    class AccusationRequest {
        <<DTO>>
        CharacterType character
        WeaponType weapon
        RoomType room
    }

    class AccusationResponse {
        <<DTO>>
        boolean correct
        GameStatus gameStatus
    }

    class GameSolutionResponse {
        <<DTO>>
        CharacterType character
        WeaponType weapon
        RoomType room
    }

    class Game

    class Player
```

##### Vista 6: Cartas bonus

El mazo bonus, las cartas de cada jugador y las revelaciones que piden. Los DTO son la carta bonus vista por su dueño, la revelación, la elección de carta al revelar y la pregunta extra.

```mermaid
classDiagram
    Game "1" <--> "0..1" BonusDeck : incluye
    BonusDeck "1" *-- "0..*" BonusCard : agrupa
    BonusCard "0..*" <--> "0..1" Player : guarda
    BonusCardReveal "0..*" --> "1" Game : registra
    BonusCardReveal "0..*" --> "1" Player : solicita
    BonusCardReveal "0..*" --> "1" Player : esConsultado
    BonusCardReveal "0..*" --> "0..1" GameCard : revela
    BonusCardRevealResponse "0..*" --> "0..1" GameCard : revealedCard
    BonusCardResponse ..> BonusCard : from
    BonusCardRevealResponse ..> BonusCardReveal : from

    class BonusDeck

    class BonusCard {
        BonusCardEffect effect
        boolean immediate
        boolean used
        Integer deckOrder
    }

    class BonusCardEffect {
        <<enumeration>>
        EXTRA_DICE_6
        EXTRA_TURN
        TELEPORT_ANY_ROOM
        PEEK_CARD
        EXTRA_QUESTION
        REVEAL_CARD
        SKIP_REFUTATION
    }

    class BonusCardReveal

    class BonusCardResponse {
        <<DTO>>
        Integer id
        BonusCardEffect effect
        boolean immediate
    }

    class BonusCardRevealResponse {
        <<DTO>>
        Integer id
        Integer targetPlayerId
        String targetPlayerName
        Integer requesterPlayerId
        String requesterPlayerName
    }

    class RevealCardRequest {
        <<DTO>>
        Integer cardId
    }

    class ExtraQuestionRequest {
        <<DTO>>
        Integer bonusCardId
        CharacterType character
        WeaponType weapon
        RoomType room
    }

    class Game

    class Player

    class GameCard
```

##### Vista 7: Libreta, enumeraciones comunes y clases base

La libreta de investigación con sus DTO, las tres enumeraciones que usan casi todas las vistas y las clases base del marco, que se muestran sueltas.

```mermaid
classDiagram
    Player "1" <--> "0..*" NotebookMark : anota
    NotebookMarkResponse ..> NotebookMark : from

    class NotebookMark {
        NotebookCategory category
        NotebookMarkValue value
        CharacterType character
        WeaponType weapon
        RoomType room
    }

    class NotebookCategory {
        <<enumeration>>
        SUSPECT
        WEAPON
        ROOM
    }

    class NotebookMarkValue {
        <<enumeration>>
        BLANK
        X
        QUESTION
        CONFIRMED
    }

    class NotebookMarkUpdateRequest {
        <<DTO>>
        NotebookMarkValue value
    }

    class NotebookMarkResponse {
        <<DTO>>
        Integer id
        NotebookCategory category
        CharacterType character
        WeaponType weapon
        RoomType room
        NotebookMarkValue value
    }

    class CharacterType {
        <<enumeration>>
        AMAPOLA
        RUBIO
        BLANCO
        PRADO
        CELESTE
        MORA
    }

    class WeaponType {
        <<enumeration>>
        CANDELABRO
        CUCHILLO
        TUBERIA_PLOMO
        PISTOLA
        CUERDA
        LLAVE_INGLESA
    }

    class RoomType {
        <<enumeration>>
        KITCHEN
        DINING_ROOM
        LOUNGE
        PATIO
        GAME_ROOM
        STUDY
        BEDROOM
        BATHROOM
        GARAGE
        CENTER
    }

    class BaseEntity {
        Integer id
    }

    class NamedEntity {
        String name
    }

    class Player
```

##### Vista 8: Estado de la partida enviado al cliente

`GameStateResponse` es la foto completa de la partida que recibe el frontend en cada consulta. Referencia casi todas las entidades y varios DTO de otras vistas, así que tiene una vista propia.

```mermaid
classDiagram
    GameStateResponse "0..*" --> "1" User : host
    GameStateResponse "0..*" --> "1..6" Player : players
    GameStateResponse "0..*" --> "0..1" Player : winner
    GameStateResponse "0..*" --> "0..1" Board : board
    GameStateResponse "0..*" --> "0..1" Turn : activeTurn
    GameStateResponse "0..*" --> "0..6" WeaponToken : weaponTokens
    GameStateResponse "0..*" --> "0..6" CharacterToken : characterTokens
    GameStateResponse "0..*" --> "0..*" GameCard : myHand
    GameStateResponse "0..*" --> "0..*" GameCard : faceUpCards
    GameStateResponse "1" --> "0..*" BonusCardResponse : myBonusCards
    GameStateResponse "1" --> "0..1" SuggestionResponse : activeSuggestion
    GameStateResponse "1" --> "0..*" BonusCardRevealResponse : pendingBonusReveals
    GameStateResponse "1" --> "0..*" BonusCardRevealResponse : publicBonusReveals
    GameStateResponse "1" --> "0..1" GameSolutionResponse : solution
    GameStateResponse ..> Game : from

    class GameStateResponse {
        <<DTO>>
        Integer id
        String name
        String code
        Integer maxPlayers
        GameStatus status
        boolean solutionSaved
    }

    class Game

    class User

    class Player

    class Board

    class Turn

    class WeaponToken

    class CharacterToken

    class GameCard

    class BonusCardResponse

    class SuggestionResponse

    class BonusCardRevealResponse

    class GameSolutionResponse
```

### Diagrama de Capas (incluyendo Controladores, Servicios y Repositorios)

El backend sigue la arquitectura en tres capas: los controladores delegan en los servicios y estos acceden a los datos mediante los repositorios. Cada flecha es una dependencia inyectada. En la visión general, el número indica cuántas dependencias hay entre dos capas.

![Visión general de las capas](https://www.plantuml.com/plantuml/svg/bPTVRnit3C3VxrCGVTdBQg15W0514JIpaxL3aXbniZxJEleiM2VTz2VfPTYdwaVe5oibN-oBdPvkJpw9Fr8KHOhoH-VH-b2huXVuMphv_Pk6YZHPLDrlYO3GC2Gjb0HNs99rzzTNSnGRh6WciR9OJoJRcB2HXGI1zL8Y18siq90kIGk9ly8QM_Wd4A3m0PLyGWjC6WShATPaZPiKtZJW3IoDzwQ6KbeINXfTk8tKx0FMx4bQTk5RHH35g2j5FK19JRvj28prQzCJk3MMvb7g2bQeN5-bf1K6vI-DzZTO4vnRYUfr-K8-4RmxENOe2PDJIwFAOYqvLbGtleMQwYM7hF3Ii_Gmo8mfT1op1brHTCRWpToI8-rHHFWDC37b1QnHYat1lmM0O3K7vy6lznBuy47i1cTdE-hUaRqbv_Fat9gLL3GEdfgw3bhwTXn-QIKdWrlBPXp_1v_5EF8kM3sE_DsWBVFOkH31OKozSMONeQeO7CtV64zBOpPZdTR1JTdnMteWLEEKPimgqt2wvDcBhuAQwFqdr2MBVg81M3v8GQpuNozL5rG5AqiiKvekIF28qtwVeyzJR7KbcKrntHhUZ_l1vvo-CnlIbrBvvC8gVHmW5-nMEpTI-pyVVJ9NDqPpqVGubjnxgTo1kE_-rVTlbHJngW9DbH7ITFkmSQ-7jTPDipst_JgeiY5vr3SS24akPsP67jdj3ljSD-fLT5zHGmPZ7Gt9O_KCoLFD36viLor3rBv6XgXfPgrTBOo2jWKpX3vNuX3pXP1J9wNaeEjhRWY24pLBfeX-vfjJnZxOLTbnzYRisZnGpVDJL28ezEPdT3pc6OdDB7ND8woVytE-5QJpgI-dRB-bnZZ9Il95nc_xHYTgsQ3T3LxFwppSRm8vTji0SjHSnIT9djisYHoLOfx7Nfvrdk-bqBXzJqUvyNpcUN9XLDZsftm4TiKp2Xst_b4FophSQwavzeQ2vyVKTDlR7R_LSAHYL_tNQ0VsmAMphvtKAxbBQ7AfT7QziryuANE3efsGJTBpTszzRkKcM47inwK9klmV_5-Fch8ytypa-8IqpBEns3NxVQuiOTbUVEKRmkMKBchkKoCrD0SxHko64Hu2jF3-Dt1X6KtnlLDIcZsA7S_obP7Kur7q7y9ltvxjE_LfV9WVIxlto2cyBtQ30xqewGPHyk8sF8MJaxruCZdhd_WfFzxr4xvOzGZXr2m3TmA4JtTty-8ZRoR-uVe1)

#### Vistas parciales del diagrama de capas

Cada vista muestra un módulo completo. Los servicios de otros módulos aparecen en el paquete gris "Otros módulos (referencia)". Los repositorios muestran sus consultas personalizadas, escritas en JPQL con `@Query` y marcadas como `«Query»`. La nota `«throws»` de cada clase indica las excepciones que lanza.

##### Vista 1: Usuarios, seguridad y elementos transversales

Registro, inicio de sesión, perfil, comunidad y amistades. `AuthController` y `ProfileRestController` usan `JwtUtils`: el primero genera y valida el token, y el segundo genera uno nuevo cuando se actualiza el perfil. `SecurityConfiguration` registra `AuthTokenFilter`, que valida el token de cada petición y carga el usuario con `UserDetailsServiceImpl`. `DevelopersController` y `ExceptionHandlerController` no dependen de ningún servicio.

![Vista 1: Usuarios, seguridad y elementos transversales](https://www.plantuml.com/plantuml/svg/hLTDSzis4BtpL-paKdV6SQSpFNaqciYntRhZfcfL9-SLkQAs1W4M0Eqm6V-Y77FCpVbZNT2H156WhNfw4ibzU6y_W4VgbVDeVLEfx3juot83DTgSKK59cYmM2DqZpnOAWajioRghtowdc5zZIQUCfSNgY8NXI2Xc33bMSqPeDCg2cdH1MlWEOOaj_DCGOEuRLFm1BGZIE5XmlYHht56cQE716x1SBZqKR2dtR7JchbbB3bX99ftipBUA88HHbueYW69Dlgq9ZFLB4mNS4Wjpoxg41IeNBobeWOtovqRxDrWHJAoKduxF-0F1Zp_j9jG5kwJcHXNPagLNLDM-XOggkRGiy-mbUkKQj6pS8JWg6yi55j02AQf8U-c5jwZTZU1HaSkoR-pmOch92G9p_lfPlu2F6K2kq3cOD7xvMiIjKOeiZ4Rv-cOyNgEk7Da_oVcdaLDh5gneF_1hKrMDPj_k1p-tBDl1BRdU3tzADwHCBTru6dlsFgSwR9PVK1SI6bW1MDnmJhBmBkhkR3MBkBCpokMXRuLfmHB7mFv0jhcFCWYJ-CjSapvdvJlPHNVHWvn9AktKiFQ_tlgEhggDbjb6E8bSULQk5uvJllpwkUGy737GL9gSJNzNpCY6KeN3FLprziDZyR3UIF5CxYcQK_8egNw3NLIrIa8tiqyHnfLDPTvYH9rhn3KzxE7QEFR6jhBShc_6umu7yB4YIRouW_jFVpHas_iluYwwc2XrqgvgQWzGhevXvgsumVV7S253mhcYKL086T-b-l1CwPCsU4edsOb7khzt-nNLA5BPbeyFp7zMnpoSYAaGYDm15rAezbIIFGp6oRLG--EkgvABRCSX7aj_Yy_-7poLkQ59bnKLsqGF9jbZsVHXgi9hvnazo4sZ_JbhTaigVfP1k9CsQ5mK1qttiyv1L9NHvQD4xrZliVukxEQUBRzyEOxFP2eS7SbKU6K9MSBA-yi78Bk7EakxVPzl6BNEQkXDqASQV0K4u8v7P6aFNXKJkUqJo2tJVGIRDhIiR-rRfQU2Z_2ix2yrypYMcDQ0tQwODkSZY_rzZt3_V6K9_-_b585thNrxc4z2upPeuyCtbFUc0hD8VBZ82HlDn_UV_DAQMtV_PVJ3F9Xcy1NdJaap5Ujl0Nb-8MjAL1DRDk4JQnEIF228fHHNoQIbpYgPm4HPmg8zUo-lAhUN880KOXgRqniZ7vEDtiepo6eng07UeMmJkoITzB3s4FNkQKmpFwlWjUWhkGh_Flu5)

##### Vista 2: Partida y turnos

`GameService` coordina la creación y el arranque de la partida: prepara el tablero, las fichas, las cartas y la libreta llamando a los servicios de esos módulos. `TurnService` controla la tirada, el movimiento y el paso de turno, y consulta el tablero y las cartas.

![Vista 2: Partida y turnos](https://www.plantuml.com/plantuml/svg/dLPBRzD04BxxLupA0P2W28bJ5KKDAO680g4fzBpPdTYhhdVDFbfSr5_4iKTkxHzZrWbbOplX8L_i-URvpSok3vrdreTIPG_XiwGFg9ZbaYd8KQDbWa4ZyjA2G3XcDLhtwTtnZF5pbkEHPBbbvRua3_laOYw1it8X6GJDoA12BL2JloTGi1g-10J6VM1ANZ4Bf6aSB2Klq1gtdobSUl06hCmB3q9Qv5uQdRbpgIa7Lb8cJTYvhnL2X9dE5IOAIchqTOLWh2zC0hY22NCfTGvBfbng8d39Wl8Je_rxLYACB9NVZy_b5SBp5zs46h19Qc6Ko0f9N65P-HfAB1T4MUQb9tGMcIHEQ_31QkEoREq0zcOM7MhFkBoxqNlmBGFWYZa7hocf4tH-J36iKGej30Ry_cCulDSy9P-xDQ-JWCTtDxdaiKkWCJTScdRKETeBoP6SkDLRArOVdaRuG84Tb7St8YXwUMHnYROPXyTxy63o8Zv9o4_aPLV8buPPiKjX_0VylV6uCEPybyuPiiheKtEEUcUeWjhFFTgjcYaHCve0Mgwcz6vhA-EaDxOcStl_CHmsUW3VIgH95jTm-_rZG5lV_g2DqU8D-IErbtLaRQJ5t3CVtAD0NmSDaq_0DQA3LIkRzyS7S4nsWoY9jLpVPp9JSRF_8nTkWlOJgQKhK4I_RfNIL3IvJCK1JBN772q5LqRdEnsTIVqNzjUjYT-IT5zFjojJltesxUdJOReAMS-AHPLa6x9qStwP_mxRWTlCTnGsQ-p0lSLrj9BTwc3fNdN0yGwijK-xKjlglc-FilHmwQ6W3NSeR2kqMj26KtBQs0OvRJ0bHnCPTFfxRqemousX0HWiXhVVVM7DfRlzCNYsYBCvuXoTEq8jKRpwoh5gxZhuJSb8MMIYdgEYYswBpWeauGb-2NHXRcWTXKhH2Uyn9XFljXICiabGgYsZffunwUccJ94tXcQUQIhohUJKSBLCqIajGixKoEQXf3ji0z8kBEcAboHVzSbjmXVqCz0S76CZS0lKpdqDhVoDuy6HeYlnchsfVjqoflKrmV9Ow8HC4yRePmLY6zkzJBVxttfvH2RhH4xYQT41AOaki6x3FFwQTP6JeF0lATnUAi0SkKK_e_EHhYXI62bbBZUZnRhNsRyp5rtirTUgFN9H79tHJ5vW3xE7z1R_Ddy2)

##### Vista 3: Tablero y fichas

`BoardService` delega en `BoardInitializer` la creación de las casillas y en `BoardMovementCalculator` el cálculo de las casillas alcanzables. Los servicios de fichas de arma y de personaje usan `BoardService` para colocar las fichas en las casillas.

![Vista 3: Tablero y fichas](https://www.plantuml.com/plantuml/svg/hLPDRzD04BtxLupAWI914L9FKHGHMWgLGYbDWVDaTsAlkjurk-k2gVgBUkoHM_l7c7KWjMEx1OHoiNVUl7dpvSrB7z25CjV9O_Ya-0KAT4AXXfGCEPG8zL5G3YJ132jo_kExsJ6ACqnfNs7gCDzHpB3357C50lE5GYWDiaD1Hf9XlgUGOGLVIW8KeKIjlgC3HbeFIoKoSjRl99gM0O85fz8iW5IEH53M9FvC6TQ0EIkfmyv3fGcY6KsggG7Gob2e2WBhGcOR1f-Xj5-LIM69sZTT92snrE70cd24ES7KSVhzzhdwJl1YjokeDjQY5bRB95DSAygBK45E-O9BbWGLs7gA2ysvGbLdZJv9VX70rh4ZJoQWKBVNPWik4W2XqNjuPT79FGxWh6Pd68_5-cKoIIuR7BFRwrI9M7Wmb5gXR8TeJkvS2M8MltfYYj-0puI5DQVsZCnziBsCKnU1t8F8EkAXKK75Zl_IddCCJdGJziwUKyxdUwX5gJ7OJNGpqVUSluVyzbgMcX-s7It9rOFsP0iU7Up6NoFpZoojJsUJyfYxn0jGapIhzePdueGAwnLBgjZThLycane7S94JJvkyX9kh3oMvwkO7zzV8jyp7i5TLZ3yrSXumb7wxvBTHhUaf-FfeL4TPcP-COCP-utWIItIvLdAiu_RzWnPXInCEb54-8nbv_KhIeQor7CeH79f0AJaEhgr9xoNwhCmV-D_9FYsT6HJTde67OUtPUnZV6EbXC8_1vf8zUpPfxKlIMfwrzOwp2zXiLnVH7gsklLsvhdse65raOm46CcbiwG2Ykw19Pxzxy-xvh4HSRsk6mArUz7-0xgt8i4kBsTWGF-4Xs1piicq362ycDrSXS_Qhl_anVhw8OpOLWhpV9wD8llucgAXlB5Yv7jbmLvsMUPyPsNeIfwrbY3F1XdcybhkMar9Jy-p8JlcAFASuAStp4_AsT7M80zxP5a_4JhKZb5LiQSVs-bl1Ds_ZcEzmY8NPh4wtLGCrUg0MVOaD9p2afhV3_qlGKD3EwlJ7-ql2datxttcyvAVuh-yd)

##### Vista 4: Sugerencias y acusación

Es el módulo con más dependencias. `SuggestionService` mueve las fichas a la sala de la sugerencia, busca qué jugador puede refutarla y guarda las consultas neutrales. `AccusationService` compara la acusación con `Solution` y, si falla, elimina al jugador y pasa el turno con `TurnService`.

![Vista 4: Sugerencias y acusación](https://www.plantuml.com/plantuml/svg/rLPBRnit4BxlhnYuXoP0ug90JeOWH57ZLe1Zkr7IeCSHETebp2LLFknk0l-Y77tCpVvZ7Qu2Xz8-5EHMx6N9-UR1Z_EHVEa3kX1hNVmCVoaUm0QTKAYX94CE9K8x5PG3IN263Jd__itP9OehBEatXQN3-bXnX6CEiLGWi5ufX6YG7JPa91cEzmmgRE2VI80YHDJg8pfWfFMmLg8YP_rneMaT85Xmggm2IEL816LDuQ-KuHgmvahQjClGQ89aHbDgoW1Q6GhDXi2wKDdCu2kKzaQP4jQeVUuYQOrHXrDhmZdM13F7o--tBzL7WbzVT0jgZMrHAwjbKIdcYkfDQA2cUiMK5K45jYvZIQubn4F3L4IFGZtScQBu6WYEBXrvCc4xVmIV2W2XqNkOYGHFXBmb7-QSqLcjoS5a8Xu7q-aZddEL33o8lysIdptSbKgadGD3fHNAzbUm97Uj174el_thpTk7ohDTS14UweSx6JN_F76q_ihEqoFuwVH5-hBqxpdAME9tqOqMzigYasE0-G7x1yADDU_i5OtccLVS6YAG6qJc95noTx3mscNdPF_ElVYMDjQhO5t3xkvnC9ssE81FDN6Norku__nd9DVSVs4r6Va7nsFOgoOnDZDo6J14_oJowAHbyHduTkgapR8rFps1C_QRf9cqbjl7IYvrKlqFr29iDE5K6UKhaYcktvQqa6qj2ta22nE89S79jJNbQA0Fodo7_-rEEmmM_QrRhOvRZHn4PdewX3sd61pgr50iFC_71uuxSaSCwllvysbNUiMWl1Eyey6Ygzs4ssso0T3-_W_0TlaU07Nf7W1cOX_9Dux8z5nqJwMUzVU3EkllX-sjln_KrqG3q8CzDE2NCpTSwJWYFoe788V9xHwNGw7w3ip2s92kqn1i3NRTem20oMfw_pbKpjxu-o-JNrP9WDzm5p5uleZdV9kIU_sle4txce1sryyjNzZyhY6PMnRccjycxLarjv9oqxcTyMlacX9vk_FXRnlT_lIsQLvhLIk3UrcsDdPSc9GfDx6MEPX8vPtoePUvyKiA4YNxl7IbtizBsY-EUd5ZTeiP9gCLHzJqFo48CYfcsX7AvWtkbjW1f6ZwclfeVib_wLty7m)

##### Vista 5: Cartas, cartas bonus y libreta

`CardService` es la entrada al módulo de cartas: delega la creación y el reparto del mazo en `GameDeckDirector`, el director del patrón Builder, y las cartas bonus en `BonusCardService`. `BonusCardRevealService` gestiona las cartas mostradas a todos con una carta bonus. `NotebookService` guarda las marcas de la libreta de cada jugador.

![Vista 5: Cartas, cartas bonus y libreta](https://www.plantuml.com/plantuml/svg/fLPDRzim3BtxLn3TOItGTXZGKn04_Lgs06cRDUXsLYJ64I9BcIItSulyeXvxx2tzOwES9N1ivmCjSeXbFJu-KYIjK-UPzMcYei_mIz829inooHJ4gD4omI1_vQK5WT1b6LftTzNjCJvcCLvA5bkM74jYE2QAlWJEae5aa6f61XFK0ZNn7SA8PV0dHM3Sfqp9HsQ1aCR1KF8HMkEE8uL33zw0bV78Wv0MkPT6HsuiDMbW2Id9tVPzfX32DjEnmW90IOq-co0OwqUciE56J9W7gMCOCkMA9WA7B5M-RRI_PWd2cQNmw_VxyX7XwqbLKBwPYneO9QAHf5nXCl4P99WCA6MHbvvsBoYJp1rIai8_WNNg82FL0ukUHT5_EjZhMNIeFUFoxKNlmLC4m1Lp3gwDnu4nurjq_eAyMgCKMcWs-NBHQYtHvy41EHMtU8zCRJQQ5lnttrvYoSCHWiROS6cA8W9Z7-szv4WaRlvKvtOdq5pR9kWYw4sOxtHsbyZ7btdPc7bqoSHeIcCfk1kAsK7ozY9IHG_x5eTeyp8zs8DFxPFmAqHxHyxgF1SfUtJ6r3uvIJ5JGTKjJeoJ92aZSxjSj5ev3k0fGQfLCONPyyyKRJPxfPxGuWVn4Umy2_xFjEXxvbEtdzAgaMiw19U_QkHUvji73UYINJEy2RcPBfNqLEZTTsZX9jM-BRLq8nI1ryqbTKIkfICQqD4UOxJaN1aTRoJwBVKEzjEL1CwBP8tmIW5iH_QDIiDWsOuirEXEqDtyLxfocy6Y_g-OtK1FzRXcEXmTjSez56qU3S6Yla6ZOby7MFM4QY6hgLaBMRHl1L2UAL6buTU8MOihAQh5bRkc7bKjgAWo0aiPtG5OqhUDSRMKwk4rwLapXXVetP2LD6t05iRf9bZngClplrZFgprH2ot5KGUf1507AYhNj4_VR-zD0cQueXQWEMZDdlt8cWStUsr-6OHEfWOpgUL8n6qQXEBRNuwJ_7f3ToG8T6NEIiNN4mS4aTuyQ2oGmZpgL67ntGT4h0w1UYbddAEZkjLoLKf7tzELB_zuN1ZnGKNbGVRkT9_IKxZv_WC0)

_Diagramas hechos con [PlantUML](https://www.plantuml.com/plantuml/uml/). Su código está en la carpeta [docs/diagrams](../../diagrams/)._

## Descomposición del mockups del tablero de juego en componentes

En las siguientes vistas se descompone la interfaz real de la partida. Para cada una se describe la jerarquía de componentes, el estado que mantiene y las operaciones de API asociadas a sus acciones. La mayoría de los componentes visuales no llaman a la API directamente: reciben datos y callbacks; `GamePlay` coordina las operaciones y actualiza el estado compartido.

Como configuración común, el cliente usa `services/api.js`, cuya URL base es `/api/v1` y que añade el token de acceso a las peticiones autenticadas. `GamePlay` obtiene el estado de la partida cada dos segundos y pasa a los componentes los datos, el usuario actual, los identificadores de partida y los callbacks necesarios. Los nombres, imágenes y conversiones de personajes, armas, habitaciones y cartas se centralizan en `gameConstants.js`; el tablero usa una cuadrícula de 21 columnas por 19 filas.

### Aviso de hipótesis resuelta

![Descomposición en componentes de la hipotesis refutada (el jugador que muestra la carta)](images/descomposition_resolvedSuggestionBanner.jpeg)

- **Jerarquía:** `GamePlay > TurnActions > ResolvedSuggestionBanner`. El aviso se superpone a la vista de partida, pero no forma parte de `Board`.
- **Estado:** el componente no mantiene estado propio. Recibe `lastResolvedSuggestion` y muestra un mensaje distinto según el resultado y si la carta mostrada está disponible para el usuario. `GamePlay` controla el aviso y sus acciones de cerrar o abrir la carta.
- **API:** no realiza peticiones propias. El resultado llega en el estado de partida (`GET /games/{gameCode}`). Al resolverse la hipótesis del turno propio, `GamePlay` programa su finalización automática tras 2,5 segundos mediante `POST /turns/{turnId}/finish`.
- **Configuración y callbacks:** necesita la sugerencia resuelta, `onShowRefutedCard` y `onDismiss`. La información de la carta solo se muestra si el servidor la incluye para ese jugador.

### Zona de dados de un jugador

![Descomposición en componentes de el area de un jugador](images/descomposition_playerDiceArea.jpeg)

- **Jerarquía:** `Board > PlayerColumn > PlayerSlot > PlayerDiceArea`; esta última utiliza `DiceDisplay` y, según la fase, `RollDiceButton` o `WaitingForRoll`.
- **Estado:** no guarda estado de partida local. Presenta la fase de tirada inicial, la tirada del turno activo o el resultado de otro jugador usando `player`, `activeTurn`, `isInitialRollPhase`, `isMe` y las props de carga. El estado de la petición (tirando, moviendo o finalizando) y el tiempo restante proceden de `GamePlay`.
- **API:** las acciones se delegan a `GamePlay`: tirada inicial (`POST /games/{gameCode}/turns/initial-roll`), tirada del turno (`POST /turns/{turnId}/roll`), finalización (`POST /turns/{turnId}/finish`) y pasadizo secreto (`POST /turns/{turnId}/secret-passage`). El estado actualizado se vuelve a consultar con `GET /games/{gameCode}`.
- **Configuración y callbacks:** recibe el jugador, el turno activo, el nombre de usuario actual, `secondsLeft`, los indicadores de carga y las acciones disponibles. El anillo de turno usa una duración visual de 60 segundos; el valor restante se calcula a partir de la expiración del turno recibida del servidor.

### Composición completa de la partida

![Descomposición en componentes de la partida](images/descomposition_game.jpeg)

- **Jerarquía:** `GamePlay` compone `Board` y, fuera del tablero, `TurnActions` con `AccusationPanel`, `SuggestionPanel` y los avisos de hipótesis. Dentro de `Board` están `BoardTopBar`, `BoardSidebar`, dos `PlayerColumn`, `BoardGrid` y `BoardBottomBar`. `AccusationPanel` aparece sobre la zona inferior en la vista, pero pertenece a `TurnActions`, no a `Board`.
- **Estado y configuración por componente:**
  - `Board`: mantiene la casilla seleccionada para resaltarla en la cuadrícula y si el menú lateral está abierto. Recibe filas, columnas, casillas, jugadores, fichas, turno, usuario, mano, destinos alcanzables y callbacks; en esta partida las dimensiones son 21 × 19.
  - `BoardTopBar`: no mantiene estado; recibe el código de partida y la disponibilidad/destino del pasadizo.
  - `BoardSidebar`: no mantiene estado de apertura propio; recibe `isOpen` y callbacks. Mientras está abierto gestiona la tecla Escape y el cierre al pulsar fuera.
  - `PlayerColumn` y `PlayerSlot`: presentan jugadores según su posición, usuario actual y turno activo; no mantienen estado de partida local. `PlayerDiceArea` usa las fases, los resultados y los indicadores de carga recibidos; `TurnTimerRing` representa el tiempo restante, con una duración visual de 60 segundos.
  - `BoardGrid`: calcula el estado visual de las casillas y mantiene solo el grupo bajo el puntero. `BoardCell` y `CellPieces` reciben casilla, estado y fichas; no consultan la API.
  - `BoardBottomBar`: recibe la mano y la disponibilidad del pasadizo. `BoardHand` y `HandCard` son componentes de presentación y no muestran identificadores de casilla.
  - `AccusationPanel`: mantiene si el panel está desplegado y si se está confirmando la acusación; la selección de personaje, arma y habitación y el envío se coordinan en `GamePlay`.
- **API:** carga y refresco del estado (`GET /games/{gameCode}`), consulta de destinos posibles (`GET /turns/{turnId}/reachable-boxes`), movimiento (`POST /turns/{turnId}/move?boxId={boxId}`), tiradas, finalización del turno y pasadizo secreto. La acusación envía `POST /games/{gameCode}/accusations` con personaje, arma y habitación. `Board` y sus hijos solo notifican las acciones mediante callbacks; `GamePlay` realiza las peticiones.
- **Configuración global:** `GamePlay` proporciona la anchura adaptable, los recursos visuales y los datos de partida. `Board` calcula las posiciones de los jugadores, las casillas y las fichas a partir de esos datos; los nombres, tipos y texturas se resuelven mediante los mapas compartidos del frontend.

### Vistas de detalle del tablero y del jugador

![Descomposición en componentes de las pertenencias de un jugador](images/descomposition_viewPlayer.jpeg)

- **Jerarquía:** `BoardGrid > BoardCell > CellPieces`, con `CharacterPiece` y `WeaponPiece` para las fichas; la zona inferior sigue `BoardBottomBar > BoardHand > HandCard`.
- **Estado:** `BoardCell` recibe su estado visual ya calculado (selección, alcance, habitación y atenuación). `CellPieces` y `BoardHand` no guardan estado de partida; la mano y las cartas bonus llegan por props.
- **API:** ninguno de estos componentes llama a la API. Las casillas alcanzables y la mano proceden de `GamePlay`; al seleccionar un destino, el callback vuelve a `GamePlay`, que confirma el movimiento en el servidor.
- **Configuración:** las coordenadas e IDs se calculan con la cuadrícula del tablero. Los nombres, texturas, imágenes y modelos de fichas se resuelven mediante `boardRooms.js`, `boardTextures.js` y `gameConstants.js`.

### Menú lateral

![Descomposición en componentes de la barra lateral](images/descomposition_boardSideBar.jpeg)

- **Jerarquía:** el botón de menú de `BoardTopBar` abre `BoardSidebar`; dentro de esta, `SidebarActionButton` representa las acciones de salir, abrir la libreta y, cuando está disponible, usar el pasadizo.
- **Estado:** `Board` mantiene `sidebarOpen` y pasa `isOpen` y `onClose`. `BoardSidebar` registra Escape mientras está abierto y cierra el panel al pulsar fuera o reanudar la partida.
- **API:** el menú no realiza peticiones directas. Salir navega al menú principal; abrir la libreta delega en `GamePlay`; el pasadizo usa el callback de `GamePlay`, que ejecuta `POST /turns/{turnId}/secret-passage`.
- **Configuración y callbacks:** recibe disponibilidad del pasadizo, destino, indicador de operación en curso y callbacks para cerrar, salir, abrir libreta y usar el pasadizo. Las acciones no disponibles no se muestran.

### Libreta de investigación

![Descomposición en componentes de la libreta de investigacion](images/descomposition_investigationNotebook.jpeg)

- **Jerarquía:** `GamePlay > InvestigationNotebook > sección de categoría > entrada de marca > menú de marcas`. Las secciones agrupan sospechosos, armas y habitaciones.
- **Estado:** `InvestigationNotebook` mantiene el elemento cuyo menú de marca está abierto, las marcas cargadas, el indicador de carga, el elemento que se está guardando y el mensaje de error. `GamePlay` controla si la libreta está abierta. Las cartas que ya están en la mano se marcan como descartadas automáticamente y no se pueden editar.
- **API:** al abrirse consulta `GET /games/{gameCode}/notebook/marks`. Al cambiar o borrar una marca, guarda el valor con `PUT /games/{gameCode}/notebook/marks/{markId}`. Los valores admitidos son `BLANK`, `X`, `QUESTION` y `CONFIRMED`.
- **Configuración y callbacks:** necesita `gameCode`, la mano propia, `isOpen`, `onClose` y si debe mostrarse por encima de otro modal. El catálogo de elementos y la correspondencia entre categorías y valores del backend están definidos en el propio componente.

### Formulación de una sugerencia

![Descomposición en componentes del panel de sugerencia](images/descomposition_suggestionPanel.jpeg)

- **Jerarquía:** `GamePlay > TurnActions > SuggestionPanel > SuggestionModal`. El modal contiene la selección de sospechoso y arma y ofrece acceso a la libreta.
- **Estado:** `GamePlay` mantiene el sospechoso y el arma seleccionados y si la petición está en curso. `SuggestionPanel` controla la apertura del modal y la presentación minimizada. `SuggestionModal` es visual y recibe las selecciones y callbacks.
- **API:** al confirmar, `GamePlay` envía `POST /games/{gameCode}/suggestions` con `character`, `weapon` y la habitación actual; después vuelve a cargar el estado de la partida. Abrir la libreta solo cambia su estado de visibilidad.
- **Configuración y callbacks:** `currentRoom` determina la habitación de la hipótesis y no se elige en este modal. Las opciones, nombres e imágenes se obtienen de `gameConstants.js`. La acción se habilita cuando se han seleccionado sospechoso y arma y no hay otra petición en curso.

### Respuesta a una sugerencia

![Descomposición en componentes del panel de refutacion a una sugerencia](images/descomposition_suggestionPanelRefutation.jpeg)

- **Jerarquía:** `GamePlay > TurnActions > SuggestionPanel > RefutationModal`. El panel presenta además el resumen de la sugerencia y el aviso de quién debe responder.
- **Estado:** `GamePlay` conserva la carta elegida y el estado de envío. `SuggestionPanel` controla si el modal está abierto o minimizado; `RefutationModal` muestra la sugerencia, la mano y las cartas coincidentes recibidas por props. Si solo hay una coincidencia, el panel la selecciona automáticamente.
- **API:** mostrar carta envía `POST /games/{gameCode}/suggestions/refute` con `cardId`. Pasar envía `POST /games/{gameCode}/suggestions/pass`; si se usa la carta bonus para pasar, se incluye su identificador como parámetro. Después se refresca el estado de partida.
- **Configuración y callbacks:** recibe la sugerencia activa, el nombre y avatar del jugador que la formuló, la mano, las cartas que coinciden, el jugador actual y las acciones para seleccionar, refutar o pasar. Las coincidencias se calculan con las cartas de la mano y la hipótesis activa.

### Carta mostrada al refutar

![Descomposición en componentes de una carta refutada](images/descomposition_refutedCard.jpeg)

- **Jerarquía:** `GamePlay > RefutedCardModal`. El modal muestra la carta concreta, el contexto de la hipótesis y los botones para abrir la libreta o cerrar.
- **Estado:** el componente no mantiene estado propio. `GamePlay` controla `refutedModalOpen` y `refutedModalSuggestion`; el modal se representa solo si existe una carta mostrada.
- **API:** no realiza peticiones. La sugerencia y la carta privada llegan en el estado de partida consultado por `GamePlay`. Abrir la libreta activa la vista ya descrita.
- **Configuración y callbacks:** requiere la sugerencia refutada, la carta mostrada y el nombre del jugador que refutó. `gameConstants.js` proporciona nombres, categorías e imágenes; el modal compara la carta con los elementos de la hipótesis para resaltarlos.

### Resumen de la hipótesis en curso

![Descomposición en componentes de la hipotesis refutada (el jugador que ha hecho la sugerencia)](images/descomposition_suggestionPanelHipot.jpeg)

- **Jerarquía:** `GamePlay > TurnActions > SuggestionPanel`. El resumen se integra con el panel de sugerencias y aparece sobre el tablero mientras la hipótesis está activa o ya se ha resuelto.
- **Estado:** no mantiene estado independiente para el resumen. Presenta `activeSuggestion` y los datos derivados de si la hipótesis sigue pendiente, ha sido refutada o no ha sido refutada, quién la formuló y quién está respondiendo. Si la carta mostrada corresponde al usuario que hizo la hipótesis, se ofrece la acción para abrir `RefutedCardModal`.
- **API:** no realiza peticiones propias; los cambios se reciben mediante el refresco del estado de partida. La acción «Echa un vistazo», cuando está disponible, delega en `GamePlay` y utiliza `POST /games/{gameCode}/suggestions/peek` con el identificador de la carta bonus.
- **Configuración y callbacks:** recibe la sugerencia activa, los datos de jugadores, el usuario y las cartas bonus disponibles, además de los callbacks para abrir la carta, usar «Echa un vistazo» y responder a la sugerencia. Los nombres y etiquetas de los elementos se resuelven con `gameConstants.js`.

## Patrones de diseño y arquitectónicos aplicados

### Patrón: Arquitectura en 3 Capas 
*Tipo*: Arquitectónico

*Contexto de Aplicación*

El backend separa la exposición HTTP, la lógica de aplicación y el acceso a datos. Los controladores REST de paquetes como `game`, `turn`, `board`, `suggestion` y `accusation` reciben peticiones; servicios como `GameService`, `TurnService` y `BoardService` aplican las reglas del juego; y repositorios JPA como `GameRepository`, `TurnRepository` y `BoardRepository` consultan y persisten entidades. React constituye la capa de presentación del cliente y accede al backend mediante sus módulos de servicios HTTP.

*Clases o paquetes creados*

- `es.us.dp1.L5_5_26_27.cluedo.game`: `GameRestController`, `GameService`, `GameRepository`.
- `es.us.dp1.L5_5_26_27.cluedo.turn`: `TurnRestController`, `TurnService`, `TurnRepository`.
- `es.us.dp1.L5_5_26_27.cluedo.board`: `BoardController`, `BoardService`, `BoardRepository`.
- Paquetes de dominio como `suggestion`, `accusation`, `card`, `player`, `character`, `weapon` y `notebook`, con controladores, servicios y repositorios propios donde corresponde.
- Frontend: `frontend/src/App.jsx`, `frontend/src/services/api.js` y módulos como `frontend/src/services/games.js`.

*Ventajas alcanzadas al aplicar el patrón*

La separación asigna responsabilidades concretas a cada capa: los controladores gestionan el protocolo HTTP, los servicios concentran reglas y transacciones, y los repositorios encapsulan la persistencia. Esto reduce el acoplamiento entre reglas de Cluedo, base de datos e interfaz, mejora la cohesión y permite evolucionar o verificar cada parte con menor impacto en las demás.

### Patrón: API REST y Single Page Application (SPA)
*Tipo*: Arquitectónico

*Contexto de Aplicación*

La aplicación presenta una interfaz React de una sola página que consume endpoints HTTP del backend Spring. Los controladores bajo `cluedo` exponen recursos de autenticación, partidas, turnos, tablero, perfil y libreta; en el cliente, `services/api.js` centraliza el acceso y `services/games.js`, `services/auth.js` y otros módulos implementan llamadas por funcionalidad. La interfaz actualiza vistas y estado sin requerir una navegación tradicional entre páginas.

*Clases o paquetes creados*

- Backend: `GameRestController`, `TurnRestController`, `BoardController`, `SuggestionRestController`, `AccusationRestController`, `NotebookRestController`, `AuthController`, `ProfileRestController`.
- Frontend: `frontend/src/App.jsx`, `frontend/src/index.jsx`, `frontend/src/services/api.js`, `frontend/src/services/games.js`, `frontend/src/services/auth.js`, `frontend/src/game/GamePlay.jsx`.

*Ventajas alcanzadas al aplicar el patrón*

La API proporciona un contrato HTTP independiente de la presentación, mientras que la SPA compone pantallas y conserva el estado de interacción en el navegador. Esta separación permite desarrollar y mantener cliente y servidor por separado, reutilizar endpoints desde distintas vistas y centralizar en el backend la validación de las operaciones y permisos.

### Patrón: Capa de Servicio y Modelo de Dominio (Service Layer + Domain Model)
*Tipo*: de Diseño

*Contexto de Aplicación*

Los servicios coordinan casos de uso y reglas del juego utilizando un modelo persistente que representa conceptos del dominio. Por ejemplo, `TurnService` controla el ciclo de vida de turnos y `SuggestionService` gestiona sugerencias y refutaciones; `Game`, `Turn`, `Player`, `Board`, `Box`, `Suggestion` y las entidades de cartas representan el estado y las relaciones de la partida mediante JPA. Las entidades no sustituyen a los servicios como punto de coordinación de los casos de uso.

*Clases o paquetes creados*

- Servicios: `GameService`, `TurnService`, `BoardService`, `SuggestionService`, `AccusationService`, `CardService`, `NotebookService`.
- Modelo de dominio: `Game`, `Turn`, `Player`, `Board`, `Box`, `Suggestion`, `Solution`, `GameCard`, `NotebookMark`.
- Estados del turno: `TurnStatus`.

*Ventajas alcanzadas al aplicar el patrón*

La capa de servicio ofrece operaciones de aplicación con reglas centralizadas y transacciones, evitando que estas queden dispersas entre controladores. El modelo de dominio expresa los conceptos y asociaciones propios de Cluedo, lo que favorece alta cohesión, reglas consistentes entre distintos clientes y cambios localizados cuando evoluciona el juego.

### Patrón: Repositorio (Repository)
*Tipo*: de Diseño

*Contexto de Aplicación*

Los repositorios de Spring Data JPA abstraen las consultas y operaciones de persistencia sobre entidades del dominio. Los servicios los utilizan para recuperar partidas, turnos, jugadores, cartas y otros datos sin incorporar consultas SQL ni detalles de Hibernate a la lógica de cada caso de uso.

*Clases o paquetes creados*

- `game.GameRepository`, `turn.TurnRepository`, `board.BoardRepository`, `player.PlayerRepository`.
- `suggestion.SuggestionRepository`, `notebook.NotebookMarkRepository`.
- `card.GameCardRepository`, `card.GameDeckRepository`, `card.SolutionRepository`.
- `character.CharacterTokenRepository`, `weapon.WeaponTokenRepository`.

*Ventajas alcanzadas al aplicar el patrón*

El patrón oculta los mecanismos de consulta tras interfaces enfocadas a cada entidad, manteniendo los servicios centrados en reglas de aplicación. Spring Data reduce código repetitivo, facilita reutilizar consultas y limita el acoplamiento entre el dominio y la tecnología de persistencia.

### Patrón: Data Transfer Object (DTO)
*Tipo*: de Diseño

*Contexto de Aplicación*

Los controladores reciben solicitudes y devuelven respuestas mediante tipos de transporte específicos en lugar de exponer directamente todas las entidades JPA. En los paquetes funcionales hay objetos `Request`, `Response` y `Dto` que definen los datos aceptados y publicados por la API. En particular, `GameStateResponse` permite construir el estado visible de la partida para el usuario y separar esa representación de las relaciones internas y los datos secretos.

*Clases o paquetes creados*

- `game.GameStateResponse`, `game.GameHistoryResponse`, `game.ActiveGameResponse`, `game.GameSolutionResponse`.
- `turn.TurnActionResponse`.
- `suggestion.SuggestionRequest`, `suggestion.SuggestionResponse`, `suggestion.RefuteRequest`.
- `accusation.AccusationRequest`, `accusation.AccusationResponse`.
- `boxMovement.MoveRequest`, `boxMovement.MoveResponse`, `boxMovement.ReachableBoxDto`.
- `notebook.NotebookMarkUpdateRequest`, `notebook.NotebookMarkResponse`.
- `user.ProfileUpdateRequest`, `user.ProfileResponse`, `user.PublicUserResponse`.

*Ventajas alcanzadas al aplicar el patrón*

Los DTO definen contratos explícitos para cada operación, evitan acoplar la API al esquema completo de persistencia y permiten validar entradas en el límite HTTP. También ayudan a controlar qué información se comparte, aspecto esencial para no revelar la solución ni las cartas privadas de otros participantes.

### Patrón: Inyección de Dependencias (Dependency Injection)
*Tipo*: de Diseño

*Contexto de Aplicación*

Spring administra los componentes y conecta sus dependencias. Los servicios reciben repositorios y otros servicios para ejecutar operaciones, y la configuración de seguridad declara componentes como `SecurityFilterChain`, `PasswordEncoder` y `AuthenticationManager` mediante beans. En `SecurityConfiguration` se observan dependencias inyectadas con `@Autowired`; los componentes de aplicación se registran mediante anotaciones de Spring.

*Clases o paquetes creados*

- Servicios y controladores anotados como componentes Spring, entre ellos `GameService`, `TurnService`, `GameRestController` y `TurnRestController`.
- Interfaces de repositorio Spring Data como `GameRepository` y `TurnRepository`.
- `configuration.SecurityConfiguration`, `configuration.jwt.AuthTokenFilter`, `configuration.services.UserDetailsServiceImpl`.

*Ventajas alcanzadas al aplicar el patrón*

La creación y conexión de dependencias queda a cargo del contenedor, lo que reduce el acoplamiento a implementaciones concretas y evita que cada clase construya manualmente sus colaboradores. Esto facilita sustituir dependencias, mantener responsabilidades claras y aislar componentes en pruebas.

### Patrón: Cadena de filtros de seguridad y manejo centralizado de excepciones
*Tipo*: de Diseño

*Contexto de Aplicación*

Spring Security procesa las peticiones HTTP mediante una cadena de filtros configurada en `SecurityConfiguration`. `AuthTokenFilter` valida el token JWT antes de que la petición alcance los controladores; las reglas de autorización determinan el acceso según ruta y autoridad. El manejo global de excepciones complementa este flujo: `ExceptionHandlerController`, anotado con `@RestControllerAdvice`, transforma excepciones de aplicación y validación en respuestas HTTP uniformes. El manejador global es un mecanismo transversal complementario, no un eslabón de la cadena JWT.

*Clases o paquetes creados*

- `configuration.SecurityConfiguration` y su `SecurityFilterChain`.
- `configuration.jwt.AuthTokenFilter`, `configuration.jwt.JwtUtils`, `configuration.jwt.AuthEntryPointJwt`.
- `configuration.services.UserDetailsServiceImpl`, `configuration.services.UserDetailsImpl`.
- `exceptions.ExceptionHandlerController`, `exceptions.ErrorMessage` y excepciones de dominio como `NotYourTurnException`, `TurnExpiredException` y `ResourceNotFoundException`.

*Ventajas alcanzadas al aplicar el patrón*

El procesamiento de autenticación y autorización se aplica de forma consistente antes de ejecutar las operaciones de negocio, y centralizar la conversión de errores evita repetir esa tarea en cada controlador. Las responsabilidades de seguridad y tratamiento HTTP quedan separadas de las reglas de Cluedo, lo que mejora la mantenibilidad y reduce el riesgo de accesos indebidos o respuestas inconsistentes.

### Patrón: Estado (State) para el ciclo de vida del turno
*Tipo*: de Diseño

*Contexto de Aplicación*

El ciclo de vida del turno se representa con el atributo de estado de `Turn` y el enum `TurnStatus`, con valores como `ACTIVE` y `TIMEOUT`. `TurnService` consulta y modifica ese estado al iniciar, terminar o expirar un turno, y valida las acciones según el estado actual. La implementación utiliza un estado explícito y transiciones coordinadas por el servicio; no una jerarquía de clases de estado polimórficas.

*Clases o paquetes creados*

- `turn.Turn`, `turn.TurnStatus`, `turn.TurnService`, `turn.TurnRepository`.

*Ventajas alcanzadas al aplicar el patrón*

El estado explícito permite persistir y consultar el ciclo de vida, y hace visibles las condiciones que habilitan cada acción. Centralizar sus transiciones en `TurnService` reduce cambios incoherentes y facilita añadir o ajustar reglas del turno sin repartirlas por los controladores.

### Patrón: Hooks reutilizables en React (Custom Hooks)
*Tipo*: de Diseño

*Contexto de Aplicación*

El cliente encapsula estado y comportamiento reutilizable de React en hooks propios. `useAuth` gestiona el acceso al contexto de autenticación, `useFetchState` agrupa estado de carga y datos, y `useBoardMovement` concentra cálculos y comportamiento de movimiento del tablero para no mezclar esa lógica con el marcado de los componentes.

*Clases o paquetes creados*

- `frontend/src/hooks/useAuth.js`.
- `frontend/src/hooks/useFetchState.js`.
- `frontend/src/hooks/useBoardMovement.js`.
- `frontend/src/hooks/useLocalStorage.js`, `frontend/src/hooks/useForceReload.js`, `frontend/src/hooks/useErrorModal.jsx`.

*Ventajas alcanzadas al aplicar el patrón*

Los hooks permiten reutilizar comportamiento con estado sin duplicar efectos y manejadores en cada pantalla. La separación de la lógica de interfaz y los componentes visuales mejora la cohesión, hace más legibles componentes como `GamePlay` y facilita comprobar las funciones de forma aislada.

### Patrón: Builder (Constructor) con Director para la creación de las cartas
*Tipo*: de Diseño (creacional)

*Contexto de Aplicación*

Al iniciar una partida hay que crear el mazo con tres tipos de carta: una por cada personaje, una por cada arma y una por cada habitación, salvo el centro, que no tiene carta. Después se separa una carta de cada tipo para la solución y se reparte el resto entre los jugadores. Antes, toda esta preparación estaba en una sola clase, que tenía un método casi idéntico para cada tipo de carta.

El patrón separa la construcción de cada tipo de carta del proceso que la utiliza:

- **Builder:** la interfaz `CardBuilder<T extends GameCard>` define los pasos `reset(deck)`, `buildCards()` y `getResult()`.
- **Builders concretos:** `CharacterCardBuilder`, `WeaponCardBuilder` y `RoomCardBuilder` implementan esos pasos para su tipo de carta y asocian cada carta al mazo.
- **Director:** `GameDeckDirector` decide el orden. Su método `construct(builder, deck)` llama siempre a los pasos en la misma secuencia. `createAndDealCards(game)` crea el `GameDeck`, obtiene las cartas de los tres builders, aparta la `Solution` y reparte el resto. El reparto incluye la regla de dos jugadores, que deja cuatro cartas ocultas.
- **Producto:** el mazo de la partida (`GameDeck`) con sus `GameCard`.

`CardService` solo delega en el Director, de modo que el servicio deja de saber cómo se fabrican las cartas. El Director es un componente de Spring compartido por todas las partidas. Como los builders guardan estado entre pasos, el Director crea instancias nuevas en cada preparación para que dos partidas que empiezan a la vez no compartan un builder.

*Clases o paquetes creados*

- `card.builder.CardBuilder` (Builder).
- `card.builder.CharacterCardBuilder`, `card.builder.WeaponCardBuilder`, `card.builder.RoomCardBuilder` (builders concretos).
- `card.builder.GameDeckDirector` (Director), que sustituye a `card.GameCardDealer`.
- Pruebas: `card.builder.CardBuildersTests` y `card.builder.GameDeckDirectorTests`.

*Ventajas alcanzadas al aplicar el patrón*

El patrón reparte las responsabilidades de la preparación del mazo. Cada tipo de carta tiene una clase que sabe crearlo, mientras que el Director concentra el orden en que se prepara el mazo y las reglas de reparto. Así, `CardService` ya no contiene código de construcción y se limita a ofrecer las operaciones del módulo de cartas al resto de la aplicación.

Además, el diseño es fácil de ampliar. Añadir un tipo de carta nuevo consiste en escribir otro builder concreto y pedírselo al Director, sin modificar los builders que ya existen ni la forma en que se reparte el mazo.

#### Aplicación del Builder al mazo bonus

**Contexto.** Al iniciar una partida de más de dos jugadores también se prepara un mazo de seis cartas bonus. Cada carta tiene un efecto y una propiedad `immediate` que indica si su efecto se aplica inmediatamente. Las cartas son `PEEK_CARD`, `EXTRA_DICE_6`, `EXTRA_TURN`, `TELEPORT_ANY_ROOM`, `EXTRA_QUESTION` y `REVEAL_CARD`. Las tres últimas se construyen con `immediate = true`; las otras tres, con `immediate = false`. En partidas de dos jugadores no se crea este mazo.

**Estructura del patrón.**

- **Builder:** `BonusCardBuilder` define las operaciones `reset(BonusDeck)`, `buildCards()` y `getResult()`. `reset` recibe el mazo al que deben quedar asociadas las cartas y limpia el resultado de cualquier construcción anterior.
- **Builder concreto:** `StandardBonusCardBuilder` conoce la composición estándar del mazo. Crea una `BonusCard` por efecto, configura `immediate` y asigna a cada carta el `BonusDeck` recibido.
- **Director:** `BonusDeckDirector` coordina el proceso completo. Crea y persiste el mazo, ejecuta los pasos del Builder, baraja las cartas con una instancia de `Random`, asigna a cada carta su posición `deckOrder` y las persiste mediante `BonusCardRepository`.
- **Producto:** un `BonusDeck` asociado a la partida y sus seis `BonusCard`, listos para robarse en el orden guardado.

`BonusCardService.createBonusDeck(game)` delega la creación en `BonusDeckDirector`. El servicio conserva las operaciones posteriores de robo, descarte y revelado; no necesita conocer cómo se instancia ni se ordena cada carta.

**Secuencia de construcción.** Si la partida tiene dos jugadores, el Director termina sin crear el mazo. En otro caso crea y guarda primero el `BonusDeck`, para disponer de su relación persistida, y luego construye las cartas. El método `construct` mantiene el mismo orden de pasos en cada llamada:

```java
public List<BonusCard> construct(BonusCardBuilder builder, BonusDeck deck) {
    builder.reset(deck);
    builder.buildCards();
    return new ArrayList<>(builder.getResult());
}
```

El Director baraja el resultado de `construct`, establece los valores consecutivos de `deckOrder` según ese orden aleatorio y guarda las cartas. Así se conserva el comportamiento que antes estaba implementado directamente en `BonusCardService`.

**Interfaz propia para el Builder bonus.** `CardBuilder<T>` está acotado a `T extends GameCard`, pero `BonusCard` extiende `BaseEntity` directamente. Por eso `BonusCardBuilder` define la misma secuencia de construcción en el paquete `card.bonusCard.builder`, sin cambiar la restricción ni el uso de `CardBuilder` para el mazo principal. Cada interfaz mantiene el tipo de producto que construye.

**Estado y concurrencia.** `BonusDeckDirector` es un componente singleton de Spring, pero no guarda un Builder como atributo. Crea un `StandardBonusCardBuilder` nuevo para cada mazo porque el Builder mantiene el mazo y la lista de cartas entre sus pasos. De esta forma, la construcción simultánea de dos partidas no mezcla sus cartas.

**Extensión.** Si se modifica la composición estándar o se necesita otra configuración de cartas bonus, se puede crear otro Builder concreto que implemente `BonusCardBuilder` y pedirlo desde el Director, manteniendo separadas la definición de las cartas y las operaciones del servicio.

**Clases añadidas y pruebas relacionadas.** Se añadieron `card.bonusCard.builder.BonusCardBuilder`, `StandardBonusCardBuilder` y `BonusDeckDirector`. `CardServiceTests` comprueba que no se crea el mazo con dos jugadores y que el mazo creado contiene los seis efectos, sus valores `immediate` esperados y un `deckOrder` distinto para cada carta.

## Decisiones de diseño
_Decisiones de diseño observables en la implementación actual._

### Decisión 1: Persistencia del estado de partida
#### Descripción del problema:

El estado de una partida debe mantenerse entre peticiones y compartirse entre jugadores, incluyendo turnos, tiradas, movimientos y tiempos.

#### Alternativas de solución evaluadas:

*Alternativa 1.a*: Mantener el estado solo en memoria.

- *Ventajas:* Es rápido y sencillo, sin tablas ni consultas.
- *Inconvenientes:* El estado se pierde al reiniciar el servidor y no se puede compartir entre varias instancias.

*Alternativa 1.b*: Persistir Game, Player y Turn como entidades relacionadas en la base de datos.

- *Ventajas:* La partida sobrevive a recargas y reinicios y todos los jugadores leen la misma fuente.
- *Inconvenientes:* Obliga a modelar entidades y transacciones, y cada acción accede a la base de datos.

#### Justificación de la solución adoptada

Se adopta la segunda alternativa. Game, Player, Board, las cartas y Turn se persisten mediante JPA, de forma que el estado relevante de una partida se comparte entre peticiones y jugadores. Turn almacena el jugador, estado, número, dados, movimiento y fechas de inicio y expiración. TurnService modifica estos datos en transacciones y un proceso programado finaliza los turnos vencidos. Así el servidor conserva la autoridad sobre el estado de juego y puede recuperar una partida después de una recarga del cliente.

### Decisión 2: Protección de cartas y solución secreta
#### Descripción del problema:

El estado compartido debe permitir representar la partida sin exponer la solución del sobre ni las cartas de los demás jugadores.

#### Alternativas de solución evaluadas:

*Alternativa 2.a*: Enviar todas las relaciones del juego y ocultar información en React.

- *Ventajas:* El backend es más simple, porque devuelve lo mismo a todos los jugadores.
- *Inconvenientes:* Los secretos quedan en la respuesta y cualquiera puede verlos desde el navegador.

*Alternativa 2.b*: Filtrar los datos en el servidor según el jugador autenticado.

- *Ventajas:* Ningún jugador recibe información que no le corresponde.
- *Inconvenientes:* Hay que construir una respuesta distinta para cada jugador y mantener los DTO.

#### Justificación de la solución adoptada

Se adopta la segunda alternativa. Solution mantiene los valores de la combinación secreta separados de las cartas repartibles y las relaciones sensibles usan `@JsonIgnore`. Además, `GameService` obtiene al usuario autenticado, consulta únicamente su mano y construye `GameStateResponse` con `myHand` del jugador actual y las cartas públicas. La privacidad se garantiza en el servidor y en la respuesta de la API, no solo ocultando elementos en React.

### Decisión 3: Reglas de reparto para dos jugadores
#### Descripción del problema:

La variante de dos jugadores reserva cuatro cartas neutrales y no usa las cartas especiales. Hay que distinguir ese reparto del de las partidas con más jugadores, en las que sí existe el mazo bonus.

#### Alternativas de solución evaluadas:

*Alternativa 3.a*: Aplicar el mismo reparto y mazos a todas las partidas.

- *Ventajas:* Una sola lógica, más fácil de programar y probar.
- *Inconvenientes:* No cumple las reglas de la variante de dos jugadores.

*Alternativa 3.b*: Adaptar el reparto y los mazos al número de participantes al iniciar.

- *Ventajas:* Respeta las reglas de cada modalidad.
- *Inconvenientes:* Añade condiciones al reparto y más casos que probar.

#### Justificación de la solución adoptada

Se adopta la segunda alternativa en `CardService`. Para dos jugadores se apartan cuatro cartas sin propietario, marcadas como ocultas, y se reparten las catorce restantes. En ese modo no se crea el mazo bonus ni se roba carta al caer en una casilla bonus. Con más jugadores el reparto es equitativo, las cartas sobrantes quedan sin propietario y se muestran como cartas públicas, y el mazo bonus se crea al iniciar y se roba al finalizar el movimiento en una casilla bonus. Las cartas neutrales no se incluyen en `faceUpCards`; si una acusación incorrecta contiene alguna de ellas, el backend devuelve esas cartas únicamente en la respuesta privada de la acusación para que el jugador pueda consultarlas.

Cuando la partida tiene más de dos jugadores, el mazo bonus contiene una carta de cada uno de los seis efectos y se baraja al iniciar la partida. «Muévete a cualquier habitación», «Pregunta extra» y «Haz que alguien revele una carta» se resuelven inmediatamente; la pregunta extra no mueve fichas y la carta revelada se muestra a todos. «Echa un vistazo», «Suma 6» y «Turno extra» se guardan en la mano hasta que se puedan usar. «Suma 6» aumenta en seis la tirada actual si el jugador todavía no se ha movido; si ya terminó su movimiento, habilita un movimiento adicional de hasta seis casillas en ese mismo turno. Al jugar «Turno extra», el sistema avanza automáticamente al nuevo turno del mismo jugador. El servidor valida y consume cada carta al aplicar su efecto.

### Decisión 4: Tablero representado por casillas persistentes
#### Descripción del problema:

Las reglas necesitan validar posiciones, ocupación, movimiento y pasadizos, y la interfaz debe dibujar esas mismas posiciones.

#### Alternativas de solución evaluadas:

*Alternativa 4.a*: Modelar el tablero solo como imagen o estructura fija del cliente.

- *Ventajas:* Es fácil de dibujar y no ocupa espacio en la base de datos.
- *Inconvenientes:* El servidor no puede validar ni guardar los movimientos.

*Alternativa 4.b*: Persistir un Board por partida, compuesto por Box con coordenadas, tipo y enlaces a pasadizos.

- *Ventajas:* El servidor valida movimientos, ocupación y pasadizos sobre datos persistentes.
- *Inconvenientes:* Cada partida crea muchas casillas en la base de datos y requiere inicializarlas.

#### Justificación de la solución adoptada

Se adopta la segunda alternativa. Board y Box son entidades; las coordenadas y el tipo de cada Box forman la representación persistente del tablero. BoardService calcula destinos alcanzables, valida los movimientos y gestiona los pasadizos secretos. React representa la cuadrícula, los jugadores y las armas a partir del estado recibido, pero la regla de movimiento no depende de la interfaz.

### Decisión 5: Duración configurable de cada turno
#### Descripción del problema:

Cada jugador necesita un tiempo limitado para realizar sus acciones. Antes, la duración era fija y el creador no podía adaptarla al ritmo de la partida.

#### Alternativas de solución evaluadas:

*Alternativa 5.a*: Mantener una duración fija de 60 segundos para todos los turnos.

- *Ventajas:* No necesita configuración ni validaciones.
- *Inconvenientes:* El creador no puede adaptar el ritmo de la partida.

*Alternativa 5.b*: Permitir que el anfitrión elija al crear la partida una duración de 30, 60, 90, 120 o 150 segundos por turno, usando 60 segundos como valor predeterminado.

- *Ventajas:* Se adapta a cada grupo y los valores cerrados son fáciles de validar.
- *Inconvenientes:* Añade un campo a `Game`, una validación y una opción más en el formulario.

#### Justificación de la solución adoptada

Se adopta la segunda alternativa. El formulario de creación permite al anfitrión elegir la duración por turno, y el backend valida que sea uno de los valores admitidos. El servidor guarda la selección en `Game.turnDurationSeconds` y la utiliza para calcular la expiración de cada turno. `Turn` persiste las fechas de inicio y expiración, y `TurnService` finaliza automáticamente los turnos vencidos. Así, todos los turnos de una partida respetan el tiempo elegido por su creador, o los 60 segundos predeterminados si no modifica la selección.

### Decisión 6: Habitaciones formadas por varias casillas
#### Descripción del problema:

En la cuadrícula, una habitación ocupa varias casillas, pero las reglas del juego tratan la habitación completa como una única ubicación lógica. La asignación de casillas debe ser coherente al dibujar el tablero y al validar las acciones.

#### Alternativas de solución evaluadas:

*Alternativa 6.a*: Tratar cada casilla como una ubicación independiente.

- *Ventajas:* El modelo es uniforme, sin ningún tratamiento especial para las habitaciones.
- *Inconvenientes:* Una misma habitación quedaría dividida en varias posiciones para las reglas.

*Alternativa 6.b*: Asignar a cada casilla de la habitación el mismo identificador de habitación y tratar el conjunto como una sola ubicación lógica.

- *Ventajas:* Mantiene la cuadrícula y las reglas reconocen la habitación como una unidad.
- *Inconvenientes:* La distribución de habitaciones debe coincidir en el servidor y en el cliente.

#### Justificación de la solución adoptada

Se adopta la segunda alternativa. Cada `Box` conserva sus coordenadas individuales en el tablero, pero todas las casillas que pertenecen a una misma habitación comparten el valor `room`. El diseño agrupa las casillas mediante `BoardLayout` en el servidor y el mapa de habitaciones del cliente; así se representa la cuadrícula con casillas separadas, mientras que sugerencias, entradas y movimientos reconocen la habitación como una unidad.

### Decisión 7: Validación de acciones en el servidor
#### Descripción del problema:

Las acciones dependen del jugador activo y del estado y tiempo del turno; la interfaz por sí sola no puede impedir peticiones inválidas.

#### Alternativas de solución evaluadas:

*Alternativa 7.a*: Validar solo en React.

- *Ventajas:* Respuesta inmediata y menos código en el backend.
- *Inconvenientes:* Es vulnerable a llamadas manuales a la API.

*Alternativa 7.b*: Validar en los servicios del backend y reflejar en React los errores resultantes.

- *Ventajas:* Las reglas se cumplen sea cual sea el origen de la petición.
- *Inconvenientes:* Parte de las comprobaciones se repite en la interfaz y cada error requiere una petición.

#### Justificación de la solución adoptada

Se adopta la segunda alternativa. `TurnService` comprueba que el turno esté activo, corresponda al usuario autenticado y no haya expirado; las operaciones aplican sus propias precondiciones y `advanceTurn` excluye jugadores eliminados. La acusación reutiliza estas validaciones, exige que el jugador esté en la casilla central y finaliza la partida si coincide con la solución. React deshabilita acciones no disponibles, pero el servidor vuelve a validar cada petición y comunica los errores mediante respuestas HTTP manejadas por la interfaz.

### Decisión 8: Sincronización mediante consulta periódica
#### Descripción del problema:

Los clientes necesitan conocer los cambios de estado realizados por otros participantes.

#### Alternativas de solución evaluadas:

*Alternativa 8.a*: Actualizar solo tras las acciones locales.

- *Ventajas:* Genera el mínimo de peticiones y es muy sencillo.
- *Inconvenientes:* Los demás jugadores ven un estado desactualizado.

*Alternativa 8.b*: Consultar periódicamente el endpoint REST.

- *Ventajas:* Fácil de implementar sobre la API existente y se recupera solo tras un fallo.
- *Inconvenientes:* Genera peticiones aunque no haya cambios y estos llegan con un pequeño retraso.

*Alternativa 8.c*: Usar WebSocket.

- *Ventajas:* Los cambios llegan al momento y sin sondeo.
- *Inconvenientes:* Requiere más infraestructura y gestionar las conexiones y reconexiones.

#### Justificación de la solución adoptada

GamePlay adopta la alternativa 8.b: consulta /games/{code} cada dos segundos y actualiza el estado React. Esta es la sincronización implementada actualmente; las notificaciones WebSocket descritas en los requisitos no están implementadas.

### Decisión 9: Separación por capas y transacciones de aplicación
#### Descripción del problema:

El sistema debe separar la exposición HTTP, las reglas de negocio y el acceso a datos para evitar que los controladores gestionen directamente la persistencia o las reglas del juego.

#### Alternativas de solución evaluadas:

*Alternativa 9.a*: Implementar la lógica directamente en los controladores y acceder desde ellos a los repositorios.

- *Ventajas:* Menos clases y desarrollo inicial más rápido.
- *Inconvenientes:* Mezcla HTTP, reglas y persistencia, lo que dificulta reutilizar y probar el código.

*Alternativa 9.b*: Separar la aplicación en controladores REST, servicios de negocio y repositorios JPA, usando servicios transaccionales para las operaciones que modifican el estado.

- *Ventajas:* Responsabilidades claras, código probable por capas y cambios atómicos.
- *Inconvenientes:* Más clases y dependencias que mantener.

#### Justificación de la solución adoptada

Se adopta la segunda alternativa. Los controladores reciben las peticiones y delegan en servicios como `GameService`, `TurnService`, `BoardService` y `CardService`; los servicios aplican las reglas y utilizan repositorios para persistir entidades. Las operaciones que cambian el estado se marcan como transaccionales, de modo que una acción del juego se confirma completa o se revierte ante un error. Esta separación facilita las pruebas unitarias y de integración y mantiene una única autoridad para las reglas.

### Decisión 10: Gestión de fallos de conexión y errores de dominio
#### Descripción del problema:

Las peticiones pueden fallar por pérdida de conexión, partida inexistente, permisos insuficientes o acciones no válidas. La interfaz debe informar del problema sin mostrar un estado de partida incorrecto.

#### Alternativas de solución evaluadas:

*Alternativa 10.a*: Ignorar los errores y conservar indefinidamente el último estado mostrado.

- *Ventajas:* No requiere código adicional y la pantalla no se interrumpe.
- *Inconvenientes:* El usuario no sabe que la acción ha fallado o que la información está desactualizada.

*Alternativa 10.b*: Propagar errores explícitos desde el backend y mostrar un estado de error o un mensaje contextual en React.

- *Ventajas:* El usuario entiende qué ha pasado y puede reaccionar.
- *Inconvenientes:* Hay que definir excepciones y tratar los errores en cada pantalla.

#### Justificación de la solución adoptada

Se adopta la segunda alternativa. El backend usa excepciones de dominio para rechazar partidas inexistentes, accesos no autorizados y acciones incompatibles con el turno. El frontend interpreta el mensaje de la respuesta, muestra el error al usuario y, si todavía no dispone del estado de la partida, ofrece volver a una pantalla segura en lugar de presentar una partida ficticia. Durante la actualización periódica conserva el estado cargado, pero informa del fallo para que el usuario conozca que la información puede no estar actualizada.

### Decisión 11: Persistencia de las marcas de la libreta
#### Descripción del problema:

Cada jugador necesita conservar sus deducciones al cerrar y volver a abrir la partida, también desde otro navegador. Las marcas son privadas y no forman parte de las reglas compartidas ni del estado que consultan los demás participantes.

#### Alternativas de solución evaluadas:

*Alternativa 11.a*: Guardar las marcas únicamente en el estado React.

- *Ventajas:* Es la opción más sencilla, sin peticiones ni tablas.
- *Inconvenientes:* Las marcas se pierden al recargar la página.

*Alternativa 11.b*: Persistirlas en el backend, asociadas al jugador de la partida, y consultarlas con el usuario autenticado.

- *Ventajas:* Se conservan en cualquier dispositivo y solo su dueño accede a ellas.
- *Inconvenientes:* Requiere entidad, endpoints y una petición por cada cambio.

*Alternativa 11.c*: Guardarlas en el almacenamiento local del navegador, aisladas por código de partida y usuario.

- *Ventajas:* Sobreviven a una recarga sin cargar el servidor.
- *Inconvenientes:* No se recuperan en otro dispositivo ni si se borra el almacenamiento.

#### Justificación de la solución adoptada

Se adopta la segunda alternativa. Al iniciar la partida, `NotebookService.initializeForGame` crea una `NotebookMark` en blanco por jugador y por sospechoso, arma y habitación de carta. `InvestigationNotebook` pide las marcas del jugador autenticado con `GET /games/{code}/notebook/marks` y guarda cada cambio con `PUT /games/{code}/notebook/marks/{id}`. El servicio resuelve la partida y el jugador a partir del usuario autenticado, y solo actualiza una marca si pertenece a ese jugador. Las marcas quedan fuera del estado común de la partida. Las cartas que el jugador tiene en la mano se muestran tachadas en la libreta y no se pueden cambiar desde ella.

## Refactorizaciones aplicadas

### Refactorización 1: Agrupar las salas del tablero en un módulo propio
#### Estado inicial del código
`Board.jsx` construía cada casilla con su identificador, sus coordenadas y su textura. La casilla no sabía a qué habitación pertenecía, así que el tablero no podía tratar como una sola sala las casillas de un mismo cuarto:

```javascript
const sequentialId = y * cols + x + 1;
const texture = textureMap.get(String(sequentialId)) || textureMap.get(`${x},${y}`);
```

#### Estado del código refactorizado
Los rangos de cada habitación y las casillas que no se pueden pisar están en `boardRooms.js`. `getGroupNameByCellId` recorre esos rangos y devuelve la sala de un identificador. `Board` asigna esa sala al construir la casilla, y `GamePlay` usa el mismo conjunto de casillas bloqueadas al calcular el recorrido de la animación:

```javascript
export function getGroupNameByCellId(cellId) {
    const numId = Number(cellId);
    for (const [groupName, definitions] of Object.entries(CELL_GROUPS_MAP)) {
        for (const item of definitions) {
            if (Array.isArray(item)) {
                const [start, end] = item;
                if (numId >= start && numId <= end) {
                    return groupName;
                }
            }
        }
    }
    return null;
}
```

```javascript
const group = getGroupNameByCellId(sequentialId);
```

#### Problema que nos hizo realizar la refactorización
Los rangos de las habitaciones son un dato del tablero, y tanto el dibujo como la animación del movimiento los necesitan. Dejarlos dentro de `Board.jsx` mezclaba ese mapa con el código que pinta las casillas, y obligaba a copiarlo en `GamePlay` para no atravesar muros.

#### Ventajas que presenta la nueva versión del código respecto de la versión original
El mapa de salas tiene un solo sitio. `Board` pinta y resalta la habitación completa porque cada casilla lleva su sala, y `GamePlay` consulta `UNCLICKABLE_CELL_IDS` desde el mismo módulo. Cambiar las casillas de una habitación no exige buscarlas dentro del componente que dibuja el tablero. El movimiento válido lo sigue decidiendo el servidor con `BoardLayout`.

### Refactorización 2: Centralizar la comprobación de cartas que refutan una sugerencia
#### Estado inicial del código
La misma comprobación del tipo y valor de una carta se repetía en `CardService` y `SuggestionService`:
```java
boolean matches = (card instanceof CharacterCard characterCard
        && characterCard.getCharacter() == suggestion.getCharacter())
        || (card instanceof WeaponCard weaponCard && weaponCard.getWeapon() == suggestion.getWeapon())
        || (card instanceof RoomCard roomCard && roomCard.getRoom() == suggestion.getRoom());
```

#### Estado del código refactorizado
La regla se implementa una vez en `CardService.matchesSuggestion` y se reutiliza al filtrar las cartas del jugador, las cartas neutrales y al validar la carta elegida:
```java
public boolean matchesSuggestion(GameCard card, CharacterType character, WeaponType weapon, RoomType room) {
    return (card instanceof CharacterCard characterCard && characterCard.getCharacter() == character)
            || (card instanceof WeaponCard weaponCard && weaponCard.getWeapon() == weapon)
            || (card instanceof RoomCard roomCard && roomCard.getRoom() == room);
}
```
#### Problema que nos hizo realizar la refactorización
La regla estaba duplicada, por lo que un cambio podía hacer que la selección de cartas y la validación del servidor aplicaran criterios distintos.
#### Ventajas que presenta la nueva versión del código respecto de la versión original
La regla tiene una única implementación y se reutiliza en los tres puntos. Se mantiene el comportamiento: una carta refuta si coincide con el sospechoso, el arma o la habitación. Las pruebas de servicio comprueban los tres tipos de coincidencia y el rechazo de una carta que no coincide.

### Refactorización 3: Separar el modal de cartas bonus de la pantalla de partida
#### Estado inicial del código
Cuando un jugador caía en una casilla bonus, `GamePlay.jsx` mostraba una ventana con la carta y dos opciones: jugarla o esperar. Al principio, el código que dibujaba toda esa ventana estaba mezclado con el resto de la pantalla de partida, que también gestiona los turnos, el tablero y otras acciones.

#### Estado del código refactorizado
La ventana se trasladó a un componente propio, `BonusCardEventModal.jsx`. Cuando hay una carta bonus que mostrar, `GamePlay.jsx` le pasa los datos de esa carta y las acciones que se ejecutan al pulsar «Jugar carta» o «Esperar». El componente se ocupa de mostrar la ventana; la pantalla de partida sigue decidiendo qué debe ocurrir en respuesta a cada botón.

#### Problema que nos hizo realizar la refactorización
La ventana bonus tenía bastante contenido visual dentro de un componente que ya reunía muchas responsabilidades. Si queríamos retocar su apariencia, era necesario buscar ese bloque entre el código del resto de la partida.

#### Ventajas que presenta la nueva versión del código respecto de la versión original
Ahora la ventana tiene un lugar claro y separado, por lo que es más sencillo localizarla y modificar su presentación sin mezclar esos cambios con el tablero o la gestión de turnos. El comportamiento se mantiene: la carta se muestra igual y los botones siguen ejecutando las mismas acciones. No se modificaron las reglas para robar o usar cartas ni el movimiento de los jugadores.

### Refactorización 4: Separar la pantalla de partida en componentes
#### Estado inicial del código
`GamePlay.jsx` reunía en un solo componente la carga de la partida, las peticiones y todo el dibujo: la barra superior, los dados, el pasadizo, la hipótesis, la refutación, los avisos de cartas, la lista de jugadores y la mano. El cálculo del recorrido de la animación también estaba escrito dentro de ese mismo fichero.

#### Estado del código refactorizado
`GamePlay.jsx` se queda como coordinador. Carga la partida, guarda el estado y hace las peticiones. Cada zona visible pasó a su propio componente, que solo dibuja lo que recibe y avisa cuando el jugador pulsa un botón:

- `findPath.js` calcula el recorrido de la animación, sin dibujar ni llamar a la API.
- `GamePlayTopBar.jsx` muestra el nombre de la sala, el código, de quién es el turno y el tiempo restante.
- `TurnActions.jsx` muestra la tirada inicial, los dados del turno, el pasadizo secreto y el botón de terminar turno.
- `SuggestionPanel.jsx` muestra el formulario de hipótesis, la refutación y el resultado.
- `BonusRevealNotice.jsx` pide revelar una carta y lista las que ya se han mostrado a todos.
- `SolutionNotice.jsx` muestra el aviso del sobre confidencial.
- `PlayersPanel.jsx` lista a los jugadores y marca quién tiene el turno.
- `PlayerHand.jsx` muestra la mano, las cartas bonus y las que están boca arriba.

La comparación de una carta con la hipótesis, que estaba escrita dentro de la pantalla, pasó a `cardMatchesSuggestion` en `gameConstants.js`. `Board`, `InvestigationNotebook` y `BonusCardEventModal` siguen como estaban.

#### Problema que nos hizo realizar la refactorización
La pantalla de partida mezclaba la lógica de la partida con varias zonas de la interfaz. Cualquier cambio visual obligaba a buscarlo entre las peticiones, el temporizador y el movimiento.

#### Ventajas que presenta la nueva versión del código respecto de la versión original
Cada zona tiene un fichero propio y se puede modificar sin tocar el resto. Las llamadas a la API siguen en un solo sitio, así que las reglas de cuándo se puede actuar no se han repartido entre los componentes. La partida se ve y se juega igual que antes.

### Refactorización 5: Sacar del controlador la búsqueda de la partida y del jugador
#### Estado inicial del código
`BoardController` recibía `GameRepository` y consultaba la base de datos antes de llamar al servicio. También resolvía qué jugador autenticado participaba en la partida:

```java
public BoardController(BoardService boardService, GameRepository gameRepository, UserService userService) {
    this.boardService = boardService;
    this.gameRepository = gameRepository;
    this.userService = userService;
}

private Game findGameByIdOrCode(String gameId) {
    Integer id = Integer.parseInt(gameId);
    return gameRepository.findById(id)
            .orElseGet(() -> gameRepository.findByCode(gameId)
                    .orElseThrow(() -> new IllegalArgumentException("Partida no encontrada con id/código: " + gameId)));
}
```

Los endpoints de casillas alcanzables y de movimiento usaban esos métodos y solo entonces delegaban en `boardService.getReachableBoxes(player, diceRoll)` y `boardService.movePlayer(player, targetBoxId, diceRoll)`.

#### Estado del código refactorizado
El controlador solo depende de `BoardService`. Recibe el identificador de la partida y la tirada, y traduce el resultado a la respuesta HTTP:

```java
public ResponseEntity<List<ReachableBoxDto>> getReachable(
        @PathVariable String gameId,
        @RequestParam int diceRoll) {
    List<Box> boxes = boardService.getReachableBoxes(gameId, diceRoll);
    List<ReachableBoxDto> dtoList = boxes.stream()
            .map(b -> new ReachableBoxDto(b.getId(), b.getX(), b.getY(), b.getType(), b.getRoom()))
            .toList();
    return ResponseEntity.ok(dtoList);
}
```

La búsqueda de la partida, por id o por código, y la del jugador autenticado están en `BoardService`. El servicio ya puede usar el repositorio, porque la capa de negocio depende de la de persistencia:

```java
public List<Box> getReachableBoxes(String gameId, int diceRoll) {
    Game game = findGameByIdOrCode(gameId);
    Player player = findCurrentPlayerInGame(game);
    return getReachableBoxes(player, diceRoll);
}
```

`movePlayer(String gameId, Integer targetBoxId, int diceRoll)` hace el mismo paso previo y después aplica el movimiento que ya existía. `TurnService` sigue llamando a las versiones que reciben un `Player`.

#### Problema que nos hizo realizar la refactorización
La capa de presentación dependía directamente de la de persistencia y se saltaba la de negocio. El controlador decidía qué partida y qué jugador intervenían en el movimiento, además de construir la respuesta HTTP. Esa mezcla es una transgresión de capas: un controlador solo debe delegar en servicios.

#### Ventajas que presenta la nueva versión del código respecto de la versión original
`BoardController` queda limitado a la petición y a la respuesta. La regla de quién puede moverse está junto al resto de reglas del tablero, así que se puede probar sin levantar la capa HTTP. Los endpoints, los códigos de estado y los datos devueltos se mantienen. `BoardControllerTests` sigue comprobando el 200 y el 400, y `BoardServiceTests` comprueba la resolución por id o por código, la partida inexistente y el usuario que no participa.

### Refactorización 6: Centralizar los nombres de las autoridades
#### Estado inicial del código
El texto `ADMIN` se repetía en comprobaciones de permisos y en componentes del frontend. `SecurityConfiguration` ya tenía una constante para usarlo en las reglas HTTP, pero el resto de clases seguía comparando el rol directamente con el texto. También se repetía el nombre `PLAYER`.

#### Estado del código refactorizado
Se centralizaron los nombres de los roles en `AuthorityConstants.ADMIN` y `AuthorityConstants.PLAYER` en el backend, y en `ADMIN` y `PLAYER` dentro de `frontend/src/constants/authorityConstants.js`. La configuración de seguridad, `AuthService`, `GameService`, `UserRestController` y los componentes que comprueban o muestran autoridades utilizan ahora esas constantes.

#### Problema
Al repetir los nombres de los roles como textos, un cambio o una escritura inconsistente podía hacer que la configuración de seguridad, la lógica de negocio y la interfaz no reconocieran el mismo rol.

#### Ventajas
Los nombres de las autoridades tienen una única definición por cada parte de la aplicación y se reutilizan en lugar de repetir el texto. Se conserva el comportamiento: `ADMIN` sigue siendo el valor enviado y persistido, la creación de cuentas acepta el rol sin distinguir mayúsculas y minúsculas, y los valores desconocidos siguen asignando `PLAYER`.

### Refactorización 7: Sacar la creación de las cartas a builders con un director
#### Estado inicial del código
`GameCardDealer` hacía toda la preparación del mazo:

- crear el `GameDeck`;
- crear las cartas de personaje, arma y habitación;
- elegir la solución;
- repartir las cartas;
- además, comprobar si una carta coincidía con una sugerencia, a petición de `CardService`.

Tenía un método privado por cada tipo de carta, y los tres repetían la misma estructura:

```java
private List<CharacterCard> buildCharacterCards(GameDeck gameDeck) {
    List<CharacterCard> cards = new ArrayList<>();
    for (CharacterType character : CharacterType.values()) {
        CharacterCard card = new CharacterCard(character);
        card.setDeck(gameDeck);
        cards.add(card);
    }
    return cards;
}

private List<WeaponCard> buildWeaponCards(GameDeck gameDeck) { /* igual, con WeaponType */ }

private List<RoomCard> buildRoomCards(GameDeck gameDeck) { /* igual, saltando las salas sin carta */ }
```

#### Estado del código refactorizado
Se aplicó el patrón Builder con Director, descrito en la sección de patrones. Las cartas de cada tipo se crean en un builder concreto que implementa `CardBuilder`:

```java
public interface CardBuilder<T extends GameCard> {
    void reset(GameDeck deck);
    void buildCards();
    List<T> getResult();
}
```

`GameCardDealer` pasó a ser `GameDeckDirector`, dentro del paquete `card.builder`. El Director usa los tres builders siempre con los mismos pasos y conserva la elección de la solución y el reparto:

```java
public <T extends GameCard> List<T> construct(CardBuilder<T> builder, GameDeck deck) {
    builder.reset(deck);
    builder.buildCards();
    return new ArrayList<>(builder.getResult());
}
```

```java
List<CharacterCard> characterCards = construct(new CharacterCardBuilder(), gameDeck);
List<WeaponCard> weaponCards = construct(new WeaponCardBuilder(), gameDeck);
List<RoomCard> roomCards = construct(new RoomCardBuilder(), gameDeck);
```

`matchesSuggestion` se trasladó a `CardService`, que era quien la ofrecía al resto de la aplicación. `CardService.createAndDealCards` solo delega en el Director.

#### Problema que nos hizo realizar la refactorización
La creación de las instancias estaba mezclada con la lógica de la partida dentro de una misma clase. Había tres métodos casi iguales para crear las cartas, y cambiar cómo se crea un tipo obligaba a tocar la clase que también decidía la solución y el reparto. Además, esa clase incluía una comprobación de sugerencias que no tenía relación con la preparación del mazo.

#### Ventajas que presenta la nueva versión del código respecto de la versión original
La creación de las cartas queda separada de la lógica de la partida. Cada tipo de carta se construye en su propia clase, y el Director solo coordina el orden de los pasos y aplica las reglas de reparto. Desaparece la repetición de los tres métodos casi iguales, y un tipo de carta nuevo solo requiere escribir otro builder. La comprobación de sugerencias vuelve a `CardService`, donde se usa, y deja de estar mezclada con la preparación del mazo.

El comportamiento se conserva. `CardService` mantiene sus firmas públicas, por lo que `GameService` y `SuggestionService` no necesitan cambios. Las reglas del juego siguen siendo las mismas: la solución tiene una carta de cada tipo, con dos jugadores se apartan cuatro cartas ocultas y con más jugadores el reparto es equitativo.

### Refactorización 8: Descomponer el tablero en componentes
#### Estado inicial del código
`Board.jsx` era un único componente de 935 líneas con más de 35 propiedades. Su `return` ocupaba unas 470 líneas y dibujaba toda la pantalla del tablero: la barra superior, el menú lateral, las tarjetas de los jugadores, la cuadrícula con las fichas y la barra inferior con la mano. Las tarjetas de jugador y los dados se pintaban con funciones internas en lugar de componentes, y las fichas de cada casilla se generaban con una función anónima escrita dentro del propio JSX:

```javascript
const renderDice = (player) => { /* ... */ };
const renderPlayerSlot = (player, position) => { /* unas 180 líneas */ };

<aside className="board-side-margin board-margin-left">
    {renderPlayerSlot(positionPlayerMap['one'], 'one')}
    {renderPlayerSlot(positionPlayerMap['six'], 'six')}
    {renderPlayerSlot(positionPlayerMap['five'], 'five')}
</aside>
```

En `GamePlay.jsx` quedaban restos de la refactorización anterior. El aviso de hipótesis resuelta seguía escrito directamente dentro de la pantalla. `TurnActions` recibía 19 propiedades y solo usaba dos, porque los dados y los botones del turno se habían trasladado a las tarjetas del tablero. `GamePlayTopBar.jsx` y `PlayersPanel.jsx` ya no se usaban en ninguna parte, porque `Board` dibujaba su propia barra superior y sus propias tarjetas de jugador.

#### Estado del código refactorizado
`Board.jsx` se queda en 313 líneas. Guarda el estado que comparten sus zonas (la casilla seleccionada para resaltarla y si el menú está abierto), prepara los datos de las casillas y de las fichas, y coloca los componentes:

```javascript
<BoardTopBar gameCode={gameCode} ... />
<BoardSidebar isOpen={sidebarOpen} onClose={closeSidebar} ... />
<div className="board-main-layout">
    <PlayerColumn side="left" positions={LEFT_COLUMN_POSITIONS} {...playerSlotProps} />
    <main className="board-center-wrapper">
        <div className="board-frame">
            <BoardGrid gridCells={gridCells} onCellClick={handleCellClick} ... />
        </div>
    </main>
    <PlayerColumn side="right" positions={RIGHT_COLUMN_POSITIONS} {...playerSlotProps} />
</div>
<BoardBottomBar myHand={myHand} ... />
```

Cada zona pasó a su propio fichero dentro de `frontend/src/board/`:

- `BoardTopBar.jsx` muestra el botón del menú, el código de la sala y el acceso al pasadizo.
- `BoardSidebar.jsx` muestra el menú lateral y se cierra al pulsar fuera, con «Reanudar partida» o con la tecla Escape.
- `PlayerColumn.jsx` coloca las tarjetas de un margen, y `PlayerSlot.jsx` dibuja cada tarjeta con su temporizador.
- `PlayerDiceArea.jsx` reúne las tres variantes de la zona de dados (tirada inicial, turno activo y reposo), y `DiceDisplay.jsx` dibuja los dos dados.
- `BoardGrid.jsx` calcula el estado visual de cada casilla y guarda la sala sobre la que está el ratón. `BoardCell.jsx` dibuja una casilla y `CellPieces.jsx`, las fichas de personajes y armas que contiene.
- `BoardBottomBar.jsx` muestra la mano y el pasadizo, y `BoardHand.jsx` dibuja la mano en abanico. El cálculo del abanico, que estaba repetido para las cartas normales y las bonus, se escribe una sola vez.

En `GamePlay.jsx`, el aviso de hipótesis resuelta pasó a `ResolvedSuggestionBanner.jsx`, con sus propias pruebas, y `TurnActions` solo recibe las dos propiedades que usa: el error y su contenido. `GamePlayTopBar.jsx`, su prueba y `PlayersPanel.jsx` se eliminaron.

#### Problema que nos hizo realizar la refactorización
El tablero era la pantalla más grande del frontend y estaba escrita como un único bloque. Cualquier cambio en una zona, por ejemplo en las tarjetas de jugador, obligaba a buscarla entre el código de la cuadrícula, del menú y de la mano. Además, mientras la pantalla siguiera siendo un solo componente no se podía describir su jerarquía de componentes, y quedaban en el proyecto componentes y propiedades que ya no tenían uso.

#### Ventajas que presenta la nueva versión del código respecto de la versión original
Cada zona del tablero tiene un fichero propio y una responsabilidad concreta, así que se puede localizar y modificar sin tocar el resto. Cada estado vive en el componente más bajo que lo necesita: el que comparten varias zonas está en `Board` y la sala bajo el ratón solo en `BoardGrid`. Los componentes del tablero no hacen peticiones: reciben los datos y avisan a `GamePlay` cuando el jugador actúa, así que las llamadas a la API siguen en un solo sitio. Desaparecen el código duplicado de la mano y los componentes y propiedades sin uso.

El comportamiento se conserva. Los componentes generan el mismo HTML, con las mismas clases y atributos, y no se modificó ninguna hoja de estilos. `GamePlay` sigue pasando a `Board` las mismas propiedades. Las 36 pruebas de `Board.test.jsx` siguen pasando sin cambios, y `ResolvedSuggestionBanner.test.jsx` comprueba los tres mensajes del aviso y sus dos botones.

### Refactorización 9: Sacar la creación del mazo bonus a un Builder con Director
#### Estado inicial del código
`BonusCardService.createBonusDeck` comprobaba la regla de los dos jugadores, creaba y guardaba el mazo bonus, instanciaba las seis cartas una a una, las mezclaba, asociaba cada carta al mazo y asignaba su posición. El servicio también se ocupaba de robar, descartar y revelar cartas bonus.

#### Estado del código refactorizado
Se aplicó el patrón Builder con Director descrito en la sección anterior:

- `BonusCardBuilder` define los pasos `reset(deck)`, `buildCards()` y `getResult()`.
- `StandardBonusCardBuilder` construye las seis cartas bonus y las asocia al mazo recibido.
- `BonusDeckDirector` crea y guarda el mazo, coordina los pasos del builder, mezcla las cartas, asigna `deckOrder` y persiste las cartas. También conserva la regla de no crear el mazo bonus para partidas de dos jugadores.
- `BonusCardService.createBonusDeck` delega la creación en el director y conserva las demás operaciones del servicio.

El director crea un builder nuevo en cada construcción porque guarda estado entre sus pasos. Así, dos partidas que preparan sus mazos a la vez no comparten la misma instancia del builder.

#### Problema que nos hizo realizar la refactorización
`BonusCardService` mezclaba la creación y preparación del mazo con las operaciones de robo, descarte y revelado. Añadir o modificar las cartas requería cambiar el servicio que también gestiona el resto de su ciclo de vida.

#### Ventajas que presenta la nueva versión del código respecto de la versión original
La definición de las cartas queda en un builder concreto y el orden de preparación del mazo queda en un director, siguiendo la estructura utilizada para el mazo principal. `BonusCardService` se centra en las operaciones del dominio y delega la construcción. Se conservan las seis cartas, sus efectos inmediatos, el barajado, el orden aleatorio y la regla de las partidas de dos jugadores.
