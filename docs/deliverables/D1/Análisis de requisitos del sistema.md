# Documento de análisis de requisitos del sistema
**Asignatura:** Diseño y Pruebas (Grado en Ingeniería del Software, Universidad de Sevilla)<br>
**Curso académico:** 2026/2027<br>
**Grupo/Equipo:** L5-5<br>
**Nombre del proyecto:** Cluedo<br>
**Repositorio:** https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5<br>
**Integrantes (máx. 6):** Javier Bonilla Fernández, Amalio Romero López, David Calzado Villalba, Pedro Larios Soler, Alfonso Perea Morillo, Nicolas Martinez Adega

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

## Tipos de Usuarios / Roles

**Jugador Anónimo / Invitado:** Usuario que entra a la web sin autenticarse. Solo puede ver la pantalla de inicio y una opción de registro.

**Jugador Registrado:** Usuario que ha iniciado sesión con su cuenta. Tiene permisos para crear salas de juego, unirse a las que estén abiertas, personalizar la sala si es el anfitrión y jugar la partida completa.

**Administrador:** Usuario con permisos especiales de gestión. Puede consultar y supervisar las cuentas de usuario registradas, revisar partidas activas o terminadas, gestión de logros y realizar tareas básicas de mantenimiento en la plataforma




## Historias de Usuario

A continuación se definen  todas las historias de usuario a implementar:
_Os recomentamos usar la siguiente plantilla de contenidos que usa un formato tabular:_

 ### HU-001: Configuración inicial de una nueva partida ([ISSUE#39](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/39))
Como Jugador quiero que el sistema me ofrezca un formulario para configurar una nueva partida para poder establecer el nombre de la sala y el número de participantes. 

![Mockup](images/imagen_HU1.jpeg)

Al entrar a la opción de crear partida desde el menú principal, la aplicación muestra directamente un formulario para configurar los detalles de la sesión antes de empezar. En esta pantalla, el jugador se encontrará con una caja de texto para escribir el nombre de la sala, un desplegable para marcar el límite de jugadores (entre 2 y 6 plazas) y un pequeño panel para seleccionar su personaje (Amapola, Rubio, Blanco, Prado, Celeste o Mora). Abajo del todo, la vista incluye un botón de "Cancelar" para volver atrás y el botón principal de "Crear Partida".

El punto clave de esta pantalla está justamente al pulsar en "Crear Partida". Cuando el jugador hace clic, el frontend envía los datos al backend para comprobar que se cumplen las reglas. Por ejemplo, el servidor verifica que el nombre de la sala tenga un tamaño válido y que no esté repetido, impidiendo que haya dos partidas activas llamándose igual. Si todo es correcto, el sistema guarda la nueva sala, le asigna al creador el rol de anfitrión y bloquea el personaje que ha elegido para que nadie más pueda cogerlo. En cuanto el servidor da el visto bueno, la aplicación redirige automáticamente al usuario al Lobby de su nueva sala para que empiece a invitar o esperar a la gente.



### HU-002: Validar el acceso a una partida privada ([ISSUE#41](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/41))
Como Jugador, quiero poder introducir el código de acceso de una partida privada para poder verificar si la sala existe y tiene huecos libres, con la opción de unirme si aún quedan huecos.

![Mockup](images/imagen_HU2.jpeg)

Al seleccionar la opción de unirse a una partida desde el menú principal, la aplicación muestra una pantalla de validación de acceso. El jugador debe introducir el código alfanumérico, generado automáticamente y proporcionado por el creador de la partida, acompañado de un botón de "Unirse a la Partida" y otro de "Cancelar" para regresar al menú. 

Al enviar el código, el frontend hace una consulta al backend para comprobar el estado de la sala. El servidor verifica que la partida existe en la base de datos, que aún se encuentra en espera (es decir, que aún no se encuentre en estado “iniciado”) y que quedan plazas libres. 

Si alguna de estas condiciones falla, el sistema bloquea el avance y muestra un mensaje de error. Si el código es correcto, se avanza automáticamente a la siguiente pantalla de configuración del jugador.

