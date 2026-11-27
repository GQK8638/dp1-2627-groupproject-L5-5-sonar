# Documento de análisis de requisitos del sistema
**Asignatura:** Diseño y Pruebas (Grado en Ingeniería del Software, Universidad de Sevilla)<br>
**Curso académico:** 2026/2027<br>
**Grupo/Equipo:** L5-5<br>
**Nombre del proyecto:** Cluedo<br>
**Repositorio:** https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5<br>
**Integrantes (máx. 6):** Javier Bonilla Fernández, Amalio Romero López, David Calzado Villalba, Pedro Larios Soler, Alfonso Perea Morillo, Nicolas Martinez Adega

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

### Módulo 1 Juego (Preparación y Mecánicas)

### HU-001: Configuración inicial de una nueva partida ([ISSUE#39](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/39))
Como Jugador quiero que el sistema me ofrezca un formulario para configurar una nueva partida para poder establecer el nombre de la sala y el número de participantes. 

![Mockup](images/imagen_HU1.jpeg)

Al entrar a la opción de crear partida desde el menú principal, la aplicación muestra directamente un formulario para configurar los detalles de la sesión antes de empezar. En esta pantalla, el jugador se encontrará con una caja de texto para escribir el nombre de la sala, un desplegable para marcar el límite de jugadores (entre 2 y 6 plazas) y un pequeño panel para seleccionar su personaje (Amapola, Rubio, Blanco, Prado, Celeste o Mora). Abajo del todo, la vista incluye un botón de "Cancelar" para volver atrás y el botón principal de "Crear Partida".

El punto clave de esta pantalla está justamente al pulsar en "Crear Partida". Cuando el jugador hace clic, el frontend envía los datos al backend para comprobar que se cumplen las reglas. Por ejemplo, el servidor verifica que el nombre de la sala tenga un tamaño válido y que no esté repetido, impidiendo que haya dos partidas activas llamándose igual. Si todo es correcto, el sistema guarda la nueva sala, le asigna al creador el rol de anfitrión y bloquea el personaje que ha elegido para que nadie más pueda cogerlo. En cuanto el servidor da el visto bueno, la aplicación redirige automáticamente al usuario al Lobby de su nueva sala para que empiece a invitar o esperar a la gente.

Interacción con los controles: el jugador que crea la partida escribe el nombre en «Nombre de la sala», elige en «Límite de participantes» un máximo de entre 2 y 6 jugadores y selecciona una identidad entre los personajes disponibles; la identidad queda reservada al confirmar. «Cancelar» abandona el formulario sin crear la sala y vuelve a la pantalla anterior. «Crear partida» envía la configuración: si se acepta, el creador pasa al lobby como anfitrión; si hay datos inválidos o el nombre ya está ocupado, permanece en el formulario y recibe un mensaje para corregirlos.


### HU-002: Validar el acceso a una partida privada ([ISSUE#41](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/41))
Como Jugador, quiero poder introducir el código de acceso de una partida privada para poder verificar si la sala existe y tiene huecos libres, con la opción de unirme si aún quedan huecos.

![Mockup](images/imagen_HU2.jpeg)

Al seleccionar la opción de unirse a una partida desde el menú principal, la aplicación muestra una pantalla de validación de acceso. El jugador debe introducir el código alfanumérico, generado automáticamente y proporcionado por el creador de la partida, acompañado de un botón de "Unirse a la Partida" y otro de "Cancelar" para regresar al menú. 

Al enviar el código, el frontend hace una consulta al backend para comprobar el estado de la sala. El servidor verifica que la partida existe en la base de datos, que aún se encuentra en espera (es decir, que aún no se encuentre en estado “iniciado”) y que quedan plazas libres. 

Si alguna de estas condiciones falla, el sistema bloquea el avance y muestra un mensaje de error. Si el código es correcto, se avanza automáticamente a la siguiente pantalla de configuración del jugador.

Interacción con los controles: el jugador que quiere unirse introduce el código en el campo «Código de la partida». «Unirse a la partida» solicita la validación y, si la sala existe, sigue esperando jugadores y tiene plazas, abre la selección de personaje; si no, muestra el motivo sin abandonar la pantalla. «Cancelar» descarta el código y vuelve al menú anterior.

### HU-003: Seleccionar personaje. ([ISSUE#42](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/42))
Como Jugador con acceso validado a una partida, quiero elegir con qué personaje quiero jugar antes de pasar a la sala de espera con mi identidad definida.

![Mockup](images/imagen_HU3.jpeg)

Una vez que el sistema ha validado el código, la aplicación muestra una nueva vista en la cual el usuario puede elegir el personaje para la partida. En esta ventana, el jugador visualiza a los seis personajes clásicos del Cluedo (Amapola, Rubio, Blanco, Prado, Celeste o Mora). 

Es importante en este punto que sean elegibles únicamente los personajes que no hayan sido ya seleccionados por jugadores presentes en la partida de manera anterior al usuario que está accediendo. Una vez el usuario selecciona un personaje (entre los disponibles) y pulsa el botón definitivo de "Unirse a la partida", el servidor hace una comprobación de concurrencia de última hora, es decir, que verifica que dos jugadores no hayan elegido de manera simultánea al mismo personaje. De esta manera se evitan conflictos de consistencia y coherencia. 

Si todo es correcto, se vincula al jugador a la partida, bloquea su personaje y redirige la pantalla al Lobby, donde ya aparecerá listado junto al resto de jugadores.

Interacción con los controles: el jugador que se incorpora selecciona una tarjeta de personaje que indique «Disponible»; las tarjetas marcadas como ocupadas no se pueden elegir. «Volver» regresa a la introducción del código sin unir al jugador. «Unirse a la partida» confirma la selección y solicita la incorporación; si otra persona acaba de elegir ese personaje, se informa del conflicto y se pide seleccionar otro.

### HU-004:  Acceso y visualización de la sala de espera (Lobby). ([ISSUE#43](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/43))
Como Jugador quiero que el sistema me muestre una sala de espera interactiva tras unirme a una partida para poder saber qué usuarios están conectados y cuándo el creador arranca el juego.

![Mockup](images/imagen_HU4.jpeg)

Al acceder a la vista de la sala de espera, la interfaz muestra automáticamente el nombre de la sesión y las tarjetas de perfil de todos los usuarios unidos. El sistema quedará a la a la espera para que, conforme otros amigos se vayan uniendo a la misma sala desde sus ordenadores, el componente de React actualice la interfaz en tiempo real, mostrando las nuevas incorporaciones y el incremento del aforo en la pantalla de todos los participantes sin necesidad de que recarguen el navegador web manualmente.

Si el jugador que visualiza la pantalla es el creador de la sala, verá este botón deshabilitado hasta que el aforo alcance el mínimo de 2 jugadores; una vez cumplido este requisito, el botón se habilitará, permitiéndole hacer clic para enviar la orden al backend que iniciará el juego y forzará la redirección automática de las pantallas de todos los usuarios hacia el tablero. Si el jugador conectado no es el anfitrión de la partida, este botón de arranque estará oculto, con el mensaje "Esperando al anfitrión...", garantizando así que el control de inicio sea solo accesible para el anfitrión de la lobby.

Interacción con los controles: todos los participantes consultan el código, el aforo y la lista de jugadores. Solo el anfitrión puede cambiar los ajustes de sala que aparecen en el mockup (modo de juego, cartas bonus y paso secreto) y pulsar «Iniciar partida»; el sistema no permite iniciarla hasta alcanzar el mínimo de jugadores. Los controles «Expulsar» solo aparecen para el anfitrión junto a los demás participantes y abren la confirmación descrita en la HU-005; no se muestran junto al propio anfitrión. El resto de jugadores no puede modificar la configuración ni iniciar la partida.

### HU-005:  Expulsión de jugadores en el Lobby. ([ISSUE#44](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/44))
Como Jugador Anfitrión quiero poder expulsar a un usuario concreto de mi sala de espera para poder gestionar quién entra en la partida.

![Mockup](images/imagen_HU5.jpeg)

En la sala de espera, el anfitrión verá un botón «Expulsar» junto a cada participante, excepto junto a su propio perfil. Al pulsarlo, se abrirá un diálogo de confirmación para la expulsión del jugador seleccionado.

Interacción con los controles: el anfitrión pulsa «Expulsar» en la tarjeta del jugador que quiere retirar. La aplicación muestra una confirmación identificando al participante; si el anfitrión confirma, ese jugador sale del lobby y la lista y el aforo se actualizan para todos. Si cancela o cierra la confirmación, no se expulsa a nadie. Los jugadores que no sean anfitriones no ven ni pueden ejecutar «Expulsar».

### HU-006: Tirada de dados inicial para establecer el orden de los turnos. ([ISSUE#73](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/73))

Como Jugador quiero lanzar los dados en la pantalla del tablero, para poder competir por la mayor puntuación y determinar quién ejecuta el primer turno.

![Mockup](images/imagen_HU6.jpeg)

Justo después de que el anfitrión inicie la partida desde el Lobby, el sistema carga el tablero directamente. Al entrar en el tablero salen los perfiles como circulitos con las esquinas del tablero y en el medio de los laterales, dependiendo de cuánta gente haya en la partida, con una imagen de unos dados y un texto de pulse para tirar los dados. Al hacer clic, el frontend envía la petición y el backend calcula un valor aleatorio simulando la tirada de dos dados de 6 caras. A medida que los jugadores tiran, los resultados aparecen en pantalla. El jugador que saque la puntuación más alta será asignado como el primero en actuar, y el resto de turnos se organizan en sentido horario a partir de él. En caso de empate, el sistema gestionará una tirada de desempate automática entre los implicados. Una vez asignado empieza la partida. 

Interacción con los controles: cada participante pulsa el área central «Pulsa para tirar los dados» cuando le corresponda establecer su resultado inicial. El resultado se muestra junto a su perfil y no se puede editar manualmente. El sistema anuncia el orden de juego al terminar las tiradas; en caso de empate, solo los jugadores empatados realizan el desempate que solicite la aplicación.

### HU-007: Tirar los dados al inicio del turno. ([ISSUE#74](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/74))
Como Jugador quiero tirar los dados al inicio de mi turno regular para poder obtener el número de casillas posibles que puedo avanzar

![Mockup](images/imagen_HU7.jpeg)

Al arrancar el turno de un jugador,el sistema comprueba la situación del jugador y le habilita el botón de los dados con el texto de “Lanzar dados”. Siguiendo la regla R-N12 (Oferta de opciones de movimiento), al jugador le saldrán las posibles opciones . Cuando el jugador pulsa el botón, se muestra una animación en React y el backend genera el resultado aleatorio. Este resultado numérico se muestra en pantalla y queda registrado temporalmente en el estado del turno para permitir la fase de movimiento. 

