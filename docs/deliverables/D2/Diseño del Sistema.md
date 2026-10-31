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

_En esta sección debe proporcionar un diagrama UML de clases que describa el modelo de dominio, recuerda que debe estar basado en el diagrama conceptual del documento de análisis de requisitos del sistema pero que debe:_
•	_Especificar la direccionalidad de las relaciones (a no ser que sean bidireccionales)_
•	_Especificar la cardinalidad de las relaciones_
•	_Especificar el tipo de los atributos_
•	_Especificar las restricciones simples aplicadas a cada atributo de cada clase de domino_
•	_Incluir las clases específicas de la tecnología usada, como por ejemplo BaseEntity, NamedEntity, etc._
•	_Incluir los validadores específicos creados para las distintas clases de dominio (indicando en su caso una relación de uso con el estereotipo <<validates>>._

_Un ejemplo de diagrama para los ejercicios planteados en los boletines de laboratorio sería (hemos omitido las generalizaciones hacia BaseEntity para simplificar el diagrama):_


_Ej:_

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
_En este caso hemos vuelto a usar mermaid para crear el diagrama de dominio/diseño, pero recuerda que puedes usar cualquier otra herramienta que consideres oportuno para crear tus diagramas e inclurlos en este document como imagen tal y como se explica en [este tutorial](https://www.baeldung.com/ops/github-readme-insert-image)_

### Diagrama de Capas (incluyendo Controladores, Servicios y Repositorios)

<br>

![Diagrama de capas](https://www.plantuml.com/plantuml/png/Z5J1KkCu4BtdArISJ2s7_G0gjOd9RcLh9b0uKtFXqiYDeugizgZRG6QAh-8J-B6nx21Y1XnVKbA_rzqlhzlwXmMyrAMTMBmJ9QIyAJQYSkDHYo4tuQrn5NWeLGLw2mLcihEe0Woki7X0iCQXx2fKv6L31m1l8AS7umfr1vOFKxG5vfc8DxUru5AJoynFL7zF9ljkwYI52bIEglB8w0IqUNbsDoub9vuivEIHrVKYMvyeOBKFM_IiVarKrq3DQjcy8UhyNCVBT1fPtnZzDR8SP_u79OvZhcllnZ5dMjSCOcWa_mBlqLA5dZ_dFdtWetrvBenkZmuBqePkN8R-tZGdRZtiRlZUm7suwS7TwPrrGtZ89s_480_HWgz3U71p28yU3hBc13uV8gH7y1K9tX9jXpZV4IfoQzgYEsRS1GeOotlQigniZ_hH4CFO3GiwRU36NMD5R8Iy8LR_NytQARu5moHx3IEqQnhvU9bEMvvIVzqPbyztWUgWnAJU7quFqKK9nYOOVaFywQDPVzgeD_6HSbBACT6Klyh0HyF2dyTNKEAoSEGn1SQPopC1gJa9_-HCSNlfAx-oi1ljJb3U50qc9KLRCjXq-fvowNFqyzqodx4ElBxAM2RTW0SjiPP-lKU5yGCOfUzVurcwwl6VxwM46gkwl0sBrshgsn7LTqbDzkAnCXvv9b-GURq1j_XHWqswb3E5ht0hjV-LZLk0D337kNxvuD0dLJkedjeBrDj6QuilULLRc-HDA6gApGBnkAmvkPg3hf7KSLKpidNxmezViRWpJtyyFr_17-lPUuZ6jurhsoN7rUt9oEgYGFvTM1dR81J4CBJtBhS2Gc8Lw82E_L6ehEVpKI8_VINXadTiPsuNtBlMnMqYawuZ9fI6f5CqbIVfMf49sH0tYsXY1rCnahN3sZrhHUyLC3IEjUIQpPpn_X8B9PpXtqWDmy5cZ1CA0CDXvjvbHkSofs__8Bt0kLkr2jnVQNxtd36c0m3JPOpX8KFTzeRxvmcno8wnrGhbmIEOVpq8z5u8xh1y79FIHmb4txg1I5SHISCaGhLKfd-7ioNIMy8Q3LLy8cvKsoB0_L5U7-_xv_Ny0W00)



_En este caso, como mermaid no soporta la definición de paquetes, hemos usado una [herramienta muy similar llamada plantUML}(https://www.plantuml.com/). Esta otra herramienta tiene un formulario para visualizar los diagramas previamente disponible en [https://www.plantuml.com/plantuml/uml/}(https://www.plantuml.com/plantuml/uml/). Lo que hemos hecho es preparar el diagrama en ese formulario, y una vez teníamos el diagrama lista, grabarlo en un fichero aparte dentro del propio repositorio, y enlazarlo con el formulario para que éste nos genera la imagen del diagrama usando una funcionalizad que nos permite especificar el código del diagrama a partir de una url. Por ejemplo, si accedes a esta url verás el editor con el código cargado a partir del fichero del repositorio original: [http://www.plantuml.com/plantuml/proxy?cache=no&src=https://raw.githubusercontent.com/gii-is-DP1/group-project-seed/main/docs/diagrams/LayersUMLPackageDiagram.iuml](http://www.plantuml.com/plantuml/proxy?cache=no&src=https://raw.githubusercontent.com/gii-is-DP1/group-project-seed/main/docs/diagrams/LayersUMLPackageDiagram.iuml)._

## Descomposición del mockups del tablero de juego en componentes

En esta sección procesaremos el mockup del tablero de juego (o los mockups si el tablero cambia en las distintas fases del juego). Etiquetaremos las zonas de cada una de las pantallas para identificar componentes a implementar. Para cada mockup se especificará el árbol de jerarquía de componentes, así como, para cada componente el estado que necesita mantener, las llamadas a la API que debe realizar y los parámetros de configuración global que consideramos que necesita usar cada componente concreto. 
Por ejemplo, para la pantalla de visualización de métricas del usuario en un hipotético módulo de juego social:

![Descomposición en componentes de la interfaz de estadísticas](https://github.com/gii-is-DP1/react-petclinic/assets/756431/12b36c37-39ed-422e-b8d9-56c94753cbdc)

  - App – Componente principal de la aplicación
    - $\color{orange}{\textsf{NavBar – Barra de navegación lateral}}$
      - $\color{darkred}{\textsf{[ NavButton ]. Muestra un botón de navegación con un icono asociado.}}$
    - $\color{darkblue}{\textsf{UserNotificationArea – Área de notificaciones e identificación del usuario actual}}$
    - $\color{blue}{\textsf{MetricsBar – En este componente se muestran las métricas principales del juego. Se mostrarán 4 métricas: partidas jugadas, puntos logrados, tiempo total, y cartas jugadas.}}$
      - $\color{darkgreen}{\textsf{[ MetricWell ] – Proporciona el valor y el incremento semanal de una métrica concreta. }}$
    - $\color{purple}{\textsf{GamesEvolutionChart – Muestra la tendencia de evolución en ellos últimos 4 meses en cuanto a partida jugadas, ganadas, perdidas y abandonadas.}}$
    - $\color{yellow}{\textsf{PopularCardsChart – Muestra la proporción de las N (parámetro de configuración) cartas más jugadas en el juego por el jugador.}}$
    - $\color{red}{\textsf{FrequentCoPlayersTable – Muestra los jugadores  con los que más se  ha jugado (de M en M donde M es un parámetro definido por la configuración del componente). Concretamente, se mostrarán la el nombre, la fecha de la última partida, la localización del jugador el porcentaje de partidas jugadas por ambos en las que el usuario ha ganado y si el jugador es amigo o no del usuario.}}$

## Patrones de diseño y arquitectónicos aplicados
En esta sección de especificar el conjunto de patrones de diseño y arquitectónicos aplicados durante el proyecto. Para especificar la aplicación de cada patrón puede usar la siguiente plantilla:

### Patrón: < Nombre del patrón >
*Tipo*: Arquitectónico | de Diseño

*Contexto de Aplicación*

Describir las partes de la aplicación donde se ha aplicado el patrón. Si se considera oportuno especificar el paquete donde se han incluido los elementos asociados a la aplicación del patrón.

*Clases o paquetes creados*

Indicar las clases o paquetes creados como resultado de la aplicación del patrón.

*Ventajas alcanzadas al aplicar el patrón*

Describir porqué era interesante aplicar el patrón.

## Decisiones de diseño
_Decisiones de diseño observables en la implementación actual._

### Decisión 1: Persistencia del estado de partida
#### Descripción del problema:

El estado de una partida debe mantenerse entre peticiones y compartirse entre jugadores, incluyendo turnos, tiradas, movimientos y tiempos.

#### Alternativas de solución evaluadas:

*Alternativa 1.a*: Mantener el estado solo en memoria, con riesgo de perderlo al reiniciar y sin una fuente compartida persistente.

*Alternativa 1.b*: Persistir Game, Player y Turn como entidades relacionadas en la base de datos.

#### Justificación de la solución adoptada

Se adopta la segunda alternativa. Game, Player, Board, las cartas y Turn se persisten mediante JPA, de forma que el estado relevante de una partida se comparte entre peticiones y jugadores. Turn almacena el jugador, estado, número, dados, movimiento y fechas de inicio y expiración. TurnService modifica estos datos en transacciones y un proceso programado finaliza los turnos vencidos. Así el servidor conserva la autoridad sobre el estado de juego y puede recuperar una partida después de una recarga del cliente.

### Decisión 2: Protección de cartas y solución secreta
#### Descripción del problema:

El estado compartido debe permitir representar la partida sin exponer la solución del sobre ni las cartas de los demás jugadores.

#### Alternativas de solución evaluadas:

*Alternativa 2.a*: Enviar todas las relaciones del juego y ocultar información en React, lo que dejaría los secretos accesibles en la respuesta.

*Alternativa 2.b*: Filtrar los datos en el servidor según el jugador autenticado.

#### Justificación de la solución adoptada

Se adopta la segunda alternativa. Solution mantiene los valores de la combinación secreta separados de las cartas repartibles y las relaciones sensibles usan `@JsonIgnore`. Además, `GameService` obtiene al usuario autenticado, consulta únicamente su mano y construye `GameStateResponse` con `myHand` del jugador actual y las cartas públicas. La privacidad se garantiza en el servidor y en la respuesta de la API, no solo ocultando elementos en React.

### Decisión 3: Reglas de reparto para dos jugadores
#### Descripción del problema:

La variante de dos jugadores reserva cuatro cartas neutrales y no utiliza cartas bonus.

#### Alternativas de solución evaluadas:

*Alternativa 3.a*: Aplicar el mismo reparto y mazos a todas las partidas.

*Alternativa 3.b*: Adaptar el reparto y los mazos al número de participantes al iniciar.

#### Justificación de la solución adoptada

Se adopta la segunda alternativa en `CardService`. Para dos jugadores se apartan cuatro cartas sin propietario, marcadas como ocultas, y se reparten las catorce restantes; además no se crea el mazo bonus. Con más jugadores el reparto es equitativo y las cartas sobrantes quedan sin propietario y se muestran como cartas públicas. Las cartas neutrales no se incluyen en `faceUpCards`; si una acusación incorrecta contiene alguna de ellas, el backend devuelve esas cartas únicamente en la respuesta privada de la acusación para que el jugador pueda consultarlas.

### Decisión 4: Tablero representado por casillas persistentes
#### Descripción del problema:

Las reglas necesitan validar posiciones, ocupación, movimiento y pasadizos, y la interfaz debe dibujar esas mismas posiciones.

#### Alternativas de solución evaluadas:

*Alternativa 4.a*: Modelar el tablero solo como imagen o estructura fija del cliente, insuficiente para validar y persistir movimientos.

*Alternativa 4.b*: Persistir un Board por partida, compuesto por Box con coordenadas, tipo y enlaces a pasadizos.

#### Justificación de la solución adoptada

Se adopta la segunda alternativa. Board y Box son entidades; las coordenadas y el tipo de cada Box forman la representación persistente del tablero. BoardService calcula destinos alcanzables, valida los movimientos y gestiona los pasadizos secretos. React representa la cuadrícula, los jugadores y las armas a partir del estado recibido, pero la regla de movimiento no depende de la interfaz.

### Decisión 5: Validación de acciones en el servidor
#### Descripción del problema:

Las acciones dependen del jugador activo y del estado y tiempo del turno; la interfaz por sí sola no puede impedir peticiones inválidas.

#### Alternativas de solución evaluadas:

*Alternativa 5.a*: Validar solo en React, con una experiencia visual directa, pero vulnerable a llamadas manuales a la API.

*Alternativa 5.b*: Validar en los servicios del backend y reflejar en React los errores resultantes.

#### Justificación de la solución adoptada

Se adopta la segunda alternativa. `TurnService` comprueba que el turno esté activo, corresponda al usuario autenticado y no haya expirado; las operaciones aplican sus propias precondiciones y `advanceTurn` excluye jugadores eliminados. La acusación reutiliza estas validaciones, exige que el jugador esté en la casilla central y finaliza la partida si coincide con la solución. React deshabilita acciones no disponibles, pero el servidor vuelve a validar cada petición y comunica los errores mediante respuestas HTTP manejadas por la interfaz.

### Decisión 6: Sincronización mediante consulta periódica
#### Descripción del problema:

Los clientes necesitan conocer los cambios de estado realizados por otros participantes.

#### Alternativas de solución evaluadas:

*Alternativa 6.a*: Actualizar solo tras las acciones locales, dejando desactualizados a los demás clientes.

*Alternativa 6.b*: Consultar periódicamente el endpoint REST, con peticiones aunque no haya cambios.

*Alternativa 6.c*: Usar WebSocket, con menor sondeo pero más infraestructura.

#### Justificación de la solución adoptada

GamePlay adopta la alternativa 6.b: consulta /games/{code} cada dos segundos y actualiza el estado React. Esta es la sincronización implementada actualmente; las notificaciones WebSocket descritas en los requisitos no están implementadas.

### Decisión 7: Separación por capas y transacciones de aplicación
#### Descripción del problema:

El sistema debe separar la exposición HTTP, las reglas de negocio y el acceso a datos para evitar que los controladores gestionen directamente la persistencia o las reglas del juego.

#### Alternativas de solución evaluadas:

*Alternativa 7.a*: Implementar la lógica directamente en los controladores y acceder desde ellos a los repositorios.

*Alternativa 7.b*: Separar la aplicación en controladores REST, servicios de negocio y repositorios JPA, usando servicios transaccionales para las operaciones que modifican el estado.

#### Justificación de la solución adoptada

Se adopta la segunda alternativa. Los controladores reciben las peticiones y delegan en servicios como `GameService`, `TurnService`, `BoardService` y `CardService`; los servicios aplican las reglas y utilizan repositorios para persistir entidades. Las operaciones que cambian el estado se marcan como transaccionales, de modo que una acción del juego se confirma completa o se revierte ante un error. Esta separación facilita las pruebas unitarias y de integración y mantiene una única autoridad para las reglas.

### Decisión 8: Gestión de fallos de conexión y errores de dominio
#### Descripción del problema:

Las peticiones pueden fallar por pérdida de conexión, partida inexistente, permisos insuficientes o acciones no válidas. La interfaz debe informar del problema sin mostrar un estado de partida incorrecto.

#### Alternativas de solución evaluadas:

*Alternativa 8.a*: Ignorar los errores y conservar indefinidamente el último estado mostrado.

*Alternativa 8.b*: Propagar errores explícitos desde el backend y mostrar un estado de error o un mensaje contextual en React.

#### Justificación de la solución adoptada

Se adopta la segunda alternativa. El backend usa excepciones de dominio para rechazar partidas inexistentes, accesos no autorizados y acciones incompatibles con el turno. El frontend interpreta el mensaje de la respuesta, muestra el error al usuario y, si todavía no dispone del estado de la partida, ofrece volver a una pantalla segura en lugar de presentar una partida ficticia. Durante la actualización periódica conserva el estado cargado, pero informa del fallo para que el usuario conozca que la información puede no estar actualizada.
## Refactorizaciones aplicadas

Si ha hecho refactorizaciones en su código, puede documentarlas usando el siguiente formato:

### Refactorización X: 
En esta refactorización añadimos un mapa de parámtros a la partida para ayudar a personalizar la información precalculada de la que partimos en cada fase del juego.
#### Estado inicial del código
```Java 
class Animal
{
}
``` 
_Puedes añadir información sobre el lenguaje concreto en el que está escrito el código para habilitar el coloreado de sintaxis tal y como se especifica en [este tutorial](https://docs.github.com/es/get-started/writing-on-github/working-with-advanced-formatting/creating-and-highlighting-code-blocks)_

#### Estado del código refactorizado

```
código fuente en java, jsx o javascript
```
#### Problema que nos hizo realizar la refactorización
_Ej: Era difícil añadir información para implementar la lógica de negocio en cada una de las fases del juego (en nuestro caso varía bastante)_
#### Ventajas que presenta la nueva versión del código respecto de la versión original
_Ej: Ahora podemos añadir arbitrariamente los datos que nos hagan falta al contexto de la partida para que sea más sencillo llevar a cabo los turnos y jugadas_