### HU-003: Seleccionar personaje. ([ISSUE#42](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/42))
Como Jugador con acceso validado a una partida, quiero elegir con qué personaje quiero jugar antes de pasar a la sala de espera con mi identidad definida.

![Mockup](images/imagen_HU3.jpeg)

Una vez que el sistema ha validado el código, la aplicación muestra una nueva vista en la cual el usuario puede elegir el personaje para la partida. En esta ventana, el jugador visualiza a los seis personajes clásicos del Cluedo (Amapola, Rubio, Blanco, Prado, Celeste o Mora). 

Es importante en este punto que sean elegibles únicamente los personajes que no hayan sido ya seleccionados por jugadores presentes en la partida de manera anterior al usuario que está accediendo. Una vez el usuario selecciona un personaje (entre los disponibles) y pulsa el botón definitivo de "Unirse a la partida", el servidor hace una comprobación de concurrencia de última hora, es decir, que verifica que dos jugadores no hayan elegido de manera simultánea al mismo personaje. De esta manera se evitan conflictos de consistencia y coherencia. 

Si todo es correcto, se vincula al jugador a la partida, bloquea su personaje y redirige la pantalla al Lobby, donde ya aparecerá listado junto al resto de jugadores.

### HU-004:  Acceso y visualización de la sala de espera (Lobby). ([ISSUE#43](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/43))
Como Jugador quiero que el sistema me muestre una sala de espera interactiva tras unirme a una partida para poder saber qué usuarios están conectados y cuándo el creador arranca el juego.

![Mockup](images/imagen_HU4.jpeg)

Al acceder a la vista de la sala de espera, la interfaz muestra automáticamente el nombre de la sesión y las tarjetas de perfil de todos los usuarios unidos. El sistema quedará a la a la espera para que, conforme otros amigos se vayan uniendo a la misma sala desde sus ordenadores, el componente de React actualice la interfaz en tiempo real, mostrando las nuevas incorporaciones y el incremento del aforo en la pantalla de todos los participantes sin necesidad de que recarguen el navegador web manualmente.

Si el jugador que visualiza la pantalla es el creador de la sala, verá este botón deshabilitado hasta que el aforo alcance el mínimo de 2 jugadores; una vez cumplido este requisito, el botón se habilitará, permitiéndole hacer clic para enviar la orden al backend que iniciará el juego y forzará la redirección automática de las pantallas de todos los usuarios hacia el tablero. Si el jugador conectado no es el anfitrión de la partida, este botón de arranque estará oculto, con el mensaje "Esperando al anfitrión...", garantizando así que el control de inicio sea solo accesible para el anfitrión de la lobby.

### HU-005:  Expulsión de jugadores en el Lobby. ([ISSUE#44](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/44))
Como Jugador Anfitrión quiero poder expulsar a un usuario concreto de mi sala de espera para poder gestionar quién entra en la partida.

![Mockup](images/imagen_HU5.jpeg)

Al encontrarse como Jugador Anfitrión dentro de la sala de espera del juego, cada jugador que se encuentra dentro de la sala dispondrá de un botón interactivo de expulsión,solo visible para el jugador anfitrión, el cual al ser presionado lanzará un modal de confirmación para la expulsión del usuario seleccionado.