Interacción con los controles: solo el jugador cuyo turno está activo puede pulsar «Lanzar dados». El sistema anima y muestra el resultado y, a continuación, habilita las casillas de destino válidas; los demás jugadores pueden ver el estado de la partida, pero no lanzar los dados por él.

### HU-008: Movimiento de la ficha por el tablero hacia una habitación. ([ISSUE#75](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/75))
Como Jugador quiero seleccionar una casilla válida para poder desplazar mi ficha por la mansión en función al resultado obtenido en los dados.

![Mockup](images/imagen_HU8.jpeg)

Tras realizar la tirada de dados (HU-007), el tablero interactivo ilumina o resalta únicamente las casillas a las que el jugador puede llegar. Aquí entra en juego la regla RN-11 (Generación de rutas y obstáculos): el backend calcula el camino, considerando el resultado de los dados y bloqueando las casillas de pasillo o entrada a sala en las que ya haya otros jugadores. Además, permite seleccionar cualquier habitación al alcance ya que estas no tienen límite de aforo. El jugador hace clic en la casilla destino iluminada. El frontend envía las coordenadas seleccionadas, el servidor valida que no haya trampas y, si todo es correcto, la ficha se desplaza visualmente hasta la nueva ubicación. 

Interacción con los controles: el jugador del turno selecciona en el tablero una casilla iluminada para fijar su destino; las casillas no resaltadas no aceptan la selección. Al hacer clic, el servidor valida el recorrido y mueve la ficha si es legal. No hay un botón separado para confirmar el movimiento en el mockup; la selección de la casilla válida ejecuta la acción.

### HU-009: Uso de pasadizos secretos. ([ISSUE#76](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/76))

Como Jugador situado en una habitación de esquina quiero usar el pasadizo secreto para poder trasladarme a la habitación opuesta sin gastar mi tirada de dados.

![Mockup](images/imagen_HU9.jpeg)

Si al comienzo de su turno el jugador se encuentra situado en una de las cuatro habitaciones de las esquinas del tablero, el sistema, en base a la regla R-N12, le habilitará un botón secundario llamado "Usar Pasadizo Secreto" junto a la opción normal de tirar los dados. Si el jugador pulsa este botón, El servidor ejecuta automáticamente el traslado de la ficha a la habitación diametralmente opuesta. Una vez posicionado en la nueva habitación, el jugador pasaría directamente a la fase de formular una sugerencia.

Interacción con los controles: al inicio de su turno, el jugador situado en una habitación de esquina puede elegir «Usar Pasadizo Secreto» para trasladarse a la habitación opuesta, o «Lanzar dados» para realizar un movimiento normal. Si no está en una habitación con pasadizo, la opción no aparece o queda deshabilitada. El jugador solo ejecuta una de estas alternativas en ese turno.

### HU-010: Robar carta de Pista (Casilla Bonus). ([ISSUE#77](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/77))

Como Jugador que finaliza su movimiento en una casilla con el símbolo de interrogante, quiero que el sistema me muestre una carta del mazo de pistas para poder obtener una ventaja táctica o un turno extra según indique la carta. 

![Mockup](images/imagen_H10.jpeg)

Si tras confirmar su movimiento, la ficha del jugador acaba encima de una casilla bonus, se lanza un evento automático. El sistema extrae la primera carta del mazo de pistas (cartas bonus), muestra un aviso y enseña la carta al jugador. La carta pasa a su mano y el jugador puede elegir jugarla si su efecto está disponible en ese momento o esperar para utilizarla más adelante. Al jugarla, se aplica la regla R-15 y la carta se descarta.

Interacción con los controles: el jugador que termina el movimiento en la casilla bonus recibe la carta automáticamente; no necesita pulsar un botón para robarla. En el aviso «¡Has caído en una casilla bonus!» pulsa «Confirmar» para cerrar el aviso y continuar. La carta obtenida aparece en su mano; si su efecto puede usarse, podrá seleccionarla posteriormente según la HU-011. Los demás jugadores no deciden qué carta se roba.

### HU-011: Jugar carta Especial. ([ISSUE#78](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/78))

Como Jugador en mi turno, quiero seleccionar y en caso obligatorio usar la carta especial o por el contrario guardarla para usarla cuando lo vea oportuno.

![Mockup](images/imagen_HU11.jpeg)

El jugador dispondrá de un apartado visible en su interfaz con las cartas que tiene de inicio y las que ha ido consiguiendo HU-13 . Durante su turno y dependiendo de lo que permita la carta, por ejemplo, antes de tirar los dados o en plena refutación, podrá hacer clic sobre ella para utilizarla. Al activarla, el sistema cumple con la regla R-15 . El efecto de la carta (como añadir 6 al resultado del dado) altera temporalmente el flujo normal de la partida. En cuanto la acción termina, la carta se elimina visualmente de la mano del jugador y el backend la transfiere al mazo de descartes, restaurando las normativas estándar para el resto del turno. 

Interacción con los controles: el jugador propietario de la mano selecciona una carta especial disponible. «Usar carta» abre la acción de la carta seleccionada y «Jugar carta» confirma su activación cuando se cumplen las condiciones de uso; el efecto se aplica una sola vez y la carta pasa a descartes. «Cerrar/Guardar» cierra el panel sin jugarla, por lo que permanece en la mano. Si la carta no se puede utilizar en esa fase, el control de juego la muestra como no disponible.

### HU-012: Temporizador de turno. ([ISSUE#79](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/79))

Como Jugador, quiero ver una cuenta atrás durante el turno activo, para poder agilizar el ritmo de la partida y evitar que alguien se quede inactivo bloqueando el juego.

![Mockup](images/imagen_HU12.jpeg)

Durante cada turno, aparecerá un temporizador en la pantalla con el tiempo restante, por ejemplo, 60 segundos. También se mostrará cuando un jugador tenga que responder a la sugerencia de otro. Si el tiempo se agota y el jugador no ha realizado ninguna acción, el 
servidor finalizará automáticamente su turno y aplicará las reglas previstas para estos casos (RN-13).

Interacción con los controles: el temporizador es informativo y se inicia automáticamente para el jugador activo o para quien debe responder a una sugerencia; no es un botón ni lo controla otro participante. El jugador correspondiente realiza la acción que le solicita la pantalla antes de que llegue a cero. Al agotarse el tiempo, el servidor aplica RN-13 y actualiza el turno sin que los demás jugadores puedan prolongarlo manualmente.

### HU-013: Ver mis cartas. ([ISSUE#80](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/80))

Como jugador quiero un panel visible con mis cartas en todo momento para poder saber de qué pistas dispongo.

![Mockup](images/imagen_HU13.jpeg)

En la pantalla principal habrá un apartado donde aparecerán todas mis cartas, tanto las que recibí al comenzar la partida como las que consiga después. Se incluirán las cartas de sospechosos, armas, habitaciones y cartas bonus. Al entrar en la partida, la aplicación solicitará al servidor las cartas que me pertenecen. Cada jugador solo podrá ver sus propias cartas, evitando que los demás descubran la información de su mano. Además, las cartas cambiarán de aspecto según la situación. Por ejemplo, se destacarán las cartas que pueda utilizar y se oscurecerán las que no

Interacción con los controles: el panel de cartas muestra al jugador autenticado su propia mano y el estado de disponibilidad de cada carta; no ofrece acciones para que otros jugadores consulten esas cartas. La consulta no modifica la mano. Para activar una carta especial, su propietario la selecciona y sigue las acciones de la HU-011; las cartas de pista ordinarias se consultan como información privada.

### HU-014: Consultar mi libreta de investigación. ([ISSUE#81](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/81))
Como Jugador quiero disponer de un apartado con la tabla de sospechosos, armas y salas para poder revisar el estado global de mis deducciones.

![Mockup](images/imagen_HU14.jpeg)

En la pantalla de juego habrá un botón que permitirá abrir la libreta cuando la necesite, sin tener que salir del tablero. Esta estará organizada en tres apartados: sospechosos, armas y habitaciones, igual que en el juego de mesa. La libreta guardará las anotaciones que haya hecho durante la partida. Cada jugador tendrá su propia libreta, por lo que sus anotaciones serán privadas y no podrán ser vistas por los demás. 

Interacción con los controles: el jugador pulsa el icono de la libreta para abrirla sobre el tablero y vuelve a pulsarlo para cerrarla y regresar a la partida. Las secciones de sospechosos, armas y habitaciones permiten consultar las categorías; abrirlas no cambia las anotaciones. Cada jugador solo accede a su propia libreta.

### HU-015: Marcar mis anotaciones en la libreta. ([ISSUE#82](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/82))
Como jugador quiero interactuar con mi libreta para poder tachar a los sospechosos que creo que son inocentes.

![Mockup](images/imagen_HU15.jpeg)

Cuando abra la libreta, podré hacer clic en las casillas de los sospechosos, las armas y las habitaciones para cambiar sus marcas. 
Por ejemplo, podré poner una «X» para descartar una opción, un «?» si todavía tengo dudas o dejar la casilla en blanco si prefiero no marcarla. Cada vez que cambie una casilla, la aplicación guardará la modificación en el servidor. De esta manera, mis anotaciones seguirán ahí aunque cierre el navegador o tenga que abandonar la partida temporalmente.

Interacción con los controles: el jugador pulsa una casilla junto a un sospechoso, arma o habitación y selecciona «X» para descartarlo, «?» para señalar una duda o el estado vacío para quitar la marca. El cambio afecta únicamente a su libreta y se guarda automáticamente; ninguna otra persona puede modificar sus anotaciones.

### HU-016: Formular una sugerencia al entrar en una habitación. ([ISSUE#83](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/83))

Como Jugador quiero seleccionar un personaje y un arma al llegar a una sala para poder formular una hipótesis e interrogar al resto

![Mockup](images/imagen_HU16.jpeg)

Cuando mi personaje llegue a una habitación, aparecerá automáticamente una ventana para formular una sugerencia. La habitación en la que me encuentre ya estará seleccionada y no podré cambiarla, ya que solo puedo hacer sugerencias relacionadas con la sala en la que estoy (RN-05). Después, elegiré el sospechoso y el arma que quiera incluir en mi teoría. Cuando pulse el botón «Sugerir», el servidor comprobará que todo sea correcto. Si la sugerencia es válida, el personaje y el arma elegidos se trasladarán a esa habitación (RN-06). A continuación, comenzará la fase de refutación, en la que los demás jugadores podrán intentar demostrar que mi teoría no es correcta, siguiendo el orden establecido por las reglas del juego (RN-07). 

