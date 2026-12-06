/* ===========================================================================
 * dialogo-diccionario.js · DICCIONARIO del diálogo libre (v102)
 * ---------------------------------------------------------------------------
 * CONCEPTOS: grupos de palabras que significan lo mismo. El motor reconoce
 * cualquier forma de cada palabra (matar → mato, matarte, te mataré, matándola;
 * linda → lindas, lindísima, lindita), así que acá va una sola forma por palabra.
 *  v = "valor": qué tan buena (+) o mala (−) es la palabra dicha a alguien (−3 a +3).
 * Todo en minúscula y sin tildes. Incluye voseo y lunfardo rioplatense.
 * Para sumar palabras: agregarlas al final del texto de su concepto, separadas
 * por espacios. Para un concepto nuevo, copiar una línea.
 * =========================================================================== */
window.DICCIONARIO = {
  // Palabras que dan vuelta el sentido de lo que viene después ("no sos linda").
  negadores: "no nunca jamas ni tampoco nada nadie sin dejar",
  // Palabras que lo hacen más fuerte ("re linda", "muy tonta").
  intensificadores: "muy re recontra super mega tan demasiado bastante sumamente extremadamente terriblemente reverenda remil",
  // Palabras de pregunta.
  interrogativos: "que quien quienes como donde cuando cual cuales cuanto cuanta cuantos por porque acaso sabes conoces",
  // Pronombres que retoman lo último que se habló ("¿y ella?", "contame más de eso").
  retoman: "ella el eso esa ese esas esos aquello aquella su sus suyo suya mas",

  conceptos: {
    // ---------- Saludos y cortesía ----------
    SALUDO: { v: 1, w: "hola holis holi buenas buendia saludo ey hey alo wenas buenardas que_onda buen_dia buenas_tardes buenas_noches" },
    DESPEDIDA: { v: 0, w: "chau chao adios hasta_luego nos_vemos me_voy luego hasta_pronto hasta_manana bye nos_re_vimos me_retiro" },
    GRACIAS: { v: 2, w: "gracias agradecer agradecido agradecida agradezco gracia mil_gracias te_debo una_genia un_capo" },
    PERDON: { v: 1, w: "perdon perdonar disculpa disculpar lamentar siento perdoname disculpame me_equivoque culpa error arrepentir arrepentido arrepentida" },
    POR_FAVOR: { v: 1, w: "porfa porfavor por_favor porfis plis please te_pido" },

    // ---------- Sí / no ----------
    SI: { v: 0, w: "si dale ok okey okay vale claro obvio bueno listo exacto correcto afirmativo seguro joya perfecto de_una sisi of_course" },
    NO_RESP: { v: 0, w: "nah nop nope negativo para_nada ni_loca ni_loco ni_ahi ni_en_pedo de_ninguna_manera" },

    // ---------- Halagos y cariño ----------
    BELLO: { v: 2, w: "lindo linda hermoso hermosa bonito bonita precioso preciosa bello bella guapo guapa divino divina hermosura belleza preciosura bombon diosa radiante atractivo atractiva encantadora encantador" },
    BUENO: { v: 2, w: "bueno genial excelente increible fantastico fantastica maravilloso maravillosa espectacular brillante impecable perfecto perfecta capo capa crack groso grosa idola idolo genia genio copado copada piola buenisimo buenisima admirable talentoso talentosa inteligente lista sabia sabio eficiente prolijo prolija ordenado ordenada responsable fuerte valiente" },
    ADMIRAR: { v: 2, w: "admirar respetar valorar apreciar felicitar aplaudir orgullo orgulloso orgullosa reconocer" },
    AMOR: { v: 2, w: "amor amar querer cariño carino enamorar enamorado enamorada corazon besar beso abrazo abrazar mimo mimar ternura dulce dulzura querida querido amorcito tesoro cielo vida_mia mi_vida" },
    GUSTAR: { v: 1, w: "gustar encantar fascinar flashear copar atraer agradar disfrutar" },
    CITA: { v: 1, w: "cita salir invitar cena cenar tomar_algo pasear paseo baile bailar juntos juntas noche_juntos" },

    // ---------- Insultos y desprecio ----------
    INSULTO: { v: -3, w: "tonto tonta idiota estupido estupida imbecil boludo boluda pelotudo pelotuda gil gila salame tarado tarada bobo boba burro burra inutil incapaz inepto inepta torpe zopenco necio necia mamerto forro forra basura escoria rata lacra bruja arpia vibora sorete mogolico tarambana pavo pava zapallo zapalla nabo naba otario otaria payaso payasa ridiculo ridicula patetico patetica mediocre" },
    FEO: { v: -2, w: "feo fea horrible horrendo horrenda espantoso espantosa asqueroso asquerosa repugnante desagradable gordo gorda vieja viejo arrugada sucio sucia apestoso apestosa" },
    MALO: { v: -2, w: "malo mala pesimo pesima terrible fatal desastre desastroso lamentable penoso penosa malisimo malisima cualquiera chanta trucho trucha berreta" },
    ODIO: { v: -2, w: "odiar detestar aborrecer asco repulsion despreciar desprecio harto harta podrido podrida cansar fastidio rabia bronca" },
    CALLAR: { v: -2, w: "callar callate silencio cerrar_la_boca cerra_el_pico shh basta chito" },
    BURLA: { v: -1, w: "burlar reir_de cargar gastar joder molestar boludear chicanear pinchar provocar" },

    // ---------- Violencia y amenazas ----------
    MATAR: { v: -3, w: "matar asesinar liquidar eliminar ejecutar degollar acuchillar apuñalar apunalar ahorcar quemar enterrar fusilar despachar cargarse reventar finiquitar" },
    GOLPEAR: { v: -3, w: "golpear pegar romper partir fajar cagar_a_trompadas trompada pina piña patada patear cachetada cachetear lastimar herir moler aplastar destrozar destruir" },
    AMENAZA: { v: -2, w: "cuidado arrepentir vas_a_ver te_aviso ojo amenazar advertir pagar_caro ultima_vez guarda" },
    ARMA_SACAR: { v: -1, w: "desenvainar sacar_la_espada empunar empuñar apuntar" },
    CALMA: { v: 1, w: "tranquila tranquilo calma calmar relajar relaja paz pacifico pacifica sin_problema todo_bien" },

    // ---------- Pedidos y órdenes ----------
    PEDIR: { v: 0, w: "dar prestar regalar conseguir pasar alcanzar traer necesitar querer pedir solicitar podrias podes puedes me_das me_pasas" },
    AYUDA: { v: 0, w: "ayuda ayudar socorro auxilio mano asistir apoyo apoyar colaborar sos" },
    ORDENAR: { v: -1, w: "ordenar mandar obedecer exigir cumplir apurar apurate ya_mismo ahora_mismo hacelo hazlo movete muevete" },
    COMPRAR: { v: 0, w: "comprar vender precio costar cuanto_sale cuanto_cuesta pagar cobrar trueque cambiar intercambiar" },

    // ---------- Emociones de quien habla ----------
    TRISTE: { v: -1, w: "triste tristeza llorar llanto deprimido deprimida bajon solo sola soledad extrañar extranar pena dolor angustia mal" },
    FELIZ: { v: 1, w: "feliz contento contenta alegre alegria bien re_bien de_diez barbaro joya genial emocionado emocionada" },
    ENOJO: { v: -1, w: "enojado enojada enojo furia furioso furiosa caliente calentito podrido harto harta molesto molesta irritado irritada" },
    MIEDO: { v: -1, w: "miedo asustado asustada temer terror panico cagazo nervioso nerviosa preocupado preocupada" },
    CANSADO: { v: 0, w: "cansado cansada agotado agotada fundido fundida muerto_de_sueno sueno dormir descansar siesta" },
    HAMBRE: { v: 0, w: "hambre comer comida morfar morfi cena almuerzo desayuno banquete pan carne guiso" },
    SED: { v: 0, w: "sed beber tomar trago birra cerveza vino aguardiente hidromiel agua mate licor" },

    // ---------- Risa ----------
    RISA: { v: 1, w: "jaja jajaja jeje jiji ja xd lol jsjs jsjsjs chiste broma gracioso graciosa divertido divertida chistoso chistosa reir risa carcajada lpm" },

    // ---------- Cosas del mundo del juego ----------
    ORO: { v: 0, w: "oro plata dinero moneda guita mango mangos tarasca fortuna tesoro riqueza deuda" },
    ARMA: { v: 0, w: "arma espada hacha arco flecha lanza daga cuchillo maza martillo baston escudo alabarda espadon cadena boomerang bumeran" },
    ARMADURA: { v: 0, w: "armadura casco peto coraza escudo hombrera grebas guantelete ropa traje equipo" },
    POCION: { v: 0, w: "pocion elixir remedio curar cura vendas hierba hierbas antidoto" },
    INVENTARIO: { v: 0, w: "inventario registro planilla lista anotar anotacion cuentas carga cargas deposito almacen" },
    ORDEN: { v: 1, w: "orden prolijo prolijidad limpio limpieza organizado organizada organizar ordenado ordenada" },
    DESORDEN: { v: -1, w: "desorden lio quilombo bardo caos mugre roto perdido perdida sucio desastre" },
    PELEA: { v: 0, w: "pelea combate batalla guerra lucha luchar pelear enfrentamiento ronda mision mazmorra" },
    MONSTRUO: { v: 0, w: "monstruo bestia lobo minotauro cerdo slime espectro demonio esqueleto murcielago jefe enemigo enemigos" },
    MUERTE: { v: -1, w: "muerte morir muerto muerta cadaver tumba sangre" },
    MAGIA: { v: 0, w: "magia hechizo conjuro tomo runa runas elemento fuego hielo rayo veneno oscuridad luz" },
    CAMPAMENTO_C: { v: 0, w: "campamento fogata tienda tiendas carpa carpas carreta carretas fuego guardia" },
    GRUPO: { v: 0, w: "grupo equipo compañeras companeras compañera companera aliadas aliados escuadra tropa banda chicas" },
    TRABAJO: { v: 0, w: "trabajo laburo oficio tarea deber funcion puesto cargo dedicar ocupar" },
    FAMILIA: { v: 0, w: "familia madre padre mama papa hermana hermano hija hijo abuela abuelo tia tio prima primo" },
    CLIMA: { v: 0, w: "clima frio calor lluvia llover viento nieve sol tormenta nublado" },

    // ---------- Preguntas de charla ----------
    ESTADO: { v: 0, w: "como_estas como_andas como_va como_te_va todo_bien que_tal como_te_sentis como_anda_todo que_contas" },
    IDENTIDAD: { v: 0, w: "quien_sos quien_eres como_te_llamas tu_nombre presentate quien_es_usted" },
    OPINAR: { v: 0, w: "opinar pensar creer parecer saber conocer contar hablar explicar" },
  },
};