### HU-006: Tirada de dados inicial para establecer el orden de los turnos 
Como Jugador quiero lanzar los dados en una pantalla previa al tablero para poder competir por la mayor puntuación y determinar quién ejecuta el primer turno.
### HU-007: Tirar los dados al inicio del turno 
Como Jugador quiero tirar los dados al inicio de mi turno regular para poder obtener el número de casillas posibles que puedo avanzar
### HU-008: Movimiento de la ficha por el tablero hacia una habitación 
Como Jugador quiero seleccionar una casilla válida para poder desplazar mi ficha por la mansión en función al resultado obtenido en los dados.
### HU-009: Uso de pasadizos secretos 
Como Jugador situado en una habitación de esquina quiero usar el pasadizo secreto para poder trasladarme a la habitación opuesta sin gastar mi tirada de dados.
### HU-010: Robar carta de Pista (Casillas de Lupa) 
Como Jugador que finaliza su movimiento en una casilla con el símbolo de lupa quiero que el sistema me muestre una carta del mazo de pistas para poder obtener una ventaja táctica o un turno extra según indique la carta.
### HU-011: Jugar carta Especial 
Como Jugador en mi turno, quiero seleccionar y en caso obligatorio usar la carta especial o por el contrario guardarla para usarla cuando lo vea oportuno.
### HU-012: Temporizador de turno 
Como Jugador, quiero ver una cuenta atrás durante el turno activo, para poder agilizar el ritmo de la partida y evitar que alguien se quede inactivo bloqueando el juego.
### HU-013: Visualización de las cartas propias en la mano del jugador 
Como Jugador quiero un panel visible con mis cartas en todo momento para poder saber de qué pistas dispongo.
### HU-014: Visualización de la libreta de investigación 
Como Jugador quiero disponer de un apartado con la tabla de sospechosos, armas y salas para poder revisar el estado global de mis deducciones.
### HU-015: Tachar y marcar anotaciones en la libreta de investigación 
Como Jugador quiero interactuar con mi libreta para poder tachar a los sospechosos que creo que son inocentes.
### HU-016: Formular una hipótesis al entrar en una habitación 
Como Jugador quiero seleccionar un personaje y un arma al llegar a una sala para poder formular una hipótesis e interrogar al resto.
### HU-017: Mostrar una carta (refutar) ante la sugerencia de otro jugador 
Como Jugador quiero poder seleccionar una de mis cartas con la sugerencia de un rival para poder refutar su teoría en secreto.
### HU-018: Formular la acusación final en la casilla central 
Como Jugador quiero seleccionar el trío definitivo de culpable, arma y lugar para poder intentar ganar la partida definitivamente.
### HU-019: Detección del fin de partida y anuncio del ganador 
Como Jugador quiero que el sistema detenga el juego al validarse una acusación para poder ver el anuncio oficial del ganador.
### HU-020: Visualizar el listado de partidas en curso 
Como Administrador quiero ver un listado global de las partidas activas para poder supervisar qué salas se están jugando y sus participantes.
### HU-021: Visualizar el listado de partidas jugadas por el usuario actual 
Como Jugador quiero acceder a mi historial para poder revisar las partidas que he creado y jugado anteriormente.
### Módulo 2 - Gestión de Usuarios y Administración
### HU-022: Registro de un nuevo usuario en el sistema (Sign-up) 
Como Jugador quiero rellenar un formulario con mis datos para poder crear una cuenta nueva y acceder a la plataforma.
### HU-023: Inicio de sesión en la aplicación web (Login) 
Como Jugador quiero introducir mis credenciales para poder autenticarse y entrar al sistema de juego.
### HU-024: Cierre de sesión seguro (Logout) 
Como Jugador quiero pulsar un botón de salida para poder cerrar mi sesión de forma segura.
### HU-025: Visualización y edición del perfil personal del jugador 
Como Jugador quiero acceder a mis ajustes para poder modificar mi información personal y avatar.
### HU-026: Visualización del listado global de usuarios registrados 
Como Jugador quiero ver un listado paginado para poder buscar y conocer a otros miembros registrados.
### HU-027: Crear perfiles de usuario (Create) Como Administrador, quiero poder dar de alta nuevos perfiles de usuario en el sistema, para poder registrar manualmente a los usuarios cuando sea necesario.
### HU-028: Consultar perfiles de usuario (Read) 
Como Administrador, quiero poder ver el listado completo y acceder a los detalles de cualquier usuario de la base de datos, para poder revisar su información e identificar posibles perfiles problemáticos.
### HU-029: Actualizar perfiles de usuario (Update) 
Como Administrador, quiero poder editar y modificar la información de los perfiles de usuario existentes, para poder corregir datos erróneos, gestionar permisos o cambiar su estado (ej. suspender o bloquear temporalmente a un usuario problemático).
### HU-030: Eliminar perfiles de usuario (Delete) 
Como Administrador, quiero poder borrar perfiles de la base de datos de usuarios, para eliminar de forma definitiva del sistema a los usuarios que sean problemáticos o incumplan las normativas.
### Módulo 3 - Social
### HU-031: Enviar una invitación de amistad a otro usuario 
Como Jugador quiero buscar a un usuario y pulsar "Añadir amigo" para poder conectarme con él.
### HU-032: Gestión del listado de amistades 
Como Jugador, quiero un panel social para poder aceptar, rechazar o eliminar a personas de mi lista de amigos.
### HU-033: Notificación de amigos en línea en el inicio 
Como Jugador quiero ver un indicador de presencia en el menú para poder saber qué amigos están conectados ahora mismo.
### HU-034: Invitaciones directas a amigos para unirse a partidas 
Como Jugador quiero seleccionar a un amigo desde el lobby para poder enviarle una invitación directa.
### Módulo 4 - Estadísticas y Logros
### HU-035: Consultar el catálogo de logros disponibles 
Como Jugador quiero ver una vista con todos los logros configurados en el sistema para poder conocer los requisitos exactos para desbloquearlos.
### HU-036: Evaluación y desbloqueo de logros de participación 
Como Jugador quiero que el sistema evalúe mi número de partidas jugadas al terminar la partida para poder conseguir la insignia correspondiente.
### HU-037: Evaluación y desbloqueo de logros de victoria 
Como Jugador quiero que el sistema evalúe mis victorias totales tras el acierto final para poder desbloquear automáticamente el logro de las partidas ganadas.
### HU-038: Crear nuevos logros (Create) 
Como Administrador quiero definir un nuevo logro especificando lo que evalúa y su límite numérico para poder añadir nuevos retos al juego.
### HU-039: Consultar el listado de logros configurados (Read) 
Como Administrador quiero visualizar todos los logros activos para poder revisar qué metas están operativas actualmente en la base de datos.
### HU-040: Editar un logro (Update) 
Como Administrador quiero modificar el límite numérico de un logro existente (ej. subir el requisito de 8 a 10 partidas jugadas) para poder balancear la dificultad del juego.
### HU-041: Eliminar logros (Delete) 
Como Administrador quiero borrar un logro de la base de datos para poder retirarlo del catálogo si ya no quiero que los jugadores lo consigan.