Interacción con los controles: el jugador activo que acaba de entrar en la habitación selecciona una tarjeta de sospechoso y otra de arma; la habitación actual aparece fijada y no se puede sustituir. Las flechas junto a las listas muestran más opciones cuando no caben todas en pantalla. «Sugerir» envía la combinación elegida e inicia la refutación; solo se habilita con las dos selecciones necesarias.

### HU-017: Refutar la sugerencia de otro jugador. ([ISSUE#84](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/84))

Como Jugador quiero poder seleccionar una de mis cartas con la sugerencia de un rival para poder refutar su teoría en secreto.

![Mockup](images/imagen_HU17.jpeg)

Cuando llegue mi turno de refutar una sugerencia, aparecerá un aviso indicando qué sospechoso, arma y habitación ha elegido el otro jugador. La aplicación revisará mis cartas y destacarán aquellas que coincidan con alguno de los elementos de la sugerencia. Las que no pueda utilizar para refutarla aparecerán oscurecidas. Si tengo varias cartas que sirven para refutar la teoría, podré elegir cuál quiero mostrar, aunque solo podré seleccionar una. Después, pulsaré el botón «Mostrar carta» para enviar mi respuesta. La carta elegida solo podrá verla el jugador que hizo la sugerencia. Los demás recibirán un mensaje indicando que he refutado la teoría, pero no sabrán qué carta he mostrado. Así, se mantiene el secreto de las cartas y se cumple la regla de que solo se puede mostrar una por refutación (RN-08).

Interacción con los controles: el jugador al que le corresponde responder selecciona una de sus cartas resaltadas que coincida con la sugerencia; las cartas no válidas están deshabilitadas. «Mostrar carta» envía únicamente la carta seleccionada al autor de la sugerencia y cierra su respuesta. Los demás jugadores no pueden elegir por él ni ver la carta revelada.

### HU-018: Preparar el sobre y repartir las cartas. ([ISSUE#86](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/86))

Como Jugador, quiero que al empezar la partida el sistema guarde en el sobre una carta de sospechoso, una de arma y una de habitación, para que la solución quede oculta hasta la acusación y el resto de cartas se reparta entre los jugadores.

![Mockup](images/imagen_HU18.jpeg)

En el momento en que el anfitrión pulsa el botón de "Iniciar Partida" desde el Lobby, el backend ejecuta de forma automática y aislada el algoritmo de preparación del juego. El servidor selecciona aleatoriamente una carta de cada categoría (Sospechoso, Arma y Habitación) y las asocia a una estructura de datos de acceso restringido que representa el "Sobre Confidencial", garantizando que ningún cliente del frontend pueda interceptar la solución de la partida. A continuación, el sistema agrupa y baraja virtualmente todas las cartas de pista sobrantes, asignándolas de manera equitativa a las entidades de cada participante. Si la sesión está configurada para 2 jugadores, el servidor aplicará la variante específica de la edición 2012 (RN-04), separando previamente 4 cartas neutrales que quedarán vinculadas a una zona pública del tablero. Una vez finalizado el reparto en la base de datos, el backend notifica a todos los clientes vía WebSockets para forzar la transición a la vista del tablero, donde el componente de React cargará instantáneamente las cartas asignadas en el panel privado de cada usuario.

Interacción con los controles: el anfitrión inicia este proceso desde el lobby con «Iniciar partida» (HU-004); no hay un botón de reparto para los jugadores. El servidor prepara el sobre y distribuye las cartas automáticamente, y cada participante ve únicamente su propia mano. La pantalla de confirmación del reparto es informativa y no permite consultar las tres cartas confidenciales.

### HU-019: Consultar una carta neutral en una partida de dos jugadores ([ISSUE#87](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/87))


Como jugador en una partida de dos, quiero consultar en secreto una carta neutral cuando mi rival no puede refutar, para seguir obteniendo pistas.

![Mockup](images/imagen_HU19.jpeg)

En las partidas de dos jugadores, el sistema aplica la variante especial de las reglas del Cluedo de 2012 (RN-04), dejando cuatro cartas neutrales boca abajo en el tablero durante la preparación de la partida. Cuando un jugador formula una sugerencia y el otro participante no dispone de ninguna carta para refutarla, la aplicación le permitirá consultar una de estas cartas neutrales. Para ello, se mostrará una interfaz en la que podrá seleccionar una de las cartas disponibles y visualizar su contenido de forma privada. El otro jugador no podrá conocer qué carta se ha consultado, manteniendo así el secreto de la información. Una vez consultada, la carta quedará marcada como utilizada para evitar que vuelva a ser revelada por el mismo procedimiento.

Interacción con los controles: cuando el rival no puede refutar, el jugador al que le corresponde consultar selecciona una carta neutral todavía disponible; al hacerlo, ve su contenido en privado y la carta queda marcada como usada. «Cerrar» cierra la consulta y vuelve a la partida. El rival no puede elegir la carta ni ver el contenido consultado.

### HU-020: Formular la acusación final en la casilla central. ([ISSUE#88](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/88))

Como Jugador quiero seleccionar el trío definitivo de culpable, arma y lugar para poder intentar ganar la partida definitivamente.

![Mockup](images/imagen_HU20.jpeg)

Cuando el jugador considere que ha reunido suficientes pistas, podrá dirigirse a la casilla central del tablero para formular su acusación final. La aplicación mostrará una ventana en la que deberá seleccionar un sospechoso, un arma y una habitación entre las opciones disponibles. Antes de enviar la acusación, el sistema solicitará una confirmación para evitar que se realice por error. Una vez confirmada, el frontend enviará la combinación elegida al backend, que la comparará con las tres cartas guardadas en el sobre confidencial. Si la combinación es correcta, se iniciará el proceso de finalización de la partida y el jugador será declarado ganador. En caso contrario, el sistema lo eliminará de la posibilidad de seguir realizando movimientos y sugerencias, aunque conservará sus cartas para poder continuar refutando las teorías de los demás participantes.

Interacción con los controles: el jugador que llega a la casilla central selecciona una tarjeta de cada columna: sospechoso, arma y habitación. «Confirmar acusación» abre la comprobación final; en el diálogo, «Cancelar» cierra la confirmación sin enviar nada y «Confirmar» envía la combinación, que ya no se podrá cambiar. Solo el jugador que formula la acusación puede confirmar; el servidor informa del resultado y aplica las consecuencias de una respuesta incorrecta.

### HU-021: Detección del fin de partida y anuncio del ganador. ([ISSUE#186](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/186))

Como Jugador quiero que el sistema detenga el juego al validarse una acusación para poder ver el anuncio oficial del ganador.

![Mockup](images/imagen_HU21.jpeg)

Cuando un jugador realice una acusación final y el servidor compruebe que coincide con las cartas del sobre confidencial, la partida finalizará automáticamente. El backend actualizará el estado de la sesión, registrando que ha terminado y guardando al jugador que ha conseguido resolver el misterio como ganador. A continuación, se notificará a todos los participantes para que sus pantallas se actualicen y dejen de permitir acciones propias de una partida en curso, como lanzar los dados, mover las fichas o formular sugerencias. La interfaz mostrará una pantalla de final de partida en la que aparecerá el nombre y el personaje del ganador, junto con un mensaje anunciando la resolución del misterio. De esta manera, todos los jugadores podrán conocer el resultado sin necesidad de actualizar manualmente la página.

Interacción con los controles: la pantalla de victoria no permite modificar la acusación ni realizar acciones de juego; el servidor muestra el resultado a todos los participantes. Cada jugador puede pulsar «Volver al menú» para salir de la partida finalizada y regresar al menú principal; el botón no cambia el resultado ni reinicia la partida.

### HU-022: Visualizar el listado de partidas en curso. ([ISSUE#187](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/187))

Como Administrador quiero ver un listado global de las partidas activas para poder supervisar qué salas se están jugando y sus participantes.

![Mockup](images/imagen_HU22.jpeg)

Al acceder al apartado de administración, el usuario con rol de Administrador dispondrá de una sección en la que podrá consultar todas las partidas que se encuentren actualmente en curso. La aplicación mostrará un listado con la información principal de cada sesión, incluyendo el nombre de la sala, el número de participantes, el límite de jugadores y los usuarios que están participando. El sistema obtendrá estos datos del backend y los presentará de forma organizada para facilitar su consulta. Además, el listado permitirá identificar rápidamente qué partidas continúan activas y cuáles han dejado de estar disponibles al finalizar. El acceso a esta funcionalidad estará restringido a los administradores, evitando que los jugadores normales puedan consultar el listado global de sesiones desde este apartado.

Interacción con los controles: solo el administrador accede a «Administración» y consulta la pestaña «Partidas en curso»; las filas muestran sala, participantes, límite, jugadores y estado, y no son botones para alterar una partida. «Inicio» vuelve al inicio, «Cerrar sesión» finaliza la sesión administrativa y «Administración» mantiene abierta esta sección. Los jugadores sin rol de administrador no pueden abrirla.

### HU-023: Visualizar el listado de partidas jugadas por el usuario actual ([ISSUE#188](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/188))
Como Jugador quiero acceder a mi historial para poder revisar las partidas que he creado y jugado anteriormente.

![Mockup](images/imagen_HU23.jpeg)

Desde el menú principal, el jugador podrá acceder a un apartado de historial en el que aparecerán las partidas en las que haya participado con su cuenta. La aplicación solicitará al backend las sesiones asociadas al usuario autenticado y mostrará un listado con información relevante, como el nombre de la sala, la fecha de la partida, los participantes y el resultado obtenido. De esta manera, el usuario podrá consultar tanto las partidas que ha ganado como aquellas en las que no ha conseguido resolver el misterio. El sistema garantizará que cada jugador solo pueda acceder a su propio historial, evitando que pueda consultar los registros privados de otros usuarios. Si todavía no ha participado en ninguna partida, se mostrará un mensaje indicando que no existen partidas anteriores.

Interacción con los controles: el jugador autenticado abre «Historial» para ver sus propias partidas. Las flechas de paginación anterior y siguiente cambian de página y se deshabilitan cuando no existe otra página; «Ganada» y «Perdida» son indicadores del resultado, no acciones. «Inicio», «Administración» y «Cerrar sesión» realizan la navegación correspondiente según los permisos de la cuenta.

### Módulo 2 - Gestión de Usuarios y Administración
### HU-024: Registro de un nuevo usuario en el sistema (Sign-up) ([ISSUE#189](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/189))
Como Jugador quiero rellenar un formulario con mis datos para poder crear una cuenta nueva y acceder a la plataforma.

![Mockup](images/imagen_HU24.jpeg)

