// ARCHIVO PARA PERSONALIZAR CARTELES Y PUERTAS CON PREGUNTA
// Puedes editar cualquier texto dentro de las comillas sin tocar el resto del juego.
// En "answers" puedes poner varias respuestas validas separadas por coma (no importa mayusculas ni tildes).

window.CUSTOM_CONTENT = {
  signs: {
    // Nivel 1
    'n1_c1': 'Hola Cami, bienvenidos al primer nivel. Muevanse con las flechas o WASD y salten con Espacio.',
    'n1_c2': 'Para pasar este puente uno tiene que pararse en el boton rosa mientras el otro cruza.',
    'n1_c3': 'Delante hay una puerta con pregunta. Acercate y presiona E para responder.',

    // Nivel 2
    'n2_c1': 'Aqui hay plataformas que suben y bajan. Tomen su tiempo para saltar.',
    'n2_c2': 'Si un muro es muy alto, puedes saltar encima de la cabeza de tu companero para llegar mas arriba.',
    'n2_c3': 'Cada vez falta menos para terminar este nivel.',

    // Nivel 3
    'n3_c1': 'Las palancas se activan presionando E. Mueven puentes o abren caminos.',
    'n3_c2': 'Esta puerta guarda el paso al final. Pongan la respuesta correcta para abrirla.',

    // Nivel 4
    'n4_c1': 'Llegamos a la playa al atardecer. Cuidado con no caer al agua.',
    'n4_c2': 'Uno debe activar la palanca de arriba para que el otro pueda pasar por abajo.',
    'n4_c3': 'Ya casi llegan a la meta de la playa.',

    // Nivel 5
    'n5_c1': 'Bienvenidos a las nubes. Los trampolines rosas te impulsan mucho mas alto.',
    'n5_c2': 'Uno se queda en el boton mientras el otro sube a abrir la puerta.',

    // Nivel 6
    'n6_c1': 'Ya vamos por la mitad del juego. Aqui los dos tienen que coordinarse bien.',
    'n6_c2': 'Usa el trampolin y luego la cabeza de tu pareja si necesitas un impulso extra.',
    'n6_c3': 'Ultima puerta del nivel 6.',

    // Nivel 7
    'n7_c1': 'Cuidado con los pinchos en el suelo. Si alguien cae, reaparece cerca.',
    'n7_c2': 'Esta parte necesita que uno active la palanca y el otro cruce rapido.',

    // Nivel 8
    'n8_c1': 'Jardin nocturno. Los botones de colores abren rejas del mismo color.',
    'n8_c2': 'Casi llegamos al final del recorrido.',

    // Nivel 9
    'n9_c1': 'Penultimo nivel. Tienen que subir juntos por la torre.',
    'n9_c2': 'Una pregunta mas antes de pasar al ultimo nivel.',

    // Nivel 10
    'n10_c1': 'Ultimo nivel. Gracias por jugar hasta aqui conmigo, Cami.',
    'n10_c2': 'El ultimo reto en equipo antes de la meta final.',
    'n10_c3': 'Esta es la ultima puerta de todo el juego.'
  },

  doors: {
    'n1_p1': {
      question: 'Como se llama la persona con la que estas jugando?',
      answers: ['cami', 'camila', 'daniel'],
      hint: 'Puedes poner tu nombre o el mio'
    },
    'n2_p1': {
      question: 'Cual es nuestro color favorito o el color de este cielo?',
      answers: ['rosa', 'rosado', 'azul', 'celeste'],
      hint: 'Personaliza esta pregunta en custom-content.js'
    },
    'n3_p1': {
      question: 'Cuantos gatos aparecen en este juego?',
      answers: ['2', 'dos'],
      hint: 'Cuenta los jugadores'
    },
    'n4_p1': {
      question: 'Que lugar prefieres, playa o montana?',
      answers: ['playa', 'montana'],
      hint: 'Personaliza esta pregunta en custom-content.js'
    },
    'n5_p1': {
      question: 'En que nivel estamos ahora?',
      answers: ['5', 'cinco'],
      hint: 'Mira arriba a la izquierda'
    },
    'n6_p1': {
      question: 'Cual es nuestra comida favorita para salir a comer?',
      answers: ['pizza', 'hamburguesa', 'tacos', 'sushi'],
      hint: 'Personaliza esta pregunta en custom-content.js'
    },
    'n7_p1': {
      question: 'Quien salta mas alto cuando se suben uno encima del otro?',
      answers: ['los dos', 'ambos', 'cami', 'daniel'],
      hint: 'Trabajo en equipo'
    },
    'n8_p1': {
      question: 'Que prefieres hacer juntos un domingo?',
      answers: ['peliculas', 'ver peliculas', 'salir', 'comer', 'jugar'],
      hint: 'Personaliza esta pregunta en custom-content.js'
    },
    'n9_p1': {
      question: 'Que numero sigue despues del 9?',
      answers: ['10', 'diez'],
      hint: 'El ultimo nivel'
    },
    'n10_p1': {
      question: 'Te gusto jugar esto conmigo?',
      answers: ['si', 'obvio', 'mucho', 'claro'],
      hint: 'Solo hay una respuesta posible'
    }
  }
};