## Diagrama conceptual del sistema

```mermaid
classDiagram
    Usuario <|-- Jugador
    Usuario <|-- Administrador

    Jugador "*" -- "*" Logro : desbloquea

    Jugador "1" -- "*" Participante : representa
    Partida "1" -- "2..6" Participante : involucra

    Partida "1" -- "1" Tablero : se juega en
    Partida "1" -- "1" MazoJuego : utiliza
    Partida "1" -- "0..1" MazoBonus : incluye
    Partida "1" -- "*" Turno : se divide en
    Partida "1" -- "1" Solución : oculta

    Tablero *-- "1..*" Casilla : contiene
    Turno "1" -- "0..1" Hipótesis : formula

    MazoJuego *-- "*" CartaJuego : agrupa
    CartaJuego <|-- Sala
    CartaJuego <|-- Arma
    CartaJuego <|-- Personaje

    MazoBonus *-- "*" CartaBonus : provee

    class Usuario {
        -id
        -username
        -password
    }

    class Jugador {
        -partidasJugadas
        -partidasGanadas
    }

    class Administrador {
    }

    class Logro {
        -id
        -nombre
        -descripcion
        -fechaObtencion
    }

    class Participante {
        -personajeAsignado: TipoPersonaje
        -estaEliminado
    }

    class Partida {
        -id
        -estado
        -fechaInicio
        -tipo
    }

    class Tablero {
        -dimensionX
        -dimensionY
    }

    class Casilla {
        -posX
        -posY
        -esPasadizo
        -esPuerta
        -esBonus
        -sala: TipoSala
    }

    class Turno {
        -numeroTurno
        -dadoResultado
        -tipoTurno
    }

    class Hipótesis {
        -esAcusacionFinal
        -armaSugerida: TipoArma
        -personajeSugerido: TipoPersonaje
        -salaSugerida: TipoSala
    }

    class MazoJuego

    class CartaJuego {
        id
    }

    class Sala {
        -tipo: TipoSala
    }

    class Arma {
        -tipo: TipoArma
    }

    class Personaje {
        -tipo: TipoPersonaje
    }

    class MazoBonus

    class CartaBonus {
        -id
        -efecto
    }

    class Solución {
        -salaSolucion: TipoSala
        -armaSolucion: TipoArma
        -tipoPersonaje: TipoPersonaje
    }

    class TipoSala {
        <<enumeration>>
        COCINA
        COMEDOR
        SALÓN
        PATIO
        SALA_DE_JUEGOS
        ESTUDIO
        DORMITORIO
        BAÑO
        GARAJE
    }

    class TipoArma {
        <<enumeration>>
        CANDELABRO
        CUCHILLO
        TUBERIA_PLOMO
        PISTOLA
        CUERDA
        LLAVE_INGLESA
    }

    class TipoPersonaje {
        <<enumeration>>
        AMAPOLA
        RUBIO
        PRADO
        MORA
        CELESTE
        BLANCO
    }
```

