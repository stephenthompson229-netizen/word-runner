/* SPANISH: useful vocabulary, phrases, verbs and short conversations, for somebody who has learned it at school for two or three years (Years 7 to 9). It is the Spanish of Spain.
   Laid out exactly like questions.js:  level | question | right answer | wrong | wrong | wrong | why
   Most words are asked in both directions, and the reason under the answer shows the word in a sentence. ____ is a gap.
   Topic names here must be different from the ones in the other question files. */
const SPANISH = {
  esyou: {
    name: 'My family and me',
    rows: `
e|What does “el hermano” mean?|brother|cousin|grandfather|parents|“Mi hermano tiene diez años” means “My brother is ten years old”.
m|How do you say “brother” in Spanish?|el hermano|la madre|la tía|el hijo único|“Mi hermano tiene diez años” means “My brother is ten years old”.
e|What does “la tía” mean?|aunt|only child|brother|cousin|“Mi tía vive en Leeds” means “My aunt lives in Leeds”.
m|How do you say “aunt” in Spanish?|la tía|el hijo único|el hermano|el abuelo|“Mi tía vive en Leeds” means “My aunt lives in Leeds”.
e|What does “el abuelo” mean?|grandfather|brother|mother|parents|“Mi abuelo es muy simpático” means “My grandfather is very nice”.
m|How do you say “grandfather” in Spanish?|el abuelo|los padres|el hermano|la tía|“Mi abuelo es muy simpático” means “My grandfather is very nice”.
e|What does “el primo” mean?|cousin|brother|only child|parents|“Mi primo juega al rugby” means “My cousin plays rugby”.
m|How do you say “cousin” in Spanish?|el primo|el hermano|el hijo único|la madre|“Mi primo juega al rugby” means “My cousin plays rugby”.
e|What does “los padres” mean?|parents|aunt|only child|brother|“Mis padres son ingleses” means “My parents are English”.
m|How do you say “parents” in Spanish?|los padres|el hijo único|la madre|el primo|“Mis padres son ingleses” means “My parents are English”.
e|What does “el hijo único” mean?|only child|brother|aunt|mother|“Soy hijo único” means “I am an only child”.
h|How do you say “only child” in Spanish?|el hijo único|los padres|la tía|el abuelo|“Soy hijo único” means “I am an only child”.
e|What does “la madre” mean?|mother|cousin|aunt|brother|“Mi madre es profesora” means “My mother is a teacher”.
m|How do you say “mother” in Spanish?|la madre|los padres|el abuelo|la tía|“Mi madre es profesora” means “My mother is a teacher”.
e|What does “alto” mean?|tall|short|young|old|“Mi padre es alto” means “My dad is tall”.
m|How do you say “tall” in Spanish?|alto|bajo|delgado|guapo|“Mi padre es alto” means “My dad is tall”.
e|What does “bajo” mean?|short|tall|young|old|“Mi hermana es baja” means “My sister is short”.
m|How do you say “short” in Spanish?|bajo|delgado|viejo|joven|“Mi hermana es baja” means “My sister is short”.
e|What does “joven” mean?|young|old|slim|short|“Mi profesora es joven” means “My teacher is young”.
m|How do you say “young” in Spanish?|joven|guapo|bajo|alto|“Mi profesora es joven” means “My teacher is young”.
e|What does “guapo” mean?|good-looking|short|tall|young|“El actor es muy guapo” means “The actor is very good-looking”.
m|How do you say “good-looking” in Spanish?|guapo|joven|viejo|bajo|“El actor es muy guapo” means “The actor is very good-looking”.
e|What does “viejo” mean?|old|good-looking|young|slim|“Mi perro es viejo” means “My dog is old”.
m|How do you say “old” in Spanish?|viejo|alto|delgado|joven|“Mi perro es viejo” means “My dog is old”.
e|What does “delgado” mean?|slim|good-looking|short|old|“Mi primo es alto y delgado” means “My cousin is tall and slim”.
m|How do you say “slim” in Spanish?|delgado|bajo|guapo|viejo|“Mi primo es alto y delgado” means “My cousin is tall and slim”.
m|What does “perezoso” mean?|lazy|hard-working|silly|shy|“Mi hermano es perezoso” means “My brother is lazy”.
m|How do you say “lazy” in Spanish?|perezoso|tonto|tímido|divertido|“Mi hermano es perezoso” means “My brother is lazy”.
m|What does “trabajador” mean?|hard-working|shy|chatty|silly|“Soy bastante trabajador” means “I am quite hard-working”.
h|How do you say “hard-working” in Spanish?|trabajador|hablador|perezoso|tonto|“Soy bastante trabajador” means “I am quite hard-working”.
m|What does “divertido” mean?|fun|shy|chatty|silly|“Mi mejor amigo es divertido” means “My best friend is fun”.
m|How do you say “fun” in Spanish?|divertido|perezoso|tonto|tímido|“Mi mejor amigo es divertido” means “My best friend is fun”.
m|What does “tímido” mean?|shy|fun|chatty|hard-working|“De niño era tímido” means “I was shy as a child”.
h|How do you say “shy” in Spanish?|tímido|hablador|divertido|perezoso|“De niño era tímido” means “I was shy as a child”.
m|What does “hablador” mean?|chatty|shy|fun|lazy|“Mi amiga es muy habladora” means “My friend is very chatty”.
h|How do you say “chatty” in Spanish?|hablador|tonto|perezoso|trabajador|“Mi amiga es muy habladora” means “My friend is very chatty”.
m|What does “tonto” mean?|silly|lazy|hard-working|shy|“A veces soy un poco tonto” means “I am a bit silly sometimes”.
h|How do you say “silly” in Spanish?|tonto|trabajador|hablador|tímido|“A veces soy un poco tonto” means “I am a bit silly sometimes”.
e|Which word fills the gap? // ____ trece años.|Tengo|Soy|Estoy|Hago|In Spanish you “have” your age: “Tengo trece años” means “I am thirteen”.
e|Which question asks how old somebody is?|¿Cuántos años tienes?|¿Cómo te llamas?|¿Dónde vives?|¿Cuándo es tu cumpleaños?|It means “How many years do you have?”
e|What does “¿Cómo te llamas?” mean?|What is your name?|How are you?|Where do you live?|Who is calling?|You answer “Me llamo…”
h|How do you say “I have blue eyes”?|Tengo los ojos azules|Tengo los azules ojos|Soy los ojos azules|Tengo los ojos azul|Colours go after the noun and match it: ojos is plural, so azules is too.
m|What does “tengo el pelo rizado” mean?|I have curly hair|I have straight hair|I have long hair|I have fair hair|“Liso” means straight, “largo” means long and “rubio” means fair.
h|How do you say “I get on well with my sister”?|Me llevo bien con mi hermana|Me gusta bien mi hermana|Estoy bueno con mi hermana|Llevo a mi hermana bien|“Llevarse bien con” means to get on well with somebody.
m|What does “mi hermana mayor” mean?|My older sister|My younger sister|My tall sister|My favourite sister|“Mi hermana menor” is my younger sister.
h|How do you say “My mother is tall”?|Mi madre es alta|Mi madre es alto|Mi madre está alto|Mi madre tiene alta|Madre is feminine, so the adjective ends in -a. Use “ser” for what people are like.
h|What does “se parece a su padre” mean?|He looks like his dad|He is waiting for his dad|He gets on with his dad|He appears with his dad|“Parecerse a” means to look like somebody.
m|How do you say “I live in the north of England”?|Vivo en el norte de Inglaterra|Vive en el norte de Inglaterra|Vivo en el sur de Inglaterra|Voy al norte de Inglaterra|“Vivo” is I live. “Vive” is he or she lives.
h|Which sentence means “She is more patient than me”?|Es más paciente que yo|Es menos paciente que yo|Es tan paciente como yo|Es la más paciente|“Más… que” means more than. “Tan… como” means as … as.
h|What does “nos peleamos” mean?|We argue|We hug|We meet up|We help each other|It comes from “pelearse”, to argue or fight.
`,
  },
  esschool: {
    name: 'School life',
    rows: `
e|What does “las ciencias” mean?|science|PE|history|languages|“Me encantan las ciencias” means “I love science”.
m|How do you say “science” in Spanish?|las ciencias|la informática|la educación física|la historia|“Me encantan las ciencias” means “I love science”.
e|What does “los idiomas” mean?|languages|history|art|science|“Estudio dos idiomas” means “I study two languages”.
m|How do you say “languages” in Spanish?|los idiomas|la educación física|el dibujo|la historia|“Estudio dos idiomas” means “I study two languages”.
e|What does “la informática” mean?|computing|PE|art|history|“La informática es útil” means “Computing is useful”.
h|How do you say “computing” in Spanish?|la informática|la educación física|los idiomas|las ciencias|“La informática es útil” means “Computing is useful”.
e|What does “el dibujo” mean?|art|science|languages|history|“No me gusta el dibujo” means “I do not like art”.
m|How do you say “art” in Spanish?|el dibujo|los idiomas|la historia|las ciencias|“No me gusta el dibujo” means “I do not like art”.
e|What does “la educación física” mean?|PE|art|languages|history|“Tengo educación física los lunes” means “I have PE on Mondays”.
m|How do you say “PE” in Spanish?|la educación física|la informática|las ciencias|el dibujo|“Tengo educación física los lunes” means “I have PE on Mondays”.
e|What does “la historia” mean?|history|art|computing|PE|“La historia es interesante” means “History is interesting”.
m|How do you say “history” in Spanish?|la historia|la educación física|la informática|las ciencias|“La historia es interesante” means “History is interesting”.
e|What does “el bolígrafo” mean?|pen|scissors|exercise book|pencil|“¿Tienes un bolígrafo?” means “Do you have a pen?”
m|How do you say “pen” in Spanish?|el bolígrafo|las tijeras|la regla|el lápiz|“¿Tienes un bolígrafo?” means “Do you have a pen?”
e|What does “el cuaderno” mean?|exercise book|ruler|scissors|pen|“Escribo en mi cuaderno” means “I write in my exercise book”.
m|How do you say “exercise book” in Spanish?|el cuaderno|la regla|las tijeras|el bolígrafo|“Escribo en mi cuaderno” means “I write in my exercise book”.
e|What does “el lápiz” mean?|pencil|exercise book|pen|ruler|“Necesito un lápiz” means “I need a pencil”.
m|How do you say “pencil” in Spanish?|el lápiz|la regla|el cuaderno|el bolígrafo|“Necesito un lápiz” means “I need a pencil”.
e|What does “la mochila” mean?|school bag|pencil|pen|ruler|“Mi mochila es negra” means “My school bag is black”.
m|How do you say “school bag” in Spanish?|la mochila|el bolígrafo|el cuaderno|el lápiz|“Mi mochila es negra” means “My school bag is black”.
e|What does “la regla” mean?|ruler|pen|pencil|school bag|“La regla está en la mesa” means “The ruler is on the table”.
m|How do you say “ruler” in Spanish?|la regla|el bolígrafo|las tijeras|la mochila|“La regla está en la mesa” means “The ruler is on the table”.
e|What does “las tijeras” mean?|scissors|ruler|school bag|pen|“¿Dónde están las tijeras?” means “Where are the scissors?”
m|How do you say “scissors” in Spanish?|las tijeras|el lápiz|la regla|la mochila|“¿Dónde están las tijeras?” means “Where are the scissors?”
m|What does “el patio” mean?|playground|classroom|staff room|library|“Comemos en el patio” means “We eat in the playground”.
m|How do you say “playground” in Spanish?|el patio|la biblioteca|la sala de profesores|el comedor|“Comemos en el patio” means “We eat in the playground”.
m|What does “la biblioteca” mean?|library|staff room|corridor|canteen|“Leo en la biblioteca” means “I read in the library”.
h|How do you say “library” in Spanish?|la biblioteca|el patio|el comedor|el pasillo|“Leo en la biblioteca” means “I read in the library”.
m|What does “el comedor” mean?|canteen|classroom|corridor|library|“El comedor es grande” means “The canteen is big”.
m|How do you say “canteen” in Spanish?|el comedor|la biblioteca|el patio|la sala de profesores|“El comedor es grande” means “The canteen is big”.
m|What does “el aula” mean?|classroom|corridor|canteen|playground|“El aula es moderna” means “The classroom is modern”.
h|How do you say “classroom” in Spanish?|el aula|el pasillo|el patio|el comedor|“El aula es moderna” means “The classroom is modern”.
m|What does “la sala de profesores” mean?|staff room|canteen|playground|corridor|“Está en la sala de profesores” means “He is in the staff room”.
h|How do you say “staff room” in Spanish?|la sala de profesores|el comedor|el pasillo|el patio|“Está en la sala de profesores” means “He is in the staff room”.
m|What does “el pasillo” mean?|corridor|canteen|library|staff room|“No se puede correr en el pasillo” means “You cannot run in the corridor”.
h|How do you say “corridor” in Spanish?|el pasillo|la sala de profesores|el comedor|el aula|“No se puede correr en el pasillo” means “You cannot run in the corridor”.
m|What does “los deberes” mean?|homework|marks|rules|break time|“Hago mis deberes a las cinco” means “I do my homework at five”.
m|How do you say “homework” in Spanish?|los deberes|la asignatura|las notas|el recreo|“Hago mis deberes a las cinco” means “I do my homework at five”.
m|What does “el recreo” mean?|break time|rules|school subject|marks|“Durante el recreo juego al fútbol” means “At break time I play football”.
h|How do you say “break time” in Spanish?|el recreo|los deberes|las normas|las notas|“Durante el recreo juego al fútbol” means “At break time I play football”.
m|What does “las notas” mean?|marks|school subject|answer|homework|“Saco buenas notas” means “I get good marks”.
h|How do you say “marks” in Spanish?|las notas|las normas|la respuesta|el recreo|“Saco buenas notas” means “I get good marks”.
m|What does “la respuesta” mean?|answer|marks|rules|homework|“No sé la respuesta” means “I do not know the answer”.
h|How do you say “answer” in Spanish?|la respuesta|el recreo|los deberes|la asignatura|“No sé la respuesta” means “I do not know the answer”.
m|What does “la asignatura” mean?|school subject|answer|break time|rules|“Mi asignatura favorita es la música” means “My favourite subject is music”.
h|How do you say “school subject” in Spanish?|la asignatura|el recreo|la respuesta|las notas|“Mi asignatura favorita es la música” means “My favourite subject is music”.
m|What does “las normas” mean?|rules|school subject|homework|break time|“Las normas son estrictas” means “The rules are strict”.
h|How do you say “rules” in Spanish?|las normas|las notas|los deberes|la asignatura|“Las normas son estrictas” means “The rules are strict”.
e|Which word fills the gap? // Me ____ las ciencias porque son interesantes.|gustan|gusta|gusto|gustas|Use “gustan” with a plural, such as las ciencias.
e|What does “mi profesora explica bien” mean?|My teacher explains things well|My teacher is good at sport|My teacher shouts a lot|My teacher expects a lot|“Explicar” means to explain.
h|How do you say “It is easier than maths”?|Es más fácil que las matemáticas|Es más difícil que las matemáticas|Es fácil como las matemáticas|Es menos fácil que las matemáticas|“Más fácil que” means easier than.
h|What does “las clases empiezan a las nueve menos cuarto” mean?|Lessons start at 8:45|Lessons start at 9:15|Lessons end at 8:45|Lessons start at 9:45|“Menos cuarto” means quarter to.
h|How do you say “You have to wear a uniform”?|Hay que llevar uniforme|Hay llevar uniforme|Tiene uniforme llevar|Llevar que hay uniforme|“Hay que” with an infinitive means you have to.
h|What does “está prohibido usar el móvil” mean?|You are not allowed to use your phone|You must bring your phone|You can use your phone|Your phone is broken|“Prohibido” means forbidden.
h|How do you say “I am good at Spanish”?|Se me da bien el español|Me doy bien el español|Soy bien en español|Estoy bien el español|“Se me da bien” means I am good at. “Se me da mal” means I am bad at.
h|What does “aprobar un examen” mean?|To pass an exam|To sit an exam|To fail an exam|To mark an exam|“Suspender” means to fail.
h|What does “suspender” mean at school?|To fail|To pass|To be sent home|To hang up a coat|“Suspendí el examen” means “I failed the exam”.
h|How do you say “I revise for my exams”?|Repaso para mis exámenes|Reviso a mis exámenes|Paso mis exámenes|Repito mis exámenes|“Repasar” is to revise.
e|Your teacher says “Abrid los libros”. What should you do?|Open your books|Close your books|Hand in your books|Put your books away|“Cerrad” means close.
m|Your teacher says “Levantad la mano”. What should you do?|Put your hand up|Stand up|Sit down|Wash your hands|“Levantaos” means stand up.
`,
  },
  esfree: {
    name: 'Free time and sport',
    rows: `
e|What does “nadar” mean?|to swim|to dance|to read|to sing|“Me gusta nadar en el mar” means “I like swimming in the sea”.
m|How do you say “to swim” in Spanish?|nadar|leer|cantar|descansar|“Me gusta nadar en el mar” means “I like swimming in the sea”.
e|What does “bailar” mean?|to dance|to rest|to run|to swim|“No sé bailar” means “I cannot dance”.
m|How do you say “to dance” in Spanish?|bailar|descansar|leer|escribir|“No sé bailar” means “I cannot dance”.
e|What does “cantar” mean?|to sing|to read|to swim|to dance|“Me encanta cantar” means “I love singing”.
m|How do you say “to sing” in Spanish?|cantar|bailar|descansar|nadar|“Me encanta cantar” means “I love singing”.
e|What does “correr” mean?|to run|to dance|to write|to read|“Me gusta correr en el parque” means “I like running in the park”.
m|How do you say “to run” in Spanish?|correr|descansar|bailar|leer|“Me gusta correr en el parque” means “I like running in the park”.
e|What does “leer” mean?|to read|to rest|to sing|to dance|“Prefiero leer” means “I prefer to read”.
m|How do you say “to read” in Spanish?|leer|escribir|descansar|bailar|“Prefiero leer” means “I prefer to read”.
e|What does “escribir” mean?|to write|to swim|to rest|to read|“Me gusta escribir canciones” means “I like writing songs”.
m|How do you say “to write” in Spanish?|escribir|leer|bailar|correr|“Me gusta escribir canciones” means “I like writing songs”.
e|What does “descansar” mean?|to rest|to dance|to write|to swim|“Los domingos me gusta descansar” means “On Sundays I like to rest”.
m|How do you say “to rest” in Spanish?|descansar|cantar|bailar|escribir|“Los domingos me gusta descansar” means “On Sundays I like to rest”.
m|What does “montar en bici” mean?|to ride a bike|to play the guitar|to take photos|to watch TV|“Me gusta montar en bici” means “I like riding my bike”.
m|How do you say “to ride a bike” in Spanish?|montar en bici|ver la tele|tocar la guitarra|ir de compras|“Me gusta montar en bici” means “I like riding my bike”.
m|What does “salir con mis amigos” mean?|to go out with my friends|to go shopping|to take photos|to ride a bike|“Voy a salir con mis amigos” means “I am going to go out with my friends”.
h|How do you say “to go out with my friends” in Spanish?|salir con mis amigos|ver la tele|ir de compras|tocar la guitarra|“Voy a salir con mis amigos” means “I am going to go out with my friends”.
m|What does “sacar fotos” mean?|to take photos|to play the guitar|to go shopping|to watch TV|“Me encanta sacar fotos” means “I love taking photos”.
m|How do you say “to take photos” in Spanish?|sacar fotos|salir con mis amigos|tocar la guitarra|ver la tele|“Me encanta sacar fotos” means “I love taking photos”.
m|What does “ver la tele” mean?|to watch TV|to play the guitar|to ride a bike|to go out with my friends|“No me gusta ver la tele” means “I do not like watching TV”.
h|How do you say “to watch TV” in Spanish?|ver la tele|salir con mis amigos|montar en bici|ir de compras|“No me gusta ver la tele” means “I do not like watching TV”.
m|What does “ir de compras” mean?|to go shopping|to go out with my friends|to play the guitar|to watch TV|“Odio ir de compras” means “I hate going shopping”.
m|How do you say “to go shopping” in Spanish?|ir de compras|tocar la guitarra|montar en bici|sacar fotos|“Odio ir de compras” means “I hate going shopping”.
m|What does “tocar la guitarra” mean?|to play the guitar|to ride a bike|to take photos|to watch TV|“Aprendo a tocar la guitarra” means “I am learning to play the guitar”.
h|How do you say “to play the guitar” in Spanish?|tocar la guitarra|ir de compras|ver la tele|montar en bici|“Aprendo a tocar la guitarra” means “I am learning to play the guitar”.
m|What does “siempre” mean?|always|once a week|sometimes|every day|“Siempre hago mis deberes” means “I always do my homework”.
m|How do you say “always” in Spanish?|siempre|nunca|a menudo|a veces|“Siempre hago mis deberes” means “I always do my homework”.
m|What does “a veces” mean?|sometimes|always|every day|often|“A veces juego al tenis” means “Sometimes I play tennis”.
h|How do you say “sometimes” in Spanish?|a veces|siempre|una vez a la semana|nunca|“A veces juego al tenis” means “Sometimes I play tennis”.
m|What does “nunca” mean?|never|often|sometimes|once a week|“Nunca como carne” means “I never eat meat”.
m|How do you say “never” in Spanish?|nunca|a menudo|todos los días|una vez a la semana|“Nunca como carne” means “I never eat meat”.
m|What does “a menudo” mean?|often|once a week|every day|never|“Voy a menudo al cine” means “I often go to the cinema”.
h|How do you say “often” in Spanish?|a menudo|a veces|nunca|todos los días|“Voy a menudo al cine” means “I often go to the cinema”.
m|What does “todos los días” mean?|every day|sometimes|often|always|“Entreno todos los días” means “I train every day”.
m|How do you say “every day” in Spanish?|todos los días|a menudo|siempre|a veces|“Entreno todos los días” means “I train every day”.
m|What does “una vez a la semana” mean?|once a week|often|never|always|“Nado una vez a la semana” means “I swim once a week”.
h|How do you say “once a week” in Spanish?|una vez a la semana|a veces|a menudo|siempre|“Nado una vez a la semana” means “I swim once a week”.
m|What does “el equipo” mean?|team|race|player|match|“Mi equipo es el mejor” means “My team is the best”.
m|How do you say “team” in Spanish?|el equipo|la carrera|el jugador|el partido|“Mi equipo es el mejor” means “My team is the best”.
m|What does “el partido” mean?|match|player|race|champion|“El partido empieza a las tres” means “The match starts at three”.
h|How do you say “match” in Spanish?|el partido|la carrera|el equipo|el entrenador|“El partido empieza a las tres” means “The match starts at three”.
m|What does “la carrera” mean?|race|champion|match|player|“Gané la carrera” means “I won the race”.
m|How do you say “race” in Spanish?|la carrera|el partido|el entrenador|el jugador|“Gané la carrera” means “I won the race”.
m|What does “el jugador” mean?|player|champion|coach (a trainer)|match|“Es un jugador muy rápido” means “He is a very fast player”.
h|How do you say “player” in Spanish?|el jugador|el campeón|el partido|el entrenador|“Es un jugador muy rápido” means “He is a very fast player”.
m|What does “el campeón” mean?|champion|race|team|coach (a trainer)|“Es el campeón de España” means “He is the champion of Spain”.
h|How do you say “champion” in Spanish?|el campeón|la carrera|el equipo|el partido|“Es el campeón de España” means “He is the champion of Spain”.
m|What does “el entrenador” mean?|coach (a trainer)|champion|player|match|“Mi entrenador es estricto” means “My coach is strict”.
h|How do you say “coach (a trainer)” in Spanish?|el entrenador|el equipo|el jugador|el partido|“Mi entrenador es estricto” means “My coach is strict”.
e|Which word fills the gap? // Juego ____ fútbol los sábados.|al|a la|en|el|“Jugar a” with “el fútbol” joins up to make “al fútbol”.
h|Which verb do you use for playing the piano?|tocar|jugar|hacer|llevar|“Jugar” is for sports and games. “Tocar” is for instruments.
e|What does “en mi tiempo libre” mean?|In my free time|On time|At this time|In my last lesson|“En mi tiempo libre leo” means “In my free time I read”.
h|How do you say “I do athletics”?|Hago atletismo|Juego atletismo|Toco atletismo|Soy atletismo|Use “hacer” for sports such as atletismo, natación and gimnasia.
h|What does “soy aficionado al fútbol” mean?|I am a football fan|I am a professional footballer|I am bad at football|I am a football referee|“Aficionado” means a fan.
m|What does “me encanta” mean?|I love it|I hate it|I don't mind it|I sing it|“Me encanta correr” means “I love running”.
h|How do you say “I prefer to go to the cinema”?|Prefiero ir al cine|Prefiero voy al cine|Prefiero al cine|Preferir ir al cine|After “prefiero” use the infinitive, “ir”.
h|How do you say “I have been playing tennis for two years”?|Juego al tenis desde hace dos años|Jugué al tenis hace dos años|Juego al tenis en dos años|Jugaré al tenis dos años|Spanish uses the present tense here with “desde hace”.
h|What does “solía jugar al baloncesto” mean?|I used to play basketball|I am going to play basketball|I only play basketball|I like playing basketball|“Solía” with an infinitive means “I used to”.
h|What does “ganamos dos a uno” mean?|We won 2–1|We lost 2–1|We drew|We scored 21|“Ganar” is to win, “perder” is to lose and “empatar” is to draw.
h|What does “quedamos a las seis” mean?|We are meeting at six|We are staying for six days|We left at six|We are closing at six|“Quedar” means to arrange to meet.
e|What does “me aburre” mean?|It bores me|It scares me|It makes me laugh|It tires me|“Me aburre el golf” means “Golf bores me”.
`,
  },
  esfood: {
    name: 'Food and eating out',
    rows: `
e|What does “el pan” mean?|bread|eggs|water|chicken|“Compro pan todos los días” means “I buy bread every day”.
m|How do you say “bread” in Spanish?|el pan|los huevos|la leche|el arroz|“Compro pan todos los días” means “I buy bread every day”.
e|What does “la leche” mean?|milk|water|cheese|bread|“Bebo leche por la mañana” means “I drink milk in the morning”.
m|How do you say “milk” in Spanish?|la leche|el pan|el pollo|el arroz|“Bebo leche por la mañana” means “I drink milk in the morning”.
e|What does “el queso” mean?|cheese|bread|milk|chicken|“Un bocadillo de queso, por favor” means “A cheese sandwich, please”.
m|How do you say “cheese” in Spanish?|el queso|el agua|la leche|el pescado|“Un bocadillo de queso, por favor” means “A cheese sandwich, please”.
e|What does “el pollo” mean?|chicken|water|rice|cheese|“Quiero pollo con patatas” means “I want chicken and chips”.
m|How do you say “chicken” in Spanish?|el pollo|el pescado|la leche|los huevos|“Quiero pollo con patatas” means “I want chicken and chips”.
e|What does “el pescado” mean?|fish|eggs|water|chicken|“No me gusta el pescado” means “I do not like fish”.
m|How do you say “fish” in Spanish?|el pescado|el arroz|el queso|el pan|“No me gusta el pescado” means “I do not like fish”.
e|What does “los huevos” mean?|eggs|cheese|bread|milk|“La tortilla lleva huevos” means “A Spanish omelette has eggs in it”.
m|How do you say “eggs” in Spanish?|los huevos|el pollo|el pan|el queso|“La tortilla lleva huevos” means “A Spanish omelette has eggs in it”.
e|What does “el arroz” mean?|rice|bread|eggs|water|“La paella lleva arroz” means “Paella has rice in it”.
m|How do you say “rice” in Spanish?|el arroz|el agua|el queso|el pan|“La paella lleva arroz” means “Paella has rice in it”.
e|What does “el agua” mean?|water|fish|milk|bread|“El agua está fría” means “The water is cold”.
m|How do you say “water” in Spanish?|el agua|el queso|el pan|el pollo|“El agua está fría” means “The water is cold”.
e|What does “la manzana” mean?|apple|strawberry|orange|onion|“Como una manzana cada día” means “I eat an apple each day”.
m|How do you say “apple” in Spanish?|la manzana|la naranja|la zanahoria|el plátano|“Como una manzana cada día” means “I eat an apple each day”.
e|What does “la fresa” mean?|strawberry|apple|carrot|banana|“Un helado de fresa, por favor” means “A strawberry ice cream, please”.
m|How do you say “strawberry” in Spanish?|la fresa|la manzana|el plátano|la naranja|“Un helado de fresa, por favor” means “A strawberry ice cream, please”.
e|What does “el plátano” mean?|banana|apple|strawberry|carrot|“Los corredores comen plátanos” means “Runners eat bananas”.
m|How do you say “banana” in Spanish?|el plátano|la naranja|los guisantes|la fresa|“Los corredores comen plátanos” means “Runners eat bananas”.
e|What does “la naranja” mean?|orange|banana|onion|strawberry|“Un zumo de naranja, por favor” means “An orange juice, please”.
m|How do you say “orange” in Spanish?|la naranja|el plátano|los guisantes|la manzana|“Un zumo de naranja, por favor” means “An orange juice, please”.
e|What does “la cebolla” mean?|onion|banana|apple|carrot|“Una pizza sin cebolla” means “A pizza without onion”.
m|How do you say “onion” in Spanish?|la cebolla|la manzana|la zanahoria|la fresa|“Una pizza sin cebolla” means “A pizza without onion”.
e|What does “la zanahoria” mean?|carrot|onion|orange|strawberry|“Los conejos comen zanahorias” means “Rabbits eat carrots”.
m|How do you say “carrot” in Spanish?|la zanahoria|la naranja|la manzana|los guisantes|“Los conejos comen zanahorias” means “Rabbits eat carrots”.
e|What does “los guisantes” mean?|peas|carrot|orange|onion|“Odio los guisantes” means “I hate peas”.
h|How do you say “peas” in Spanish?|los guisantes|la cebolla|el plátano|la fresa|“Odio los guisantes” means “I hate peas”.
m|What does “la cuchara” mean?|spoon|knife|glass|fork|“Necesito una cuchara para la sopa” means “I need a spoon for the soup”.
m|How do you say “spoon” in Spanish?|la cuchara|el cuchillo|la servilleta|el camarero|“Necesito una cuchara para la sopa” means “I need a spoon for the soup”.
m|What does “el tenedor” mean?|fork|spoon|knife|waiter|“Me falta un tenedor” means “I am missing a fork”.
h|How do you say “fork” in Spanish?|el tenedor|la cuchara|el vaso|el cuchillo|“Me falta un tenedor” means “I am missing a fork”.
m|What does “el cuchillo” mean?|knife|fork|spoon|napkin|“El cuchillo está sucio” means “The knife is dirty”.
m|How do you say “knife” in Spanish?|el cuchillo|la servilleta|el vaso|el camarero|“El cuchillo está sucio” means “The knife is dirty”.
m|What does “el vaso” mean?|glass|fork|knife|spoon|“Un vaso de agua, por favor” means “A glass of water, please”.
h|How do you say “glass” in Spanish?|el vaso|la servilleta|el tenedor|la cuchara|“Un vaso de agua, por favor” means “A glass of water, please”.
m|What does “la servilleta” mean?|napkin|knife|glass|spoon|“¿Me trae una servilleta?” means “Can you bring me a napkin?”
h|How do you say “napkin” in Spanish?|la servilleta|el cuchillo|el camarero|el tenedor|“¿Me trae una servilleta?” means “Can you bring me a napkin?”
m|What does “el camarero” mean?|waiter|napkin|knife|spoon|“El camarero es amable” means “The waiter is kind”.
h|How do you say “waiter” in Spanish?|el camarero|la cuchara|el cuchillo|la servilleta|“El camarero es amable” means “The waiter is kind”.
m|What does “picante” mean?|spicy|healthy|sweet|tasty|“La salsa es muy picante” means “The sauce is very spicy”.
h|How do you say “spicy” in Spanish?|picante|sano|salado|sabroso|“La salsa es muy picante” means “The sauce is very spicy”.
m|What does “sabroso” mean?|tasty|salty|healthy|raw|“El pollo está sabroso” means “The chicken is tasty”.
h|How do you say “tasty” in Spanish?|sabroso|dulce|crudo|sano|“El pollo está sabroso” means “The chicken is tasty”.
m|What does “dulce” mean?|sweet|spicy|raw|tasty|“El postre es demasiado dulce” means “The dessert is too sweet”.
m|How do you say “sweet” in Spanish?|dulce|picante|sabroso|salado|“El postre es demasiado dulce” means “The dessert is too sweet”.
m|What does “sano” mean?|healthy|raw|spicy|tasty|“Las verduras son sanas” means “Vegetables are healthy”.
h|How do you say “healthy” in Spanish?|sano|picante|dulce|sabroso|“Las verduras son sanas” means “Vegetables are healthy”.
m|What does “salado” mean?|salty|tasty|spicy|sweet|“Las patatas están saladas” means “The chips are salty”.
h|How do you say “salty” in Spanish?|salado|crudo|sabroso|dulce|“Las patatas están saladas” means “The chips are salty”.
m|What does “crudo” mean?|raw|salty|healthy|tasty|“El pescado está crudo” means “The fish is raw”.
h|How do you say “raw” in Spanish?|crudo|sano|sabroso|salado|“El pescado está crudo” means “The fish is raw”.
e|What does “tengo hambre” mean?|I am hungry|I am thirsty|I am tired|I am hot|Spanish says “I have hunger”.
e|What does “tengo sed” mean?|I am thirsty|I am hungry|I am cold|I am sleepy|Spanish says “I have thirst”.
m|You have finished your meal. How do you ask for the bill?|La cuenta, por favor|La carta, por favor|El cuento, por favor|La cocina, por favor|“La carta” is the menu, and “el cuento” is a story.
h|A waiter asks “¿Qué desea?” What does he want to know?|What you would like|How you are|Where you want to sit|If you have finished|You could answer “Quiero…” or “Para mí…”
h|How do you say “I would like a coffee”?|Me gustaría un café|Me gusta un café|Me gustó un café|Gusto un café|“Me gustaría” means I would like. It is more polite than “quiero”.
h|How do you say “I am allergic to nuts”?|Soy alérgico a los frutos secos|Tengo alérgico los frutos secos|No me gustan los frutos secos|Soy alérgico de las frutas|“Los frutos secos” are nuts.
h|What does “de primero, quiero sopa” mean?|For my starter, I want soup|I want one soup|I want soup today|First, I want a table|“De segundo” is the main course and “de postre” is dessert.
e|What does “¿Y para beber?” mean?|And to drink?|And to eat?|And for dessert?|And for breakfast?|“Beber” means to drink.
h|What does “sin gas” mean on a bottle of water?|Still|Fizzy|Cold|Free|“Con gas” means fizzy.
e|What does “una ración de patatas” mean?|A portion of potatoes|A bag of rice|A recipe for potatoes|A kilo of potatoes|A “ración” is bigger than a tapa, and is good for sharing.
h|How do you say “There isn't a spoon”?|No hay cuchara|No es cuchara|No tiene cuchara hay|No está una cuchara|“Hay” means there is or there are, and “no hay” means there isn't.
m|What does “está rico” mean when you talk about food?|It is delicious|It is expensive|It is ready|It is burnt|“Rico” also means rich, as in having money.
h|Which meal is “la merienda”?|An afternoon snack|Breakfast|Lunch|A midnight feast|Dinner in Spain is late, often after nine, so people have a snack at about five or six.
`,
  },
  estown: {
    name: 'In town and shopping',
    rows: `
e|What does “la tienda” mean?|shop|bridge|street|church|“La tienda está cerrada” means “The shop is closed”.
m|How do you say “shop” in Spanish?|la tienda|el mercado|el puente|la calle|“La tienda está cerrada” means “The shop is closed”.
e|What does “el mercado” mean?|market|bridge|the post office|street|“Hay un mercado los sábados” means “There is a market on Saturdays”.
m|How do you say “market” in Spanish?|el mercado|la iglesia|la calle|el puente|“Hay un mercado los sábados” means “There is a market on Saturdays”.
e|What does “la iglesia” mean?|church|street|shop|bus stop|“La iglesia es muy antigua” means “The church is very old”.
m|How do you say “church” in Spanish?|la iglesia|la parada de autobús|el puente|el mercado|“La iglesia es muy antigua” means “The church is very old”.
e|What does “el ayuntamiento” mean?|town hall|shop|bus stop|bridge|“El ayuntamiento está en la plaza” means “The town hall is in the square”.
h|How do you say “town hall” in Spanish?|el ayuntamiento|el mercado|el puente|la iglesia|“El ayuntamiento está en la plaza” means “The town hall is in the square”.
e|What does “Correos” mean?|the post office|shop|town hall|bridge|“Voy a Correos” means “I am going to the post office”.
m|How do you say “the post office” in Spanish?|Correos|la calle|la tienda|el puente|“Voy a Correos” means “I am going to the post office”.
e|What does “la calle” mean?|street|bridge|the post office|market|“Vivo en esta calle” means “I live on this street”.
m|How do you say “street” in Spanish?|la calle|el ayuntamiento|la iglesia|la tienda|“Vivo en esta calle” means “I live on this street”.
e|What does “el puente” mean?|bridge|town hall|shop|the post office|“Hay que cruzar el puente” means “You have to cross the bridge”.
m|How do you say “bridge” in Spanish?|el puente|Correos|la tienda|la parada de autobús|“Hay que cruzar el puente” means “You have to cross the bridge”.
e|What does “la parada de autobús” mean?|bus stop|shop|street|town hall|“¿Dónde está la parada de autobús?” means “Where is the bus stop?”
h|How do you say “bus stop” in Spanish?|la parada de autobús|la iglesia|la tienda|el puente|“¿Dónde está la parada de autobús?” means “Where is the bus stop?”
m|What does “a la derecha” mean?|on the right|straight on|in the centre|on the left|“El banco está a la derecha” means “The bank is on the right”.
m|How do you say “on the right” in Spanish?|a la derecha|en la esquina|en el centro|todo recto|“El banco está a la derecha” means “The bank is on the right”.
m|What does “a la izquierda” mean?|on the left|on the right|on the corner|at the end of the street|“Está a la izquierda” means “It is on the left”.
h|How do you say “on the left” in Spanish?|a la izquierda|al final de la calle|a la derecha|en el centro|“Está a la izquierda” means “It is on the left”.
m|What does “todo recto” mean?|straight on|on the left|on the right|at the end of the street|“Sigue todo recto” means “Carry on straight ahead”.
m|How do you say “straight on” in Spanish?|todo recto|a la izquierda|al final de la calle|en el centro|“Sigue todo recto” means “Carry on straight ahead”.
m|What does “al final de la calle” mean?|at the end of the street|straight on|on the left|on the right|“Está al final de la calle” means “It is at the end of the street”.
h|How do you say “at the end of the street” in Spanish?|al final de la calle|en la esquina|a la derecha|a la izquierda|“Está al final de la calle” means “It is at the end of the street”.
m|What does “en la esquina” mean?|on the corner|straight on|on the right|in the centre|“Hay un café en la esquina” means “There is a café on the corner”.
h|How do you say “on the corner” in Spanish?|en la esquina|a la izquierda|al final de la calle|en el centro|“Hay un café en la esquina” means “There is a café on the corner”.
m|What does “en el centro” mean?|in the centre|on the corner|straight on|on the left|“Vivo en el centro” means “I live in the centre”.
h|How do you say “in the centre” in Spanish?|en el centro|al final de la calle|en la esquina|a la derecha|“Vivo en el centro” means “I live in the centre”.
m|What does “cerca de” mean?|near|under|next to|opposite|“Vivo cerca de la playa” means “I live near the beach”.
m|How do you say “near” in Spanish?|cerca de|lejos de|detrás de|entre|“Vivo cerca de la playa” means “I live near the beach”.
m|What does “lejos de” mean?|far from|opposite|behind|near|“Está lejos de aquí” means “It is far from here”.
h|How do you say “far from” in Spanish?|lejos de|debajo de|detrás de|enfrente de|“Está lejos de aquí” means “It is far from here”.
m|What does “al lado de” mean?|next to|behind|far from|under|“Está al lado de la farmacia” means “It is next to the chemist”.
m|How do you say “next to” in Spanish?|al lado de|cerca de|debajo de|entre|“Está al lado de la farmacia” means “It is next to the chemist”.
m|What does “enfrente de” mean?|opposite|far from|under|next to|“Está enfrente del cine” means “It is opposite the cinema”.
h|How do you say “opposite” in Spanish?|enfrente de|al lado de|lejos de|entre|“Está enfrente del cine” means “It is opposite the cinema”.
m|What does “detrás de” mean?|behind|near|next to|far from|“El parque está detrás del colegio” means “The park is behind the school”.
m|How do you say “behind” in Spanish?|detrás de|enfrente de|entre|debajo de|“El parque está detrás del colegio” means “The park is behind the school”.
m|What does “debajo de” mean?|under|near|far from|between|“El gato está debajo de la mesa” means “The cat is under the table”.
h|How do you say “under” in Spanish?|debajo de|enfrente de|entre|detrás de|“El gato está debajo de la mesa” means “The cat is under the table”.
m|What does “entre” mean?|between|next to|far from|opposite|“Está entre el banco y el museo” means “It is between the bank and the museum”.
m|How do you say “between” in Spanish?|entre|al lado de|enfrente de|debajo de|“Está entre el banco y el museo” means “It is between the bank and the museum”.
m|What does “barato” mean?|cheap|expensive|closed|dirty|“Es muy barato” means “It is very cheap”.
m|How do you say “cheap” in Spanish?|barato|cerrado|sucio|abierto|“Es muy barato” means “It is very cheap”.
m|What does “caro” mean?|expensive|cheap|open|closed|“Los zapatos son caros” means “The shoes are expensive”.
h|How do you say “expensive” in Spanish?|caro|barato|cerrado|abierto|“Los zapatos son caros” means “The shoes are expensive”.
m|What does “abierto” mean?|open|closed|cheap|expensive|“El museo está abierto” means “The museum is open”.
m|How do you say “open” in Spanish?|abierto|limpio|barato|caro|“El museo está abierto” means “The museum is open”.
m|What does “cerrado” mean?|closed|clean|open|cheap|“La tienda está cerrada” means “The shop is closed”.
h|How do you say “closed” in Spanish?|cerrado|abierto|barato|limpio|“La tienda está cerrada” means “The shop is closed”.
m|What does “limpio” mean?|clean|open|expensive|cheap|“Mi barrio es limpio” means “My neighbourhood is clean”.
m|How do you say “clean” in Spanish?|limpio|abierto|cerrado|sucio|“Mi barrio es limpio” means “My neighbourhood is clean”.
m|What does “sucio” mean?|dirty|open|expensive|closed|“El río está sucio” means “The river is dirty”.
h|How do you say “dirty” in Spanish?|sucio|cerrado|barato|abierto|“El río está sucio” means “The river is dirty”.
e|What does “¿Dónde está…?” mean?|Where is…?|When is…?|Who is…?|How is…?|“¿Dónde está la estación?” means “Where is the station?”
e|What does “¿Cuánto cuesta?” mean?|How much does it cost?|How many are there?|How far is it?|What time is it?|For more than one thing, ask “¿Cuánto cuestan?”
h|How do you ask “Is there a bank near here?”|¿Hay un banco por aquí?|¿Es un banco por aquí?|¿Está un banco aquí?|¿Tiene un banco cerca?|“¿Hay…?” means “Is there…?” or “Are there…?”
h|What does “sigue todo recto y toma la segunda calle a la derecha” tell you to do?|Go straight on and take the second right|Go straight on and take the second left|Turn right twice|Turn back and take the first right|“Segunda” is second and “derecha” is right.
m|What does “cruza la plaza” mean?|Cross the square|Go round the square|Meet in the square|Turn at the park|“Cruzar” means to cross.
h|How do you say “You can go shopping”?|Se puede ir de compras|Se puede voy de compras|Se ir de compras|Puede se compras|“Se puede” with an infinitive means you can.
h|In a shop, what does “solo estoy mirando” mean?|I am just looking|I am on my own|I am in a hurry|I am looking for shoes|A useful phrase when a shop assistant offers to help.
h|What does “¿Me lo puedo probar?” mean?|Can I try it on?|Can I pay for it?|Can I return it?|Can I prove it?|“Los probadores” are the changing rooms.
h|What does “me queda pequeño” mean when you try something on?|It is too small for me|I have little left|It suits me|I need a smaller one|“Me queda bien” means it fits or suits me.
h|What does “las rebajas” mean in a shop window?|Sales|New arrivals|Closed|Opening hours|The big ones in Spain are in January and July.
e|What does a sign that says “Empuje” on a door mean?|Push|Pull|Closed|Exit|“Tire” means pull, so be careful!
h|How do you say “There is a lot to do”?|Hay mucho que hacer|Es mucho hacer|Está mucho para hago|Tiene mucho hacer que|“No hay nada que hacer” means there is nothing to do.
h|What does “lo malo es que hay mucho ruido” mean?|The bad thing is that there is a lot of noise|The bad thing is that there is a lot of traffic|The good thing is that it is quiet|The worst road is very noisy|“Lo bueno” is the good thing, and “lo malo” is the bad thing.
`,
  },
  eshols: {
    name: 'Holidays, travel and weather',
    rows: `
e|What does “el avión” mean?|plane|bicycle|car|coach (a kind of bus)|“Viajo en avión” means “I travel by plane”.
m|How do you say “plane” in Spanish?|el avión|el barco|el tren|el autocar|“Viajo en avión” means “I travel by plane”.
e|What does “el barco” mean?|boat|bicycle|train|coach (a kind of bus)|“Vamos en barco” means “We go by boat”.
m|How do you say “boat” in Spanish?|el barco|el coche|el autocar|el tren|“Vamos en barco” means “We go by boat”.
e|What does “el coche” mean?|car|plane|boat|train|“Mi coche es rojo” means “My car is red”.
m|How do you say “car” in Spanish?|el coche|la bicicleta|el tren|el barco|“Mi coche es rojo” means “My car is red”.
e|What does “el autocar” mean?|coach (a kind of bus)|car|train|boat|“Fuimos en autocar” means “We went by coach”.
h|How do you say “coach (a kind of bus)” in Spanish?|el autocar|el coche|la bicicleta|el tren|“Fuimos en autocar” means “We went by coach”.
e|What does “la bicicleta” mean?|bicycle|boat|car|train|“Voy en bicicleta” means “I go by bicycle”.
m|How do you say “bicycle” in Spanish?|la bicicleta|el tren|el autocar|el avión|“Voy en bicicleta” means “I go by bicycle”.
e|What does “el tren” mean?|train|boat|bicycle|plane|“El tren sale a las dos” means “The train leaves at two”.
m|How do you say “train” in Spanish?|el tren|el barco|el autocar|el coche|“El tren sale a las dos” means “The train leaves at two”.
e|What does “la playa” mean?|beach|sea|forest|sand|“Me gusta ir a la playa” means “I like going to the beach”.
m|How do you say “beach” in Spanish?|la playa|el bosque|la arena|el campo|“Me gusta ir a la playa” means “I like going to the beach”.
e|What does “el campo” mean?|countryside|sand|sea|beach|“Vivo en el campo” means “I live in the countryside”.
m|How do you say “countryside” in Spanish?|el campo|la playa|el mar|el bosque|“Vivo en el campo” means “I live in the countryside”.
e|What does “el mar” mean?|sea|sand|beach|countryside|“El mar está tranquilo” means “The sea is calm”.
m|How do you say “sea” in Spanish?|el mar|el campo|la isla|la arena|“El mar está tranquilo” means “The sea is calm”.
e|What does “la isla” mean?|island|sand|countryside|beach|“Mallorca es una isla” means “Majorca is an island”.
m|How do you say “island” in Spanish?|la isla|el bosque|la arena|el campo|“Mallorca es una isla” means “Majorca is an island”.
e|What does “el bosque” mean?|forest|sand|countryside|island|“Corremos por el bosque” means “We run through the forest”.
m|How do you say “forest” in Spanish?|el bosque|el mar|la arena|la playa|“Corremos por el bosque” means “We run through the forest”.
e|What does “la arena” mean?|sand|island|sea|forest|“La arena está caliente” means “The sand is hot”.
m|How do you say “sand” in Spanish?|la arena|el mar|el campo|el bosque|“La arena está caliente” means “The sand is hot”.
m|What does “la maleta” mean?|suitcase|exit|customs|key|“Mi maleta es muy grande” means “My suitcase is very big”.
m|How do you say “suitcase” in Spanish?|la maleta|el billete|la habitación|la llave|“Mi maleta es muy grande” means “My suitcase is very big”.
m|What does “el billete” mean?|ticket|flight|customs|exit|“Un billete de ida y vuelta, por favor” means “A return ticket, please”.
h|How do you say “ticket” in Spanish?|el billete|el vuelo|la habitación|la maleta|“Un billete de ida y vuelta, por favor” means “A return ticket, please”.
m|What does “la llave” mean?|key|ticket|suitcase|flight|“He perdido la llave” means “I have lost the key”.
m|How do you say “key” in Spanish?|la llave|la aduana|el vuelo|la salida|“He perdido la llave” means “I have lost the key”.
m|What does “la habitación” mean?|room|suitcase|customs|flight|“Quiero una habitación con balcón” means “I want a room with a balcony”.
h|How do you say “room” in Spanish?|la habitación|la salida|el vuelo|la aduana|“Quiero una habitación con balcón” means “I want a room with a balcony”.
m|What does “el vuelo” mean?|flight|ticket|suitcase|customs|“El vuelo dura dos horas” means “The flight lasts two hours”.
m|How do you say “flight” in Spanish?|el vuelo|el billete|la aduana|la maleta|“El vuelo dura dos horas” means “The flight lasts two hours”.
m|What does “la salida” mean?|exit|customs|room|suitcase|“¿Dónde está la salida?” means “Where is the exit?”
h|How do you say “exit” in Spanish?|la salida|el vuelo|la maleta|la aduana|“¿Dónde está la salida?” means “Where is the exit?”
m|What does “la aduana” mean?|customs|ticket|exit|suitcase|“Hay que pasar por la aduana” means “You have to go through customs”.
h|How do you say “customs” in Spanish?|la aduana|la salida|la llave|el billete|“Hay que pasar por la aduana” means “You have to go through customs”.
e|What does “hace sol” mean?|it is sunny|it is foggy|it is windy|it is cold|“En verano hace sol” means “It is sunny in summer”.
m|How do you say “it is sunny” in Spanish?|hace sol|hay niebla|llueve|hace calor|“En verano hace sol” means “It is sunny in summer”.
e|What does “llueve” mean?|it is raining|it is sunny|it is windy|it is snowing|“Llueve mucho en Manchester” means “It rains a lot in Manchester”.
m|How do you say “it is raining” in Spanish?|llueve|hace frío|hace viento|nieva|“Llueve mucho en Manchester” means “It rains a lot in Manchester”.
e|What does “nieva” mean?|it is snowing|it is hot|it is sunny|it is foggy|“En la montaña nieva” means “It is snowing in the mountains”.
m|How do you say “it is snowing” in Spanish?|nieva|hace calor|hace viento|hace frío|“En la montaña nieva” means “It is snowing in the mountains”.
e|What does “hace viento” mean?|it is windy|it is snowing|it is foggy|it is raining|“Hoy hace viento” means “It is windy today”.
m|How do you say “it is windy” in Spanish?|hace viento|hace frío|hace calor|llueve|“Hoy hace viento” means “It is windy today”.
e|What does “hace frío” mean?|it is cold|it is hot|it is raining|it is sunny|“En enero hace frío” means “It is cold in January”.
m|How do you say “it is cold” in Spanish?|hace frío|hace viento|nieva|hace sol|“En enero hace frío” means “It is cold in January”.
e|What does “hace calor” mean?|it is hot|it is sunny|it is raining|it is windy|“Hace mucho calor en Sevilla” means “It is very hot in Seville”.
m|How do you say “it is hot” in Spanish?|hace calor|hay niebla|hace viento|hace sol|“Hace mucho calor en Sevilla” means “It is very hot in Seville”.
e|What does “hay niebla” mean?|it is foggy|it is snowing|it is raining|it is windy|“Hay niebla en la carretera” means “It is foggy on the road”.
h|How do you say “it is foggy” in Spanish?|hay niebla|nieva|llueve|hace viento|“Hay niebla en la carretera” means “It is foggy on the road”.
e|How do you say “I went to Spain”?|Fui a España|Voy a España|Fue a España|Iré a España|“Fui” is I went. “Fue” is he or she went.
h|What does “lo pasé bomba” mean?|I had a great time|I had an awful time|It exploded|I missed it|“Lo pasé fatal” means I had an awful time.
h|How do you say “It was sunny”?|Hizo sol|Hace sol|Era sol|Fue sol|“Hizo” is the past of “hace”.
h|What does “me alojé en un hotel” mean?|I stayed in a hotel|I got lost in a hotel|I worked in a hotel|I left a hotel|“Alojarse” means to stay somewhere.
h|What does “un billete de ida y vuelta” mean?|A return ticket|A single ticket|A cheap ticket|A first-class ticket|“Un billete de ida” is a single.
h|At the station, what does “el andén” mean?|The platform|The timetable|The ticket office|The carriage|“¿De qué andén sale?” means “Which platform does it leave from?”
h|What does “el tren lleva retraso” mean?|The train is late|The train is full|The train is cancelled|The train is early|“Retraso” means a delay.
h|What does “perdí el autobús” mean?|I missed the bus|I caught the bus|I got off the bus|I waited for the bus|“Perder” means to lose, and also to miss a bus or train.
h|How do you say “Next summer I am going to go to Mexico”?|El próximo verano voy a ir a México|El próximo verano fui a México|El verano pasado voy a ir a México|El próximo verano ir a México|“Voy a” with an infinitive says what you are going to do.
m|What does “tomar el sol” mean?|To sunbathe|To drink outside|To get sunburnt|To take a photo|“Tomé el sol en la playa” means “I sunbathed on the beach”.
h|How do you say “I have a reservation”?|Tengo una reserva|Soy una reserva|Hago reservado|Estoy reserva|You can add “a nombre de…”, in the name of…
h|What does “si tuviera dinero, viajaría” mean?|If I had money, I would travel|When I have money, I travel|I have money, so I will travel|If I travel, I will need money|A very impressive phrase to use in an exam.
e|What does “de vacaciones” mean?|On holiday|At work|On the way|At home|“Estoy de vacaciones” means “I am on holiday”.
`,
  },
  eshome: {
    name: 'Home and daily routine',
    rows: `
e|What does “la cocina” mean?|kitchen|bedroom|bathroom|garden|“Mi madre está en la cocina” means “My mum is in the kitchen”.
m|How do you say “kitchen” in Spanish?|la cocina|el jardín|el cuarto de baño|el garaje|“Mi madre está en la cocina” means “My mum is in the kitchen”.
e|What does “el dormitorio” mean?|bedroom|garden|living room|kitchen|“Mi dormitorio es pequeño” means “My bedroom is small”.
m|How do you say “bedroom” in Spanish?|el dormitorio|el cuarto de baño|la cocina|el jardín|“Mi dormitorio es pequeño” means “My bedroom is small”.
e|What does “el salón” mean?|living room|garden|bedroom|garage|“Veo la tele en el salón” means “I watch TV in the living room”.
m|How do you say “living room” in Spanish?|el salón|el dormitorio|el garaje|el jardín|“Veo la tele en el salón” means “I watch TV in the living room”.
e|What does “el cuarto de baño” mean?|bathroom|bedroom|living room|garage|“El cuarto de baño está arriba” means “The bathroom is upstairs”.
m|How do you say “bathroom” in Spanish?|el cuarto de baño|la cocina|el jardín|el salón|“El cuarto de baño está arriba” means “The bathroom is upstairs”.
e|What does “el jardín” mean?|garden|bedroom|garage|bathroom|“Juego en el jardín” means “I play in the garden”.
m|How do you say “garden” in Spanish?|el jardín|el cuarto de baño|la cocina|el salón|“Juego en el jardín” means “I play in the garden”.
e|What does “el garaje” mean?|garage|bedroom|bathroom|kitchen|“El coche está en el garaje” means “The car is in the garage”.
m|How do you say “garage” in Spanish?|el garaje|el dormitorio|la cocina|el salón|“El coche está en el garaje” means “The car is in the garage”.
e|What does “la cama” mean?|bed|wardrobe|door|chair|“Mi cama es muy cómoda” means “My bed is very comfortable”.
m|How do you say “bed” in Spanish?|la cama|el espejo|la silla|el armario|“Mi cama es muy cómoda” means “My bed is very comfortable”.
e|What does “la silla” mean?|chair|door|mirror|window|“La silla está rota” means “The chair is broken”.
m|How do you say “chair” in Spanish?|la silla|el espejo|la cama|la nevera|“La silla está rota” means “The chair is broken”.
e|What does “el armario” mean?|wardrobe|chair|window|mirror|“Mi ropa está en el armario” means “My clothes are in the wardrobe”.
h|How do you say “wardrobe” in Spanish?|el armario|la silla|la nevera|la puerta|“Mi ropa está en el armario” means “My clothes are in the wardrobe”.
e|What does “la ventana” mean?|window|bed|wardrobe|door|“¿Puedo abrir la ventana?” means “Can I open the window?”
m|How do you say “window” in Spanish?|la ventana|el armario|el espejo|la puerta|“¿Puedo abrir la ventana?” means “Can I open the window?”
e|What does “la puerta” mean?|door|chair|bed|fridge|“Cierra la puerta, por favor” means “Close the door, please”.
m|How do you say “door” in Spanish?|la puerta|la cama|el armario|el espejo|“Cierra la puerta, por favor” means “Close the door, please”.
e|What does “la nevera” mean?|fridge|wardrobe|window|bed|“La leche está en la nevera” means “The milk is in the fridge”.
h|How do you say “fridge” in Spanish?|la nevera|la puerta|la silla|la ventana|“La leche está en la nevera” means “The milk is in the fridge”.
e|What does “el espejo” mean?|mirror|wardrobe|fridge|window|“Hay un espejo en la pared” means “There is a mirror on the wall”.
h|How do you say “mirror” in Spanish?|el espejo|la cama|la nevera|la ventana|“Hay un espejo en la pared” means “There is a mirror on the wall”.
m|What does “me despierto” mean?|I wake up|I have a shower|I get dressed|I have breakfast|“Me despierto a las siete” means “I wake up at seven”.
h|How do you say “I wake up” in Spanish?|me despierto|me ducho|me visto|ceno|“Me despierto a las siete” means “I wake up at seven”.
m|What does “me levanto” mean?|I get up|I go to bed|I have breakfast|I wake up|“Me levanto tarde los domingos” means “I get up late on Sundays”.
h|How do you say “I get up” in Spanish?|me levanto|me acuesto|desayuno|me ducho|“Me levanto tarde los domingos” means “I get up late on Sundays”.
m|What does “me ducho” mean?|I have a shower|I go to bed|I have breakfast|I wake up|“Me ducho por la mañana” means “I have a shower in the morning”.
h|How do you say “I have a shower” in Spanish?|me ducho|desayuno|me despierto|me acuesto|“Me ducho por la mañana” means “I have a shower in the morning”.
m|What does “me visto” mean?|I get dressed|I wake up|I go to bed|I have a shower|“Me visto rápidamente” means “I get dressed quickly”.
h|How do you say “I get dressed” in Spanish?|me visto|me levanto|me despierto|me ducho|“Me visto rápidamente” means “I get dressed quickly”.
m|What does “desayuno” mean?|I have breakfast|I have a shower|I go to bed|I have dinner|“Desayuno cereales” means “I have cereal for breakfast”.
m|How do you say “I have breakfast” in Spanish?|desayuno|ceno|me despierto|me ducho|“Desayuno cereales” means “I have cereal for breakfast”.
m|What does “ceno” mean?|I have dinner|I go to bed|I have a shower|I have breakfast|“Ceno con mi familia” means “I have dinner with my family”.
h|How do you say “I have dinner” in Spanish?|ceno|me ducho|me despierto|desayuno|“Ceno con mi familia” means “I have dinner with my family”.
m|What does “me acuesto” mean?|I go to bed|I wake up|I get up|I have dinner|“Me acuesto a las diez” means “I go to bed at ten”.
h|How do you say “I go to bed” in Spanish?|me acuesto|me visto|ceno|desayuno|“Me acuesto a las diez” means “I go to bed at ten”.
m|What does “lavar los platos” mean?|to wash the dishes|to take out the rubbish|to make the bed|to lay the table|“Tengo que lavar los platos” means “I have to wash the dishes”.
h|How do you say “to wash the dishes” in Spanish?|lavar los platos|poner la mesa|hacer la cama|pasar la aspiradora|“Tengo que lavar los platos” means “I have to wash the dishes”.
h|What does “pasar la aspiradora” mean?|to do the vacuuming|to wash the dishes|to take out the rubbish|to make the bed|“Odio pasar la aspiradora” means “I hate doing the vacuuming”.
h|How do you say “to do the vacuuming” in Spanish?|pasar la aspiradora|poner la mesa|pasear al perro|hacer la cama|“Odio pasar la aspiradora” means “I hate doing the vacuuming”.
m|What does “poner la mesa” mean?|to lay the table|to take out the rubbish|to make the bed|to do the vacuuming|“Mi hermano pone la mesa” means “My brother lays the table”.
h|How do you say “to lay the table” in Spanish?|poner la mesa|pasear al perro|lavar los platos|sacar la basura|“Mi hermano pone la mesa” means “My brother lays the table”.
m|What does “sacar la basura” mean?|to take out the rubbish|to do the vacuuming|to make the bed|to wash the dishes|“Saco la basura los martes” means “I take out the rubbish on Tuesdays”.
h|How do you say “to take out the rubbish” in Spanish?|sacar la basura|pasar la aspiradora|hacer la cama|lavar los platos|“Saco la basura los martes” means “I take out the rubbish on Tuesdays”.
m|What does “hacer la cama” mean?|to make the bed|to wash the dishes|to take out the rubbish|to lay the table|“Hago la cama todos los días” means “I make my bed every day”.
h|How do you say “to make the bed” in Spanish?|hacer la cama|pasear al perro|poner la mesa|lavar los platos|“Hago la cama todos los días” means “I make my bed every day”.
m|What does “pasear al perro” mean?|to walk the dog|to take out the rubbish|to wash the dishes|to make the bed|“Paseo al perro por la tarde” means “I walk the dog in the afternoon”.
h|How do you say “to walk the dog” in Spanish?|pasear al perro|poner la mesa|lavar los platos|sacar la basura|“Paseo al perro por la tarde” means “I walk the dog in the afternoon”.
e|What does “vivo en un piso” mean?|I live in a flat|I live on a farm|I live in a cottage|I live in a hotel|“Un piso” is a flat. “Una casa” is a house.
h|What does “en la planta baja” mean?|On the ground floor|In the basement|In a small plant|On the top floor|“La primera planta” is the first floor.
m|What does “arriba” mean?|Upstairs|Downstairs|Outside|Inside|“Abajo” means downstairs.
h|Which word fills the gap? // ____ levanto a las siete.|Me|Te|Se|Mi|“Levantarse” is reflexive, so “I get up” is “me levanto”.
h|How do you say “She gets up early”?|Se levanta temprano|Me levanto temprano|Se levanta tarde|Te levantas temprano|“Temprano” is early and “tarde” is late.
h|What does “comparto mi habitación” mean?|I share my room|I tidy my room|I paint my room|I love my room|“Compartir” means to share.
m|How do you say “I help at home”?|Ayudo en casa|Ayuda en casa|Ayudo a cocina|Hago casa|“Ayudar” means to help.
h|What does “arreglo mi dormitorio” mean?|I tidy my bedroom|I share my bedroom|I leave my bedroom|I decorate my bedroom|“Arreglar” can also mean to fix or mend.
h|What does “acabo de comer” mean?|I have just eaten|I am about to eat|I stopped eating|I never eat|“Acabar de” with an infinitive means to have just done something.
e|What does “hay tres dormitorios” mean?|There are three bedrooms|I want three bedrooms|It is the third bedroom|I have three beds|“Hay” means there is or there are.
h|What does “me peino” mean?|I comb my hair|I brush my teeth|I wash my face|I have a shave|“El pelo” is hair.
h|How do you say “Before going to bed, I read”?|Antes de acostarme, leo|Después de acostarme, leo|Antes me acuesto leo|Antes de me acuesto, leo|After “antes de” use the infinitive.
`,
  },
  esnum: {
    name: 'Numbers, dates and time',
    rows: `
e|What does “once” mean?|eleven|twelve|fifteen|thirteen|“Tengo once años” means “I am eleven years old”.
m|How do you say “eleven” in Spanish?|once|quince|trece|doce|“Tengo once años” means “I am eleven years old”.
e|What does “doce” mean?|twelve|thirteen|fifteen|sixteen|“Son las doce” means “It is twelve o'clock”.
m|How do you say “twelve” in Spanish?|doce|dieciséis|trece|catorce|“Son las doce” means “It is twelve o'clock”.
e|What does “trece” mean?|thirteen|sixteen|eleven|twelve|“Mi hijo tiene trece años” means “My son is thirteen”.
m|How do you say “thirteen” in Spanish?|trece|catorce|dieciséis|quince|“Mi hijo tiene trece años” means “My son is thirteen”.
e|What does “catorce” mean?|fourteen|thirteen|sixteen|twelve|“El catorce de febrero” means “The fourteenth of February”.
h|How do you say “fourteen” in Spanish?|catorce|trece|doce|quince|“El catorce de febrero” means “The fourteenth of February”.
e|What does “quince” mean?|fifteen|twelve|sixteen|eleven|“Cuesta quince euros” means “It costs fifteen euros”.
m|How do you say “fifteen” in Spanish?|quince|doce|dieciséis|catorce|“Cuesta quince euros” means “It costs fifteen euros”.
e|What does “dieciséis” mean?|sixteen|fifteen|twelve|fourteen|“Mi hermana tiene dieciséis años” means “My sister is sixteen”.
h|How do you say “sixteen” in Spanish?|dieciséis|once|catorce|doce|“Mi hermana tiene dieciséis años” means “My sister is sixteen”.
m|What does “cincuenta” mean?|fifty|seventy|a hundred|a thousand|“Hay cincuenta personas” means “There are fifty people”.
m|How do you say “fifty” in Spanish?|cincuenta|mil|sesenta|noventa|“Hay cincuenta personas” means “There are fifty people”.
m|What does “sesenta” mean?|sixty|fifty|a thousand|a hundred|“Un minuto tiene sesenta segundos” means “A minute has sixty seconds”.
h|How do you say “sixty” in Spanish?|sesenta|noventa|setenta|mil|“Un minuto tiene sesenta segundos” means “A minute has sixty seconds”.
m|What does “setenta” mean?|seventy|eighty|fifty|a thousand|“Mi abuela tiene setenta años” means “My grandmother is seventy”.
h|How do you say “seventy” in Spanish?|setenta|sesenta|cincuenta|cien|“Mi abuela tiene setenta años” means “My grandmother is seventy”.
m|What does “ochenta” mean?|eighty|sixty|a hundred|a thousand|“Cuesta ochenta euros” means “It costs eighty euros”.
h|How do you say “eighty” in Spanish?|ochenta|cincuenta|setenta|sesenta|“Cuesta ochenta euros” means “It costs eighty euros”.
m|What does “noventa” mean?|ninety|eighty|a hundred|seventy|“Un partido dura noventa minutos” means “A match lasts ninety minutes”.
h|How do you say “ninety” in Spanish?|noventa|mil|cincuenta|cien|“Un partido dura noventa minutos” means “A match lasts ninety minutes”.
m|What does “cien” mean?|a hundred|a thousand|ninety|seventy|“Hay cien páginas” means “There are a hundred pages”.
h|How do you say “a hundred” in Spanish?|cien|sesenta|cincuenta|setenta|“Hay cien páginas” means “There are a hundred pages”.
m|What does “mil” mean?|a thousand|seventy|sixty|fifty|“Un kilómetro tiene mil metros” means “A kilometre has a thousand metres”.
m|How do you say “a thousand” in Spanish?|mil|sesenta|setenta|cincuenta|“Un kilómetro tiene mil metros” means “A kilometre has a thousand metres”.
e|What does “lunes” mean?|Monday|Saturday|Wednesday|Tuesday|“El lunes tengo matemáticas” means “On Monday I have maths”.
m|How do you say “Monday” in Spanish?|lunes|jueves|viernes|sábado|“El lunes tengo matemáticas” means “On Monday I have maths”.
e|What does “martes” mean?|Tuesday|Thursday|Wednesday|Saturday|“El martes voy al dentista” means “On Tuesday I am going to the dentist”.
m|How do you say “Tuesday” in Spanish?|martes|jueves|lunes|viernes|“El martes voy al dentista” means “On Tuesday I am going to the dentist”.
e|What does “miércoles” mean?|Wednesday|Monday|Friday|Thursday|“Los miércoles juego al fútbol” means “On Wednesdays I play football”.
m|How do you say “Wednesday” in Spanish?|miércoles|viernes|lunes|martes|“Los miércoles juego al fútbol” means “On Wednesdays I play football”.
e|What does “jueves” mean?|Thursday|Monday|Friday|Wednesday|“El jueves es mi cumpleaños” means “Thursday is my birthday”.
m|How do you say “Thursday” in Spanish?|jueves|sábado|martes|miércoles|“El jueves es mi cumpleaños” means “Thursday is my birthday”.
e|What does “viernes” mean?|Friday|Saturday|Monday|Wednesday|“Los viernes cenamos pizza” means “On Fridays we have pizza for dinner”.
m|How do you say “Friday” in Spanish?|viernes|martes|jueves|miércoles|“Los viernes cenamos pizza” means “On Fridays we have pizza for dinner”.
e|What does “sábado” mean?|Saturday|Wednesday|Thursday|Tuesday|“El sábado corro el parkrun” means “On Saturday I run parkrun”.
m|How do you say “Saturday” in Spanish?|sábado|miércoles|jueves|lunes|“El sábado corro el parkrun” means “On Saturday I run parkrun”.
m|What does “ayer” mean?|yesterday|next week|the weekend|now|“Ayer comí pizza” means “Yesterday I ate pizza”.
m|How do you say “yesterday” in Spanish?|ayer|el año pasado|ahora|hoy|“Ayer comí pizza” means “Yesterday I ate pizza”.
m|What does “hoy” mean?|today|next week|last night|last year|“Hoy hace buen tiempo” means “The weather is good today”.
h|How do you say “today” in Spanish?|hoy|ahora|el año pasado|anoche|“Hoy hace buen tiempo” means “The weather is good today”.
m|What does “anoche” mean?|last night|yesterday|last year|today|“Anoche vi una película” means “Last night I watched a film”.
h|How do you say “last night” in Spanish?|anoche|el año pasado|ayer|el fin de semana|“Anoche vi una película” means “Last night I watched a film”.
m|What does “la semana que viene” mean?|next week|last year|the weekend|last night|“Voy a Madrid la semana que viene” means “I am going to Madrid next week”.
h|How do you say “next week” in Spanish?|la semana que viene|el año pasado|hoy|el fin de semana|“Voy a Madrid la semana que viene” means “I am going to Madrid next week”.
m|What does “el año pasado” mean?|last year|yesterday|now|today|“El año pasado fui a España” means “Last year I went to Spain”.
h|How do you say “last year” in Spanish?|el año pasado|ahora|la semana que viene|ayer|“El año pasado fui a España” means “Last year I went to Spain”.
m|What does “el fin de semana” mean?|the weekend|last year|now|last night|“¿Qué haces el fin de semana?” means “What do you do at the weekend?”
h|How do you say “the weekend” in Spanish?|el fin de semana|ahora|el año pasado|hoy|“¿Qué haces el fin de semana?” means “What do you do at the weekend?”
m|What does “ahora” mean?|now|today|last night|last year|“Ahora vivo en Londres” means “I live in London now”.
m|How do you say “now” in Spanish?|ahora|hoy|el año pasado|el fin de semana|“Ahora vivo en Londres” means “I live in London now”.
e|What time is it? // Son las tres y media.|3:30|2:30|3:15|3:45|“Y media” means half past.
h|What time is it? // Son las ocho menos diez.|7:50|8:10|8:50|7:10|“Menos diez” means ten to.
e|What time is it? // Es la una y cuarto.|1:15|1:45|1:30|12:45|“Y cuarto” means quarter past. Only one o'clock uses “es la”.
h|What time is it? // Son las once menos cuarto.|10:45|11:15|11:45|10:15|“Menos cuarto” means quarter to.
h|How do you say “It is 5:20”?|Son las cinco y veinte|Es la cinco y veinte|Son las cinco menos veinte|Son cinco las veinte|Use “son las” for every hour except one.
e|What does “¿Qué hora es?” mean?|What time is it?|What is it?|Who is here?|How many hours is it?|You answer “Es la una” or “Son las…”
m|Which number is this? // treinta y seis|36|26|63|46|Treinta is 30 and seis is 6.
h|Which number is this? // quinientos cuarenta y dos|542|452|5,042|524|“Quinientos” is 500, and not “cincocientos”.
h|Which number is this? // setecientos noventa y nueve|799|699|979|997|“Setecientos” is 700, and “noventa y nueve” is 99.
m|Which year is this? // dos mil veintiséis|2026|2016|2126|2062|“Dos mil” is 2,000 and “veintiséis” is 26.
e|Which month comes after “junio”?|julio|mayo|agosto|enero|Months do not have a capital letter in Spanish.
m|Which months are in the Spanish summer?|julio y agosto|enero y febrero|marzo y abril|octubre y noviembre|“El verano” is summer.
h|How do you say “My birthday is on the fifth of May”?|Mi cumpleaños es el cinco de mayo|Mi cumpleaños es el quinto mayo|Mi cumpleaños es cinco en mayo|Mi cumpleaños es de mayo cinco|Say “el”, the number, “de”, and then the month.
m|Which season is “el otoño”?|Autumn|Spring|Winter|Summer|The others are “la primavera”, “el invierno” and “el verano”.
h|What does “hace dos años” mean?|Two years ago|In two years|For the second year|Two years old|“Hace una semana” means a week ago.
h|What does “pasado mañana” mean?|The day after tomorrow|Yesterday morning|Last week|This morning|“Anteayer” is the day before yesterday.
`,
  },
  esbody: {
    name: 'Body, health and clothes',
    rows: `
e|What does “la cabeza” mean?|head|arm|back (part of the body)|leg|“Me duele la cabeza” means “My head hurts”.
m|How do you say “head” in Spanish?|la cabeza|el pie|la pierna|la espalda|“Me duele la cabeza” means “My head hurts”.
e|What does “el brazo” mean?|arm|leg|head|back (part of the body)|“Me he roto el brazo” means “I have broken my arm”.
m|How do you say “arm” in Spanish?|el brazo|la mano|la cabeza|la espalda|“Me he roto el brazo” means “I have broken my arm”.
e|What does “la pierna” mean?|leg|foot|head|hand|“Me duelen las piernas” means “My legs hurt”.
m|How do you say “leg” in Spanish?|la pierna|la espalda|el brazo|la mano|“Me duelen las piernas” means “My legs hurt”.
e|What does “la mano” mean?|hand|arm|foot|leg|“Levanta la mano” means “Put your hand up”.
m|How do you say “hand” in Spanish?|la mano|el brazo|el pie|la cabeza|“Levanta la mano” means “Put your hand up”.
e|What does “el pie” mean?|foot|back (part of the body)|arm|head|“Voy a pie” means “I go on foot”.
m|How do you say “foot” in Spanish?|el pie|la mano|el brazo|la espalda|“Voy a pie” means “I go on foot”.
e|What does “la espalda” mean?|back (part of the body)|leg|head|hand|“Me duele la espalda” means “My back hurts”.
m|How do you say “back (part of the body)” in Spanish?|la espalda|el brazo|el pie|la cabeza|“Me duele la espalda” means “My back hurts”.
m|What does “la garganta” mean?|throat|finger|knee|nose|“Me duele la garganta” means “I have a sore throat”.
h|How do you say “throat” in Spanish?|la garganta|la rodilla|el tobillo|el dedo|“Me duele la garganta” means “I have a sore throat”.
m|What does “la rodilla” mean?|knee|finger|nose|ankle|“Me he hecho daño en la rodilla” means “I have hurt my knee”.
h|How do you say “knee” in Spanish?|la rodilla|la nariz|el dedo|la oreja|“Me he hecho daño en la rodilla” means “I have hurt my knee”.
m|What does “la oreja” mean?|ear|ankle|teeth|nose|“El perro tiene una oreja negra” means “The dog has one black ear”.
m|How do you say “ear” in Spanish?|la oreja|el tobillo|el dedo|los dientes|“El perro tiene una oreja negra” means “The dog has one black ear”.
m|What does “la nariz” mean?|nose|knee|throat|finger|“Tiene la nariz roja” means “He has a red nose”.
h|How do you say “nose” in Spanish?|la nariz|el dedo|el tobillo|los dientes|“Tiene la nariz roja” means “He has a red nose”.
m|What does “el tobillo” mean?|ankle|knee|nose|finger|“Me he torcido el tobillo” means “I have twisted my ankle”.
h|How do you say “ankle” in Spanish?|el tobillo|la rodilla|la nariz|el dedo|“Me he torcido el tobillo” means “I have twisted my ankle”.
m|What does “el dedo” mean?|finger|throat|teeth|knee|“Me corté el dedo” means “I cut my finger”.
h|How do you say “finger” in Spanish?|el dedo|la oreja|la nariz|los dientes|“Me corté el dedo” means “I cut my finger”.
m|What does “los dientes” mean?|teeth|throat|nose|finger|“Me lavo los dientes” means “I brush my teeth”.
m|How do you say “teeth” in Spanish?|los dientes|la garganta|la rodilla|el dedo|“Me lavo los dientes” means “I brush my teeth”.
e|What does “la camisa” mean?|shirt|glasses|skirt|shoes|“Llevo una camisa blanca” means “I wear a white shirt”.
m|How do you say “shirt” in Spanish?|la camisa|los zapatos|la corbata|los calcetines|“Llevo una camisa blanca” means “I wear a white shirt”.
e|What does “los zapatos” mean?|shoes|glasses|coat|shirt|“Mis zapatos son negros” means “My shoes are black”.
m|How do you say “shoes” in Spanish?|los zapatos|la camisa|la corbata|las gafas|“Mis zapatos son negros” means “My shoes are black”.
e|What does “el abrigo” mean?|coat|shoes|glasses|socks|“Hace frío, necesito un abrigo” means “It is cold, I need a coat”.
m|How do you say “coat” in Spanish?|el abrigo|la falda|los zapatos|la corbata|“Hace frío, necesito un abrigo” means “It is cold, I need a coat”.
e|What does “la falda” mean?|skirt|shirt|coat|tie|“Lleva una falda azul” means “She is wearing a blue skirt”.
m|How do you say “skirt” in Spanish?|la falda|los zapatos|el abrigo|la corbata|“Lleva una falda azul” means “She is wearing a blue skirt”.
e|What does “los calcetines” mean?|socks|skirt|shoes|coat|“Mis calcetines son grises” means “My socks are grey”.
m|How do you say “socks” in Spanish?|los calcetines|la corbata|la falda|los zapatos|“Mis calcetines son grises” means “My socks are grey”.
e|What does “la corbata” mean?|tie|socks|coat|shoes|“Tengo que llevar corbata” means “I have to wear a tie”.
m|How do you say “tie” in Spanish?|la corbata|el abrigo|las gafas|la camisa|“Tengo que llevar corbata” means “I have to wear a tie”.
e|What does “las gafas” mean?|glasses|shoes|tie|skirt|“Llevo gafas para leer” means “I wear glasses to read”.
h|How do you say “glasses” in Spanish?|las gafas|los zapatos|el abrigo|los calcetines|“Llevo gafas para leer” means “I wear glasses to read”.
m|What does “enfermo” mean?|ill|bored|sad|happy|“Hoy estoy enfermo” means “I am ill today”.
m|How do you say “ill” in Spanish?|enfermo|cansado|enfadado|nervioso|“Hoy estoy enfermo” means “I am ill today”.
m|What does “cansado” mean?|tired|nervous|happy|bored|“Estoy muy cansado” means “I am very tired”.
h|How do you say “tired” in Spanish?|cansado|enfadado|nervioso|enfermo|“Estoy muy cansado” means “I am very tired”.
m|What does “triste” mean?|sad|happy|angry|bored|“Está triste porque perdió” means “He is sad because he lost”.
m|How do you say “sad” in Spanish?|triste|nervioso|contento|enfadado|“Está triste porque perdió” means “He is sad because he lost”.
m|What does “contento” mean?|happy|bored|sad|tired|“Estoy contento con mi nota” means “I am happy with my mark”.
h|How do you say “happy” in Spanish?|contento|triste|nervioso|enfermo|“Estoy contento con mi nota” means “I am happy with my mark”.
m|What does “aburrido” mean?|bored|happy|tired|angry|“Estoy aburrido en casa” means “I am bored at home”.
m|How do you say “bored” in Spanish?|aburrido|enfadado|enfermo|triste|“Estoy aburrido en casa” means “I am bored at home”.
m|What does “enfadado” mean?|angry|bored|sad|nervous|“Mi padre está enfadado” means “My dad is angry”.
h|How do you say “angry” in Spanish?|enfadado|nervioso|aburrido|triste|“Mi padre está enfadado” means “My dad is angry”.
m|What does “nervioso” mean?|nervous|angry|ill|bored|“Estoy nervioso antes de un examen” means “I am nervous before an exam”.
m|How do you say “nervous” in Spanish?|nervioso|cansado|enfadado|triste|“Estoy nervioso antes de un examen” means “I am nervous before an exam”.
e|How do you say “My arm hurts”?|Me duele el brazo|Me gusta el brazo|Tengo el brazo|Me brazo duele|“Me duele” means it hurts me.
h|Which word fills the gap? // Me ____ los pies.|duelen|duele|dolor|duelo|Use “duelen” because “los pies” is plural.
m|What does “tengo fiebre” mean?|I have a temperature|I have a cough|I have an allergy|I have a sore throat|“La fiebre” is a fever.
h|What does “tengo tos” mean?|I have a cough|I have a cold|I have a fever|I have toothache|“Un jarabe para la tos” is cough syrup.
h|What does “estoy constipado” mean?|I have a cold|I have a stomach ache|I am confused|I am dehydrated|It looks like an English word, but it means having a blocked nose.
m|How do you ask for help in an emergency?|¡Socorro!|¡Cuidado!|¡Silencio!|¡Salud!|“¡Ayuda!” works as well. The emergency number in Spain is 112.
e|What do people say in Spain when somebody sneezes?|¡Salud!|¡Suerte!|¡Vale!|¡Olé!|It means health. Some people say “¡Jesús!”
h|How do you say “I need a doctor”?|Necesito un médico|Necesito una medicina|Soy un médico|Quiero ser médico|“Quiero ser médico” means “I want to be a doctor”.
h|What does “hay que beber más agua” mean?|You need to drink more water|There is more water to drink|Do not drink the water|I drank more water|“Hay que” means you have to.
h|What does “una camiseta de rayas” mean?|A striped T-shirt|A red T-shirt|A long T-shirt|A running shirt|“De cuadros” means checked.
h|How do you say “the white shoes”?|los zapatos blancos|los blancos zapatos|los zapatos blanco|las zapatos blancas|The colour comes after the noun and agrees with it.
h|What does “estar en forma” mean?|To be fit|To fill in a form|To be on time|To be in a queue|“Corro para estar en forma” means “I run to keep fit”.
h|What does “me he torcido el tobillo” mean?|I have twisted my ankle|I have broken my toe|I have cut my knee|I have hurt my elbow|“Torcer” means to twist.
`,
  },
  esverb: {
    name: 'Verbs and grammar',
    rows: `
e|Which word fills the gap? // Yo ____ inglés.|hablo|habla|hablas|hablan|For “yo”, -ar verbs end in -o.
e|Which word fills the gap? // Nosotros ____ en Bristol.|vivimos|vivo|viven|vivís|For “nosotros”, -ir verbs end in -imos.
m|Which word fills the gap? // Ellos ____ paella los domingos.|comen|come|comemos|coméis|For “ellos”, -er verbs end in -en.
e|What does “somos” mean?|we are|I am|they are|you are|It comes from “ser”: soy, eres, es, somos, sois, son.
h|Which word fills the gap? // Madrid ____ en el centro de España.|está|es|hay|son|Use “estar” to say where something is.
m|Which word fills the gap? // Mi amigo ____ muy inteligente.|es|está|hay|tiene|Use “ser” for what somebody is like.
h|Which word fills the gap? // Hoy ____ cansado.|estoy|soy|tengo|hago|Use “estar” for how you feel now.
m|What does “voy a estudiar” mean?|I am going to study|I studied|I like studying|I used to study|“Ir a” with an infinitive is the near future.
h|How do you say “We are going to win”?|Vamos a ganar|Vamos ganar|Ganamos a ir|Van a ganar|“Vamos a” with an infinitive means we are going to.
m|What does “comí” mean?|I ate|I eat|I will eat|he ate|“Comió” means he or she ate.
h|How do you say “I played” in Spanish?|jugué|juego|jugó|jugar|The u after the g keeps the hard sound. “Jugó” is he or she played.
h|How do you say “I bought a T-shirt”?|Compré una camiseta|Compro una camiseta|Compró una camiseta|Comprar una camiseta|“Compré” is I bought. “Compró” is he or she bought.
m|What does “vi una película” mean?|I watched a film|I watch a film|I made a film|We watched a film|“Vi” is the past of “veo”.
h|What does “hice mis deberes” mean?|I did my homework|I do my homework|I lost my homework|She did her homework|“Hice” is I did. “Hizo” is he or she did.
h|What does “jugaré” mean?|I will play|I played|I would play|I used to play|The future ending for “yo” is -é, added to the whole verb.
h|What does “viviría en España” mean?|I would live in Spain|I will live in Spain|I lived in Spain|I live in Spain|The ending -ía on the whole verb means would.
h|How do you say “When I was little” in Spanish?|Cuando era pequeño|Cuando fui poco|Cuando soy pequeño|Cuando estaba poco|“Era” is the imperfect of “ser”, used for how things were.
h|What does “tengo que irme” mean?|I have to go|I want to go|I have gone|I would like to go|“Tener que” with an infinitive means to have to.
m|What does “quiero ser piloto” mean?|I want to be a pilot|I am a pilot|I know a pilot|I was a pilot|Spanish leaves out the word for “a” with jobs.
h|Which word fills the gap? // ¿____ hablar español?|Puedes|Puedo|Pueden|Poder|“¿Puedes…?” means “Can you…?” It comes from “poder”.
m|Which means “I play”?|juego|jugo|juega|jugar|“Jugar” changes u to ue: juego, juegas, juega.
h|Which means “I sleep”?|duermo|dormo|dormir|duerme|“Dormir” changes o to ue. “Duerme” is he or she sleeps.
h|What does “estoy leyendo” mean?|I am reading|I have read|I used to read|I will read|“Estar” with -ando or -iendo says what is happening right now.
h|What does “he terminado” mean?|I have finished|he finished|I am finishing|I will finish|“He” here comes from “haber” and means “I have”.
e|How do you make a Spanish sentence negative?|Put “no” before the verb|Put “no” at the end|Put “not” after the verb|Add -no to the verb|“No me gusta” means “I do not like it”.
h|How do you say “I don't have any brothers or sisters”?|No tengo hermanos|Tengo no hermanos|No hermanos tengo no|No soy hermanos|“No” goes straight before the verb.
m|What does “no hago nada” mean?|I don't do anything|I don't know anybody|I never do it|I have no money|Spanish uses two negatives here: “no” and “nada”.
m|Which word goes with “la casa”?|blanca|blanco|blancos|blancas|“Casa” is feminine and singular.
h|What is the plural of “el pez”?|los peces|los pezes|los pezs|las peces|A final z changes to c before -es.
h|What is unusual about “el problema”?|It ends in -a but is masculine|It ends in -a and is plural|It is only used in questions|It has no plural|“El día”, “el mapa” and “el planeta” are masculine too.
h|Which sentence means “It is the best film”?|Es la mejor película|Es la más buena película|Es mejor la película que|Es el mejor película|“Mejor” means better or best, and “peor” means worse or worst.
h|What does “me gustó” mean?|I liked it|I like it|I would like it|he likes me|“Me gustó mucho” is a good way to give an opinion in the past.
h|Which word means “this”? // ____ libro es interesante.|Este|Esta|Ese|Estos|“Este” goes with a masculine singular noun. “Ese” means that.
e|What does “ir” mean?|to go|to be|to have|to do|Voy, vas, va, vamos, vais, van.
e|What does “hacer” mean?|to do or make|to have|to be|to say|“Hago” is I do. It also makes weather phrases, such as “hace sol”.
e|What does “querer” mean?|to want|to ask|to believe|to run|“Quiero” means I want. “Te quiero” means I love you.
h|Which verb means “to know a fact”?|saber|conocer|entender|pensar|“Sé la respuesta” means I know the answer. “Conocer” is for people and places.
h|Which word fills the gap? // Mañana ____ al cine con Marta.|iré|fui|iba|ido|“Iré” means I will go. “Fui” is I went, and “iba” is I was going.
m|Which question word means “why”?|¿Por qué?|¿Quién?|¿Cuál?|¿Cuándo?|Written as one word with no accent, “porque” means because.
m|Which question word means “who”?|¿Quién?|¿Cuál?|¿Cómo?|¿Dónde?|“¿Quién es?” means “Who is it?”
m|Which question word means “how many”?|¿Cuántos?|¿Cuándo?|¿Cuál?|¿Cómo?|“¿Cuándo?” means when.
`,
  },
  estalk: {
    name: 'Useful everyday phrases',
    rows: `
e|What does “de nada” mean?|you're welcome|pleased to meet you|good night|welcome|—Gracias. —De nada. In English: “Thank you.” “You're welcome.”
m|How do you say “you're welcome” in Spanish?|de nada|mucho gusto|hasta luego|lo siento|—Gracias. —De nada. In English: “Thank you.” “You're welcome.”
e|What does “lo siento” mean?|I'm sorry|please|good night|welcome|“Lo siento, llego tarde” means “I'm sorry, I'm late”.
m|How do you say “I'm sorry” in Spanish?|lo siento|mucho gusto|de nada|bienvenido|“Lo siento, llego tarde” means “I'm sorry, I'm late”.
e|What does “por favor” mean?|please|you're welcome|welcome|see you later|“Un café, por favor” means “A coffee, please”.
m|How do you say “please” in Spanish?|por favor|hasta luego|de nada|bienvenido|“Un café, por favor” means “A coffee, please”.
e|What does “hasta luego” mean?|see you later|pleased to meet you|I'm sorry|good night|“¡Hasta luego, Pablo!” means “See you later, Pablo!”
m|How do you say “see you later” in Spanish?|hasta luego|mucho gusto|por favor|lo siento|“¡Hasta luego, Pablo!” means “See you later, Pablo!”
e|What does “buenas noches” mean?|good night|I'm sorry|please|see you later|“Buenas noches, mamá” means “Good night, Mum”.
m|How do you say “good night” in Spanish?|buenas noches|lo siento|bienvenido|de nada|“Buenas noches, mamá” means “Good night, Mum”.
e|What does “mucho gusto” mean?|pleased to meet you|I'm sorry|welcome|see you later|—Soy Ana. —Mucho gusto. In English: “I'm Ana.” “Pleased to meet you.”
m|How do you say “pleased to meet you” in Spanish?|mucho gusto|de nada|bienvenido|lo siento|—Soy Ana. —Mucho gusto. In English: “I'm Ana.” “Pleased to meet you.”
e|What does “bienvenido” mean?|welcome|pleased to meet you|please|see you later|“Bienvenido a España” means “Welcome to Spain”.
m|How do you say “welcome” in Spanish?|bienvenido|por favor|de nada|buenas noches|“Bienvenido a España” means “Welcome to Spain”.
m|What does “no entiendo” mean?|I don't understand|I don't agree|I don't remember|I can't|“No entiendo la pregunta” means “I don't understand the question”.
m|How do you say “I don't understand” in Spanish?|no entiendo|no estoy de acuerdo|no puedo|no me acuerdo|“No entiendo la pregunta” means “I don't understand the question”.
m|What does “no sé” mean?|I don't know|I don't agree|I can't|I don't understand|“No sé dónde está” means “I don't know where it is”.
h|How do you say “I don't know” in Spanish?|no sé|no importa|no entiendo|no puedo|“No sé dónde está” means “I don't know where it is”.
m|What does “no importa” mean?|it doesn't matter|I don't understand|I don't agree|I don't know|—Lo siento. —No importa. In English: “I'm sorry.” “It doesn't matter.”
h|How do you say “it doesn't matter” in Spanish?|no importa|no sé|no estoy de acuerdo|no entiendo|—Lo siento. —No importa. In English: “I'm sorry.” “It doesn't matter.”
m|What does “no me acuerdo” mean?|I don't remember|I don't understand|I don't agree|I can't|“No me acuerdo de su nombre” means “I don't remember his name”.
h|How do you say “I don't remember” in Spanish?|no me acuerdo|no estoy de acuerdo|no sé|no entiendo|“No me acuerdo de su nombre” means “I don't remember his name”.
m|What does “no puedo” mean?|I can't|I don't remember|I don't know|it doesn't matter|“Lo siento, no puedo ir” means “I'm sorry, I can't go”.
m|How do you say “I can't” in Spanish?|no puedo|no estoy de acuerdo|no me acuerdo|no importa|“Lo siento, no puedo ir” means “I'm sorry, I can't go”.
h|What does “no estoy de acuerdo” mean?|I don't agree|I don't know|it doesn't matter|I don't understand|“No estoy de acuerdo contigo” means “I don't agree with you”.
h|How do you say “I don't agree” in Spanish?|no estoy de acuerdo|no importa|no entiendo|no puedo|“No estoy de acuerdo contigo” means “I don't agree with you”.
m|What does “porque” mean?|because|then, so|when|although|“Me gusta porque es fácil” means “I like it because it is easy”.
m|How do you say “because” in Spanish?|porque|pero|cuando|por ejemplo|“Me gusta porque es fácil” means “I like it because it is easy”.
m|What does “pero” mean?|but|for example|when|because|“Es difícil pero útil” means “It is difficult but useful”.
h|How do you say “but” in Spanish?|pero|por ejemplo|entonces|cuando|“Es difícil pero útil” means “It is difficult but useful”.
m|What does “también” mean?|also|but|then, so|because|“También juego al tenis” means “I also play tennis”.
m|How do you say “also” in Spanish?|también|sin embargo|pero|porque|“También juego al tenis” means “I also play tennis”.
h|What does “sin embargo” mean?|however|because|also|for example|“Es caro; sin embargo, me gusta” means “It is expensive; however, I like it”.
h|How do you say “however” in Spanish?|sin embargo|por ejemplo|porque|también|“Es caro; sin embargo, me gusta” means “It is expensive; however, I like it”.
m|What does “cuando” mean?|when|for example|although|however|“Cuando llueve, leo” means “When it rains, I read”.
m|How do you say “when” in Spanish?|cuando|por ejemplo|aunque|también|“Cuando llueve, leo” means “When it rains, I read”.
h|What does “aunque” mean?|although|also|for example|but|“Aunque es difícil, me gusta” means “Although it is difficult, I like it”.
h|How do you say “although” in Spanish?|aunque|porque|cuando|entonces|“Aunque es difícil, me gusta” means “Although it is difficult, I like it”.
m|What does “por ejemplo” mean?|for example|but|also|then, so|“Hago deporte, por ejemplo, natación” means “I do sport, for example, swimming”.
m|How do you say “for example” in Spanish?|por ejemplo|entonces|aunque|pero|“Hago deporte, por ejemplo, natación” means “I do sport, for example, swimming”.
m|What does “entonces” mean?|then, so|but|although|also|“Entonces, ¿vamos al cine?” means “So, are we going to the cinema?”
h|How do you say “then, so” in Spanish?|entonces|pero|sin embargo|también|“Entonces, ¿vamos al cine?” means “So, are we going to the cinema?”
m|What does “¡Qué pena!” mean?|What a shame!|What a fright!|How disgusting!|How lucky!|—Perdimos. —¡Qué pena! In English: “We lost.” “What a shame!”
m|How do you say “What a shame!” in Spanish?|¡Qué pena!|¡Qué susto!|¡Qué suerte!|¡Qué asco!|—Perdimos. —¡Qué pena! In English: “We lost.” “What a shame!”
m|What does “¡Qué guay!” mean?|How cool!|What a fright!|What a shame!|How lucky!|—Voy a Barcelona. —¡Qué guay! In English: “I'm going to Barcelona.” “How cool!”
h|How do you say “How cool!” in Spanish?|¡Qué guay!|¡Qué suerte!|¡Qué asco!|¡Qué rollo!|—Voy a Barcelona. —¡Qué guay! In English: “I'm going to Barcelona.” “How cool!”
m|What does “¡Qué asco!” mean?|How disgusting!|How boring!|How cool!|How lucky!|“Hay un pelo en la sopa. ¡Qué asco!” means “There is a hair in the soup. How disgusting!”
h|How do you say “How disgusting!” in Spanish?|¡Qué asco!|¡Qué susto!|¡Qué pena!|¡Qué rollo!|“Hay un pelo en la sopa. ¡Qué asco!” means “There is a hair in the soup. How disgusting!”
m|What does “¡Qué rollo!” mean?|How boring!|How cool!|What a fright!|What a shame!|“Dos horas de deberes. ¡Qué rollo!” means “Two hours of homework. How boring!”
h|How do you say “How boring!” in Spanish?|¡Qué rollo!|¡Qué pena!|¡Qué susto!|¡Qué suerte!|“Dos horas de deberes. ¡Qué rollo!” means “Two hours of homework. How boring!”
m|What does “¡Qué suerte!” mean?|How lucky!|What a fright!|How cool!|How boring!|—Gané un viaje. —¡Qué suerte! In English: “I won a trip.” “How lucky!”
m|How do you say “How lucky!” in Spanish?|¡Qué suerte!|¡Qué guay!|¡Qué pena!|¡Qué rollo!|—Gané un viaje. —¡Qué suerte! In English: “I won a trip.” “How lucky!”
m|What does “¡Qué susto!” mean?|What a fright!|What a shame!|How cool!|How disgusting!|“¡Una araña! ¡Qué susto!” means “A spider! What a fright!”
h|How do you say “What a fright!” in Spanish?|¡Qué susto!|¡Qué pena!|¡Qué suerte!|¡Qué asco!|“¡Una araña! ¡Qué susto!” means “A spider! What a fright!”
m|What does “¡Buena suerte!” mean?|Good luck!|Happy birthday!|Be careful!|Enjoy your meal!|“Mañana tienes un examen. ¡Buena suerte!” means “You have an exam tomorrow. Good luck!”
m|How do you say “Good luck!” in Spanish?|¡Buena suerte!|¡Que aproveche!|¡Buen viaje!|¡Cuidado!|“Mañana tienes un examen. ¡Buena suerte!” means “You have an exam tomorrow. Good luck!”
m|What does “¡Feliz cumpleaños!” mean?|Happy birthday!|Good luck!|Hurry up!|Be careful!|“Hoy cumples trece años. ¡Feliz cumpleaños!” means “You are thirteen today. Happy birthday!”
h|How do you say “Happy birthday!” in Spanish?|¡Feliz cumpleaños!|¡Buen viaje!|¡Cuidado!|¡Buena suerte!|“Hoy cumples trece años. ¡Feliz cumpleaños!” means “You are thirteen today. Happy birthday!”
m|What does “¡Buen viaje!” mean?|Have a good trip!|Good luck!|Be careful!|Hurry up!|“¿Vas a España? ¡Buen viaje!” means “Are you going to Spain? Have a good trip!”
m|How do you say “Have a good trip!” in Spanish?|¡Buen viaje!|¡Buena suerte!|¡Que aproveche!|¡Feliz cumpleaños!|“¿Vas a España? ¡Buen viaje!” means “Are you going to Spain? Have a good trip!”
h|What does “¡Que aproveche!” mean?|Enjoy your meal!|Good luck!|Happy birthday!|Be careful!|“Aquí está la paella. ¡Que aproveche!” means “Here is the paella. Enjoy your meal!”
h|How do you say “Enjoy your meal!” in Spanish?|¡Que aproveche!|¡Feliz cumpleaños!|¡Buen viaje!|¡Cuidado!|“Aquí está la paella. ¡Que aproveche!” means “Here is the paella. Enjoy your meal!”
m|What does “¡Date prisa!” mean?|Hurry up!|Have a good trip!|Enjoy your meal!|Happy birthday!|“El tren sale en dos minutos. ¡Date prisa!” means “The train leaves in two minutes. Hurry up!”
h|How do you say “Hurry up!” in Spanish?|¡Date prisa!|¡Buena suerte!|¡Buen viaje!|¡Feliz cumpleaños!|“El tren sale en dos minutos. ¡Date prisa!” means “The train leaves in two minutes. Hurry up!”
m|What does “¡Cuidado!” mean?|Be careful!|Have a good trip!|Good luck!|Hurry up!|“¡Cuidado! Viene un coche” means “Be careful! A car is coming”.
h|How do you say “Be careful!” in Spanish?|¡Cuidado!|¡Buen viaje!|¡Date prisa!|¡Que aproveche!|“¡Cuidado! Viene un coche” means “Be careful! A car is coming”.
e|How do you ask “How do you say … in Spanish?”|¿Cómo se dice … en español?|¿Qué dice … en español?|¿Cómo eres … en español?|¿Cuándo se dice … en español?|This may be the most useful question of all.
h|How do you ask somebody to repeat something?|¿Puedes repetir, por favor?|¿Puedes correr, por favor?|¿Puedo repetir, por favor?|¿Puedes salir, por favor?|To somebody you do not know, say “¿Puede repetir?”
h|How do you ask somebody to speak more slowly?|Más despacio, por favor|Más rápido, por favor|Más tarde, por favor|Más alto, por favor|“Despacio” means slowly.
h|What does “¿Qué significa…?” mean?|What does … mean?|What did you say?|Where is the sign?|What is your sign?|“Significar” means to mean.
m|What does “creo que sí” mean?|I think so|I hope so|I don't think so|I said so|“Creo que no” means I don't think so.
m|What does “vale” mean in Spain?|OK|Goodbye|Expensive|Never|You will hear it all the time.
h|What does “me da igual” mean?|I don't mind|I agree with you|Give me the same|It is equal to me in size|Use it when you do not mind which you have.
h|What does “tienes razón” mean?|You are right|You are late|You are lucky|You have a reason|“No tienes razón” means you are wrong.
h|How do you say “In my opinion”?|En mi opinión|A mi opinión|Por opinión mía es|En mío opinión|“Pienso que” and “creo que” are other good ways to start.
h|What does “vale la pena” mean?|It is worth it|It is a shame|It hurts|It is too expensive|“Vale la pena visitar Granada” means “Granada is worth visiting”.
h|What does “por supuesto” mean?|Of course|I suppose|On purpose|By accident|“¡Claro!” means the same thing.
`,
  },
  esread: {
    name: 'Conversations and tricky words',
    rows: `
e|What is a good answer? // —¿Qué tal?|Muy bien, gracias|Tengo trece años|Me llamo Lucas|Son las dos|“¿Qué tal?” means “How are things?”
e|What is a good answer? // —¿De dónde eres?|Soy de Inglaterra|Estoy en casa|Voy al colegio|Soy inteligente|It asks where you are from.
h|What is a good answer? // —¿Qué hiciste el fin de semana?|Jugué al fútbol|Voy a jugar al fútbol|Juego al fútbol ahora|Me gusta el fútbol|“Hiciste” is in the past, so the answer should be too.
h|What is a good answer? // —¿Qué vas a hacer mañana?|Voy a visitar a mis abuelos|Visité a mis abuelos|Tengo dos abuelos|Mis abuelos son viejos|“Vas a hacer” asks about the future.
h|What is a good answer? // —¿Quieres ir al cine?|Lo siento, no puedo|Es la una|El cine es azul|Soy alto|“No puedo” means I can't.
m|What is a good answer? // —¿A qué hora quedamos?|A las siete|En el parque|Con Marcos|El martes no|“¿A qué hora?” asks for a time.
m|What is a good answer? // —¿Dónde quedamos?|Delante del cine|A las ocho|Con mi hermana|En autobús|“¿Dónde?” asks for a place.
e|What is a good answer? // —¿Cuánto es?|Son diez euros|Son las diez|Tengo diez años|El diez de mayo|It asks how much something is.
m|What is a good answer? // —¿Por qué te gusta el español?|Porque es útil|A las nueve|Con el señor López|No me gusta nada el inglés|“¿Por qué?” means why.
m|Where is this person? // —Una mesa para cuatro, por favor.|In a restaurant|In a furniture shop|At school|At a station|“Una mesa para cuatro” is a table for four.
m|Where is this person? // —¿Tiene esta camiseta en azul?|In a clothes shop|At a swimming pool|At the doctor's|In a café|They are asking for the T-shirt in blue.
m|Where is this person? // —Dos entradas para la película de las ocho.|At the cinema|At the airport|In a hotel|In a library|“Las entradas” are tickets for a film, a concert or a match.
m|Where is this person? // —Quiero una habitación doble para tres noches.|In a hotel|At the station|In a restaurant|In a hospital|It is a double room for three nights.
m|How does Ana get to school? // Ana: Vivo cerca del instituto, así que voy andando.|She walks|She gets the bus|She goes by car|She cycles|“Voy andando” means I walk.
m|What does Diego want to be? // Diego: Me encantan los animales, y quiero ser veterinario.|A vet|A farmer|A zoo keeper|A teacher|“Veterinario” is a vet.
h|What does Lucía think of her town? // Lucía: Mi pueblo es bonito, pero es demasiado tranquilo.|Pretty but too quiet|Pretty and quite lively|Ugly but peaceful|Too noisy|“Demasiado” means too.
h|What did Pablo do on holiday? // Pablo: Fui a la playa, pero no nadé porque hacía frío.|He went to the beach but did not swim|He swam in the cold sea|He stayed at home|He swam but did not sunbathe|“No nadé” means I did not swim.
m|What is wrong? // Marta: No puedo correr hoy. Me duele la rodilla.|Her knee hurts|She is tired|Her ankle hurts|She has a cold|“La rodilla” is the knee.
h|When is the party? // La fiesta es el viernes a las siete y media.|Friday at 7:30|Thursday at 7:30|Friday at 6:30|Saturday at 7:15|“Viernes” is Friday.
h|What does Carlos never do? // Carlos: Siempre desayuno, a veces ceno tarde, y nunca bebo café.|Drink coffee|Eat breakfast|Eat dinner late|Eat lunch|“Nunca” means never.
h|What does Elena's brother do? // Elena: Mi hermano trabaja como cocinero, y yo soy camarera.|He is a cook|He is a waiter|He is a cleaner|He is a shop assistant|“Un cocinero” is a cook, and “una camarera” is a waitress.
h|How did Hugo feel at first? // Hugo: Al principio estaba nervioso, pero al final lo pasé genial.|Nervous|Bored|Excited|Tired|“Al principio” means at first, and “al final” means in the end.
h|What must you not do? // Se ruega no dar de comer a los animales.|Feed the animals|Touch the animals|Eat near the animals|Photograph the animals|“Dar de comer” means to feed.
m|What does this sign say? // Prohibido el paso|No entry|No smoking|No parking|No running|“El paso” is the way through.
h|Tricky word: what does “la librería” mean?|bookshop|library|librarian|bookmark|A library is “la biblioteca”.
h|Tricky word: what does “la carpeta” mean?|folder|carpet|carpenter|car park|A carpet is “la alfombra”.
m|Tricky word: what does “la ropa” mean?|clothes|rope|soap|roof|“Compro ropa” means I buy clothes. Soap is “el jabón”.
h|Tricky word: what does “el éxito” mean?|success|exit|exam|excitement|An exit is “la salida”.
h|Tricky word: what does “largo” mean?|long|large|late|slow|Large is “grande”.
h|Tricky word: what does “sensible” mean in Spanish?|sensitive|sensible|sensational|sleepy|Sensible is “sensato”.
h|Tricky word: what does “embarazada” mean?|pregnant|embarrassed|angry|barefoot|A famous mistake! To say you are embarrassed, use “me da vergüenza”.
h|Tricky word: what does “actualmente” mean?|at the moment|actually|exactly|recently|Actually is “en realidad”.
m|Tricky word: what does “el pie” mean?|foot|cake|pie|pea|It is said like “pee-eh”.
h|Tricky word: what does “asistir a” mean?|to attend|to assist|to insist|to sit down|To help somebody is “ayudar”.
h|Tricky word: what does “recordar” mean?|to remember|to record|to order again|to report|To record is “grabar”.
`,
  },
};
