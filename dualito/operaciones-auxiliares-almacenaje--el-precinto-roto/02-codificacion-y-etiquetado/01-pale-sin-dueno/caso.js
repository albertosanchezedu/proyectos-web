/* Dualito y el palé sin dueño · guion del caso (hilo de historias), v4 29-12 (retos más exigentes, teoría antes, una frase por objeto).
   Explicación en motor/GUION_PALE.md. Reglas en motor/GUION.md.
   Sin esc en una línea = la colocación sigue como estaba.
   «Qué desastre» (tirar la toalla) lo pone el motor según quien plantea el reto.
   Datos de etiquetas (no cambiar sin cambiar GUION_PALE.md):
   - Palé:            (00)384123450000000127 (02)18412345678902 (37)48 (17)270315 (10)L2703
   - Cajas de Aitana: (01)18412345678902 (11)261120 (17)270630 (10)L2706  ((11) = fabricación, señuelo)
   - Hoja de ruta: Mercería …0172 · Taller …0127 · Distrito Cero …0363
   - Bote: EAN-13 8412345678905 · Caja: ITF-14 18412345678902  */
window.CASO = {
  titulo: ['y el', 'palé sin dueño'],
  gente: { rep:{ nombre:'Repartidora' }, ser:{ nombre:'Serigrafista' } },
  pasos: [
    { k:'lugar', tipo:'Oficina', nombre:'Dual&Co.', hora:'9:05', fondo:'puerta' },

    { k:'charla', id:'puerta', fondo:'puerta', objetivo:'Llamar a la puerta', lineas: [
      ['alb','ALB_D02_der','¿Sí? ¡Pasa, pasa, que está abierto!', {esc:{izq:'alb'}, espera:'puerta'}],
      ['alb','ALB_D01_der','¡Ah, mira! Ya ha llegado nuestro fichaje en prácticas.'],
      ['alb','ALB_D04_der','Llegas en buen momento. Esta mañana tampoco va a ser tranquila.']
    ]},

    { k:'charla', id:'llegada', fondo:'oficina', objetivo:'Conocer al equipo', lineas: [
      ['alb','ALB_D02_der','Pasa, que aquí hay alguien que no ha parado desde las siete.', {esc:{izq:'alb'}}],
      ['alb','ALB_D01_der','Dualito, ¿estás por ahí?'],
      ['dua','dn_11','¡Hola, hola! ¡Por fin llegas! Tengo la agenda a punto.', {esc:{izq:'alb', dua:'der'}}],
      ['dua','dn_09','Ya sabes: me sé los datos de todos los clientes.'],
      ['alb','ALB_D02_der','Y lo presume cada vez que puede. Nuestro asistente, señoras y señores.'],
      ['dua','dua_06','Por ejemplo: a las 9:15 tienes cita con Aitana.'],
      ['alb','ALB_D04_der','Aitana, la de Distrito Cero. Su tienda de ropa, aquí al lado, va lanzada.'],
      ['alb','ALB_D02_der','Quien empezó pintando sudaderas en casa… y mírala ahora.'],
      ['dua','dua_04','¡Pues ya viene! La oigo por el pasillo.'],
      ['dua','dua_05','Y viene… corriendo. Eso no es buena señal.'],
      ['ait','AIT_D07','¡Hola! Perdón, perdón… vengo corriendo.', {esc:{izq:'alb', dua:'conIzq', der:'ait'}}],
      ['ait','AIT_D04','¡Anda, alguien nuevo! Mejor, porque os necesito.'],
      ['ait','AIT_D01','Venía a mi cita, pero me acaba de pasar algo rarísimo.'],
      ['alb','ALB_D02_der','Siéntate y cuéntanos. ¿Qué ha pasado?'],
      ['ait','AIT_D07','Me han dejado un palé enorme en la puerta de la tienda.'],
      ['ait','AIT_D05','¡Y yo solo pedí dos cajas de pintura para las sudaderas!'],
      ['alb','ALB_D01_der','¿Y quién lo ha traído?'],
      ['ait','AIT_D01','La repartidora. Está al lado y me espera para que firme.'],
      ['alb','ALB_D03_der','Primero hay que entenderlo. Luego decides.'],
      ['alb','ALB_D02_der','Dualito, apúntalo todo. Que no se nos escape nada.'],
      ['dua','dua_03','¡Apuntado! Va directo a mi cuaderno.'],
      ['dua','dua_06','Mi cuaderno está aquí arriba. Tócalo y mira qué llevamos.', {esc:{dua:'izq'}, espera:'abrirCuaderno'}],
      ['dua','dua_09','Tus puntos, tus chispas y todo lo que vayamos descubriendo.'],
      ['dua','dua_06','Cuando quieras, toca fuera para cerrarlo.', {espera:'cerrarCuaderno'}],
      ['ait','AIT_D04','Os he traído el albarán y mi pedido. Están en la mesa.', {esc:{izq:'alb', dua:'conIzq', der:'ait'}}],
      ['alb','ALB_D02_der','Perfecto. Échale un vistazo a todo lo que hay en la mesa.'],
      ['alb','ALB_D01_der','Si algo no cuadra, seguro que lo ves.'],
      ['dua','dua_03','¡Te acompaño! Mirar es lo que mejor se me da.']
    ]},

    { k:'investigar', id:'inv_oficina', fondo:'oficina', objetivo:'Revisar lo que trae Aitana', tutorial:true,
      guia: {
        mueve:  'Arrastra para mirar por la {lugar}. ¡Sin miedo!',
        zoom:   '¿Ves eso que brilla? Pellizca para acercarte.',
        zoomPC: '¿Ves eso que brilla? Acércate con la rueda o con dos dedos en el trackpad.',
        pista:  '¡Ahí hay algo! Tócalo y lo apunto.',
        chispa: 'Lo curioso a veces esconde una chispa. ¡Guárdalas! Con ellas desbloqueas pistas en los retos.',
        radar:  '¿Una pista se resiste? Toca mi visor, abajo a la derecha. Luego descanso 25 segundos.',
        fin:    '¡Listo! A buscar.'
      },
      pistas: [
        { t:'La carpeta gris', d:'El albarán que trae Aitana: «Distrito Cero · 2 cajas de pintura textil».', mem:'Albarán: 2 cajas.' },
        { t:'El portátil', d:'La ficha de Distrito Cero. Último pedido: 2 cajas de pintura textil.', mem:'Pedido: 2 cajas.' },
        { t:'Las cajitas de cartón', d:'Muestras de etiquetas: la de un bote, la de una caja y la de un palé.', mem:'Muestras de etiquetas.', reto:'R1' }
      ],
      cosas: [
        { t:'La taza', d:'Café frío. Alguien ha madrugado más que tú.' },
        { t:'La planta', d:'Está mejor cuidada que algunos escaparates.' },
        { t:'Las telas', d:'Muestras de tela de otro cliente. Hoy no tocan.' },
        { t:'El patito', chispa:true, d:'Un patito de goma… ¡con una chispa debajo!' },
        { t:'La etiqueta de la cortina', chispa:true, d:'Una etiqueta olvidada en la cortina. ¡Escondía una chispa!' },
        { t:'El avión de papel', d:'Alguien ha hecho un avión con un folio. No ha llegado muy lejos.' },
        { t:'Los cojines', d:'Cojines con dibujos. Muy cómodos, pero hay trabajo.' },
        { t:'El cartel DUAL & CO.', d:'DUAL & CO. Bien grande, por si se te olvida dónde estás.' },
        { t:'La lámpara', d:'Encendida a plena luz del día. Alguien se la ha dejado.' },
        { t:'La caja bajo el sillón', d:'Una caja de cables viejos. Mejor no abrirla.' }
      ]
    },

    { k:'charla', id:'tras_oficina', fondo:'oficina', objetivo:'Ir a la tienda', lineas: [
      ['ait','AIT_D02','Entonces… mi albarán dice dos cajas.', {esc:{izq:'alb', dua:'conIzq', der:'ait'}}],
      ['dua','dua_06','Y en tu ficha, tu último pedido también: dos cajas.'],
      ['ait','AIT_D07','¿Y qué hace un palé entero en mi puerta?'],
      ['alb','ALB_D03_der','Eso nos lo dirá la etiqueta del palé. Hay que verla.'],
      ['alb','ALB_D01_der','Voy con vosotros. Un palé misterioso no me lo pierdo.'],
      ['ait','AIT_D04','¡Genial! Está aquí al lado, son dos minutos.'],
      ['dua','dua_03','¡Yo también voy! Llevo tu ficha encima.'],
      ['nar',null,'Salís con Aitana hacia su tienda. La repartidora no tiene toda la mañana.', {boton:'Ir a la tienda'}]
    ]},

    { k:'lugar', tipo:'Acera', nombre:'Distrito Cero', hora:'9:20', fondo:'acera' },

    { k:'charla', id:'acera', fondo:'acera', objetivo:'Revisar el palé', lineas: [
      ['ait','AIT_D01','Ahí lo tenéis. Ocupa media acera.', {esc:{izq:'alb', dua:'conIzq', der:'ait'}}],
      ['ait','AIT_D07','Los vecinos ya me miran como si me estuviera mudando.'],
      ['alb','ALB_D04_der','Lleva dos hojas pegadas. Eso es buena señal.'],
      ['dua','dua_06','La de la izquierda es la etiqueta logística del palé.']
    ]},
    { k:'imagen', foto:'inserto_etiqueta.jpg' },
    { k:'charla', id:'acera_b', fondo:'acera', objetivo:'Revisar el palé', lineas: [
      ['ait','AIT_D02','¿Y todos esos números entre paréntesis?', {esc:{izq:'alb', dua:'conIzq', der:'ait'}}],
      ['alb','ALB_D04_der','Cada paréntesis avisa de qué dato viene justo detrás.'],
      ['dua','dua_06','¡Me los sé! El (37) es cuántas cajas lleva.'],
      ['dua','dua_02','El (17), caducidad. Y al revés: año, mes, día.'],
      ['ait','AIT_D07','¿Al revés? Menudo lío…'],
      ['alb','ALB_D02_der','270315: año 27, mes 03, día 15. Se lee en parejas.'],
      ['alb','ALB_D04_der','Antes de tocar nada, se mira todo. Adelante.'],
      ['dua','dua_03','¡Y fíjate en todo lo que te parezca curioso!']
    ]},

    { k:'investigar', id:'inv_acera', fondo:'acera', objetivo:'Revisar el palé',
      pistas: [
        { t:'La hoja de la izquierda', d:'La etiqueta logística del palé, llena de números entre paréntesis.', mem:'Etiqueta GS1-128 del palé.', reto:'R2' },
        { t:'La hoja de la derecha', d:'«Entregar en el número 21». Distrito Cero es el 12.', mem:'El palé va al número 21.' },
        { t:'Las cajas de abajo', d:'Dos cajas con la esquina aplastada.', mem:'Hay cajas dañadas.' },
        { t:'La caja abierta', d:'Botes de pintura textil, iguales a los que pidió Aitana.', mem:'Misma pintura que la de Aitana.' }
      ],
      cosas: [
        { t:'El olivo', d:'Un olivo precioso. Aitana lo riega cada mañana.' },
        { t:'La sudadera amarilla', d:'Una sudadera pintada a mano. Esto lo ha hecho Aitana.' },
        { t:'Las zapatillas', d:'Zapatillas pintadas. Dan ganas de entrar a comprar.' },
        { t:'El muñeco de la maceta', chispa:true, d:'Un muñequito escondido en la maceta. ¡Tenía una chispa!' },
        { t:'La polaroid de la maceta', chispa:true, d:'La foto del día que abrió la tienda. ¡Y detrás, una chispa!' },
        { t:'La boca de metro', d:'La boca de metro. Por aquí pasa muchísima gente.' },
        { t:'El cartel DISTRITO CERO', d:'DISTRITO CERO, con su estrella naranja. Se ve desde lejos.' },
        { t:'La puerta de la tienda', d:'Cerrada hasta que esto se aclare. Aitana no quiere líos.' }
      ]
    },

    { k:'charla', id:'tras_acera', fondo:'acera', objetivo:'Hablar con la repartidora', lineas: [
      ['ait','AIT_D02','Y la otra hoja dice «número 21». Mi tienda es el 12.', {esc:{izq:'alb', dua:'conIzq', der:'ait'}}],
      ['alb','ALB_D02_der','Ahí lo tienes. Y mira quién viene por ahí.'],
      ['rep','REP_D03_der','¡Ya estoy aquí! ¿Firmamos? Me quedan veinte entregas.', {esc:{izq:'rep', dua:'conDer', der:'ait'}}],
      ['ait','AIT_D06','Lo siento, pero no puedo firmar. Esto no es mío.'],
      ['rep','REP_D02_der','¿Cómo que no? Pone pintura textil, como lo tuyo.'],
      ['ait','AIT_D04','Ya, pero trae 48 cajas. Y aquí pone «número 21».'],
      ['rep','REP_D04_der','¿El 21? ¡Ay, no! En el 21 hay una mercería y un taller.'],
      ['rep','REP_D05_der','Y llevo un palé para cada uno. ¡Son idénticos!'],
      ['ait','AIT_D05','¿Y cómo sabemos cuál es cuál?']
    ]},
    { k:'reto', reto:'R3' },

    { k:'charla', id:'resolucion', fondo:'acera', objetivo:'Devolver el palé', lineas: [
      ['rep','REP_D06_der','¡La B, la del taller! Menos mal que no lo dejé en la mercería.', {pos:{ait:'AIT_D04'}, esc:{izq:'rep', dua:'conDer', der:'ait'}}],
      ['rep','REP_D02_der','Si llega a firmar otra persona, me paso la tarde arreglándolo.'],
      ['ser','SER_D02_der','Perdonad, soy del taller del 21. ¿Ese palé no será el mío?', {esc:{izq:'ser', dua:'conDer', der:'ait'}}],
      ['ait','AIT_D06','¡Es tuyo! Lo esperabas tú en el 21. Casi me lo quedo sin querer.'],
      ['ser','SER_D01_der','Son mis tintas para camisetas. Hoy tengo un pedido enorme.'],
      ['ser','SER_D03_der','Oye… ¿tú eres la de las sudaderas pintadas? Me encantan.'],
      ['ait','AIT_D08','¡Sí! ¿De verdad?'],
      ['ser','SER_D04_der','Si algún día quieres encargar estampados, mi taller está en el 21.'],
      ['dua','dua_03','¡Apuntado! Un posible proveedor de estampación para Aitana.'],
      ['rep','REP_D02_der','Bueno, y ahora lo tuyo de verdad: tus dos cajas.', {esc:{izq:'rep', dua:'conDer', der:'ait'}}],
      ['ait','AIT_D08','¡Por fin! Esta vez lo reviso antes de firmar.']
    ]},
    { k:'reto', reto:'R4' },

    { k:'charla', id:'vuelta', fondo:'acera', objetivo:'Volver a la oficina', lineas: [
      ['ait','AIT_D04','En fecha y son dos. Ahora sí: firmado.', {esc:{izq:'rep', dua:'conDer', der:'ait'}}],
      ['rep','REP_D06_der','¡Gracias! Y perdón por el lío. ¡Que vaya genial la tienda!'],
      ['rep','REP_D03_der','Me voy, que el taller espera su palé.'],
      ['alb','ALB_D02_der','Misión cumplida. Volvemos a la oficina y terminamos tu cita.', {esc:{izq:'alb', dua:'conIzq', der:'ait'}}],
      ['ait','AIT_D08','¡Vamos! Hoy he aprendido más que en un mes.'],
      ['nar',null,'El palé se va al taller, y las pinturas, a la tienda.', {boton:'Volver a la oficina'}]
    ]},

    { k:'lugar', tipo:'Oficina', nombre:'Dual&Co.', hora:'10:30', fondo:'oficina' },

    { k:'charla', id:'final', fondo:'oficina', objetivo:'Cerrar el caso', lineas: [
      ['alb','ALB_D02_der','Bueno, menudo comienzo de mañana.', {pos:{ait:'AIT_D04'}, esc:{izq:'alb', dua:'conIzq', der:'ait'}}],
      ['ait','AIT_D04','Un palé que no era de nadie… hasta que leímos la etiqueta.'],
      ['dua','dua_06','El SSCC lo llevó al taller del 21.'],
      ['ait','AIT_D06','Y yo casi firmo 48 cajas sin mirar.'],
      ['alb','ALB_D03_der','Un albarán no se firma sin comprobar lo que llega.'],
      ['alb','ALB_D02_der','Hoy has leído un palé como un profesional.'],
      ['ait','AIT_D08','Pues ya sé a quién avisar la próxima vez.'],
      ['dua','dn_09','Lo he guardado todo. ¡Ya sé leer palés!']
    ]},

    { k:'cierre', lineas: ['Un palé sin dueño.', 'Una etiqueta que nadie había leído.', 'Y alguien nuevo que supo leerla.'] },

    { k:'charla', id:'gancho', fondo:'oficina', objetivo:'Cerrar el caso', lineas: [
      ['dua','dua_04','¿Dual&Co.? ¿Una caja sin etiqueta?', {esc:{dua:'izq'}}],
      ['dua','dua_02','Tranquila. De esto ya me encargo yo.']
    ]},

    { k:'final' }
  ],

  retos: {
    R1: { n:1, nombre:'Una etiqueta para cada cosa', puntos:25, quien:'alb', toalla:'Menos mal que Dualito sabía resolverlo.',
      charla: [
        ['alb','ALB_D02_der','¡Ah, mis muestras de etiquetas! Te van a venir de lujo.'],
        ['alb','ALB_D04_der','Mira: un bote, una caja y un palé. Cada uno lleva la suya.'],
        ['ait','AIT_D02','¿Y cómo sé cuál es la de un palé? Yo solo veo rayas.'],
        ['alb','ALB_D02_der','Eso lo vas a averiguar tú. A ver qué tal se te da.']
      ],
      partes: [
        { tipo:'elegir', tab:'El palé', q:'¿Cuál es la etiqueta de un palé?', ok:2, ops:[
          { cod:'ean13', cab:['Etiqueta de','EAN-13'], tit:'Un bote', hr:'8412345678905' },
          { cod:'itf14', cab:['Etiqueta de','ITF-14'], tit:'Una caja', hr:'18412345678902' },
          { cod:'gs1',   cab:['Etiqueta de','GS1-128'], tit:'Un palé', hr:'(00)384123450000000127' }
        ]},
        { tipo:'elegir', tab:'La caja', q:'¿Y cuál lleva cada caja de botes?', ok:1, ops:[
          { cod:'ean13', cab:['Etiqueta de','EAN-13'], tit:'Un bote', hr:'8412345678905' },
          { cod:'itf14', cab:['Etiqueta de','ITF-14'], tit:'Una caja', hr:'18412345678902' },
          { cod:'gs1',   cab:['Etiqueta de','GS1-128'], tit:'Un palé', hr:'(00)384123450000000127' }
        ]}
      ],
      pistas: ['La del palé lleva datos entre paréntesis.', 'La de la caja tiene un marco grueso alrededor de las barras.'],
      como: [
        ['Piensa en el tamaño', 'Un bote es una unidad. Varias van en una caja. Muchas cajas, en un palé.'],
        ['Mira el formato', 'EAN-13: 13 cifras. ITF-14: 14 cifras y un marco grueso. GS1-128: datos entre paréntesis.'],
        ['Relaciona', 'Cada tamaño tiene su código.']
      ],
      solucion: 'Palé: GS1-128. Caja: ITF-14.',
      explicacion: 'El bote lleva EAN-13; la caja, ITF-14, con su marco grueso; y el palé, GS1-128, que junta varios datos, cada uno con su número entre paréntesis.',
      clave: ['Una etiqueta por tamaño', 'Bote: EAN-13. Caja: ITF-14. Palé: GS1-128.'],
      despues: [
        ['alb','ALB_D02_der','¡Eso es! Así se resuelven los retos.'],
        ['alb','ALB_D04_der','Sigue mirando la mesa. Algo me dice que hay más.']
      ]
    },

    R2: { n:2, nombre:'¿Cuántas cajas trae?', puntos:25, quien:'ait', toalla:'Menos mal que Dualito sabía resolverlo.',
      charla: [
        ['ait','AIT_D01','Vale… aquí hay un montón de números entre paréntesis.'],
        ['alb','ALB_D02_der','Ya sabes cómo se lee: cada paréntesis, su dato.'],
        ['ait','AIT_D04','Pues yo solo quiero saber una cosa. ¿Me ayudas?']
      ],
      partes: [
        { tipo:'escribir', tab:'Leer la cantidad', q:'¿Cuántas cajas trae este palé?',
          etiqueta:{ cod:'gs1', hr:'(00)384123450000000127 (02)18412345678902 (37)48 (17)270315 (10)L2703' },
          campos:[ { t:'Cajas', n:2, ok:'48' } ], hecho:'48 cajas' },
        { tipo:'decision', tab:'Decidir', q:'El albarán de Aitana dice 2 cajas. ¿Qué hace?',
          etiqueta:{ cod:'gs1', hr:'(00)384123450000000127 (02)18412345678902 (37)48 (17)270315 (10)L2703' },
          ops:['Firma el albarán', 'No firma y avisa a la repartidora'], ok:1 }
      ],
      pistas: ['Las cajas las cuenta el (37). Lee lo que va justo detrás.', 'Si lo que llega no coincide con el albarán, ¿firmarías?'],
      como: [
        ['Busca el (37)', 'En la línea de números, localiza el (37).'],
        ['Lee lo que sigue', 'Las cifras hasta el siguiente paréntesis son las cajas.'],
        ['Compara', 'Si no coincide con el albarán, no se firma.']
      ],
      solucion: '48 cajas. No se firma.',
      explicacion: 'El (37) dice cuántas cajas lleva el palé: 48. El albarán de Aitana dice 2. Si lo que llega no coincide con lo pedido, no se firma.',
      clave: ['48 cajas, no 2', 'El (37) dice 48. El albarán, 2. No se firma.'],
      despues: [
        ['ait','AIT_D04','Cuarenta y ocho cajas… y yo pedí dos. No firmo.'],
        ['alb','ALB_D02_der','Bien dicho. Sigue mirando, que aún quedan cosas por ver.']
      ]
    },

    R3: { n:3, nombre:'La matrícula del palé', puntos:25, quien:'dua', toalla:'Menos mal que Alberto sabía resolverlo.',
      charla: [
        ['dua','dua_09','¡Tranquilas! Cada palé tiene su propio número.'],
        ['dua','dua_06','Como la matrícula de un coche: no hay dos iguales.'],
        ['dua','dua_01','Se llama SSCC. Va detrás del (00).'],
        ['rep','REP_D05_der','¡Mi hoja de ruta trae la etiqueta de cada entrega: A, B y C!'],
        ['dua','dua_03','Pues a comparar. ¡Ojo, que se parecen mucho!']
      ],
      partes: [
        { tipo:'elegir', q:'¿A qué entrega de la hoja de ruta pertenece este palé?', ok:1,
          etiqueta:{ cod:'gs1', hr:'(00)384123450000000127 (02)18412345678902 (37)48 (17)270315 (10)L2703' },
          ops:[
          { cod:'gs1', cab:['Entrega','A'], tit:'Nº 21', hr:'(00)384123450000000172 (02)18412345678902 (37)48 (17)270315 (10)L2703' },
          { cod:'gs1', cab:['Entrega','B'], tit:'Nº 21', hr:'(00)384123450000000127 (02)18412345678902 (37)48 (17)270315 (10)L2703' },
          { cod:'gs1', cab:['Entrega','C'], tit:'Nº 12', hr:'(00)384123450000000363 (02)18412345678902 (37)2 (17)270630 (10)L2706' }
        ]}
      ],
      pistas: ['La matrícula del palé es el número que va detrás del (00).', 'Los dos del 21 solo cambian en las últimas cifras. Míralas una a una.'],
      como: [
        ['Copia el número', 'Apunta en papel las cifras que van detrás del (00) en la etiqueta del palé.'],
        ['Compara', 'Busca en la hoja de ruta el número idéntico, cifra a cifra.'],
        ['Decide', 'La entrega con el mismo número es la dueña del palé.']
      ],
      solucion: 'Entrega B: el taller de serigrafía del 21.',
      explicacion: 'El SSCC, detrás del (00), es la matrícula de cada palé. Los dos del 21 son idénticos en todo lo demás: solo la entrega B, la del taller de serigrafía, acaba en …0127.',
      clave: ['El dueño del palé', 'Su SSCC coincide con el del taller de serigrafía del 21.'],
      despues: []
    },

    R4: { n:4, nombre:'Esta vez, sí', puntos:25, quien:'ait', toalla:'Menos mal que Dualito sabía resolverlo.',
      charla: [
        ['dua','dua_03','¡Bien pensado! La pintura textil también caduca.'],
        ['dua','dua_05','Uy, esta etiqueta lleva dos fechas. ¡Cuidado!'],
        ['ait','AIT_D04','Pues vamos a mirarla juntos antes de firmar.']
      ],
      partes: [
        { tipo:'escribir', tab:'Leer la fecha', q:'¿Cuándo caducan las pinturas?',
          etiqueta:{ cod:'gs1', hr:'(01)18412345678902 (11)261120 (17)270630 (10)L2706' },
          campos:[ { t:'Día', n:2, ok:'30' }, { t:'Mes', n:2, ok:'06' }, { t:'Año', n:2, ok:'27' } ],
          hecho:'30/06/2027' },
        { tipo:'decision', tab:'Decidir', q:'Hoy es 1 de diciembre de 2026. Llegan 2 cajas, como dice el albarán. ¿Qué hace?',
          etiqueta:{ cod:'gs1', hr:'(01)18412345678902 (11)261120 (17)270630 (10)L2706' },
          ops:['Firma el albarán', 'No firma'], ok:0 }
      ],
      pistas: ['La caducidad es la del (17). La otra fecha es cuándo se fabricó.', 'Se lee en parejas: año, mes y día.'],
      como: [
        ['Busca el (17)', 'Localiza el (17) en la etiqueta de la caja.'],
        ['Parte en tres', 'Las seis cifras son año, mes y día.'],
        ['Compara', 'Si la fecha no ha pasado y la cantidad coincide, se firma.']
      ],
      solucion: '30/06/2027. Se firma.',
      explicacion: 'El (17) es la caducidad: 270630 es el 30 de junio de 2027. El (11), 261120, es la fecha de fabricación: no cuenta. Está en fecha y llegan las 2 cajas del albarán, así que se firma.',
      clave: ['Pedido correcto', '2 cajas en fecha. Albarán firmado.'],
      despues: []
    }
  }
};