## Reglas de Negocio

### R1: Transición al estado de partida activa
El sistema permitirá el inicio de la partida, generando el tablero si el Anfitrión solicita el inicio y se valida correctamente que el número de jugadores es adecuado (al menos 2 en el caso del modo 1v1 y 3 para el modo clásico).

### R2: Bloqueo en la selección de personajes
Durante la pantalla de “Lobby”, la asignación previa (antes de entrar al Lobby) de un personaje a un jugador genera un bloqueo temporal para el resto de jugadores que se vayan a unir a esa sala. Si la sesión del jugador se elimina (por desconexión de la partida) antes de que la partida inicie, se libera el personaje que tenía seleccionado para que vuelva a ser elegible por posibles nuevos jugadores.

### R3: Generación del misterio y reparto de cartas
En el momento en el que se inicia la partida, se debe elegir de manera aleatoria y desconocida para los jugadores una carta de juego de cada tipo (Sospechoso, Arma, Habitación) y que queden almacenadas en el “Sobre” donde permanecen hasta que se resuelve el asesinato al final de la partida. El resto de cartas se mezclan independientemente de su tipo para repartirse en cantidades iguales para cada uno de los jugadores. Si sobran cartas (en el caso de que la cantidad de cartas restantes no sea divisible entre el número de jugadores), las cartas restantes quedarán visibles para todos los jugadores.

### R4: Preparación y consulta de cartas en partidas de 2 jugadores
Si la partida se inicia en modo 1v1, el sistema modificará el reparto de cartas. Antes de repartir las cartas de los dos jugadores, se extraerán 4 cuatro cartas de la baraja y se colocarán boca abajo en una zona neutral del tablero. Durante la partida, si un jugador realiza una deducción y el oponente no tiene ninguna carta que pueda utilizar para refutar, el jugador que realizó la deducción podrá consultar en secreto una de las cuatro cartas neutrales.

### R5: Dependencia espacial para sugerencias
El sistema no permitirá deducciones en el caso de que la posición del jugador sea distinta de una habitación, o si el identificador de la habitación que propone el jugador en su deducción no coincide exactamente con la habitación en la que se encuentra posicionada la ficha de juego del jugador (es decir, su personaje).

### R6: Teletransporte por sugerencia
Cuando se propone de manera adecuada una deducción (Siguiendo las restricciones de la RN-04) se deben transportar automáticamente a la habitación donde se realiza la deducción tanto al personaje que se propone como al arma empleada, independientemente de su ubicación anterior.

### R7: Máquina de estados de refutación en cadena
Después de que el jugador con el turon activo realice una deducción, su turno se pausa y se inicia el proceso de “interrogatorio” de manera cíclica. En el orden de juego de la partida, se revisan las cartas en mano de cada jugador, en el caso de que el jugador tenga alguna de las cartas que se han mencionado en la deducción, se detiene el “interrogatorio” y el jugador muestra la carta correspondiente. En caso de que el jugador al que se interroga no tenga ninguna de las cartas de la deducción, se pasa al siguiente jugador y se repite el proceso sucesivamente, hasta llegar al último jugador antes del que deduce.