Desde la pantalla inicial, cualquier visitante podrá acceder a la opción de registro para crear una cuenta en la aplicación. Al seleccionarla, se mostrará un formulario en el que deberá introducir los datos necesarios para darse de alta, como el nombre de usuario, el correo electrónico y una contraseña, además de su confirmación. Cuando pulse el botón de registro, el frontend enviará la información al backend para comprobar que los campos obligatorios estén completos, que los datos tengan un formato válido y que el nombre de usuario y el correo electrónico no estén registrados previamente. Si alguna de estas comprobaciones falla, la aplicación mostrará un mensaje indicando el error para que el usuario pueda corregirlo. Si la validación es satisfactoria, el sistema almacenará la nueva cuenta en la base de datos y confirmará que el registro se ha realizado correctamente. Finalmente, el usuario podrá dirigirse a la pantalla de inicio de sesión para acceder a la plataforma con sus nuevas credenciales.

Interacción con los controles: el visitante completa «Nombre de usuario», «Correo electrónico», «Contraseña» y «Confirmar contraseña». Los iconos de ojo permiten mostrar u ocultar cada contraseña para revisar lo escrito. «Registrarse» envía el formulario y muestra errores junto a los campos que deban corregirse; si todo es válido, confirma el alta. «Volver al inicio de sesión» y la opción lateral «Iniciar sesión» abren el formulario de acceso; «Registrarse» en el menú lateral mantiene esta vista.

### HU-025: Inicio de sesión en la aplicación web (Login) ([ISSUE#190](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/190))
Como Jugador quiero introducir mis credenciales para poder autenticarse y entrar al sistema de juego.

![Mockup](images/imagen_HU25.jpeg)

Cuando un usuario acceda a la opción de iniciar sesión desde la pantalla principal, la aplicación mostrará un formulario en el que podrá introducir su nombre de usuario o correo electrónico y su contraseña. Al pulsar el botón de acceso, el frontend enviará las credenciales al backend, que comprobará si corresponden con una cuenta registrada y verificará que sean correctas. Si los datos introducidos no son válidos, el sistema mostrará un mensaje de error y permitirá volver a intentarlo sin abandonar el formulario. Si la autenticación se completa correctamente, el backend establecerá la sesión del usuario y la aplicación lo redirigirá al menú principal. A partir de ese momento, el jugador podrá acceder a las funcionalidades disponibles para su cuenta, como crear partidas, unirse a salas existentes, consultar su perfil o revisar su historial de partidas.

Interacción con los controles: el usuario introduce su nombre de usuario o correo y su contraseña; el icono de ojo muestra u oculta la contraseña durante la escritura. «Iniciar sesión» envía las credenciales y, si son correctas, abre el menú principal; si no, conserva el formulario y muestra un error. «¿No tienes cuenta? Regístrate» y la opción lateral «Registrarse» abren el alta (HU-024), mientras que «Iniciar sesión» mantiene esta vista.

### HU-026: Cierre de sesión seguro (Logout) ([ISSUE#191](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/191))
Como Jugador quiero pulsar un botón de salida para poder cerrar mi sesión de forma segura.

![Mockup](images/imagen_HU26.png)

Una vez que el usuario haya iniciado sesión, la aplicación mostrará una opción para cerrar su sesión, normalmente accesible desde el menú principal o desde su perfil personal. Al pulsar el botón de «Cerrar sesión», el frontend enviará una petición al backend para finalizar la sesión activa del usuario. El servidor invalidará la autenticación correspondiente, evitando que otras personas puedan seguir accediendo a la cuenta utilizando la sesión anterior. Una vez completado el proceso, la aplicación eliminará la información de autenticación almacenada en el cliente y redirigirá automáticamente al usuario a la pantalla inicial. Desde ese momento, para volver a utilizar las funcionalidades privadas de la plataforma, será necesario introducir de nuevo las credenciales de acceso.

Interacción con los controles: el usuario autenticado abre la opción «Cerrar sesión» y la pantalla solicita confirmación. «Cancelar» cierra el aviso y conserva la sesión activa; «Cerrar sesión» confirma la salida, invalida la sesión y vuelve a la pantalla pública. La opción «Perfil» permite abandonar esta confirmación y consultar el perfil sin cerrar la sesión.

### HU-027: Visualización y edición del perfil personal del jugador ([ISSUE#192](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/192))

Como Jugador quiero acceder a mis ajustes para poder modificar mi información personal y avatar.

![Mockup](images/imagen_HU27.png)

Desde el menú principal, el usuario podrá acceder a su perfil personal para consultar la información asociada a su cuenta. En esta pantalla aparecerán sus datos principales, como el nombre de usuario, el correo electrónico y el avatar que utiliza dentro de la plataforma. Además, dispondrá de una opción para editar su información y seleccionar una nueva imagen de perfil. Cuando realice alguna modificación y pulse el botón de guardar, el frontend enviará los cambios al backend, que comprobará que los nuevos datos sean válidos y que no entren en conflicto con los de otros usuarios registrados. Si la validación es correcta, se actualizará la información en la base de datos y los cambios aparecerán reflejados en la interfaz. En caso de producirse algún error, se mostrará un mensaje indicando el problema y se conservarán los datos anteriores.

Interacción con los controles: el propietario de la cuenta puede editar los campos de nombre y correo y pulsar «Cambiar avatar» para seleccionar una imagen. «Guardar cambios» valida y guarda los datos y el avatar; si hay un error, se mantienen los valores anteriores y se informa al usuario. «Cancelar» descarta los cambios no guardados. La opción lateral «Cerrar sesión» inicia el flujo descrito en la HU-026.

### HU-028: Visualización del listado global de usuarios registrados ([ISSUE#193](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/193))

Como Jugador quiero ver un listado paginado para poder buscar y conocer a otros miembros registrados.

![Mockup](images/imagen_HU28.png)

Desde la aplicación, los jugadores podrán acceder a una sección en la que se mostrará un listado de los usuarios registrados en la plataforma. La interfaz presentará la información pública de cada perfil, como su nombre de usuario y avatar, permitiendo identificar a los distintos miembros de la comunidad. Para facilitar la consulta, el listado estará organizado en páginas, evitando tener que cargar todos los usuarios simultáneamente. Además, se incluirá una opción de búsqueda que permitirá localizar a otros jugadores introduciendo su nombre de usuario. El frontend solicitará al backend los resultados correspondientes y actualizará el listado según los criterios introducidos. De esta manera, los usuarios podrán encontrar fácilmente a otros miembros de la plataforma y acceder a la información pública de sus perfiles.

Interacción con los controles: el jugador escribe un nombre en el campo de búsqueda y pulsa el botón con la lupa para mostrar coincidencias; las tarjetas presentan los perfiles públicos y permiten abrir el perfil seleccionado, sin exponer datos privados. Los botones de primera página, anterior, siguiente y última página (representados por flechas) cambian de página y se deshabilitan cuando no hay más resultados en esa dirección. «Usuarios» mantiene el listado abierto y «Cerrar sesión» termina la sesión.

### HU-029: Crear perfiles de usuario (Create) ([ISSUE#194](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/194)) 
Como Administrador, quiero poder dar de alta nuevos perfiles de usuario en el sistema, para poder registrar manualmente a los usuarios cuando sea necesario.

![Mockup](images/imagen_HU29.png)

Dentro del apartado de administración, el usuario con permisos de Administrador dispondrá de una opción para crear nuevas cuentas de usuario manualmente. Al acceder a ella, se mostrará un formulario con los campos necesarios para registrar un nuevo perfil, como el nombre de usuario, el correo electrónico y las credenciales correspondientes, además de los datos adicionales que permita gestionar el sistema. Cuando el administrador complete el formulario y pulse el botón de creación, el frontend enviará la información al backend para realizar las comprobaciones necesarias. El servidor verificará que los campos obligatorios estén cumplimentados y que no exista previamente otra cuenta con el mismo nombre de usuario o correo electrónico. Si todos los datos son correctos, se almacenará el nuevo perfil en la base de datos y se mostrará una notificación confirmando que el usuario se ha creado correctamente. En caso contrario, se informará al administrador de los errores detectados para que pueda corregirlos.

Interacción con los controles: solo el administrador puede completar el nombre, correo y contraseña inicial y elegir el rol en «Rol / Autoridad». «Asignar avatar» abre la selección de imagen para el nuevo perfil. «Crear usuario» valida y guarda la cuenta; si hay duplicados o campos inválidos, conserva el formulario y muestra qué debe corregirse. «Cancelar» abandona el alta sin guardar. Las opciones laterales «Inicio», «Administración» y «Cerrar sesión» llevan a sus respectivas secciones.

### HU-030: Consultar perfiles de usuario (Read) ([ISSUE#195](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/195))
Como Administrador, quiero poder ver el listado completo y acceder a los detalles de cualquier usuario de la base de datos, para poder revisar su información e identificar posibles perfiles problemáticos.

![Mockup](images/imagen_HU30.png)

Al acceder a la gestión de usuarios, el administrador dispondrá de un listado general con los perfiles registrados en la plataforma. La interfaz mostrará los datos principales de cada cuenta, como el nombre de usuario, el correo electrónico y su estado dentro del sistema. Para facilitar la consulta, se podrán utilizar las opciones de búsqueda y navegación disponibles en el listado. Cuando el administrador seleccione un usuario concreto, la aplicación mostrará una pantalla de detalle con toda la información del perfil que pueda consultar desde este apartado. El frontend solicitará estos datos al backend, que comprobará que el usuario autenticado dispone de permisos de administración antes de facilitar la información. De esta manera, se centraliza la consulta de las cuentas registradas y se permite al administrador supervisar los perfiles de la plataforma desde un único lugar.

Interacción con los controles: el administrador selecciona una fila o perfil del listado para abrir su detalle. «Volver al listado» regresa a la relación de usuarios; «Editar usuario» abre el formulario de la HU-031 y «Eliminar cuenta» inicia el flujo de confirmación de la HU-032. Ninguno de estos controles aparece habilitado para jugadores sin rol de administrador. «Inicio» y «Cerrar sesión» permiten volver al inicio y terminar la sesión administrativa.

### HU-031: Actualizar perfiles de usuario (Update) ([ISSUE#196](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/196))
Como Administrador, quiero poder editar y modificar la información de los perfiles de usuario existentes, para poder corregir datos erróneos, gestionar permisos o cambiar su estado (ej. suspender o bloquear temporalmente a un usuario problemático).

![Mockup](images/imagen_HU31.jpeg)

