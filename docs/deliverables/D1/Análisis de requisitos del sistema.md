# Documento de análisis de requisitos del sistema
**Asignatura:** Diseño y Pruebas (Grado en Ingeniería del Software, Universidad de Sevilla)  
**Curso académico:**   2026/2027
**Grupo/Equipo:** L5-5 
**Nombre del proyecto:** Cluedo  
**Repositorio:** https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5
**Integrantes (máx. 6):** Javier Bonilla Fernández, Amalio Romero López, David Calzado Villalba, Pedro Larios Soler, Alfonso Perea Morillo, Nicolas Martinez Adega

_Esta es una plantilla que sirve como guía para realizar este entregable. Por favor, mantén las mismas secciones y los contenidos que se indican para poder hacer su revisión más ágil._ 

## Introducción

_En esta sección debes describir de manera general cual es la funcionalidad del proyecto a rasgos generales. ¿Qué valor puede aportar? ¿Qué objetivos pretendemos alcanzar con su implementación? ¿Cuántos jugadores pueden intervenir en una partida como máximo y como mínimo? ¿Cómo se desarrolla normalmente una partida?¿Cuánto suelen durar?¿Cuando termina la partida?¿Cuantos puntos gana cada jugador o cual es el criterio para elegir al vencedor?_

[Enlace al vídeo de explicación de las reglas del juego / partida jugada por el grupo](https://youtu.be/_M9rlGXBljc)

## Tipos de Usuarios / Roles

**Jugador Anónimo / Invitado:** Usuario que entra a la web sin autenticarse. Solo puede ver la pantalla de inicio y una opción de registro.

**Jugador Registrado:** Usuario que ha iniciado sesión con su cuenta. Tiene permisos para crear salas de juego, unirse a las que estén abiertas, personalizar la sala si es el anfitrión y jugar la partida completa.

**Administrador:** Usuario con permisos especiales de gestión. Puede consultar y supervisar las cuentas de usuario registradas, revisar partidas activas o terminadas, gestión de logros y realizar tareas básicas de mantenimiento en la plataforma




## Historias de Usuario

A continuación se definen  todas las historias de usuario a implementar:
_Os recomentamos usar la siguiente plantilla de contenidos que usa un formato tabular:_

 ### HU-(ISSUE#39): Configuración inicial de una nueva partida ([Enlace a la Issue asociada a la historia de usuario](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/39))
Como Jugador quiero que el sistema me ofrezca un formulario para configurar una nueva partida para poder establecer el nombre de la sala y el número de participantes. 

![Mockup](images/imagen_HU1.jpeg)

Al entrar a la opción de crear partida desde el menú principal, la aplicación muestra directamente un formulario para configurar los detalles de la sesión antes de empezar. En esta pantalla, el jugador se encontrará con una caja de texto para escribir el nombre de la sala, un desplegable para marcar el límite de jugadores (entre 2 y 6 plazas) y un pequeño panel para seleccionar su personaje (Amapola, Rubio, Blanco, Prado, Celeste o Mora). Abajo del todo, la vista incluye un botón de "Cancelar" para volver atrás y el botón principal de "Crear Partida".

El punto clave de esta pantalla está justamente al pulsar en "Crear Partida". Cuando el jugador hace clic, el frontend envía los datos al backend para comprobar que se cumplen las reglas. Por ejemplo, el servidor verifica que el nombre de la sala tenga un tamaño válido y que no esté repetido, impidiendo que haya dos partidas activas llamándose igual. Si todo es correcto, el sistema guarda la nueva sala, le asigna al creador el rol de anfitrión y bloquea el personaje que ha elegido para que nadie más pueda cogerlo. En cuanto el servidor da el visto bueno, la aplicación redirige automáticamente al usuario al Lobby de su nueva sala para que empiece a invitar o esperar a la gente.



### HU-(ISSUE#41): Validar el acceso a una partida privada ([Enlace a la Issue asociada a la historia de usuario](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/41))
Como Jugador, quiero poder introducir el código de acceso de una partida privada para poder verificar si la sala existe y tiene huecos libres, con la opción de unirme si aún quedan huecos.

![Mockup](images/imagen_HU2.jpeg)

Al seleccionar la opción de unirse a una partida desde el menú principal, la aplicación muestra una pantalla de validación de acceso. El jugador debe introducir el código alfanumérico, generado automáticamente y proporcionado por el creador de la partida, acompañado de un botón de "Unirse a la Partida" y otro de "Cancelar" para regresar al menú. 

Al enviar el código, el frontend hace una consulta al backend para comprobar el estado de la sala. El servidor verifica que la partida existe en la base de datos, que aún se encuentra en espera (es decir, que aún no se encuentre en estado “iniciado”) y que quedan plazas libres. 

Si alguna de estas condiciones falla, el sistema bloquea el avance y muestra un mensaje de error. Si el código es correcto, se avanza automáticamente a la siguiente pantalla de configuración del jugador.

### HU-(ISSUE#42): Seleccionar personaje. ([Enlace a la Issue asociada a la historia de usuario](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/42))
Como Jugador con acceso validado a una partida, quiero elegir con qué personaje quiero jugar antes de pasar a la sala de espera con mi identidad definida.

![Mockup](images/imagen_HU3.jpeg)

Una vez que el sistema ha validado el código, la aplicación muestra una nueva vista en la cual el usuario puede elegir el personaje para la partida. En esta ventana, el jugador visualiza a los seis personajes clásicos del Cluedo (Amapola, Rubio, Blanco, Prado, Celeste o Mora). 

Es importante en este punto que sean elegibles únicamente los personajes que no hayan sido ya seleccionados por jugadores presentes en la partida de manera anterior al usuario que está accediendo. Una vez el usuario selecciona un personaje (entre los disponibles) y pulsa el botón definitivo de "Unirse a la partida", el servidor hace una comprobación de concurrencia de última hora, es decir, que verifica que dos jugadores no hayan elegido de manera simultánea al mismo personaje. De esta manera se evitan conflictos de consistencia y coherencia. 

Si todo es correcto, se vincula al jugador a la partida, bloquea su personaje y redirige la pantalla al Lobby, donde ya aparecerá listado junto al resto de jugadores.

### HU-(ISSUE#43):  Acceso y visualización de la sala de espera (Lobby). ([Enlace a la Issue asociada a la historia de usuario](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/43))
Como Jugador quiero que el sistema me muestre una sala de espera interactiva tras unirme a una partida para poder saber qué usuarios están conectados y cuándo el creador arranca el juego.

![Mockup](images/imagen_HU4.jpeg)

Al acceder a la vista de la sala de espera, la interfaz muestra automáticamente el nombre de la sesión y las tarjetas de perfil de todos los usuarios unidos. El sistema quedará a la a la espera para que, conforme otros amigos se vayan uniendo a la misma sala desde sus ordenadores, el componente de React actualice la interfaz en tiempo real, mostrando las nuevas incorporaciones y el incremento del aforo en la pantalla de todos los participantes sin necesidad de que recarguen el navegador web manualmente.

Si el jugador que visualiza la pantalla es el creador de la sala, verá este botón deshabilitado hasta que el aforo alcance el mínimo de 2 jugadores; una vez cumplido este requisito, el botón se habilitará, permitiéndole hacer clic para enviar la orden al backend que iniciará el juego y forzará la redirección automática de las pantallas de todos los usuarios hacia el tablero. Si el jugador conectado no es el anfitrión de la partida, este botón de arranque estará oculto, con el mensaje "Esperando al anfitrión...", garantizando así que el control de inicio sea solo accesible para el anfitrión de la lobby.

### HU-(ISSUE#44):  Expulsión de jugadores en el Lobby. ([Enlace a la Issue asociada a la historia de usuario](https://github.com/gii-is-DP1/dp1-2627-groupproject-L5-5/issues/44))
Como Jugador Anfitrión quiero poder expulsar a un usuario concreto de mi sala de espera para poder gestionar quién entra en la partida.

![Mockup](images/imagen_HU5.jpeg)

Al encontrarse como Jugador Anfitrión dentro de la sala de espera del juego, cada jugador que se encuentra dentro de la sala dispondrá de un botón interactivo de expulsión,solo visible para el jugador anfitrión, el cual al ser presionado lanzará un modal de confirmación para la expulsión del usuario seleccionado.

## Diagrama conceptual del sistema
_En esta sección debe proporcionar un diagrama UML de clases que describa el modelo de datos a implementar en la aplicación. Este diagrama estará anotado con las restricciones simples (de formato/patrón, unicidad, obligatoriedad, o valores máximos y mínimos) de los datos a gestionar por la aplicación. _

_Recuerde que este es un diagrama conceptual, y por tanto no se incluyen los tipos de los atributos, ni clases específicas de librerías o frameworks, solamente los conceptos del dominio/juego que pretendemos implementar_
Ej:

```mermaid
classDiagram
    note "From Duck till Zebra"
    Animal <|-- Duck
    note for Duck "can fly\ncan swim\ncan dive\ncan help in debugging"
    Animal <|-- Fish
    Animal <|-- Zebra
    Animal : age
    Animal : gender
    class Duck{
        beakColor        
    }
    class Fish{
       sizeInFeet
    }
    class Zebra{
        is_wild
        
    }
```
_Si vuestro diagrama se vuelve demasiado complejo, siempre podéis crear varios diagramas para ilustrar todos los conceptos del dominio. Por ejemplo podríais crear un diagrama para cada uno de los módulos que quereis abordar. La única limitación es que hay que ser coherente entre unos diagramas y otros si nos referimos a las mismas clases_

_Puede usar la herramienta de modelado que desee para generar sus diagramas de clases. Para crear el diagrama anterior nosotros hemos usado un lenguaje textual y librería para la generación de diagramas llamada Mermaid_

_Si deseais usar esta herramienta para generar vuestro(s) diagramas con esta herramienta os proporcionamos un [enlace a la documentación oficial de la sintaxis de diagramas de clases de _ermaid](https://mermaid.js.org/syntax/classDiagram.html)_

## Reglas de Negocio
### R-< X > < Nombre Regla de negocio >
_< Descripción de la restricción a imponer >_

_Ej:_ 
### R1 – Diagnósticos imposibles
El diagnóstico debe estar asociado a una enfermedad que es compatible con el tipo de mascota de su visita relacionada. Por ejemplo, no podemos establecer como enfermedad diagnosticada una otitis cuando la visita está asociada a una mascota que es un pez, porque éstos no tienen orejas ni oídos (y por tanto no será uno de los tipos de mascota asociados a la enfermedad otitis en el vademecum).

…

_Muchas de las reglas del juego se transformarán en nuestro caso en reglas de negocio, por ejemplo, “la carta X solo podrá jugarse en la ronda Y si en la ronda anterior se jugó la carta Z”, o “en caso de que un jugador quede eliminado el turno cambia de sentido”_