### R8: Unicidad en la emisión de refutación
Durante el interrogatorio, si el jugador tiene dos o más cartas que coinciden con la sugerencia realizada, no se mostrará ninguna de ellas automáticamente, sino que el sistema le pedirá al jugador que escoja aquella carta que prefiere enseñar.

### R9: Consecuencias de la Acusación
Cuando un jugador realiza una Acusación Final, el sistema compara las tres cartas acusadas con las cartas que hay en el Sobre. Si las tres coinciden, la partida termina y el jugador gana. Si una o más no coinciden, el jugador queda eliminado. A partir de ese momento, no recibirá turnos de movimiento ni realizará nuevas sugerencias. Sin embargo, sus cartas seguirán activas para que pueda participar en las refutaciones de otros jugadores.

### RN-10: Restricción de repetición espacial deductiva
El sistema almacena información sobre la última habitación desde la que cada jugador realizó una sugerencia. Si, al comenzar un nuevo turno, el jugador sigue en la misma habitación y no se ha movido a una casilla de tipo «Pasillo», no podrá volver a realizar una sugerencia desde ella. En el caso de que se haya realizado desde su último turno una deducción en la que el personaje del jugador esté implicado, moviendo su ficha de personaje a la habitación correspondiente, podrá realizar deducción desde allí sin lanzar los dados.

### RN-11: Generación de rutas y obstáculos
El sistema calculará las rutas posibles teniendo en cuenta el resultado de los dados lanzados en cada turno. Las casillas de tipo “Pasillo” o “Puerta” que ya están ocupadas por otro jugador son obstáculos y no formarán parte de la ruta. Además, las habitaciones no tendrán límite de jugadores, por lo que varios jugadores podrán encontrarse en la misma habitación al mismo tiempo.

### R-N12: Oferta de opciones de movimiento
Al comenzar el turno, el sistema comprobará la situación del jugador y le ofrecerá las opciones de movimiento que sean posibles. Podrá desplazarse utilizando el resultado de los dados, utilizar un “Pasadizo Secreto” si está en una de las habitaciones de las 4 esquinas, o decidir no moverse si fue teletransportado en la ronda anterior como consecuencia de la R-05. 

### R-N13: desconexión de usuario por pérdida de conexión o timeout
Si el tiempo del turno se agota, se finalizará automáticamente el turno de dicho jugador sin guardar cambios. Si el tiempo termina durante una fase de refutación y el jugador tiene alguna carta que coincide con la sugerencia, el sistema elegirá automáticamente una de ellas al azar y la enviará al jugador que realizó la sugerencia. Por tanto, la partida puede continuar sin quedar bloqueada.

### R-14: Tipos de cartas bonus
Cuando un jugador obtiene una carta bonus, se evalúa si es de tipo inmediato o almacenable. Si la carta es de tipo inmediato se pausa el turno actual y se aplica el efecto de la carta de manera automática, tras su ejecución, se envía al mazo de descartes antes de reanudar el turno. Si la carta es de tipo almacenable, se asocia dicha carta bonus a la mano del jugador, sin alterar el flujo del turno actual. 

### R-15: Consumibilidad y alteración transitoria de reglas
Cuando un jugador utiliza una carta, esta desaparece de su mano y se aplica su efecto. Por ejemplo, modificando el resultado de los dados (añadir 6 al resultado) o evitar enseñar una carta. Cuando termine de aplicarse, la carta se enviará al mazo de descartes. El efecto solo estará activo durante la acción para la que se ha utilizado. Cuando esta termine, la carta se enviará al mazo de descartes y el juego volverá a funcionar con las reglas normales.


…

_Muchas de las reglas del juego se transformarán en nuestro caso en reglas de negocio, por ejemplo, “la carta X solo podrá jugarse en la ronda Y si en la ronda anterior se jugó la carta Z”, o “en caso de que un jugador quede eliminado el turno cambia de sentido”_