Desde el apartado de gestión de usuarios, el administrador podrá seleccionar cualquier perfil registrado y acceder a una opción para modificar sus datos. La aplicación mostrará un formulario con la información actual del usuario, permitiendo editar los campos que estén habilitados para su modificación, como el nombre de usuario, el correo electrónico, los permisos o el estado de la cuenta. Una vez realizados los cambios, el administrador deberá pulsar el botón de guardar para que el frontend envíe la información actualizada al backend. El servidor comprobará que los nuevos datos sean válidos y que el usuario que realiza la operación tenga los permisos necesarios. Si las comprobaciones se superan correctamente, se actualizará el perfil en la base de datos y se notificará al administrador de que los cambios se han guardado. Si se produce algún error, se mostrará el motivo y se mantendrá la información anterior del usuario.

Interacción con los controles: el administrador edita el nombre y el correo y usa los desplegables «Permisos» y «Estado de la cuenta» para seleccionar el rol y el estado que correspondan. «Guardar cambios» valida y almacena la nueva configuración; un error mantiene los datos anteriores. «Suspender cuenta» inicia la suspensión del perfil seleccionado y el sistema informa del resultado. «Volver al listado» abandona el formulario y regresa a la lista de usuarios; solo los administradores pueden usar estas acciones.

### HU-032: Eliminar perfiles de usuario (Delete) ([ISSUE#197](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/197))
Como Administrador, quiero poder borrar perfiles de la base de datos de usuarios, para eliminar de forma definitiva del sistema a los usuarios que sean problemáticos o incumplan las normativas.

![Mockup](images/imagen_HU32.jpeg)

Dentro del apartado de administración, el usuario con rol de Administrador podrá seleccionar un perfil y utilizar la opción de eliminar cuenta. Para evitar que se produzcan borrados accidentales, al pulsar esta opción se mostrará una ventana de confirmación con la información básica del usuario que se desea eliminar. Si el administrador confirma la operación, el frontend enviará una petición al backend para ejecutar el borrado. El servidor comprobará que la operación esté autorizada y gestionará las posibles relaciones del usuario con otros elementos de la aplicación, evitando que se generen referencias inconsistentes en la base de datos. Una vez completada la operación, el perfil dejará de aparecer en el listado de usuarios y la interfaz mostrará una notificación indicando que la eliminación se ha realizado correctamente. Si se produce algún problema durante el proceso, se informará al administrador y no se mostrará el borrado como completado.

Interacción con los controles: el administrador pulsa «Eliminar cuenta» en el detalle del perfil y revisa el nombre del usuario en el diálogo. «Cancelar» o el icono «X» cierran el diálogo sin borrar la cuenta; «Eliminar» confirma la operación y solo entonces el servidor intenta eliminarla. Tras el resultado, el sistema muestra una notificación y actualiza el listado. Los jugadores no administradores no ven ni pueden ejecutar esta acción.

### Módulo 3 - Social
### HU-033: Enviar una invitación de amistad a otro usuario ([ISSUE#198](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/198))
Como Jugador quiero buscar a un usuario y pulsar "Añadir amigo" para poder conectarme con él.

![Mockup](images/imagen_HU33.png)

Desde el apartado social de la aplicación, el jugador podrá buscar a otros usuarios registrados para enviarles una invitación de amistad. Para ello, dispondrá de un buscador en el que podrá introducir el nombre de usuario de la persona a la que desea encontrar. Una vez localice el perfil correspondiente, la aplicación mostrará su información pública y un botón de «Añadir amigo» para enviar la solicitud. Al pulsarlo, el frontend enviará una petición al backend, que comprobará que el destinatario existe, que no se trata del propio usuario y que no existe ya una relación de amistad o una invitación pendiente entre ambos. Si todas las comprobaciones son correctas, el sistema registrará la invitación y notificará que ha sido enviada correctamente. El usuario que la recibe podrá consultar la solicitud desde su apartado de invitaciones, mientras que el emisor podrá identificar que su petición se encuentra pendiente de respuesta.

Interacción con los controles: el jugador autenticado escribe el nombre del usuario buscado y pulsa el botón de la lupa para ejecutar la búsqueda. En la tarjeta del resultado consulta el nombre, el avatar y el estado de conexión; «Añadir amigo» envía la solicitud al usuario mostrado, no a otros perfiles. Si el perfil no existe, es el propio usuario, ya es amigo o tiene una invitación pendiente, la aplicación informa del estado y no duplica la solicitud. Las opciones laterales «Social», «Logros», «Ajustes» y «Cerrar sesión» llevan a esas secciones o finalizan la sesión.

### HU-034: Gestión del listado de amistades ([ISSUE#241](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/241))
Como Jugador registrado, quiero gestionar las solicitudes recibidas y mi lista de amistades para decidir con quién mantengo una relación social dentro de la plataforma.

![Mockup](images/imagen_HU34.png)

En el apartado social, el jugador autenticado consultará por separado las solicitudes pendientes y las amistades aceptadas. Cada solicitud recibida mostrará el nombre y la información pública de quien la envió. El destinatario es el único usuario que puede pulsar «Aceptar» o «Rechazar»: al aceptar, ambos perfiles pasarán a figurar como amigos; al rechazar, no se creará la relación. En la lista de amistades, el jugador podrá pulsar «Eliminar amigo» junto al contacto elegido. Antes de eliminarlo, la interfaz pedirá confirmación. El backend comprobará que la solicitud o amistad pertenece al usuario autenticado y actualizará la relación; la vista mostrará el resultado. Si no hay elementos, se indicará que la lista está vacía.

Interacción con los controles: el jugador autenticado cambia entre las pestañas «Solicitudes pendientes» y «Mis amigos» para consultar cada lista. Solo el destinatario de una solicitud puede pulsar «Aceptar» para crear la amistad o «Rechazar» para descartarla. En «Mis amigos», el jugador pulsa «Eliminar amigo» junto al contacto que quiere retirar y confirma la acción en el diálogo; cancelar o cerrar el diálogo conserva la amistad. Los indicadores de conexión solo informan del estado y no son botones.

| Acción en el panel social | Quién puede realizarla | Resultado esperado |
|---|---|---|
| Consultar mis amistades | El jugador autenticado | El listado muestra sus amistades aceptadas. Si está vacío, se indica que todavía no tiene amigos. |
| Aceptar una solicitud pendiente | Quien recibió la solicitud | La solicitud sale del buzón y cada jugador aparece en la lista de amigos del otro. |
| Rechazar una solicitud pendiente | Quien recibió la solicitud | La solicitud desaparece del buzón y deja de figurar como pendiente para quien la envió. Ambos pueden volver a invitarse. |
| Eliminar una amistad | Cualquiera de los dos amigos | La amistad desaparece de ambas listas. Para volver a ser amigos, uno debe enviar una nueva solicitud y el otro aceptarla. |

### HU-035: Notificación de amigos en línea en el inicio ([ISSUE#242](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/242))
Como Jugador registrado, quiero ver un indicador de presencia en el menú para saber qué amigos están conectados en ese momento.

![Mockup](images/imagen_HU35.png)

Al abrir el menú principal, el jugador autenticado verá un indicador o acceso al resumen de presencia de sus amistades. El sistema consultará el estado de conexión de los amigos aceptados y mostrará quién está en línea, sin exponer la presencia a usuarios ajenos a esa lista. El jugador puede pulsar el indicador o «Ver amigos» para abrir el listado; esta acción solo consulta información y no modifica relaciones. La presencia se actualizará cuando cambie la conexión o al volver a cargar la vista. Si ninguno está conectado, se mostrará ese estado. El sistema no presentará como disponible a quien haya cerrado sesión o cuya conexión ya no siga activa.

Interacción con los controles: el jugador registrado pulsa el indicador «Amigos en línea» o «Ver amigos» para abrir el panel con la lista de amistades aceptadas y su estado de conexión. «Cerrar» oculta el panel y devuelve al menú principal; no cambia ninguna amistad ni envía invitaciones. Solo se muestra la presencia de amigos del jugador autenticado.

**Cuándo aparece un amigo en línea**

Una sesión autenticada comunica su presencia al abrir la aplicación y la renueva cada 30 segundos mientras la aplicación sigue abierta, también en el lobby o en una partida. Un jugador figura en línea mientras al menos una de sus sesiones haya comunicado su presencia al servidor hace menos de 90 segundos.

| Situación | Resultado esperado al consultar «Amigos en línea» |
|---|---|
| Un amigo mantiene la aplicación abierta | Cuenta como conectado aunque esté en otra pantalla o no pulse ningún botón. |
| El servidor recibe el cierre de sesión | Esa sesión deja de contar de inmediato. Si era la última activa, el amigo aparece desconectado en la siguiente consulta. |
| Un amigo cierra el navegador o pierde la conexión | Al cumplirse 90 segundos desde su última señal, aparece desconectado si ninguna otra sesión suya sigue activa. |
| Hay solicitudes pendientes o usuarios sin relación | Solo se cuentan y se muestran amistades aceptadas. Si ninguna está en línea, el indicador muestra cero. |

### HU-036: Invitaciones directas a amigos para unirse a partidas ([ISSUE#243](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/243))
Como Jugador anfitrión, quiero invitar directamente a un amigo desde el lobby para facilitar que se una a mi partida.

![Mockup](images/imagen_HU36.png)

En una sala de espera que aún no ha comenzado, el anfitrión podrá abrir «Invitar amigos». La aplicación mostrará sus amistades y permitirá seleccionar un contacto. Solo el anfitrión puede pulsar «Enviar invitación». El sistema comprobará que la partida siga en espera, que tenga plazas libres y que el destinatario sea amigo del anfitrión. Si se cumplen estas condiciones, enviará la invitación con la información necesaria para acceder y confirmará su envío. El invitado podrá consultar la invitación y decidir si se une; recibirla no lo añade automáticamente. Si la sala se llena, comienza o deja de estar disponible antes de la aceptación, se informará al invitado y no se permitirá el acceso a esa partida.

Interacción con los controles: solo el anfitrión pulsa «Invitar amigos» en el lobby para abrir la ventana de selección. Selecciona un amigo de la lista y pulsa «Enviar invitación» para que el sistema compruebe que la sala sigue abierta y tiene espacio; el botón «X» cierra la ventana sin enviar nada. Si la invitación se envía, el amigo la recibe y decide desde sus invitaciones si se une; el anfitrión no puede añadirlo automáticamente. Los demás participantes no pueden enviar invitaciones en nombre del anfitrión.

### Módulo 4 - Estadísticas y Logros

### HU-037: Consultar el catálogo de logros disponibles ([ISSUE#244](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/244))
Como Jugador registrado, quiero consultar el catálogo de logros para conocer qué objetivos puedo alcanzar y qué requisitos tiene cada uno.

![Mockup](images/imagen_HU37.png)

Desde el apartado de logros, el jugador podrá ver los retos configurados. Cada elemento mostrará el nombre, la descripción, el criterio evaluado y el umbral necesario, por ejemplo, el número de partidas jugadas o ganadas. Si se conserva el progreso personal, también se indicará el avance y si el logro ya está obtenido. El jugador puede pulsar «Ver logros» o seleccionar una tarjeta para consultar su detalle; estas acciones no alteran el progreso. El catálogo se obtendrá del servidor para reflejar los requisitos vigentes. Si aún no hay logros, se mostrará un mensaje informativo.

Interacción con los controles: el jugador registrado pulsa «Logros» o «Ver logros» para abrir el catálogo y selecciona una tarjeta para consultar sus requisitos y, si está disponible, su progreso. Estas acciones son de lectura: no solicitan ni conceden un logro. Si el catálogo está vacío, el jugador solo recibe el mensaje informativo y no dispone de controles de administración.

### HU-038: Evaluación y desbloqueo de logros de participación ([ISSUE#245](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/245))
Como Jugador registrado, quiero que el sistema evalúe cuántas partidas he jugado para recibir automáticamente los logros de participación que alcance.

![Mockup](images/imagen_HU38.png)

Cuando termina una partida, el sistema registra la participación de cada jugador y compara su total actualizado con los umbrales de los logros basados en partidas jugadas. La evaluación se realiza automáticamente en el servidor: el jugador no necesita pulsar un botón para solicitarla ni para desbloquear el logro. Si alcanza uno o varios requisitos, el sistema guardará los logros obtenidos y lo notificará al terminar la partida o en la siguiente consulta del apartado de logros. Cada partida se contabilizará una sola vez por participante, aunque se recargue la pantalla o se vuelva a consultar el resultado. Si no se alcanza un umbral, el progreso se conserva sin notificación de desbloqueo.

Interacción con los controles: no hay un botón para evaluar o desbloquear estos logros. Al finalizar una partida, el servidor calcula el progreso de cada participante y registra los logros alcanzados; el jugador puede consultar el resultado desde «Logros», pero esa consulta no vuelve a contabilizar la partida ni modifica el progreso.

### HU-039: Evaluación y desbloqueo de logros de victoria ([ISSUE#246](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/246))
Como Jugador registrado, quiero que el sistema evalúe mis victorias al finalizar una partida para obtener automáticamente los logros asociados.

![Mockup](images/imagen_HU39.png)

Cuando el servidor valida una acusación correcta y registra al ganador, actualizará su contador de victorias y lo comparará con los umbrales de los logros configurados. El proceso es automático: el jugador no puede concederse el logro pulsando un botón. Solo el ganador obtiene progreso de victoria por esa partida. Si alcanza un requisito, el logro quedará guardado en su perfil y se comunicará en la pantalla de resultado o en el apartado de logros. El sistema evitará contar dos veces una misma victoria si se vuelve a procesar el evento de fin de partida.

Interacción con los controles: el desbloqueo se realiza automáticamente cuando el servidor confirma al ganador; no existe un botón para solicitar o conceder el logro. Solo el ganador recibe progreso de victoria por esa partida. El jugador puede abrir «Logros» para consultar el resultado, sin que esa acción vuelva a sumar la victoria.

### HU-040: Crear nuevos logros (Create) ([ISSUE#247](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/247))
Como Administrador, quiero crear logros indicando qué métrica evalúan y el umbral requerido para añadir nuevos retos al juego.

![Mockup](images/imagen_HU40.png)

En el panel de administración, el administrador podrá pulsar «Crear logro» para abrir un formulario. Indicará el nombre, la descripción, el tipo de progreso que se medirá (por ejemplo, partidas jugadas o victorias) y el valor necesario para desbloquearlo. Solo el administrador puede enviar este formulario; los jugadores pueden consultar los logros, pero no crearlos. Al pulsar «Guardar», el servidor validará los campos obligatorios, que el umbral sea positivo y que la métrica esté admitida. Si los datos son válidos, el logro quedará almacenado y disponible en el catálogo. En caso de error, se indicará qué debe corregirse. «Cancelar» cierra el formulario sin guardar.

Interacción con los controles: solo el administrador pulsa «Crear logro» para abrir el formulario y completar el nombre, la descripción, la métrica y el umbral. «Guardar» valida y registra el logro si los datos son correctos; si hay errores, el formulario los señala para que el administrador los corrija. «Cancelar» cierra el formulario sin guardar. Los jugadores pueden consultar el catálogo, pero no ven ni ejecutan estas acciones.

### HU-041: Consultar el listado de logros configurados (Read) ([ISSUE#248](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/248))
Como Administrador, quiero consultar los logros configurados para revisar qué objetivos están disponibles en la plataforma.

![Mockup](images/imagen_HU41.png)

Al entrar en la gestión de logros, el administrador verá un listado con nombre, descripción, métrica, umbral y estado, si este se gestiona. Podrá pulsar «Ver detalle» en un logro y utilizar las opciones de búsqueda o paginación disponibles. Son acciones de consulta y no modifican los datos. El backend comprobará el rol de administrador antes de mostrar esta gestión; los jugadores sin ese rol no podrán acceder a las acciones administrativas. Si el catálogo está vacío, se informará de ello y la opción de creación solo aparecerá para el administrador.

Interacción con los controles: el administrador utiliza la búsqueda y la paginación para localizar logros y pulsa «Ver detalle» para consultar uno concreto; estas acciones no modifican su configuración. Si no hay logros, se muestra el aviso de catálogo vacío y el administrador puede acceder a la opción de creación. Los jugadores sin rol administrativo no pueden acceder a esta pantalla.

### HU-042: Editar un logro (Update) ([ISSUE#249](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/249))
Como Administrador, quiero modificar la configuración de un logro existente para ajustar sus requisitos cuando sea necesario.

![Mockup](images/imagen_HU42.png)

Desde el listado, el administrador podrá seleccionar un logro y pulsar «Editar». El formulario mostrará los valores actuales y permitirá cambiar el umbral numérico y los demás campos que están habilitados. Al pulsar «Guardar cambios», el servidor comprobará que el logro existe, que el usuario tiene rol de administrador y que el nuevo valor es válido. Si acepta la modificación, esta aparecerá en el catálogo y se aplicará en las evaluaciones posteriores. Cambiar el umbral no concederá ni retirará logros ya obtenidos sin una regla explícita de recálculo. Si hay un error, se conservará el valor anterior y se informará del motivo. «Cancelar» descarta la edición.

Interacción con los controles: el administrador selecciona un logro y pulsa «Editar» para abrir el formulario con sus valores actuales. Modifica el umbral y los campos habilitados y pulsa «Guardar cambios» para validar y aplicar la configuración; si la validación falla, se conserva la versión anterior. «Cancelar» cierra la edición sin guardar. Estos controles no recalculan por sí mismos los logros ya obtenidos.

### HU-043: Eliminar logros (Delete) ([ISSUE#250](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/250))
Como Administrador, quiero retirar un logro del catálogo para que deje de estar disponible cuando ya no sea pertinente.

![Mockup](images/imagen_HU43.png)

En el listado de administración, el administrador podrá pulsar «Eliminar» junto al logro elegido. Antes de continuar, la aplicación mostrará una confirmación con el nombre del logro. Solo el administrador puede confirmar con «Eliminar logro»; «Cancelar» cierra el diálogo y conserva el registro. Tras la confirmación, el backend comprobará los permisos y que el logro siga existiendo, y lo retirará conforme a la política de conservación de datos del sistema. La interfaz actualizará el listado y mostrará el resultado. Si no puede completarse la operación, por ejemplo porque el registro ya no existe o hay datos de progreso que deban conservarse, se informará del problema y no se indicará que se eliminó.

Interacción con los controles: solo el administrador pulsa «Eliminar» junto al logro que quiere retirar. El diálogo muestra el nombre del logro; «Cancelar» cierra la confirmación y conserva el registro, mientras que «Eliminar logro» confirma la solicitud para que el servidor compruebe permisos y dependencias antes de retirarlo. Si no puede eliminarse, la aplicación informa del motivo y mantiene el elemento en el listado.

## Diagrama conceptual del sistema

El diagrama recoge solo conceptos del juego. No incluye identificadores técnicos, clases de infraestructura, servicios, repositorios ni controladores. Los atributos figuran por su nombre, sin tipo de dato. Las restricciones simples van en notas. Las asociaciones no indican navegabilidad de software.

```mermaid
classDiagram
    User "1" -- "0..*" Player : participa
    User "1" -- "0..*" Game : anfitrion
    Game "1" -- "1..6" Player : reune
    Game "0..1" -- "0..1" Player : ganador

    Game "1" -- "0..1" Board : seJuegaEn
    Board "1" *-- "1..*" Box : contiene
    Box "0..1" -- "0..1" Box : pasadizo
    Player "0..*" -- "0..1" Box : ocupa

    Game "1" -- "0..6" WeaponToken : coloca
    WeaponToken "0..*" -- "0..1" Box : reposa
    Game "1" -- "0..6" CharacterToken : situa
    CharacterToken "0..*" -- "0..1" Box : seEncuentra

    Game "1" -- "0..*" Turn : seDivideEn
    Turn "0..*" -- "1" Player : corresponde
    Turn "1" -- "0..1" Suggestion : formula
    Suggestion "0..*" -- "0..1" Player : responde
    Suggestion "0..*" -- "0..1" Player : consulta
    Suggestion "0..*" -- "0..1" GameCard : muestra
    Turn "1" -- "0..1" NeutralCardConsultation : permite
    Player "1" -- "0..*" NeutralCardConsultation : consultaNeutral
    NeutralCardConsultation "0..*" -- "1" GameCard : examina

    Game "1" -- "0..1" GameDeck : reparte
    GameDeck "1" *-- "0..18" GameCard : agrupa
    GameCard "0..*" -- "0..1" Player : pertenece
    GameCard <|-- RoomCard
    GameCard <|-- WeaponCard
    GameCard <|-- CharacterCard

    Game "1" -- "0..1" BonusDeck : incluye
    BonusDeck "1" *-- "0..*" BonusCard : agrupa
    BonusCard "0..*" -- "0..1" Player : guarda

    Game "1" -- "0..1" Solution : oculta
    Player "1" -- "0..*" NotebookMark : anota

    Game "1" -- "0..*" BonusCardReveal : registra
    Player "1" -- "0..*" BonusCardReveal : solicita
    Player "1" -- "0..*" BonusCardReveal : esConsultado
    BonusCardReveal "0..*" -- "0..1" GameCard : revela

    class User {
        username
        password
        email
        avatar
        accountStatus
        authority
    }

    class Player {
        character
        turnOrder
        initialDiceResult
        initialDiceOne
        initialDiceTwo
        eliminated
        lastSuggestionRoom
    }

    class Game {
        name
        code
        maxPlayers
        turnDurationSeconds
        status
        endedAt
    }

    class Board {
        width
        height
    }

    class Box {
        x
        y
        type
        room
    }

    class WeaponToken {
        weapon
    }

    class CharacterToken {
        character
    }

    class Turn {
        turnNumber
        status
        diceResult
        diceOne
        diceTwo
        hasMoved
        movementBonus
        extraTurn
        startedAt
        expiresAt
    }

    class Suggestion {
        room
        character
        weapon
        status
        finalAccusation
    }

    class GameDeck

    class GameCard {
        <<abstract>>
        hidden
    }

    class RoomCard {
        room
    }

    class WeaponCard {
        weapon
    }

    class CharacterCard {
        character
    }

    class BonusDeck

    class BonusCard {
        effect
        immediate
        used
        deckOrder
    }

    class Solution {
        characterSolution
        weaponSolution
        roomSolution
    }

    class NotebookMark {
        category
        value
        character
        weapon
        room
    }

    class BonusCardReveal

    class NeutralCardConsultation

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

    note for User "username obligatorio y unico. password obligatoria. email obligatorio, unico, con formato de correo, maximo 100 caracteres. avatar opcional. accountStatus obligatorio: ACTIVE, SUSPENDED o BLOCKED; al crear la cuenta es ACTIVE. authority obligatorio: PLAYER o ADMIN"
    note for Game "name obligatorio, longitud 3 a 40, no repetido entre partidas en espera. code obligatorio, unico, 6 caracteres A-Z o 0-9. maxPlayers obligatorio, minimo 2 y maximo 6. turnDurationSeconds obligatorio: 30, 60, 90, 120 o 150; por defecto 60. status obligatorio: WAITING, STARTED o ENDED. endedAt solo cuando status es ENDED. Para iniciar: lo pide el anfitrion; minimo 2 jugadores en modo de dos y minimo 3 en modo clasico"
    note for Player "character obligatorio y unico dentro de la partida. Un mismo usuario no se repite en la misma partida. eliminated obligatorio. turnOrder, si existe, minimo 1"
    note for Board "width y height obligatorios, minimo 1. El tablero de la mansion es 21 por 19. Se crea al iniciar la partida"
    note for Box "x e y obligatorias, minimo 0, unicas en el tablero. type obligatorio: PATH, DOOR, ROOM, BONUS o SECRET_PASSAGE. room solo si la casilla pertenece a una habitacion. En pasillo o puerta solo cabe una ficha; en habitacion caben varias"
    note for WeaponToken "weapon obligatorio y unico en la partida. Al iniciar hay una ficha por cada arma, en su habitacion inicial"
    note for CharacterToken "character obligatorio y unico en la partida. Al iniciar hay una ficha por cada personaje, aunque nadie lo juegue, en su casilla de salida. Sigue al jugador que lo lleva y, al ser sugerido, se traslada a la habitacion de la sugerencia"
    note for Turn "turnNumber obligatorio, minimo 1. status obligatorio: PENDING, ACTIVE, FINISHED o TIMEOUT. startedAt obligatorio. Como mucho una sugerencia por turno"
    note for Suggestion "room, character, weapon, status y finalAccusation obligatorios. status: PENDING, REFUTED o NOT_REFUTED. room es la habitacion en la que esta la ficha"
    note for GameCard "hidden obligatorio. Sin propietario si es carta neutral o sobrante. Al iniciar hay 18 cartas en el mazo: las 3 de la solucion no se reparten. En partidas de 2 se apartan 4 cartas ocultas sin propietario"
    note for RoomCard "room obligatorio. CENTER no es carta de habitacion"
    note for WeaponCard "weapon obligatorio"
    note for CharacterCard "character obligatorio"
    note for BonusDeck "Solo existe si la partida tiene mas de 2 jugadores. No se usa en el modo de dos"
    note for BonusCard "effect, immediate y used obligatorios. effect: EXTRA_DICE_6, EXTRA_TURN, TELEPORT_ANY_ROOM, PEEK_CARD, EXTRA_QUESTION, REVEAL_CARD o SKIP_REFUTATION. Sin jugador si sigue en el mazo o esta descartada"
    note for Solution "characterSolution, weaponSolution y roomSolution obligatorios. Una sola solucion por partida, creada al iniciar y oculta hasta la acusacion"
    note for NotebookMark "category y value obligatorios. category: SUSPECT, WEAPON o ROOM. value: BLANK, X, QUESTION o CONFIRMED. Exactamente uno de character, weapon o room, segun category. Una sola marca por jugador y elemento"
    note for BonusCardReveal "Cada revelacion tiene un jugador que solicita y otro distinto que es consultado. La carta revelada es opcional hasta que se resuelve"
    note for NeutralCardConsultation "Solo en partidas de 2 jugadores. La hace el jugador del turno cuando su sugerencia no ha sido refutada. La carta consultada es neutral: oculta y sin propietario. Como mucho una consulta por jugador y turno, y un jugador no consulta dos veces la misma carta"
```

Un usuario de la plataforma no es, por sí mismo, un jugador de una partida. La participación se modela con `Player`: cada participación pertenece a un usuario y a una partida, y lleva el personaje elegido en esa partida. El mismo usuario puede participar en varias partidas con personajes distintos. Por eso no hace falta una clase intermedia aparte, ni una herencia entre usuario y jugador.

El anfitrión es el usuario que crea la sala. El ganador, si la partida ya ha terminado, es uno de sus jugadores. El tablero, el mazo, el sobre, las fichas de arma y la libreta aparecen al iniciar la partida; durante la espera la sala solo tiene jugadores. Las fichas que hay sobre el tablero son `CharacterToken` (una por cada personaje, lo juegue alguien o no) y `WeaponToken` (una por cada arma). La ficha de un personaje acompaña al jugador que lo lleva, y cualquier ficha de personaje se traslada a la habitación cuando ese personaje es sugerido.

En las partidas de dos jugadores, cuando nadie puede refutar una sugerencia, el jugador del turno puede mirar una de las cartas neutrales apartadas. Cada una de esas consultas queda registrada como `NeutralCardConsultation`, que recuerda quién miró qué carta y en qué turno, para impedir que se repita.

El mismo diagrama, sin las notas de restricciones:

```mermaid
classDiagram
    User "1" -- "0..*" Player : participa
    User "1" -- "0..*" Game : anfitrion
    Game "1" -- "1..6" Player : reune
    Game "0..1" -- "0..1" Player : ganador

    Game "1" -- "0..1" Board : seJuegaEn
    Board "1" *-- "1..*" Box : contiene
    Box "0..1" -- "0..1" Box : pasadizo
    Player "0..*" -- "0..1" Box : ocupa

    Game "1" -- "0..6" WeaponToken : coloca
    WeaponToken "0..*" -- "0..1" Box : reposa
    Game "1" -- "0..6" CharacterToken : situa
    CharacterToken "0..*" -- "0..1" Box : seEncuentra

    Game "1" -- "0..*" Turn : seDivideEn
    Turn "0..*" -- "1" Player : corresponde
    Turn "1" -- "0..1" Suggestion : formula
    Suggestion "0..*" -- "0..1" Player : responde
    Suggestion "0..*" -- "0..1" Player : consulta
    Suggestion "0..*" -- "0..1" GameCard : muestra
    Turn "1" -- "0..1" NeutralCardConsultation : permite
    Player "1" -- "0..*" NeutralCardConsultation : consultaNeutral
    NeutralCardConsultation "0..*" -- "1" GameCard : examina

    Game "1" -- "0..1" GameDeck : reparte
    GameDeck "1" *-- "0..18" GameCard : agrupa
    GameCard "0..*" -- "0..1" Player : pertenece
    GameCard <|-- RoomCard
    GameCard <|-- WeaponCard
    GameCard <|-- CharacterCard

    Game "1" -- "0..1" BonusDeck : incluye
    BonusDeck "1" *-- "0..*" BonusCard : agrupa
    BonusCard "0..*" -- "0..1" Player : guarda

    Game "1" -- "0..1" Solution : oculta
    Player "1" -- "0..*" NotebookMark : anota

    Game "1" -- "0..*" BonusCardReveal : registra
    Player "1" -- "0..*" BonusCardReveal : solicita
    Player "1" -- "0..*" BonusCardReveal : esConsultado
    BonusCardReveal "0..*" -- "0..1" GameCard : revela

    class User {
        username
        password
        email
        avatar
        accountStatus
        authority
    }

    class Player {
        character
        turnOrder
        initialDiceResult
        initialDiceOne
        initialDiceTwo
        eliminated
        lastSuggestionRoom
    }

    class Game {
        name
        code
        maxPlayers
        turnDurationSeconds
        status
        endedAt
    }

    class Board {
        width
        height
    }

    class Box {
        x
        y
        type
        room
    }

    class WeaponToken {
        weapon
    }

    class CharacterToken {
        character
    }

    class Turn {
        turnNumber
        status
        diceResult
        diceOne
        diceTwo
        hasMoved
        movementBonus
        extraTurn
        startedAt
        expiresAt
    }

    class Suggestion {
        room
        character
        weapon
        status
        finalAccusation
    }

    class GameDeck

    class GameCard {
        <<abstract>>
        hidden
    }

    class RoomCard {
        room
    }

    class WeaponCard {
        weapon
    }

    class CharacterCard {
        character
    }

    class BonusDeck

    class BonusCard {
        effect
        immediate
        used
        deckOrder
    }

    class Solution {
        characterSolution
        weaponSolution
        roomSolution
    }

    class NotebookMark {
        category
        value
        character
        weapon
        room
    }

    class BonusCardReveal

    class NeutralCardConsultation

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
```

### Vistas parciales del diagrama conceptual

El diagrama completo es demasiado grande para leerlo de un vistazo, así que a continuación se descompone en seis vistas, una por área del juego. Cada vista muestra con sus atributos las clases que le son propias. Las clases de otras áreas que aparecen sin atributos solo están para situar las asociaciones; su detalle está en su propia vista. Para que se lean mejor, las vistas no llevan notas: las restricciones de cada clase están en el diagrama completo. Las vistas no añaden nada nuevo: todas las clases y asociaciones salen del diagrama completo.

| Vista | Clases propias | Clases de contexto |
|---|---|---|
| 1. Usuarios, partidas y participación | User, Game, Player | — |
| 2. Tablero y fichas | Board, Box, WeaponToken, CharacterToken | Game, Player |
| 3. Turnos, sugerencias y consulta neutral | Turn, Suggestion, NeutralCardConsultation | Game, Player, GameCard |
| 4. Cartas de juego y solución | GameDeck, GameCard, RoomCard, WeaponCard, CharacterCard, Solution | Game, Player |
| 5. Cartas bonus | BonusDeck, BonusCard, BonusCardReveal | Game, Player, GameCard |
| 6. Libreta de investigación y tipos del juego | NotebookMark, CharacterType, WeaponType, RoomType | Player |

#### Vista 1: Usuarios, partidas y participación

Quién juega y en qué partida. Un usuario crea salas como anfitrión y participa en partidas a través de `Player`, que lleva el personaje elegido y el orden de turno. Al terminar, uno de los jugadores queda como ganador.

```mermaid
classDiagram
    User "1" -- "0..*" Player : participa
    User "1" -- "0..*" Game : anfitrion
    Game "1" -- "1..6" Player : reune
    Game "0..1" -- "0..1" Player : ganador

    class User {
        username
        password
        email
        avatar
        accountStatus
        authority
    }

    class Game {
        name
        code
        maxPlayers
        turnDurationSeconds
        status
        endedAt
    }

    class Player {
        character
        turnOrder
        initialDiceResult
        initialDiceOne
        initialDiceTwo
        eliminated
        lastSuggestionRoom
    }
```

#### Vista 2: Tablero y fichas

El espacio físico de la partida. El tablero se compone de casillas, algunas unidas por pasadizos secretos. Sobre las casillas están los jugadores, las fichas de personaje y las fichas de arma.

```mermaid
classDiagram
    Game "1" -- "0..1" Board : seJuegaEn
    Board "1" *-- "1..*" Box : contiene
    Box "0..1" -- "0..1" Box : pasadizo
    Player "0..*" -- "0..1" Box : ocupa
    Game "1" -- "0..6" WeaponToken : coloca
    WeaponToken "0..*" -- "0..1" Box : reposa
    Game "1" -- "0..6" CharacterToken : situa
    CharacterToken "0..*" -- "0..1" Box : seEncuentra

    class Board {
        width
        height
    }

    class Box {
        x
        y
        type
        room
    }

    class WeaponToken {
        weapon
    }

    class CharacterToken {
        character
    }
```

#### Vista 3: Turnos, sugerencias y consulta neutral

El desarrollo de la partida. La partida avanza en turnos; en cada turno el jugador puede formular una sugerencia (o la acusación final), que otro jugador refuta enseñando una carta. En partidas de dos, si nadie refuta, el jugador del turno puede consultar una carta neutral.

```mermaid
classDiagram
    Game "1" -- "0..*" Turn : seDivideEn
    Turn "0..*" -- "1" Player : corresponde
    Turn "1" -- "0..1" Suggestion : formula
    Suggestion "0..*" -- "0..1" Player : responde
    Suggestion "0..*" -- "0..1" Player : consulta
    Suggestion "0..*" -- "0..1" GameCard : muestra
    Turn "1" -- "0..1" NeutralCardConsultation : permite
    Player "1" -- "0..*" NeutralCardConsultation : consultaNeutral
    NeutralCardConsultation "0..*" -- "1" GameCard : examina

    class Turn {
        turnNumber
        status
        diceResult
        diceOne
        diceTwo
        hasMoved
        movementBonus
        extraTurn
        startedAt
        expiresAt
    }

    class Suggestion {
        room
        character
        weapon
        status
        finalAccusation
    }

    class NeutralCardConsultation
```

#### Vista 4: Cartas de juego y solución

Las cartas del misterio. Al iniciar la partida se forma el mazo con las cartas de habitación, arma y personaje; tres de ellas forman la solución oculta en el sobre y el resto se reparte entre los jugadores (o queda apartado como carta neutral).

```mermaid
classDiagram
    Game "1" -- "0..1" GameDeck : reparte
    GameDeck "1" *-- "0..18" GameCard : agrupa
    GameCard "0..*" -- "0..1" Player : pertenece
    GameCard <|-- RoomCard
    GameCard <|-- WeaponCard
    GameCard <|-- CharacterCard
    Game "1" -- "0..1" Solution : oculta

    class GameDeck

    class GameCard {
        <<abstract>>
        hidden
    }

    class RoomCard {
        room
    }

    class WeaponCard {
        weapon
    }

    class CharacterCard {
        character
    }

    class Solution {
        characterSolution
        weaponSolution
        roomSolution
    }
```

#### Vista 5: Cartas bonus

Las cartas especiales que se roban en las casillas bonus. Solo existen en partidas de más de dos jugadores. Algunas permiten pedir a otro jugador que revele una carta, y cada petición queda registrada.

```mermaid
classDiagram
    Game "1" -- "0..1" BonusDeck : incluye
    BonusDeck "1" *-- "0..*" BonusCard : agrupa
    BonusCard "0..*" -- "0..1" Player : guarda
    Game "1" -- "0..*" BonusCardReveal : registra
    Player "1" -- "0..*" BonusCardReveal : solicita
    Player "1" -- "0..*" BonusCardReveal : esConsultado
    BonusCardReveal "0..*" -- "0..1" GameCard : revela

    class BonusDeck

    class BonusCard {
        effect
        immediate
        used
        deckOrder
    }

    class BonusCardReveal
```

#### Vista 6: Libreta de investigación y tipos del juego

La libreta de cada jugador y los catálogos fijos del juego. Cada marca de la libreta se refiere a un sospechoso, un arma o una habitación, tomados de las tres enumeraciones, que también usan las cartas, las fichas, las sugerencias y la solución.

```mermaid
classDiagram
    Player "1" -- "0..*" NotebookMark : anota

    class NotebookMark {
        category
        value
        character
        weapon
        room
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
```

## Reglas de Negocio

Cada regla indica la historia o historias a las que restringe. La historia describe lo que el jugador hace; la regla, la condición que el sistema debe cumplir.

### RN-1: Mínimo de jugadores para iniciar
**Aplica a:** HU-004

La partida solo pasa a activa si lo pide el anfitrión y el aforo es válido: al menos 2 jugadores en el modo de dos y al menos 3 en el modo clásico.

### RN-2: Bloqueo de personajes
**Aplica a:** HU-001, HU-003, HU-005

Un personaje ya elegido no puede cogerlo otro jugador. Si quien lo tenía sale de la sala antes de empezar (expulsión o desconexión), el personaje vuelve a quedar libre. Dos jugadores no pueden quedarse con el mismo personaje.

### RN-3: Reparto equitativo y secreto
**Aplica a:** HU-018

Las tres cartas del sobre se eligen al azar y ningún jugador las conoce hasta que se resuelve la partida. El resto se reparte a partes iguales. Si sobran cartas, quedan visibles para todos.

### RN-4: Cartas neutrales en partidas de dos jugadores
**Aplica a:** HU-010, HU-011, HU-018, HU-019

En una partida de dos, antes del reparto se apartan 4 cartas boca abajo en una zona neutral y las cartas especiales no se usan. Una carta neutral solo puede consultarse si el rival no tiene ninguna carta para refutar la sugerencia.

### RN-5: La sugerencia solo vale en la habitación actual
**Aplica a:** HU-016

No se puede sugerir si el jugador no está en una habitación, ni si la sala propuesta no es la habitación en la que está su ficha.

### RN-6: Teletransporte al sugerir
**Aplica a:** HU-016

Si la sugerencia cumple la RN-5, el personaje y el arma mencionados se mueven a esa habitación, estén donde estén.

### RN-7: Orden de la refutación
**Aplica a:** HU-016, HU-017

Tras una sugerencia se pregunta al resto en orden de turno. Si un jugador tiene alguna carta de la sugerencia, la refutación se detiene. Si no tiene ninguna, se pasa al siguiente, hasta el jugador anterior a quien sugirió.

### RN-8: El jugador elige qué carta enseñar
**Aplica a:** HU-017

Si tiene más de una carta que coincide con la sugerencia, no se enseña ninguna por defecto: elige cuál mostrar.

### RN-9: Acierto y fallo de la acusación
**Aplica a:** HU-008, HU-016, HU-017, HU-020, HU-021

Si las tres cartas coinciden con el sobre, la partida termina y ese jugador gana. Si no, queda eliminado: no se mueve ni sugiere, pero sus cartas siguen sirviendo para refutar.

### RN-10: No repetir sugerencia en la misma habitación
**Aplica a:** HU-016

No se puede volver a sugerir desde la misma habitación si el jugador no ha salido a un pasillo. Si su ficha llegó allí porque otro jugador la incluyó en una sugerencia, puede sugerir desde esa habitación sin tirar los dados.

### RN-11: Casillas ocupadas y habitaciones compartidas
**Aplica a:** HU-008

Un pasillo o una puerta ocupados no forman parte de la ruta, y el recorrido no supera la tirada. En una habitación pueden coincidir varios jugadores.

### RN-12: Opciones de movimiento al empezar el turno
**Aplica a:** HU-007, HU-008, HU-009

Al empezar el turno el jugador solo puede moverse con los dados, usar un pasadizo si está en una habitación de esquina, o no moverse si fue teletransportado en la ronda anterior por la RN-6.

### RN-13: Fin de turno por tiempo
**Aplica a:** HU-012, HU-017

Si se agota el tiempo, el turno termina sin guardar un movimiento a medias. Si ocurre durante una refutación y el jugador tiene una carta válida, el sistema enseña una al azar para que la partida no se quede bloqueada.

### RN-14: Robar y decidir sobre una carta bonus
**Aplica a:** HU-010, HU-011

Al robar una carta bonus, el sistema la muestra y la añade a la mano del jugador antes de resolver su efecto. El jugador puede jugarla cuando el efecto esté disponible o esperar; si espera, la carta permanece en su mano y el turno continúa. Al jugarla, se aplica el efecto según la situación del turno y se descarta conforme a RN-15.

### RN-15: La carta bonus se consume al usarla
**Aplica a:** HU-010, HU-011

Al usarla desaparece de la mano. El efecto dura solo esa acción y después la carta va al descarte. El juego vuelve a las reglas normales.

### RN-16: Datos válidos al crear la sala
**Aplica a:** HU-001

El nombre tiene un tamaño válido y no puede coincidir con el de otra partida activa. El aforo está entre 2 y 6. El creador elige un personaje y queda como anfitrión.

### RN-17: Condiciones para unirse con el código
**Aplica a:** HU-002

El código debe corresponder a una partida que exista, que siga en espera y que tenga plazas libres. Si falla alguna condición, no se puede continuar.
