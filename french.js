/* GCSE FRENCH, HIGHER TIER, for somebody in Year 11 who is aiming for a grade 9.
   Matched to the subject content that every GCSE French has used since the exams of June 2026: the topics follow the three AQA themes, and the grammar follows the Higher tier lists of AQA (8652) and Pearson Edexcel (1FR1). The last topic goes a little further than the lists on purpose, and says so.
   Laid out exactly like questions.js:  level | question | right answer | wrong | wrong | wrong | why
   Most words are asked in both directions, and the reason under the answer shows the word in a sentence. ____ is a gap. All the texts and sentences were written for the game.
   Topic names here must be different from the ones in the other question files. */
const FRENCH = {
  frrel: {
    name: 'People and relationships',
    rows: `
m|What does “s’entendre bien avec” mean?|to get on well with|to get married|to share|to feel|“Je m’entends bien avec mes parents” means “I get on well with my parents”.
h|How do you say “to get on well with” in French?|s’entendre bien avec|se marier|partager|faire confiance à|“Je m’entends bien avec mes parents” means “I get on well with my parents”.
m|What does “se disputer” mean?|to argue|to share|to get on well with|to meet|“Nous nous disputons rarement” means “We rarely argue”.
h|How do you say “to argue” in French?|se disputer|rencontrer|se sentir|se marier|“Nous nous disputons rarement” means “We rarely argue”.
m|What does “faire confiance à” mean?|to trust|to argue|to feel|to meet|“Je fais confiance à mon meilleur ami” means “I trust my best friend”.
h|How do you say “to trust” in French?|faire confiance à|s’entendre bien avec|se marier|se sentir|“Je fais confiance à mon meilleur ami” means “I trust my best friend”.
m|What does “se marier” mean?|to get married|to meet|to trust|to argue|“Ils vont se marier en juin” means “They are going to get married in June”.
h|How do you say “to get married” in French?|se marier|se sentir|soutenir|faire confiance à|“Ils vont se marier en juin” means “They are going to get married in June”.
e|What does “partager” mean?|to share|to get on well with|to argue|to support|“Je partage une chambre avec mon frère” means “I share a bedroom with my brother”.
m|How do you say “to share” in French?|partager|faire confiance à|s’entendre bien avec|se disputer|“Je partage une chambre avec mon frère” means “I share a bedroom with my brother”.
e|What does “soutenir” mean?|to support|to meet|to share|to get on well with|“Mes amis me soutiennent toujours” means “My friends always support me”.
m|How do you say “to support” in French?|soutenir|se marier|rencontrer|partager|“Mes amis me soutiennent toujours” means “My friends always support me”.
m|What does “se sentir” mean?|to feel|to support|to meet|to trust|“Je me sens triste aujourd’hui” means “I feel sad today”.
h|How do you say “to feel” in French?|se sentir|se disputer|faire confiance à|soutenir|“Je me sens triste aujourd’hui” means “I feel sad today”.
m|What does “rencontrer” mean?|to meet|to trust|to get married|to get on well with|“J’ai rencontré ma copine au lycée” means “I met my girlfriend at school”.
h|How do you say “to meet” in French?|rencontrer|faire confiance à|se marier|soutenir|“J’ai rencontré ma copine au lycée” means “I met my girlfriend at school”.
e|What does “l’amitié” mean?|friendship|bond, link|feeling|equality|“L’amitié est très importante pour moi” means “Friendship is very important to me”.
m|How do you say “friendship” in French?|l’amitié|le lien|la jeunesse|la honte|“L’amitié est très importante pour moi” means “Friendship is very important to me”.
m|What does “le mariage” mean?|marriage|friendship|youth|shame|“Le mariage n’est pas nécessaire, à mon avis” means “Marriage is not necessary, in my opinion”.
h|How do you say “marriage” in French?|le mariage|la honte|l’amitié|le lien|“Le mariage n’est pas nécessaire, à mon avis” means “Marriage is not necessary, in my opinion”.
m|What does “l’égalité” mean?|equality|youth|marriage|behaviour|“Nous voulons l’égalité entre tous” means “We want equality between everyone”.
m|How do you say “equality” in French?|l’égalité|le mariage|la jeunesse|le sentiment|“Nous voulons l’égalité entre tous” means “We want equality between everyone”.
m|What does “la jeunesse” mean?|youth|equality|behaviour|feeling|“Pendant sa jeunesse, il habitait à Paris” means “During his youth, he lived in Paris”.
h|How do you say “youth” in French?|la jeunesse|l’amitié|le mariage|le comportement|“Pendant sa jeunesse, il habitait à Paris” means “During his youth, he lived in Paris”.
m|What does “le comportement” mean?|behaviour|feeling|friendship|youth|“Son comportement est inacceptable” means “His behaviour is unacceptable”.
h|How do you say “behaviour” in French?|le comportement|la honte|la jeunesse|l’amitié|“Son comportement est inacceptable” means “His behaviour is unacceptable”.
e|What does “le lien” mean?|bond, link|shame|youth|friendship|“Il y a un lien fort entre nous” means “There is a strong bond between us”.
m|How do you say “bond” in French?|le lien|la jeunesse|le comportement|l’amitié|“Il y a un lien fort entre nous” means “There is a strong bond between us”.
m|What does “le sentiment” mean?|feeling|youth|bond, link|friendship|“Il cache ses sentiments” means “He hides his feelings”.
h|How do you say “feeling” in French?|le sentiment|le mariage|le lien|la honte|“Il cache ses sentiments” means “He hides his feelings”.
e|What does “la honte” mean?|shame|youth|equality|friendship|“J’ai honte de mon erreur” means “I am ashamed of my mistake”.
m|How do you say “shame” in French?|la honte|le comportement|l’amitié|la jeunesse|“J’ai honte de mon erreur” means “I am ashamed of my mistake”.
e|What does “fier” mean?|proud|sensitive|selfish|loyal, faithful|“Mon père est fier de moi” means “My father is proud of me”.
m|How do you say “proud” in French?|fier|sensible|têtu|jaloux|“Mon père est fier de moi” means “My father is proud of me”.
e|What does “jaloux” mean?|jealous|single|selfish|proud|“Elle est jalouse de sa sœur” means “She is jealous of her sister”.
m|How do you say “jealous” in French?|jaloux|têtu|fier|sensible|“Elle est jalouse de sa sœur” means “She is jealous of her sister”.
m|What does “célibataire” mean?|single|proud|jealous|understanding|“Ma tante est célibataire” means “My aunt is single”.
h|How do you say “single” in French?|célibataire|fidèle|têtu|fier|“Ma tante est célibataire” means “My aunt is single”.
e|What does “égoïste” mean?|selfish|understanding|proud|stubborn|“Il est trop égoïste” means “He is too selfish”.
m|How do you say “selfish” in French?|égoïste|compréhensif|fidèle|jaloux|“Il est trop égoïste” means “He is too selfish”.
e|What does “fidèle” mean?|loyal, faithful|stubborn|understanding|single|“C’est un ami fidèle” means “He is a loyal friend”.
m|How do you say “loyal” in French?|fidèle|jaloux|compréhensif|sensible|“C’est un ami fidèle” means “He is a loyal friend”.
e|What does “sensible” mean?|sensitive|proud|jealous|loyal, faithful|“Mon frère est très sensible” means “My brother is very sensitive”.
m|How do you say “sensitive” in French?|sensible|jaloux|fier|têtu|“Mon frère est très sensible” means “My brother is very sensitive”.
e|What does “têtu” mean?|stubborn|sensitive|jealous|single|“Je suis aussi têtue que ma mère” means “I am as stubborn as my mother”.
m|How do you say “stubborn” in French?|têtu|égoïste|compréhensif|fier|“Je suis aussi têtue que ma mère” means “I am as stubborn as my mother”.
m|What does “compréhensif” mean?|understanding|selfish|stubborn|sensitive|“Mes profs sont compréhensifs” means “My teachers are understanding”.
h|How do you say “understanding” in French?|compréhensif|égoïste|célibataire|fier|“Mes profs sont compréhensifs” means “My teachers are understanding”.
`,
  },
  frlife: {
    name: 'Healthy living and lifestyle',
    rows: `
e|What does “éviter” mean?|to avoid|to relax|to run|to stop doing|“Il faut éviter le stress” means “You must avoid stress”.
m|How do you say “to avoid” in French?|éviter|essayer de|dormir|améliorer|“Il faut éviter le stress” means “You must avoid stress”.
m|What does “se détendre” mean?|to relax|to suffer|to try to|to avoid|“Je me détends en lisant” means “I relax by reading”.
h|How do you say “to relax” in French?|se détendre|courir|arrêter de|éviter|“Je me détends en lisant” means “I relax by reading”.
m|What does “arrêter de” mean?|to stop doing|to try to|to sleep|to avoid|“Il a arrêté de fumer” means “He stopped smoking”.
h|How do you say “to stop doing” in French?|arrêter de|améliorer|éviter|essayer de|“Il a arrêté de fumer” means “He stopped smoking”.
m|What does “améliorer” mean?|to improve|to try to|to relax|to run|“Je veux améliorer ma santé” means “I want to improve my health”.
m|How do you say “to improve” in French?|améliorer|se détendre|courir|dormir|“Je veux améliorer ma santé” means “I want to improve my health”.
m|What does “essayer de” mean?|to try to|to improve|to run|to suffer|“J’essaie de bien manger” means “I try to eat well”.
h|How do you say “to try to” in French?|essayer de|se détendre|améliorer|courir|“J’essaie de bien manger” means “I try to eat well”.
e|What does “souffrir” mean?|to suffer|to stop doing|to sleep|to improve|“Elle souffre d’une maladie grave” means “She suffers from a serious illness”.
m|How do you say “to suffer” in French?|souffrir|courir|se détendre|améliorer|“Elle souffre d’une maladie grave” means “She suffers from a serious illness”.
e|What does “dormir” mean?|to sleep|to relax|to suffer|to improve|“J’ai très bien dormi” means “I slept very well”.
m|How do you say “to sleep” in French?|dormir|courir|éviter|améliorer|“J’ai très bien dormi” means “I slept very well”.
e|What does “courir” mean?|to run|to stop doing|to try to|to sleep|“Je cours tous les matins” means “I run every morning”.
m|How do you say “to run” in French?|courir|éviter|dormir|arrêter de|“Je cours tous les matins” means “I run every morning”.
e|What does “la santé” mean?|health|hunger|habit|meal|“Le sport est bon pour la santé” means “Sport is good for your health”.
m|How do you say “health” in French?|la santé|la faim|l’habitude|le repas|“Le sport est bon pour la santé” means “Sport is good for your health”.
m|What does “la maladie” mean?|illness|hunger|pain|habit|“La maladie l’a rendu faible” means “The illness made him weak”.
h|How do you say “illness” in French?|la maladie|la soif|le sommeil|le médecin|“La maladie l’a rendu faible” means “The illness made him weak”.
m|What does “le sommeil” mean?|sleep|illness|meat|health|“Le manque de sommeil est un problème” means “Lack of sleep is a problem”.
h|How do you say “sleep” in French?|le sommeil|la faim|la maladie|le médecin|“Le manque de sommeil est un problème” means “Lack of sleep is a problem”.
m|What does “la douleur” mean?|pain|hunger|health|meal|“La douleur a disparu” means “The pain has gone”.
h|How do you say “pain” in French?|la douleur|la viande|le sommeil|la santé|“La douleur a disparu” means “The pain has gone”.
m|What does “l’habitude” mean?|habit|meat|doctor|sleep|“C’est une mauvaise habitude” means “It is a bad habit”.
h|How do you say “habit” in French?|l’habitude|le médecin|la maladie|la faim|“C’est une mauvaise habitude” means “It is a bad habit”.
e|What does “le repas” mean?|meal|pain|hunger|illness|“On prend un repas en famille” means “We have a meal as a family”.
m|How do you say “meal” in French?|le repas|la santé|la soif|la maladie|“On prend un repas en famille” means “We have a meal as a family”.
m|What does “la viande” mean?|meat|meal|doctor|habit|“Je ne mange plus de viande” means “I no longer eat meat”.
h|How do you say “meat” in French?|la viande|la douleur|la santé|le sommeil|“Je ne mange plus de viande” means “I no longer eat meat”.
m|What does “le médecin” mean?|doctor|health|meat|meal|“Le médecin m’a donné des conseils” means “The doctor gave me some advice”.
h|How do you say “doctor” in French?|le médecin|la santé|le sommeil|le repas|“Le médecin m’a donné des conseils” means “The doctor gave me some advice”.
e|What does “la faim” mean?|hunger|thirst|pain|illness|“J’ai très faim” means “I am very hungry”.
m|How do you say “hunger” in French?|la faim|la soif|l’habitude|le médecin|“J’ai très faim” means “I am very hungry”.
e|What does “la soif” mean?|thirst|health|pain|doctor|“J’avais soif après la course” means “I was thirsty after the race”.
m|How do you say “thirst” in French?|la soif|le médecin|le repas|la maladie|“J’avais soif après la course” means “I was thirsty after the race”.
m|What does “équilibré” mean?|balanced|depressed|tired|healthy|“Je mange des repas équilibrés” means “I eat balanced meals”.
m|How do you say “balanced” in French?|équilibré|malade|sain|déprimé|“Je mange des repas équilibrés” means “I eat balanced meals”.
e|What does “malade” mean?|ill|balanced|weak|strong|“Je suis resté au lit parce que j’étais malade” means “I stayed in bed because I was ill”.
m|How do you say “ill” in French?|malade|déprimé|équilibré|sain|“Je suis resté au lit parce que j’étais malade” means “I stayed in bed because I was ill”.
e|What does “sain” mean?|healthy|balanced|ill|depressed|“C’est un mode de vie sain” means “It is a healthy way of life”.
m|How do you say “healthy” in French?|sain|déprimé|malade|faible|“C’est un mode de vie sain” means “It is a healthy way of life”.
e|What does “faible” mean?|weak|ill|strong|tired|“Je me sentais faible” means “I felt weak”.
m|How do you say “weak” in French?|faible|équilibré|malade|déprimé|“Je me sentais faible” means “I felt weak”.
e|What does “fatigué” mean?|tired|weak|balanced|strong|“Elle est toujours fatiguée le lundi” means “She is always tired on Mondays”.
m|How do you say “tired” in French?|fatigué|fort|malade|déprimé|“Elle est toujours fatiguée le lundi” means “She is always tired on Mondays”.
e|What does “fort” mean?|strong|depressed|ill|tired|“Il est plus fort que moi” means “He is stronger than me”.
m|How do you say “strong” in French?|fort|faible|équilibré|sain|“Il est plus fort que moi” means “He is stronger than me”.
e|What does “déprimé” mean?|depressed|balanced|weak|tired|“Il était déprimé après l’accident” means “He was depressed after the accident”.
m|How do you say “depressed” in French?|déprimé|sain|équilibré|faible|“Il était déprimé après l’accident” means “He was depressed after the accident”.
`,
  },
  frwork: {
    name: 'School, work and ambitions',
    rows: `
e|What does “réussir un examen” mean?|to pass an exam|to teach|to fail|to earn money|“J’ai réussi tous mes examens” means “I passed all my exams”.
h|How do you say “to pass an exam” in French?|réussir un examen|apprendre|devenir|gagner de l’argent|“J’ai réussi tous mes examens” means “I passed all my exams”.
e|What does “passer un examen” mean?|to sit an exam|to become|to pass an exam|to earn money|“Je vais passer mes examens en juin” means “I am going to sit my exams in June”.
h|How do you say “to sit an exam” in French?|passer un examen|échouer|réussir un examen|quitter l’école|“Je vais passer mes examens en juin” means “I am going to sit my exams in June”.
e|What does “échouer” mean?|to fail|to become|to leave school|to pass an exam|“Il a peur d’échouer” means “He is afraid of failing”.
m|How do you say “to fail” in French?|échouer|enseigner|passer un examen|devenir|“Il a peur d’échouer” means “He is afraid of failing”.
m|What does “gagner de l’argent” mean?|to earn money|to leave school|to learn|to teach|“Je veux gagner de l’argent” means “I want to earn money”.
h|How do you say “to earn money” in French?|gagner de l’argent|échouer|réussir un examen|enseigner|“Je veux gagner de l’argent” means “I want to earn money”.
e|What does “devenir” mean?|to become|to earn money|to fail|to pass an exam|“Elle est devenue infirmière” means “She became a nurse”.
m|How do you say “to become” in French?|devenir|apprendre|passer un examen|gagner de l’argent|“Elle est devenue infirmière” means “She became a nurse”.
m|What does “enseigner” mean?|to teach|to sit an exam|to fail|to leave school|“Mon oncle enseigne les maths” means “My uncle teaches maths”.
m|How do you say “to teach” in French?|enseigner|gagner de l’argent|réussir un examen|quitter l’école|“Mon oncle enseigne les maths” means “My uncle teaches maths”.
m|What does “apprendre” mean?|to learn|to pass an exam|to earn money|to teach|“J’apprends le français depuis cinq ans” means “I have been learning French for five years”.
m|How do you say “to learn” in French?|apprendre|enseigner|réussir un examen|passer un examen|“J’apprends le français depuis cinq ans” means “I have been learning French for five years”.
m|What does “quitter l’école” mean?|to leave school|to pass an exam|to sit an exam|to teach|“Il a quitté l’école à seize ans” means “He left school at sixteen”.
h|How do you say “to leave school” in French?|quitter l’école|enseigner|devenir|échouer|“Il a quitté l’école à seize ans” means “He left school at sixteen”.
m|What does “le métier” mean?|job, trade|knowledge|company, business|level|“C’est un métier difficile” means “It is a difficult job”.
h|How do you say “job” in French?|le métier|le patron|l’entreprise|la note|“C’est un métier difficile” means “It is a difficult job”.
m|What does “l’entreprise” mean?|company, business|unemployment|boss|work experience|“Elle travaille dans une grande entreprise” means “She works in a big company”.
h|How do you say “company” in French?|l’entreprise|la note|le stage|l’avenir|“Elle travaille dans une grande entreprise” means “She works in a big company”.
m|What does “le patron” mean?|boss|success|knowledge|mark, grade|“Mon patron est sévère” means “My boss is strict”.
h|How do you say “boss” in French?|le patron|la connaissance|l’entreprise|le chômage|“Mon patron est sévère” means “My boss is strict”.
m|What does “la réussite” mean?|success|boss|job, trade|mark, grade|“La réussite demande des efforts” means “Success takes effort”.
h|How do you say “success” in French?|la réussite|le stage|la note|le chômage|“La réussite demande des efforts” means “Success takes effort”.
e|What does “l’avenir” mean?|future|level|unemployment|job, trade|“Je pense souvent à mon avenir” means “I often think about my future”.
m|How do you say “future” in French?|l’avenir|le stage|la connaissance|le patron|“Je pense souvent à mon avenir” means “I often think about my future”.
e|What does “le stage” mean?|work experience|level|job, trade|mark, grade|“J’ai fait un stage dans un bureau” means “I did work experience in an office”.
m|How do you say “work experience” in French?|le stage|l’entreprise|le chômage|la réussite|“J’ai fait un stage dans un bureau” means “I did work experience in an office”.
m|What does “le chômage” mean?|unemployment|future|level|boss|“Le chômage a augmenté” means “Unemployment has gone up”.
h|How do you say “unemployment” in French?|le chômage|la réussite|l’avenir|le métier|“Le chômage a augmenté” means “Unemployment has gone up”.
m|What does “la connaissance” mean?|knowledge|level|job, trade|work experience|“Il a de bonnes connaissances en histoire” means “He has a good knowledge of history”.
h|How do you say “knowledge” in French?|la connaissance|la réussite|l’entreprise|le chômage|“Il a de bonnes connaissances en histoire” means “He has a good knowledge of history”.
m|What does “le niveau” mean?|level|unemployment|boss|future|“Mon niveau de français a progressé” means “My level of French has improved”.
h|How do you say “level” in French?|le niveau|la réussite|le stage|la note|“Mon niveau de français a progressé” means “My level of French has improved”.
e|What does “la note” mean?|mark, grade|company, business|future|unemployment|“J’ai eu une bonne note” means “I got a good mark”.
m|How do you say “mark” in French?|la note|le métier|le stage|l’entreprise|“J’ai eu une bonne note” means “I got a good mark”.
e|What does “utile” mean?|useful|rewarding|boring|lazy|“Les langues sont utiles” means “Languages are useful”.
m|How do you say “useful” in French?|utile|enrichissant|exigeant|injuste|“Les langues sont utiles” means “Languages are useful”.
m|What does “obligatoire” mean?|compulsory|lazy|demanding|useful|“Le sport est obligatoire” means “PE is compulsory”.
h|How do you say “compulsory” in French?|obligatoire|injuste|utile|enrichissant|“Le sport est obligatoire” means “PE is compulsory”.
e|What does “exigeant” mean?|demanding|useful|lazy|unfair|“C’est un travail exigeant” means “It is a demanding job”.
m|How do you say “demanding” in French?|exigeant|paresseux|enrichissant|obligatoire|“C’est un travail exigeant” means “It is a demanding job”.
m|What does “enrichissant” mean?|rewarding|useful|lazy|boring|“Mon stage était enrichissant” means “My work experience was rewarding”.
h|How do you say “rewarding” in French?|enrichissant|ennuyeux|exigeant|utile|“Mon stage était enrichissant” means “My work experience was rewarding”.
e|What does “ennuyeux” mean?|boring|useful|lazy|demanding|“Le cours était ennuyeux” means “The lesson was boring”.
m|How do you say “boring” in French?|ennuyeux|paresseux|enrichissant|utile|“Le cours était ennuyeux” means “The lesson was boring”.
e|What does “injuste” mean?|unfair|demanding|rewarding|boring|“Cette règle est injuste” means “This rule is unfair”.
m|How do you say “unfair” in French?|injuste|enrichissant|obligatoire|ennuyeux|“Cette règle est injuste” means “This rule is unfair”.
m|What does “paresseux” mean?|lazy|demanding|compulsory|boring|“Je suis un peu paresseuse” means “I am a bit lazy”.
m|How do you say “lazy” in French?|paresseux|injuste|obligatoire|ennuyeux|“Je suis un peu paresseuse” means “I am a bit lazy”.
`,
  },
  frfree: {
    name: 'Free time, festivals and celebrations',
    rows: `
e|What does “fêter” mean?|to celebrate|to train|to attend, to be at|to take place|“On fête Noël en famille” means “We celebrate Christmas as a family”.
m|How do you say “to celebrate” in French?|fêter|s’amuser|offrir|faire partie de|“On fête Noël en famille” means “We celebrate Christmas as a family”.
e|What does “s’amuser” mean?|to have fun|to attend, to be at|to give as a present|to be part of|“Je me suis bien amusé” means “I had a lot of fun”.
m|How do you say “to have fun” in French?|s’amuser|faire partie de|assister à|s’entraîner|“Je me suis bien amusé” means “I had a lot of fun”.
e|What does “offrir” mean?|to give as a present|to celebrate|to attend, to be at|to take place|“Il m’a offert un livre” means “He gave me a book as a present”.
m|How do you say “to give as a present” in French?|offrir|faire partie de|avoir lieu|s’entraîner|“Il m’a offert un livre” means “He gave me a book as a present”.
m|What does “avoir lieu” mean?|to take place|to give as a present|to attend, to be at|to be part of|“Le concert aura lieu samedi” means “The concert will take place on Saturday”.
h|How do you say “to take place” in French?|avoir lieu|faire partie de|s’entraîner|s’amuser|“Le concert aura lieu samedi” means “The concert will take place on Saturday”.
m|What does “s’entraîner” mean?|to train|to give as a present|to have fun|to take place|“Je m’entraîne trois fois par semaine” means “I train three times a week”.
h|How do you say “to train” in French?|s’entraîner|fêter|perdre|faire partie de|“Je m’entraîne trois fois par semaine” means “I train three times a week”.
e|What does “perdre” mean?|to lose|to give as a present|to celebrate|to take place|“Notre équipe a perdu le match” means “Our team lost the match”.
m|How do you say “to lose” in French?|perdre|s’entraîner|avoir lieu|faire partie de|“Notre équipe a perdu le match” means “Our team lost the match”.
m|What does “assister à” mean?|to attend, to be at|to take place|to train|to celebrate|“J’ai assisté à un mariage” means “I attended a wedding”.
h|How do you say “to attend” in French?|assister à|s’entraîner|s’amuser|perdre|“J’ai assisté à un mariage” means “I attended a wedding”.
m|What does “faire partie de” mean?|to be part of|to train|to have fun|to celebrate|“Je fais partie d’un club” means “I am part of a club”.
h|How do you say “to be part of” in French?|faire partie de|s’amuser|fêter|assister à|“Je fais partie d’un club” means “I am part of a club”.
e|What does “la fête” mean?|party, festival|team|fireworks|parade|“Il y aura une fête dans la rue” means “There will be a party in the street”.
m|How do you say “party” in French?|la fête|le jeu|le cadeau|les feux d’artifice|“Il y aura une fête dans la rue” means “There will be a party in the street”.
m|What does “le cadeau” mean?|present|parade|fireworks|song|“J’ai acheté un cadeau pour elle” means “I bought a present for her”.
h|How do you say “present” in French?|le cadeau|le jeu|le roman|la lecture|“J’ai acheté un cadeau pour elle” means “I bought a present for her”.
m|What does “le spectacle” mean?|show|reading|song|present|“Le spectacle était incroyable” means “The show was incredible”.
h|How do you say “show” in French?|le spectacle|l’équipe|le roman|la lecture|“Le spectacle était incroyable” means “The show was incredible”.
m|What does “le défilé” mean?|parade|party, festival|novel|song|“Nous avons regardé le défilé” means “We watched the parade”.
h|How do you say “parade” in French?|le défilé|les feux d’artifice|le roman|la lecture|“Nous avons regardé le défilé” means “We watched the parade”.
m|What does “les feux d’artifice” mean?|fireworks|show|party, festival|present|“On regarde les feux d’artifice le 14 juillet” means “We watch the fireworks on 14 July”.
h|How do you say “fireworks” in French?|les feux d’artifice|le spectacle|la fête|l’équipe|“On regarde les feux d’artifice le 14 juillet” means “We watch the fireworks on 14 July”.
e|What does “l’équipe” mean?|team|present|parade|fireworks|“Mon équipe joue à domicile” means “My team is playing at home”.
m|How do you say “team” in French?|l’équipe|le défilé|le roman|le spectacle|“Mon équipe joue à domicile” means “My team is playing at home”.
m|What does “la lecture” mean?|reading|party, festival|game|song|“La lecture me calme” means “Reading calms me down”.
h|How do you say “reading” in French?|la lecture|l’équipe|les feux d’artifice|le spectacle|“La lecture me calme” means “Reading calms me down”.
e|What does “le roman” mean?|novel|team|parade|present|“C’est son meilleur roman” means “It is his best novel”.
m|How do you say “novel” in French?|le roman|la fête|les feux d’artifice|le cadeau|“C’est son meilleur roman” means “It is his best novel”.
e|What does “le jeu” mean?|game|fireworks|team|reading|“C’est un jeu très populaire” means “It is a very popular game”.
m|How do you say “game” in French?|le jeu|l’équipe|le cadeau|le roman|“C’est un jeu très populaire” means “It is a very popular game”.
m|What does “la chanson” mean?|song|present|novel|party, festival|“Cette chanson me fait pleurer” means “This song makes me cry”.
h|How do you say “song” in French?|la chanson|les feux d’artifice|le défilé|la lecture|“Cette chanson me fait pleurer” means “This song makes me cry”.
m|What does “le jour férié” mean?|bank holiday|New Year’s Eve|Easter|Christmas Eve|“Le 1er mai est un jour férié” means “1 May is a bank holiday”.
h|How do you say “bank holiday” in French?|le jour férié|la Saint-Sylvestre|l’anniversaire|la veille de Noël|“Le 1er mai est un jour férié” means “1 May is a bank holiday”.
m|What does “la veille de Noël” mean?|Christmas Eve|New Year’s Eve|Easter|bank holiday|“On mange beaucoup la veille de Noël” means “We eat a lot on Christmas Eve”.
h|How do you say “Christmas Eve” in French?|la veille de Noël|Pâques|l’anniversaire|le jour férié|“On mange beaucoup la veille de Noël” means “We eat a lot on Christmas Eve”.
e|What does “Pâques” mean?|Easter|New Year’s Eve|Christmas Eve|birthday|“À Pâques, on mange du chocolat” means “At Easter, we eat chocolate”.
m|How do you say “Easter” in French?|Pâques|l’anniversaire|la Saint-Sylvestre|la veille de Noël|“À Pâques, on mange du chocolat” means “At Easter, we eat chocolate”.
m|What does “la Saint-Sylvestre” mean?|New Year’s Eve|Christmas Eve|Easter|bank holiday|“On danse à la Saint-Sylvestre” means “We dance on New Year’s Eve”.
h|How do you say “New Year’s Eve” in French?|la Saint-Sylvestre|la veille de Noël|Pâques|le jour férié|“On danse à la Saint-Sylvestre” means “We dance on New Year’s Eve”.
m|What does “l’anniversaire” mean?|birthday|Christmas Eve|New Year’s Eve|bank holiday|“C’est mon anniversaire demain” means “It is my birthday tomorrow”.
h|How do you say “birthday” in French?|l’anniversaire|la veille de Noël|le jour férié|Pâques|“C’est mon anniversaire demain” means “It is my birthday tomorrow”.
`,
  },
  frmedia: {
    name: 'Celebrity, media and technology',
    rows: `
m|What does “télécharger” mean?|to download|to dream|to send|to record|“J’ai téléchargé une appli” means “I downloaded an app”.
h|How do you say “to download” in French?|télécharger|protéger|enregistrer|envoyer|“J’ai téléchargé une appli” means “I downloaded an app”.
e|What does “suivre” mean?|to follow|to send|to dream|to protect|“Elle suit plusieurs influenceurs” means “She follows several influencers”.
m|How do you say “to follow” in French?|suivre|enregistrer|mentir|télécharger|“Elle suit plusieurs influenceurs” means “She follows several influencers”.
e|What does “envoyer” mean?|to send|to download|to follow|to lie|“Je lui ai envoyé un message” means “I sent him a message”.
m|How do you say “to send” in French?|envoyer|rêver|enregistrer|mentir|“Je lui ai envoyé un message” means “I sent him a message”.
e|What does “mentir” mean?|to lie|to follow|to prevent|to download|“Certains influenceurs mentent” means “Some influencers lie”.
m|How do you say “to lie” in French?|mentir|enregistrer|télécharger|empêcher|“Certains influenceurs mentent” means “Some influencers lie”.
e|What does “protéger” mean?|to protect|to download|to prevent|to dream|“Il faut protéger les enfants” means “We must protect children”.
m|How do you say “to protect” in French?|protéger|suivre|rêver|télécharger|“Il faut protéger les enfants” means “We must protect children”.
m|What does “enregistrer” mean?|to record|to lie|to dream|to send|“Il a enregistré un nouvel album” means “He recorded a new album”.
h|How do you say “to record” in French?|enregistrer|envoyer|suivre|protéger|“Il a enregistré un nouvel album” means “He recorded a new album”.
e|What does “empêcher” mean?|to prevent|to follow|to dream|to send|“Mon portable m’empêche de dormir” means “My phone stops me from sleeping”.
m|How do you say “to prevent” in French?|empêcher|enregistrer|envoyer|protéger|“Mon portable m’empêche de dormir” means “My phone stops me from sleeping”.
e|What does “rêver” mean?|to dream|to lie|to record|to protect|“Je rêve de devenir célèbre” means “I dream of becoming famous”.
m|How do you say “to dream” in French?|rêver|mentir|protéger|suivre|“Je rêve de devenir célèbre” means “I dream of becoming famous”.
m|What does “la vedette” mean?|star, celebrity|bullying, harassment|TV or radio programme|private life|“C’est une vedette de cinéma” means “He is a film star”.
h|How do you say “star” in French?|la vedette|le mot de passe|les actualités|l’ordinateur|“C’est une vedette de cinéma” means “He is a film star”.
m|What does “le réseau social” mean?|social network|screen|advertising, advert|private life|“Je passe trop de temps sur les réseaux sociaux” means “I spend too much time on social networks”.
h|How do you say “social network” in French?|le réseau social|l’ordinateur|les actualités|l’écran|“Je passe trop de temps sur les réseaux sociaux” means “I spend too much time on social networks”.
e|What does “l’écran” mean?|screen|advertising, advert|private life|computer|“Je passe des heures devant un écran” means “I spend hours in front of a screen”.
m|How do you say “screen” in French?|l’écran|la publicité|le mot de passe|le réseau social|“Je passe des heures devant un écran” means “I spend hours in front of a screen”.
e|What does “le mot de passe” mean?|password|advertising, advert|social network|bullying, harassment|“N’oublie pas ton mot de passe” means “Don’t forget your password”.
h|How do you say “password” in French?|le mot de passe|la publicité|le harcèlement|la vedette|“N’oublie pas ton mot de passe” means “Don’t forget your password”.
m|What does “la vie privée” mean?|private life|star, celebrity|password|computer|“Elle protège sa vie privée” means “She protects her private life”.
h|How do you say “private life” in French?|la vie privée|les actualités|le harcèlement|la publicité|“Elle protège sa vie privée” means “She protects her private life”.
m|What does “l’émission” mean?|TV or radio programme|computer|social network|private life|“C’est mon émission préférée” means “It is my favourite programme”.
h|How do you say “TV or radio programme” in French?|l’émission|le harcèlement|l’écran|l’ordinateur|“C’est mon émission préférée” means “It is my favourite programme”.
m|What does “les actualités” mean?|news|social network|bullying, harassment|private life|“Je regarde les actualités en ligne” means “I watch the news online”.
h|How do you say “news” in French?|les actualités|l’émission|le harcèlement|la vie privée|“Je regarde les actualités en ligne” means “I watch the news online”.
m|What does “la publicité” mean?|advertising, advert|bullying, harassment|private life|computer|“Il y a trop de publicité” means “There is too much advertising”.
h|How do you say “advertising” in French?|la publicité|la vedette|le mot de passe|l’ordinateur|“Il y a trop de publicité” means “There is too much advertising”.
m|What does “l’ordinateur” mean?|computer|social network|private life|password|“Mon ordinateur ne marche plus” means “My computer no longer works”.
h|How do you say “computer” in French?|l’ordinateur|le mot de passe|l’émission|la vedette|“Mon ordinateur ne marche plus” means “My computer no longer works”.
m|What does “le harcèlement” mean?|bullying, harassment|news|advertising, advert|social network|“Il faut parler du harcèlement en ligne” means “We must talk about online bullying”.
h|How do you say “bullying” in French?|le harcèlement|l’ordinateur|l’émission|les actualités|“Il faut parler du harcèlement en ligne” means “We must talk about online bullying”.
e|What does “célèbre” mean?|famous|reliable|safe, sure|worried|“Elle est célèbre dans le monde entier” means “She is famous all over the world”.
m|How do you say “famous” in French?|célèbre|fiable|inquiet|sûr|“Elle est célèbre dans le monde entier” means “She is famous all over the world”.
e|What does “gratuit” mean?|free of charge|famous|gifted, talented|worried|“L’appli est gratuite” means “The app is free”.
m|How do you say “free of charge” in French?|gratuit|célèbre|doué|sûr|“L’appli est gratuite” means “The app is free”.
e|What does “doué” mean?|gifted, talented|safe, sure|worried|free of charge|“C’est un acteur très doué” means “He is a very talented actor”.
m|How do you say “gifted” in French?|doué|sûr|fiable|célèbre|“C’est un acteur très doué” means “He is a very talented actor”.
e|What does “fiable” mean?|reliable|gifted, talented|famous|free of charge|“Ce site n’est pas fiable” means “This website is not reliable”.
m|How do you say “reliable” in French?|fiable|doué|inquiet|célèbre|“Ce site n’est pas fiable” means “This website is not reliable”.
e|What does “inquiet” mean?|worried|free of charge|famous|safe, sure|“Ses parents sont inquiets” means “His parents are worried”.
m|How do you say “worried” in French?|inquiet|sûr|fiable|gratuit|“Ses parents sont inquiets” means “His parents are worried”.
e|What does “sûr” mean?|safe, sure|worried|free of charge|famous|“Internet n’est pas toujours sûr” means “The internet is not always safe”.
m|How do you say “safe” in French?|sûr|doué|inquiet|fiable|“Internet n’est pas toujours sûr” means “The internet is not always safe”.
`,
  },
  frtrav: {
    name: 'Travel and tourism',
    rows: `
e|What does “louer” mean?|to rent, to hire|to get into, to get on|to drive|to get lost|“On va louer une voiture” means “We are going to hire a car”.
m|How do you say “to rent” in French?|louer|conduire|rester|monter dans|“On va louer une voiture” means “We are going to hire a car”.
m|What does “découvrir” mean?|to discover|to go for a walk|to drive|to get lost|“J’aime découvrir de nouvelles cultures” means “I like discovering new cultures”.
m|How do you say “to discover” in French?|découvrir|traverser|monter dans|se promener|“J’aime découvrir de nouvelles cultures” means “I like discovering new cultures”.
m|What does “se perdre” mean?|to get lost|to get into, to get on|to rent, to hire|to drive|“Nous nous sommes perdus à Lyon” means “We got lost in Lyon”.
h|How do you say “to get lost” in French?|se perdre|se promener|rester|conduire|“Nous nous sommes perdus à Lyon” means “We got lost in Lyon”.
e|What does “conduire” mean?|to drive|to get into, to get on|to get lost|to cross|“Mon père déteste conduire à l’étranger” means “My father hates driving abroad”.
m|How do you say “to drive” in French?|conduire|se perdre|traverser|monter dans|“Mon père déteste conduire à l’étranger” means “My father hates driving abroad”.
m|What does “traverser” mean?|to cross|to stay|to get lost|to go for a walk|“On a traversé la frontière” means “We crossed the border”.
m|How do you say “to cross” in French?|traverser|monter dans|rester|se perdre|“On a traversé la frontière” means “We crossed the border”.
e|What does “rester” mean?|to stay|to rent, to hire|to drive|to discover|“Je suis resté une semaine en Bretagne” means “I stayed in Brittany for a week”.
m|How do you say “to stay” in French?|rester|conduire|traverser|se perdre|“Je suis resté une semaine en Bretagne” means “I stayed in Brittany for a week”.
m|What does “se promener” mean?|to go for a walk|to drive|to discover|to rent, to hire|“On s’est promenés sur la plage” means “We went for a walk on the beach”.
h|How do you say “to go for a walk” in French?|se promener|louer|se perdre|conduire|“On s’est promenés sur la plage” means “We went for a walk on the beach”.
m|What does “monter dans” mean?|to get into, to get on|to rent, to hire|to get lost|to go for a walk|“Je suis monté dans le train” means “I got on the train”.
h|How do you say “to get into” in French?|monter dans|rester|conduire|se promener|“Je suis monté dans le train” means “I got on the train”.
m|What does “le séjour” mean?|stay|beach|welcome|delay|“Notre séjour était agréable” means “Our stay was pleasant”.
h|How do you say “stay” in French?|le séjour|le trajet|l’accueil|le billet|“Notre séjour était agréable” means “Our stay was pleasant”.
e|What does “le vol” mean?|flight|beach|welcome|landscape, scenery|“Le vol dure deux heures” means “The flight lasts two hours”.
m|How do you say “flight” in French?|le vol|la plage|le trajet|le retard|“Le vol dure deux heures” means “The flight lasts two hours”.
m|What does “le retard” mean?|delay|flight|border|welcome|“Le train a du retard” means “The train is delayed”.
h|How do you say “delay” in French?|le retard|la plage|le trajet|le vol|“Le train a du retard” means “The train is delayed”.
m|What does “le paysage” mean?|landscape, scenery|flight|stay|welcome|“Le paysage était magnifique” means “The scenery was magnificent”.
h|How do you say “landscape” in French?|le paysage|l’accueil|le trajet|la plage|“Le paysage était magnifique” means “The scenery was magnificent”.
m|What does “la frontière” mean?|border|ticket|beach|delay|“On habite près de la frontière” means “We live near the border”.
h|How do you say “border” in French?|la frontière|le paysage|la clé|l’accueil|“On habite près de la frontière” means “We live near the border”.
m|What does “le trajet” mean?|journey|welcome|delay|landscape, scenery|“Le trajet était long” means “The journey was long”.
h|How do you say “journey” in French?|le trajet|la frontière|le vol|le retard|“Le trajet était long” means “The journey was long”.
e|What does “la plage” mean?|beach|ticket|landscape, scenery|journey|“La plage était pleine de monde” means “The beach was packed”.
m|How do you say “beach” in French?|la plage|le billet|le séjour|le retard|“La plage était pleine de monde” means “The beach was packed”.
m|What does “l’accueil” mean?|welcome|key|landscape, scenery|ticket|“L’accueil était chaleureux” means “The welcome was warm”.
m|How do you say “welcome” in French?|l’accueil|le séjour|la plage|le billet|“L’accueil était chaleureux” means “The welcome was warm”.
m|What does “le billet” mean?|ticket|stay|flight|border|“J’ai perdu mon billet” means “I lost my ticket”.
h|How do you say “ticket” in French?|le billet|le trajet|le vol|l’accueil|“J’ai perdu mon billet” means “I lost my ticket”.
e|What does “la clé” mean?|key|landscape, scenery|beach|welcome|“J’ai laissé la clé dans la chambre” means “I left the key in the room”.
m|How do you say “key” in French?|la clé|l’accueil|le billet|le séjour|“J’ai laissé la clé dans la chambre” means “I left the key in the room”.
e|What does “étranger” mean?|foreign|sunny|dirty|slow|“J’adore les langues étrangères” means “I love foreign languages”.
m|How do you say “foreign” in French?|étranger|lent|plein|bruyant|“J’adore les langues étrangères” means “I love foreign languages”.
e|What does “lent” mean?|slow|sunny|noisy|full|“Le service était lent” means “The service was slow”.
m|How do you say “slow” in French?|lent|plein|étranger|sale|“Le service était lent” means “The service was slow”.
e|What does “propre” mean?|clean|noisy|foreign|slow|“La chambre n’était pas propre” means “The room was not clean”.
m|How do you say “clean” in French?|propre|sale|lent|ensoleillé|“La chambre n’était pas propre” means “The room was not clean”.
e|What does “bruyant” mean?|noisy|dirty|foreign|sunny|“L’hôtel était très bruyant” means “The hotel was very noisy”.
m|How do you say “noisy” in French?|bruyant|propre|ensoleillé|étranger|“L’hôtel était très bruyant” means “The hotel was very noisy”.
e|What does “sale” mean?|dirty|slow|foreign|full|“Les toilettes étaient sales” means “The toilets were dirty”.
m|How do you say “dirty” in French?|sale|ensoleillé|étranger|lent|“Les toilettes étaient sales” means “The toilets were dirty”.
m|What does “ensoleillé” mean?|sunny|noisy|full|slow|“C’était une journée ensoleillée” means “It was a sunny day”.
h|How do you say “sunny” in French?|ensoleillé|propre|étranger|lent|“C’était une journée ensoleillée” means “It was a sunny day”.
e|What does “plein” mean?|full|foreign|sunny|dirty|“L’hôtel est plein” means “The hotel is full”.
m|How do you say “full” in French?|plein|étranger|sale|ensoleillé|“L’hôtel est plein” means “The hotel is full”.
`,
  },
  frenv: {
    name: 'The environment and where you live',
    rows: `
m|What does “gaspiller” mean?|to waste|to switch off|to fight against|to increase|“On gaspille trop d’eau” means “We waste too much water”.
m|How do you say “to waste” in French?|gaspiller|sauver|éteindre|lutter contre|“On gaspille trop d’eau” means “We waste too much water”.
e|What does “éteindre” mean?|to switch off|to reduce|to waste|to fight against|“J’éteins toujours la lumière” means “I always switch off the light”.
m|How do you say “to switch off” in French?|éteindre|jeter|gaspiller|augmenter|“J’éteins toujours la lumière” means “I always switch off the light”.
e|What does “jeter” mean?|to throw away|to destroy|to increase|to switch off|“Ne jette pas cette bouteille” means “Don’t throw away that bottle”.
m|How do you say “to throw away” in French?|jeter|gaspiller|détruire|lutter contre|“Ne jette pas cette bouteille” means “Don’t throw away that bottle”.
e|What does “réduire” mean?|to reduce|to save, to rescue|to throw away|to waste|“Il faut réduire la pollution” means “We must reduce pollution”.
m|How do you say “to reduce” in French?|réduire|sauver|éteindre|détruire|“Il faut réduire la pollution” means “We must reduce pollution”.
m|What does “lutter contre” mean?|to fight against|to save, to rescue|to waste|to destroy|“On doit lutter contre la pauvreté” means “We must fight against poverty”.
h|How do you say “to fight against” in French?|lutter contre|jeter|augmenter|sauver|“On doit lutter contre la pauvreté” means “We must fight against poverty”.
e|What does “détruire” mean?|to destroy|to waste|to fight against|to throw away|“On détruit les forêts” means “People are destroying the forests”.
m|How do you say “to destroy” in French?|détruire|gaspiller|sauver|lutter contre|“On détruit les forêts” means “People are destroying the forests”.
m|What does “augmenter” mean?|to increase|to destroy|to fight against|to waste|“Les températures augmentent” means “Temperatures are increasing”.
m|How do you say “to increase” in French?|augmenter|lutter contre|éteindre|détruire|“Les températures augmentent” means “Temperatures are increasing”.
e|What does “sauver” mean?|to save, to rescue|to increase|to switch off|to fight against|“Il est encore possible de sauver la planète” means “It is still possible to save the planet”.
m|How do you say “to save” in French?|sauver|détruire|lutter contre|éteindre|“Il est encore possible de sauver la planète” means “It is still possible to save the planet”.
m|What does “le réchauffement climatique” mean?|global warming|oil|poverty|drought|“Le réchauffement climatique m’inquiète” means “Global warming worries me”.
h|How do you say “global warming” in French?|le réchauffement climatique|le monde entier|le pétrole|la pauvreté|“Le réchauffement climatique m’inquiète” means “Global warming worries me”.
m|What does “les déchets” mean?|rubbish, waste|fire|poverty|drought|“Il y a des déchets partout” means “There is rubbish everywhere”.
h|How do you say “rubbish” in French?|les déchets|le réchauffement climatique|l’inondation|le pétrole|“Il y a des déchets partout” means “There is rubbish everywhere”.
m|What does “l’inondation” mean?|flood|war|poverty|the whole world|“L’inondation a détruit le village” means “The flood destroyed the village”.
h|How do you say “flood” in French?|l’inondation|l’incendie|la guerre|la sécheresse|“L’inondation a détruit le village” means “The flood destroyed the village”.
m|What does “la sécheresse” mean?|drought|flood|poverty|fire|“La sécheresse a duré tout l’été” means “The drought lasted all summer”.
h|How do you say “drought” in French?|la sécheresse|les déchets|le réchauffement climatique|la pauvreté|“La sécheresse a duré tout l’été” means “The drought lasted all summer”.
m|What does “la pauvreté” mean?|poverty|the whole world|war|drought|“La pauvreté existe dans tous les pays” means “Poverty exists in every country”.
h|How do you say “poverty” in French?|la pauvreté|l’inondation|le monde entier|l’incendie|“La pauvreté existe dans tous les pays” means “Poverty exists in every country”.
m|What does “l’incendie” mean?|fire|drought|the whole world|rubbish, waste|“Un incendie a détruit la forêt” means “A fire destroyed the forest”.
h|How do you say “fire” in French?|l’incendie|les déchets|l’inondation|la guerre|“Un incendie a détruit la forêt” means “A fire destroyed the forest”.
m|What does “la guerre” mean?|war|fire|rubbish, waste|the whole world|“Ils ont quitté leur pays à cause de la guerre” means “They left their country because of the war”.
h|How do you say “war” in French?|la guerre|le monde entier|la sécheresse|le réchauffement climatique|“Ils ont quitté leur pays à cause de la guerre” means “They left their country because of the war”.
m|What does “le pétrole” mean?|oil|poverty|the whole world|flood|“Le pétrole coûte de plus en plus cher” means “Oil is getting more and more expensive”.
h|How do you say “oil” in French?|le pétrole|l’inondation|la sécheresse|le monde entier|“Le pétrole coûte de plus en plus cher” means “Oil is getting more and more expensive”.
m|What does “le monde entier” mean?|the whole world|oil|drought|global warming|“Le monde entier est touché” means “The whole world is affected”.
h|How do you say “the whole world” in French?|le monde entier|la sécheresse|l’incendie|le réchauffement climatique|“Le monde entier est touché” means “The whole world is affected”.
m|What does “les transports en commun” mean?|public transport|countryside|block of flats|suburbs|“J’utilise les transports en commun” means “I use public transport”.
h|How do you say “public transport” in French?|les transports en commun|la circulation|le bruit|le quartier|“J’utilise les transports en commun” means “I use public transport”.
m|What does “le quartier” mean?|neighbourhood, area|suburbs|countryside|public transport|“Mon quartier est calme” means “My neighbourhood is quiet”.
h|How do you say “neighbourhood” in French?|le quartier|la banlieue|le bruit|la campagne|“Mon quartier est calme” means “My neighbourhood is quiet”.
m|What does “la circulation” mean?|traffic|neighbourhood, area|suburbs|countryside|“La circulation est terrible le matin” means “The traffic is terrible in the morning”.
h|How do you say “traffic” in French?|la circulation|l’immeuble|le quartier|les transports en commun|“La circulation est terrible le matin” means “The traffic is terrible in the morning”.
m|What does “la campagne” mean?|countryside|suburbs|block of flats|neighbourhood, area|“Je préfère vivre à la campagne” means “I prefer living in the countryside”.
h|How do you say “countryside” in French?|la campagne|les transports en commun|le bruit|la banlieue|“Je préfère vivre à la campagne” means “I prefer living in the countryside”.
e|What does “le bruit” mean?|noise|neighbourhood, area|traffic|public transport|“Je ne supporte pas le bruit” means “I can’t stand the noise”.
m|How do you say “noise” in French?|le bruit|le quartier|les transports en commun|la circulation|“Je ne supporte pas le bruit” means “I can’t stand the noise”.
m|What does “la banlieue” mean?|suburbs|public transport|countryside|traffic|“Ils habitent en banlieue” means “They live in the suburbs”.
h|How do you say “suburbs” in French?|la banlieue|les transports en commun|la circulation|la campagne|“Ils habitent en banlieue” means “They live in the suburbs”.
m|What does “l’immeuble” mean?|block of flats|noise|traffic|neighbourhood, area|“Je vis dans un immeuble moderne” means “I live in a modern block of flats”.
h|How do you say “block of flats” in French?|l’immeuble|le quartier|la circulation|les transports en commun|“Je vis dans un immeuble moderne” means “I live in a modern block of flats”.
`,
  },
  frlink: {
    name: 'Little words that win marks',
    rows: `
m|What does “cependant” mean?|however|whereas, while|since, as|so, therefore|“C’est cher. Cependant, j’aime y aller” means “It is expensive. However, I like going there”.
m|How do you say “however” in French?|cependant|puisque|malgré|sauf|“C’est cher. Cependant, j’aime y aller” means “It is expensive. However, I like going there”.
e|What does “donc” mean?|so, therefore|however|according to|despite, in spite of|“Il pleuvait, donc je suis resté à la maison” means “It was raining, so I stayed at home”.
m|How do you say “so” in French?|donc|grâce à|bien que|puisque|“Il pleuvait, donc je suis resté à la maison” means “It was raining, so I stayed at home”.
e|What does “afin de” mean?|in order to|since, as|according to|except|“Je travaille afin de réussir” means “I work in order to succeed”.
m|How do you say “in order to” in French?|afin de|tandis que|selon|sauf|“Je travaille afin de réussir” means “I work in order to succeed”.
e|What does “sinon” mean?|otherwise|because of|in order to|since, as|“Dépêche-toi, sinon on va être en retard” means “Hurry up, otherwise we will be late”.
m|How do you say “otherwise” in French?|sinon|à cause de|malgré|afin de|“Dépêche-toi, sinon on va être en retard” means “Hurry up, otherwise we will be late”.
e|What does “puisque” mean?|since, as|in order to|although|whereas, while|“Puisque tu es là, aide-moi” means “Since you are here, help me”.
m|How do you say “since” in French?|puisque|afin de|selon|sinon|“Puisque tu es là, aide-moi” means “Since you are here, help me”.
e|What does “bien que” mean?|although|according to|so, therefore|despite, in spite of|“Bien que ce soit difficile, j’aime ça” means “Although it is difficult, I like it”.
m|How do you say “although” in French?|bien que|grâce à|tandis que|à cause de|“Bien que ce soit difficile, j’aime ça” means “Although it is difficult, I like it”.
m|What does “tandis que” mean?|whereas, while|although|despite, in spite of|except|“J’adore le sport, tandis que mon frère le déteste” means “I love sport, whereas my brother hates it”.
h|How do you say “whereas” in French?|tandis que|grâce à|bien que|selon|“J’adore le sport, tandis que mon frère le déteste” means “I love sport, whereas my brother hates it”.
e|What does “grâce à” mean?|thanks to|according to|in order to|because of|“J’ai réussi grâce à mes profs” means “I succeeded thanks to my teachers”.
m|How do you say “thanks to” in French?|grâce à|donc|à cause de|selon|“J’ai réussi grâce à mes profs” means “I succeeded thanks to my teachers”.
m|What does “à cause de” mean?|because of|except|so, therefore|since, as|“On est restés chez nous à cause de la pluie” means “We stayed at home because of the rain”.
h|How do you say “because of” in French?|à cause de|sinon|afin de|malgré|“On est restés chez nous à cause de la pluie” means “We stayed at home because of the rain”.
e|What does “malgré” mean?|despite, in spite of|so, therefore|since, as|otherwise|“On est sortis malgré la pluie” means “We went out despite the rain”.
m|How do you say “despite” in French?|malgré|donc|grâce à|cependant|“On est sortis malgré la pluie” means “We went out despite the rain”.
e|What does “selon” mean?|according to|so, therefore|otherwise|however|“Selon lui, c’est faux” means “According to him, it is untrue”.
m|How do you say “according to” in French?|selon|puisque|à cause de|tandis que|“Selon lui, c’est faux” means “According to him, it is untrue”.
e|What does “sauf” mean?|except|according to|despite, in spite of|in order to|“Tout le monde est venu, sauf Luc” means “Everybody came, except Luc”.
m|How do you say “except” in French?|sauf|cependant|grâce à|selon|“Tout le monde est venu, sauf Luc” means “Everybody came, except Luc”.
m|What does “hier soir” mean?|last night, yesterday evening|in two years’ time|last week|the day after tomorrow|“Hier soir, j’ai trop mangé” means “Last night, I ate too much”.
h|How do you say “last night” in French?|hier soir|il y a deux ans|dans deux ans|avant-hier|“Hier soir, j’ai trop mangé” means “Last night, I ate too much”.
m|What does “la semaine dernière” mean?|last week|the day after tomorrow|last night, yesterday evening|in two years’ time|“La semaine dernière, j’étais malade” means “Last week, I was ill”.
h|How do you say “last week” in French?|la semaine dernière|pendant deux ans|l’année prochaine|après-demain|“La semaine dernière, j’étais malade” means “Last week, I was ill”.
m|What does “l’année prochaine” mean?|next year|last week|for two years|the day after tomorrow|“L’année prochaine, j’irai au lycée” means “Next year, I will go to sixth form”.
h|How do you say “next year” in French?|l’année prochaine|avant-hier|hier soir|après-demain|“L’année prochaine, j’irai au lycée” means “Next year, I will go to sixth form”.
m|What does “après-demain” mean?|the day after tomorrow|last night, yesterday evening|in two years’ time|two years ago|“On part après-demain” means “We are leaving the day after tomorrow”.
h|How do you say “the day after tomorrow” in French?|après-demain|avant-hier|dans deux ans|pendant deux ans|“On part après-demain” means “We are leaving the day after tomorrow”.
m|What does “il y a deux ans” mean?|two years ago|for two years|last night, yesterday evening|next year|“J’ai commencé il y a deux ans” means “I started two years ago”.
h|How do you say “two years ago” in French?|il y a deux ans|la semaine dernière|après-demain|l’année prochaine|“J’ai commencé il y a deux ans” means “I started two years ago”.
m|What does “dans deux ans” mean?|in two years’ time|two years ago|the day after tomorrow|for two years|“Je passerai mon permis dans deux ans” means “I will take my driving test in two years’ time”.
h|How do you say “in two years’ time” in French?|dans deux ans|pendant deux ans|après-demain|avant-hier|“Je passerai mon permis dans deux ans” means “I will take my driving test in two years’ time”.
m|What does “pendant deux ans” mean?|for two years|next year|in two years’ time|the day before yesterday|“Elle a habité là pendant deux ans” means “She lived there for two years”.
h|How do you say “for two years” in French?|pendant deux ans|dans deux ans|après-demain|avant-hier|“Elle a habité là pendant deux ans” means “She lived there for two years”.
m|What does “avant-hier” mean?|the day before yesterday|last week|next year|two years ago|“Je l’ai vu avant-hier” means “I saw him the day before yesterday”.
h|How do you say “the day before yesterday” in French?|avant-hier|dans deux ans|pendant deux ans|la semaine dernière|“Je l’ai vu avant-hier” means “I saw him the day before yesterday”.
e|What does “toujours” mean?|always, still|together|already|everywhere|“Il est toujours en retard” means “He is always late”.
m|How do you say “always” in French?|toujours|presque|partout|plutôt|“Il est toujours en retard” means “He is always late”.
e|What does “rarement” mean?|rarely|almost, nearly|together|everywhere|“Je mange rarement au restaurant” means “I rarely eat in restaurants”.
m|How do you say “rarely” in French?|rarement|souvent|surtout|déjà|“Je mange rarement au restaurant” means “I rarely eat in restaurants”.
e|What does “souvent” mean?|often|almost, nearly|elsewhere, somewhere else|together|“On se voit souvent” means “We often see each other”.
m|How do you say “often” in French?|souvent|partout|ailleurs|rarement|“On se voit souvent” means “We often see each other”.
e|What does “parfois” mean?|sometimes|together|almost, nearly|rather, quite|“Parfois, je m’ennuie” means “Sometimes, I get bored”.
m|How do you say “sometimes” in French?|parfois|ensemble|toujours|presque|“Parfois, je m’ennuie” means “Sometimes, I get bored”.
e|What does “déjà” mean?|already|together|especially, above all|everywhere|“J’ai déjà fini” means “I have already finished”.
m|How do you say “already” in French?|déjà|rarement|partout|souvent|“J’ai déjà fini” means “I have already finished”.
e|What does “presque” mean?|almost, nearly|everywhere|together|rarely|“J’ai presque fini” means “I have almost finished”.
m|How do you say “almost” in French?|presque|toujours|plutôt|parfois|“J’ai presque fini” means “I have almost finished”.
e|What does “plutôt” mean?|rather, quite|elsewhere, somewhere else|together|sometimes|“C’est plutôt facile” means “It is quite easy”.
m|How do you say “rather” in French?|plutôt|ailleurs|rarement|toujours|“C’est plutôt facile” means “It is quite easy”.
e|What does “surtout” mean?|especially, above all|often|elsewhere, somewhere else|everywhere|“J’aime les langues, surtout le français” means “I like languages, especially French”.
m|How do you say “especially” in French?|surtout|ensemble|plutôt|déjà|“J’aime les langues, surtout le français” means “I like languages, especially French”.
e|What does “ensemble” mean?|together|already|always, still|rarely|“On travaille ensemble” means “We work together”.
m|How do you say “together” in French?|ensemble|rarement|toujours|ailleurs|“On travaille ensemble” means “We work together”.
e|What does “partout” mean?|everywhere|always, still|almost, nearly|often|“Je t’ai cherché partout” means “I looked for you everywhere”.
m|How do you say “everywhere” in French?|partout|ailleurs|rarement|surtout|“Je t’ai cherché partout” means “I looked for you everywhere”.
e|What does “ailleurs” mean?|elsewhere, somewhere else|often|especially, above all|everywhere|“J’aimerais vivre ailleurs” means “I would like to live somewhere else”.
m|How do you say “elsewhere” in French?|ailleurs|déjà|rarement|toujours|“J’aimerais vivre ailleurs” means “I would like to live somewhere else”.
`,
  },
  frpres: {
    name: 'Present and perfect tenses',
    rows: `
m|Fill the gap. // Mes parents ____ dans un hôpital. (travailler)|travaillent|travaille|travaillons|travaillez|“Mes parents” means they, so the ending is -ent. You do not hear it.
m|Fill the gap. // Nous ____ toujours nos devoirs ensemble. (finir)|finissons|finons|finisson|finissez|Verbs like finir add -iss- before the plural endings.
m|Fill the gap. // Il ____ son bus tous les matins. (attendre)|attend|attends|attende|attendt|With il or elle, -re verbs have no ending at all in the present.
m|Fill the gap. // Vous ____ du sport le week-end ? (faire)|faites|faisez|faitez|font|Vous faites, vous êtes and vous dites are the three odd ones out.
e|Fill the gap. // Ils ____ en vacances demain. (aller)|vont|allons|sont|va|Aller: je vais, tu vas, il va, nous allons, vous allez, ils vont.
m|Fill the gap. // Tu ____ venir avec nous ? (pouvoir)|peux|peut|pouvez|pouvoir|Je peux, tu peux, il peut.
m|Fill the gap. // Ils ____ devenir célèbres. (vouloir)|veulent|voulent|veut|voulons|Vouloir: ils veulent. The stem changes to veul-.
m|Fill the gap. // On ____ respecter les règles. (devoir)|doit|dois|doivent|devons|“On” takes the same ending as il and elle.
h|Fill the gap. // Je ____ que tu as raison. (croire)|crois|croie|croit|croient|Croire goes je crois, tu crois, il croit. It means to believe or think.
h|Fill the gap. // Elle ____ souvent à ses grands-parents. (écrire)|écrit|écris|écrive|écrie|Écrire: j’écris, tu écris, il or elle écrit.
h|Fill the gap. // Nous ____ une lettre ouverte au maire. (écrire)|écrivons|écrions|écritons|écrivent|The plural stem of écrire is écriv-.
h|Fill the gap. // Vous ____ ce groupe ? (connaître)|connaissez|connaîtez|connaissent|savez|Use connaître for knowing people, places and bands. The plural stem is connaiss-.
e|Which verb is used to make the perfect tense of “aller”?|être|avoir|faire|aller|Je suis allé. Aller is one of the verbs of movement that take être.
m|Fill the gap. // Hier, nous ____ un film. (voir)|avons vu|avons voyé|sommes vus|avons voir|The past participle of voir is vu.
m|Fill the gap. // J’____ une lettre de ma grand-mère. (recevoir)|ai reçu|ai recevu|suis reçu|ai reçois|The past participle of recevoir is reçu.
m|Fill the gap. // Elle ____ à huit heures. (partir)|est partie|a parti|est parti|a partie|Partir takes être, so the past participle agrees with elle.
m|Fill the gap. // Mes sœurs ____ tard hier soir. (rentrer)|sont rentrées|ont rentré|sont rentrés|sont rentrée|It takes être, and “mes sœurs” is feminine and plural, so add -es.
h|Fill the gap. // Nous ____ à six heures ce matin. (se lever, all boys)|nous sommes levés|nous avons levé|sommes levés|nous sommes lever|Reflexive verbs always take être in the perfect tense.
h|Fill the gap. // Elle ____ de m’appeler. (oublier)|a oublié|est oubliée|a oubliée|est oublié|Oublier takes avoir, so there is no agreement with elle.
m|What is the past participle of “prendre”?|pris|prendu|prené|prit|J’ai pris le train means I took the train.
m|What is the past participle of “mettre”?|mis|metté|mettu|mit|J’ai mis mon manteau means I put on my coat.
m|What is the past participle of “lire”?|lu|liré|lis|lit|J’ai lu ce roman means I have read this novel.
m|What is the past participle of “boire”?|bu|boit|boivu|boiré|Elle a bu un café means she drank a coffee.
h|What is the past participle of “devoir”?|dû|devu|doit|dévoir|J’ai dû partir means I had to leave.
h|What is the past participle of “pouvoir”?|pu|pouvu|peut|pouvé|Je n’ai pas pu dormir means I couldn’t sleep.
h|What is the past participle of “savoir”?|su|savu|sait|savé|J’ai su means I found out, or I knew.
h|What is the past participle of “vouloir”?|voulu|veulu|voulé|veut|Il n’a pas voulu m’aider means he refused to help me.
m|What is the past participle of “être”?|été|êtu|étais|eu|J’ai été means I have been. Eu is from avoir.
m|What is the past participle of “avoir”?|eu|avu|été|ayant|J’ai eu un problème means I had a problem.
h|Which of these verbs takes avoir, not être, in the perfect tense?|courir|venir|tomber|sortir|Running is a movement, but it is still j’ai couru.
h|Which of these verbs takes avoir, not être, in the perfect tense?|voyager|arriver|partir|entrer|J’ai voyagé. Only a short list of movement verbs take être.
h|Which sentence is correct?|Ils se sont disputés.|Ils ont disputés.|Ils s’ont disputé.|Ils se sont disputé.|Reflexive verbs take être, and here the past participle agrees with ils.
h|Which sentence means “She had to work”?|Elle a dû travailler.|Elle a pu travailler.|Elle doit travailler.|Elle a voulu travailler.|A dû is the perfect tense of devoir.
h|Which sentence means “We couldn’t come”?|Nous n’avons pas pu venir.|Nous n’avons pas dû venir.|Nous ne sommes pas pu venir.|Nous ne pouvons pas venir.|Pouvoir takes avoir, even when the next verb is venir.
e|What does “j’ai mangé” mean?|I ate|I am eating|I will eat|I was eating|The perfect tense covers both “I ate” and “I have eaten”.
m|Where does “pas” go? // Je n’ai ____ fini ____.|Je n’ai pas fini|Je n’ai fini pas|Je ne pas ai fini|Je n’ai pas finir|In the perfect tense, ne and pas go round avoir or être.
`,
  },
  frtens: {
    name: 'Imperfect, future and conditional',
    rows: `
m|Fill the gap. // Quand j’étais petit, je ____ au foot. (jouer)|jouais|jouait|ai joué|jouerais|Use the imperfect for what you used to do. The je ending is -ais.
m|Fill the gap. // Il ____ beau et les oiseaux chantaient. (faire)|faisait|fait|a fait|ferait|Use the imperfect to describe the scene and the weather in the past.
m|Fill the gap. // Nous ____ à la campagne à cette époque. (habiter)|habitions|habitons|habiterons|habiteions|The nous ending in the imperfect is -ions.
m|Fill the gap. // Avant, mes parents ____ beaucoup. (fumer)|fumaient|fument|fumait|fumeront|The ils ending in the imperfect is -aient.
h|Fill the gap. // Vous ____ souvent au cinéma ? (aller, imperfect)|alliez|allez|irez|alleriez|The vous ending in the imperfect is -iez.
h|Fill the gap. // Je ____ mes devoirs quand il est arrivé. (I was doing)|faisais|ai fait|ferai|fais|The imperfect sets the scene: I was doing my homework when he arrived.
h|“I was watching TV when the phone rang.” // Je ____ la télé quand le téléphone ____.|regardais, a sonné|ai regardé, sonnait|regardais, sonnait|regarde, a sonné|Imperfect for what was going on, and perfect for what suddenly happened.
m|How do you find the stem for the imperfect tense?|Take the nous form of the present and remove -ons|Take the infinitive and add the endings|Take the past participle and remove the accent|Take the je form of the present and add -s|Nous finissons gives je finissais. The only exception is être: j’étais.
m|Which verb has an irregular imperfect stem?|être|avoir|faire|aller|J’étais. All the others use the nous form: j’avais, je faisais, j’allais.
e|What does “j’étais” mean?|I was|I am|I have been|I will be|It is the imperfect of être.
e|What does “c’était” mean?|it was|it is|it will be|it would be|C’était génial means it was brilliant.
m|What does “il y avait” mean?|there was, there were|there is, there are|there will be|there would be|It is the imperfect of il y a.
h|What does “il y aura” mean?|there will be|there was|there would be|there is|Aura is the future of avoir. There would be is il y aurait.
m|Fill the gap. // L’année prochaine, je ____ en Espagne. (aller)|irai|allerai|irais|vais aller à|The future stem of aller is ir-. The je ending is -ai.
m|Fill the gap. // Demain, il ____ chaud. (faire)|fera|faira|faisait|ferait|The future stem of faire is fer-.
h|Fill the gap. // Un jour, tu ____ riche. (être)|seras|êtras|serais|étais|The future stem of être is ser-.
h|Fill the gap. // Elle ____ dix-huit ans en mai. (avoir)|aura|avoira|aurait|avait|The future stem of avoir is aur-.
m|Fill the gap. // Nous ____ dans une grande ville. (travailler, future)|travaillerons|travaillons|travaillerions|travaillions|For the future of -er verbs, add the ending to the whole infinitive.
h|Fill the gap. // Ils ____ une maison au bord de la mer. (louer, future)|loueront|louent|loueraient|loueraint|The ils ending in the future is -ont.
m|What does “je vais partir” mean?|I am going to leave|I left|I was leaving|I would leave|Aller plus an infinitive is the easy way to talk about the future.
m|Fill the gap. // Je ____ visiter le Canada. (I would like to)|voudrais|veux|voudrai|voulais|Je voudrais and j’aimerais both mean I would like.
h|Fill the gap. // À ta place, je ____ son invitation. (accepter)|accepterais|accepterai|acceptais|accepte|À ta place means “if I were you”, so it needs the conditional.
h|What is the difference between “j’irai” and “j’irais”?|I will go, I would go|I would go, I will go|I went, I will go|I was going, I would go|-ai is the future and -ais is the conditional.
h|Which one is the conditional?|nous jouerions|nous jouerons|nous jouions|nous jouons|The conditional has the future stem with the imperfect endings.
h|How is the conditional made?|Future stem and imperfect endings|Imperfect stem and future endings|Past participle and avoir|Infinitive and present endings|Je jouer- and -ais gives je jouerais.
h|What does “elle aurait” mean?|she would have|she will have|she had|she has had|Elle aura is she will have.
h|What does “ce serait génial” mean?|It would be brilliant|It will be brilliant|It was brilliant|It is brilliant|Serait is the conditional of être.
h|Fill the gap. // Dans un monde idéal, il n’y ____ pas de guerre.|aurait|aura|avait|a|In an ideal world there would be no war, so use the conditional.
m|Which sentence talks about what somebody used to do?|Je jouais du piano.|J’ai joué du piano hier.|Je jouerai du piano.|Je vais jouer du piano.|The imperfect is for habits in the past.
h|Which sentence describes one finished event?|J’ai perdu mon portable.|Je perdais souvent mon portable.|Je perdrais mon portable.|Je perds mon portable.|The perfect tense is for one completed action.
h|Put this in the future. // Je suis fatigué.|Je serai fatigué.|Je serais fatigué.|J’étais fatigué.|J’ai été fatigué.|Je serai, with -ai, is the future.
h|Put this in the imperfect. // Ils ont une piscine.|Ils avaient une piscine.|Ils auront une piscine.|Ils ont eu une piscine.|Ils avait une piscine.|The ils ending is -aient.
h|Which tense is the verb? // Nous mangerions moins de viande.|conditional|future|imperfect|present|Manger- plus -ions: we would eat less meat.
h|Which tense is the verb? // Nous mangions moins de viande.|imperfect|conditional|future|perfect|Mange- plus -ions: we used to eat less meat.
`,
  },
  frpron: {
    name: 'Pronouns and negatives',
    rows: `
m|Replace the underlined words. // Je mange _la pomme_.|Je la mange.|Je le mange.|Je mange la.|Je lui mange.|A direct object pronoun goes before the verb.
m|Replace the underlined words. // Je vois _mes amis_.|Je les vois.|Je leur vois.|Je vois les.|Je leurs vois.|Voir takes a direct object, so use les.
h|Replace the underlined words. // Je parle _à mes amis_.|Je leur parle.|Je les parle.|Je leurs parle.|J’y parle.|Parler à somebody needs an indirect pronoun: lui or leur.
h|Replace the underlined words. // Elle téléphone _à son père_.|Elle lui téléphone.|Elle le téléphone.|Elle la téléphone.|Elle téléphone lui.|Téléphoner à takes lui, for him or her.
h|Replace the underlined words. // Je vais _au cinéma_.|J’y vais.|J’en vais.|Je le vais.|Je vais y.|Y replaces à and a place.
h|Replace the underlined words. // Il mange _des légumes_.|Il en mange.|Il y mange.|Il les en mange.|Il mange en.|En replaces du, de la or des and a noun: some, or some of it.
h|Replace the underlined words. // J’ai trois _frères_.|J’en ai trois.|J’y ai trois.|Je les ai trois.|J’ai en trois.|With a number, use en: I have three of them.
h|What does “il n’y en a plus” mean?|There isn’t any left|There is one more|There are more of them|He no longer goes there|Il y en a means there is some. Ne … plus means no more.
h|What does “j’en ai marre” mean?|I’m fed up|I want some|I’ve got some|I’m in a hurry|En is part of the phrase. J’en ai marre de… means I’m fed up with…
h|What does “j’y pense souvent” mean?|I often think about it|I often go there|I often want some|I think he often does|Penser à something uses y.
h|Where does the pronoun go? // “I saw them yesterday.”|Je les ai vus hier.|J’ai les vus hier.|J’ai vu les hier.|Je leur ai vu hier.|It goes before avoir. The past participle then agrees with les.
h|Where does the pronoun go? // “I am going to buy it.” (le livre)|Je vais l’acheter.|Je l’en vais acheter.|Je vais acheter le.|Je le vais acheter.|With two verbs, it goes just before the infinitive.
m|Fill the gap. // C’est un cadeau pour ____. (him)|lui|il|le|son|After pour, avec, sans and chez, use moi, toi, lui, elle, nous, vous, eux, elles.
h|Fill the gap. // Je suis parti sans ____. (them, a group of boys)|eux|ils|leur|les|Eux is the strong form of ils.
h|Fill the gap. // On est rentrés chez ____. (us)|nous|on|nos|notre|Chez nous means at, or to, our house.
m|Fill the gap. // C’est la fille ____ habite à côté.|qui|que|où|dont|Qui is the subject of the next verb: the girl who lives next door.
m|Fill the gap. // C’est le film ____ j’ai vu hier.|que|qui|où|quoi|Que is the object: the film that I saw. Another subject, j’, comes next.
m|Fill the gap. // C’est la ville ____ je suis né.|où|que|qui|quand|Où means where.
h|Fill the gap. // Le jour ____ je l’ai rencontré, il pleuvait.|où|quand que|que|qui|French uses où for time as well: the day when I met him.
h|Fill the gap. // Les livres ____ sont sur la table sont à moi.|qui|que|où|lesquels que|The verb “sont” comes straight after, so you need the subject, qui.
m|What does “je ne fume plus” mean?|I no longer smoke|I don’t smoke much|I have never smoked|I smoke more|Ne … plus means no longer.
m|What does “je ne mange jamais de viande” mean?|I never eat meat|I no longer eat meat|I only eat meat|I don’t eat much meat|Ne … jamais means never.
h|What does “je n’ai que dix euros” mean?|I only have ten euros|I don’t have ten euros|I have more than ten euros|I no longer have ten euros|Ne … que means only.
h|What does “je n’ai pas encore fini” mean?|I haven’t finished yet|I haven’t finished again|I have just finished|I will never finish|Pas encore means not yet.
h|What does “il ne boit ni thé ni café” mean?|He drinks neither tea nor coffee|He drinks either tea or coffee|He only drinks tea and coffee|He drinks tea but not coffee|Ne … ni … ni means neither … nor.
h|What does “personne n’est venu” mean?|Nobody came|One person came|A person didn’t come|Somebody came|When personne is the subject it comes first, and you still need ne.
h|What does “rien ne marche” mean?|Nothing works|Something works|Nobody walks|It is not walking|Rien ne at the start means nothing.
h|What does “je n’ai aucune idée” mean?|I have no idea|I have an idea|I have some ideas|I don’t have a good idea|Aucun or aucune means no, or not a single one.
h|Which is correct? // “I didn’t see anybody.”|Je n’ai vu personne.|Je n’ai personne vu.|Je ne vu personne.|Je n’ai pas vu personne.|Unlike pas, personne goes after the past participle.
m|Which is correct? // “I don’t have a car.”|Je n’ai pas de voiture.|Je n’ai pas une voiture.|Je n’ai pas la de voiture.|Je ne pas ai de voiture.|After a negative, un, une and des usually change to de.
h|What does “nous nous écrivons” mean?|We write to each other|We are writing it down|We wrote to them|We write a lot|A plural reflexive verb can mean “each other”.
h|What does “ils se sont vus” mean?|They saw each other|They have seen it|They were seen|They saw them|Se here means each other.
h|Which question means “Who did you meet?”|Tu as rencontré qui ?|Qui t’a rencontré ?|Tu as rencontré quoi ?|Que rencontres-tu ?|Qui t’a rencontré ? means “Who met you?”
`,
  },
  fragree: {
    name: 'Articles, adjectives and agreement',
    rows: `
e|Fill the gap. // J’ai deux ____. (animal)|animaux|animals|animales|animauxs|Nouns ending in -al usually change to -aux in the plural.
m|What is the feminine of “heureux”?|heureuse|heureuxe|heureusse|heureue|Adjectives ending in -x change to -se.
m|What is the feminine of “sportif”?|sportive|sportife|sportiffe|sporteuse|Adjectives ending in -f change to -ve.
m|What is the feminine of “premier”?|première|premiere|premièr|premieuse|Adjectives ending in -er change to -ère.
h|What is the feminine of “vieux”?|vieille|vieuse|vieuxe|vielle|Vieux, vieille, and vieil before a masculine vowel: un vieil homme.
h|What is the feminine of “blanc”?|blanche|blance|blanque|blancse|Une robe blanche. Franc, meaning frank, changes in the same way.
h|What is the feminine of “long”?|longue|longe|longuee|longuée|Une longue journée means a long day.
h|Fill the gap. // C’est un ____ hôtel. (beau)|bel|beau|belle|beaux|Beau changes to bel before a masculine noun starting with a vowel or a silent h.
h|Fill the gap. // C’est mon ____ ami. (nouveau)|nouvel|nouveau|nouvelle|nouveaux|Nouveau changes to nouvel before a masculine vowel sound.
m|Where does the adjective go? // “a red car”|une voiture rouge|une rouge voiture|un voiture rouge|une voiture rouges|Colours always come after the noun.
m|Which adjective usually goes before the noun?|petit|intéressant|français|difficile|Beauty, age, goodness and size usually come first: beau, jeune, bon, petit.
h|Which is correct? // “my old school”, meaning my former school|mon ancienne école|mon école ancienne|ma ancienne école|mon ancien école|Before the noun, ancien means former. École is feminine, but mon is used before a vowel.
m|Fill the gap. // Ma sœur est plus grande ____ moi.|que|de|comme|qui|Plus … que means more … than.
m|Fill the gap. // Il est aussi intelligent ____ son frère.|que|comme|de|qui|Aussi … que means as … as.
m|What does “moins cher que” mean?|cheaper than|more expensive than|as expensive as|the cheapest|Moins means less.
h|Fill the gap. // C’est le ____ film de l’année. (best)|meilleur|mieux|plus bon|bien|Meilleur is the adjective, for nouns. Mieux is the adverb, for verbs.
h|Fill the gap. // Elle chante ____ que moi. (better)|mieux|meilleure|plus bien|bonne|Mieux goes with a verb: she sings better than me.
h|What does “le pire” mean?|the worst|the best|the least|the most|C’est le pire repas de ma vie means it is the worst meal of my life.
h|Fill the gap. // C’est la ville la plus belle ____ France.|de|en|dans|que|After a superlative, “in” is de.
h|Which is correct? // “the most important subject”|la matière la plus importante|la plus matière importante|la matière plus importante que|la matière le plus important|When the adjective comes after the noun, you need la twice.
e|Fill the gap. // Je bois ____ eau.|de l’|du|de la|des|Use de l’ before a vowel sound.
m|Fill the gap. // Il y a beaucoup ____ touristes.|de|des|les|du|After words of quantity such as beaucoup and trop, always use de.
h|Fill the gap. // La plupart ____ jeunes ont un portable.|des|de|les|du|La plupart is the exception: most of the young people.
m|Fill the gap. // Je joue ____ piano.|du|au|le|de|Jouer de goes with instruments, and jouer à goes with sports. De + le = du.
m|Fill the gap. // On va ____ États-Unis.|aux|en|au|à les|Use en for feminine countries, au for masculine ones, and aux for plural ones.
m|Fill the gap. // Il habite ____ Portugal.|au|en|à|dans|Portugal is masculine, so it is au.
m|Fill the gap. // Elle est née ____ Belgique.|en|au|à la|aux|Belgique is feminine, so it is en.
h|Fill the gap. // ____ fille est très douée. (this)|Cette|Ce|Cet|Ces|Ce, cet before a masculine vowel, cette for feminine, ces for plural.
h|Fill the gap. // ____ homme est célèbre. (this)|Cet|Ce|Cette|Ces|Homme is masculine and starts with a silent h, so use cet.
m|Fill the gap. // Mes parents ont vendu ____ maison. (their)|leur|leurs|ses|sa|Leur has no s here, because there is only one house.
m|“Son frère” can mean…|his brother or her brother|only his brother|only her brother|their brother|Son, sa and ses agree with the thing that is owned, not the owner.
h|What does this ending usually tell you? // la nation, la station, la solution|words in -tion are feminine|words in -tion are masculine|words in -tion are plural|words in -tion are verbs|It is one of the most useful patterns for getting genders right.
h|Which of these words is masculine?|problème|plage|nage|page|Problème looks feminine, but it is masculine. So are le système and le programme.
h|Which of these words is feminine?|mer|père|hiver|désert|La mer means the sea.
m|How do you make an adverb from “lent”?|lentement|lentment|lentemant|lentamente|Take the feminine, lente, and add -ment.
h|How do you make an adverb from “vrai”?|vraiment|vraiement|vraisement|vraiant|Adjectives that end in a vowel just add -ment.
`,
  },
  frhigh: {
    name: 'Higher tier structures',
    rows: `
m|What does “je viens de manger” mean?|I have just eaten|I come to eat|I am about to eat|I came from eating out|Venir de plus an infinitive means to have just done something.
h|How do you say “She has just left”?|Elle vient de partir.|Elle a juste parti.|Elle est venue de partir.|Elle vient partir.|Use the present of venir, then de, then the infinitive.
h|What does “je suis en train de lire” mean?|I am in the middle of reading|I am reading on the train|I have just read|I am going to read|Être en train de means to be busy doing something right now. There is no train!
h|How do you say “I have been learning French for five years”?|J’apprends le français depuis cinq ans.|J’ai appris le français depuis cinq ans.|J’apprenais le français pour cinq ans.|J’apprendrai le français pendant cinq ans.|You are still doing it, so French uses the present with depuis.
h|What does “il habite ici depuis 2020” mean?|He has lived here since 2020|He lived here in 2020|He will live here until 2020|He left here in 2020|Depuis with the present means it is still going on.
h|Fill the gap. // Après ____ mangé, je suis sorti.|avoir|être|ayant|ai|Après avoir and a past participle means after having done something.
h|How do you say “after finishing my homework”?|après avoir fini mes devoirs|après finir mes devoirs|après finissant mes devoirs|après j’ai fini mes devoirs que|French says “after having finished”.
h|Fill the gap. // Avant ____ partir, j’ai fermé la porte.|de|à|que|en|Avant de goes with an infinitive: before leaving.
h|What does “avant de me coucher” mean?|before going to bed|after going to bed|instead of going to bed|while going to bed|The pronoun changes too: avant de me coucher, before I go to bed.
h|Fill the gap. // Il s’est blessé en ____ au foot. (jouer)|jouant|jouer|joué|jouait|En plus -ant means while doing, or by doing.
h|What does “en travaillant dur” mean?|by working hard|to work hard|after working hard|without working hard|En plus -ant can say how something is done.
h|What is the present participle of “être”?|étant|êtant|étent|soyant|Learn these three: être gives étant, avoir gives ayant, and faire gives faisant.
h|What is the present participle of “avoir”?|ayant|avant|avoirant|ayent|Avant means before!
m|What does “sans parler” mean?|without speaking|before speaking|by speaking|instead of speaking|Sans goes with an infinitive in French.
m|What does “pour gagner” mean?|in order to win|by winning|after winning|for a winner|Pour plus an infinitive gives a purpose.
h|What does “il vaut mieux attendre” mean?|It is better to wait|It is worth waiting|There is no point in waiting|It is too late to wait|Il vaut mieux is always followed by an infinitive.
h|What does “il vaut la peine d’essayer” mean?|It is worth trying|It is painful to try|It is better to try|You have to try|Valoir la peine de means to be worth the trouble of.
h|What does “il manque une page” mean?|There is a page missing|He misses a page|There is one more page|He tore a page|Il manque plus a noun means something is missing.
m|Fill the gap. // Il est important ____ bien dormir.|de|à|que|pour|Il est plus an adjective is followed by de and an infinitive.
h|Fill the gap. // Il est interdit ____ fumer ici.|de|à|que|pas|Il est interdit de means it is forbidden to.
m|Fill the gap. // J’ai commencé ____ apprendre le japonais.|à|de|pour|en|Commencer à, apprendre à, réussir à and aider à all take à.
m|Fill the gap. // Elle a décidé ____ changer de lycée.|de|à|pour|en|Décider de, essayer de, oublier de and arrêter de all take de.
h|Fill the gap. // J’ai réussi ____ finir à l’heure.|à|de|en|pour|Réussir à means to manage to.
h|Fill the gap. // N’oublie pas ____ fermer la porte.|de|à|que|pour|Oublier de means to forget to.
h|What does this mean? // Le musée est visité par des milliers de touristes.|The museum is visited by thousands of tourists|The museum visits thousands of tourists|Thousands of tourists visited near the museum|The museum was looking for thousands of tourists|It is the passive: être, a past participle and par.
h|Fill the gap. // Les repas sont ____ par mon père. (préparer)|préparés|préparé|préparer|préparent|In the passive, the past participle agrees with the subject: les repas.
h|What does “soyez prudents !” mean?|Be careful!|You are careful|They are careful|Let’s be careful!|Sois and soyez are the commands of être.
h|How do you say “Let’s protect the planet!”?|Protégeons la planète !|Protéger la planète !|Protégez la planète !|Nous protégerons la planète !|Use the nous form without nous to say let’s.
m|How do you say “Don’t forget!” to a friend?|N’oublie pas !|N’oublies pas !|Tu n’oublie pas !|Ne pas oublier toi !|In commands, -er verbs drop the s from the tu form.
m|What does “j’ai besoin de toi” mean?|I need you|I love you|I am afraid of you|I am looking for you|Avoir besoin de means to need.
m|What does “j’ai envie de dormir” mean?|I feel like sleeping|I am jealous of sleep|I need to sleep|I am used to sleeping|Avoir envie de means to feel like, or to want to.
h|What does “j’ai l’impression que” mean?|I have the feeling that|I am impressed that|I have to press on|I admit that|It is a good way to start an opinion.
h|What does “de plus en plus de gens” mean?|more and more people|fewer and fewer people|most people|too many people|De moins en moins means less and less.
h|What does “il faut que” introduce?|something that must happen|something that has failed|something that is false|something in the past|Il faut plus an infinitive is simpler: il faut agir means we must act.
`,
  },
  frtoen: {
    name: 'Translating into English',
    rows: `
m|Choose the best translation. // J’ai seize ans.|I am sixteen|I have sixteen years left|I was sixteen|I have been here sixteen years|French has an age. English is an age.
m|Choose the best translation. // Il fait froid dehors.|It is cold outside|He is cold outside|It makes cold outside|He was cold outdoors|Faire is used for the weather.
m|Choose the best translation. // Ça me plaît beaucoup.|I like it a lot|It pleases a lot of people|Please give me a lot|I liked it a lot|Plaire works the other way round: that pleases me.
h|Choose the best translation. // Mes grands-parents me manquent.|I miss my grandparents|My grandparents miss me|My grandparents are missing|I missed my grandparents’ visit|Manquer works backwards: my grandparents are missing to me.
h|Choose the best translation. // On m’a volé mon portable.|My phone has been stolen|I stole a phone|We flew with my phone|They want my phone|“On” can be translated with a passive in English.
h|Choose the best translation. // Je me suis cassé le bras en faisant du ski.|I broke my arm while skiing|I broke my arm before skiing|He broke my arm while skiing|I had to stop skiing because of my arm|En faisant means while doing.
h|Choose the best translation. // Il aurait besoin de se reposer.|He would need to rest|He will need to rest|He needed to rest|He has had to rest|Aurait is the conditional of avoir.
h|Choose the best translation. // Je n’ai jamais autant ri de ma vie.|I have never laughed so much in my life|I never laugh in my life|I have always laughed a lot in my life|I have never read so much in my life|Ri is the past participle of rire, to laugh.
m|Choose the best translation. // Elle vient d’avoir seize ans.|She has just turned sixteen|She will soon be sixteen|She comes from a family of sixteen|She has been here for sixteen years|Venir de means to have just done something.
h|Choose the best translation. // Plus on dort, mieux on travaille.|The more you sleep, the better you work|You sleep more when you work better|If you sleep more, you work less|Most people sleep better after work|Plus …, mieux … means the more …, the better …
h|Choose the best translation. // Je le connais depuis longtemps.|I have known him for a long time|I knew him a long time ago|I will know him for a long time|I have known it was long|Depuis with the present means it is still true now.
h|Choose the best translation. // Sans mes amis, la vie serait triste.|Without my friends, life would be sad|Without my friends, life will be sad|My friends say that life is sad|With my friends, life is less sad|Serait is the conditional: would be.
h|Choose the best translation. // Ils se sont rencontrés il y a dix ans.|They met ten years ago|They have been meeting for ten years|They will meet in ten years|There are ten of them who met|Il y a plus a time means ago.
h|Choose the best translation. // Cette ville est loin d’être parfaite.|This town is far from perfect|This town is a long way off|This town is almost perfect|This town would like to be perfect|Loin de means far from.
m|Choose the best translation. // Tout le monde était là.|Everybody was there|The whole world was there|Nobody was there|All the people are there|Tout le monde means everybody. The whole world is le monde entier.
h|Choose the best translation. // J’ai failli tomber.|I almost fell|I failed and fell|I have to fall|I fell badly|Faillir plus an infinitive means to nearly do something.
h|Choose the best translation. // Il s’agit d’un problème grave.|It is about a serious problem|He is acting on a grave problem|He has a serious problem|The problem has been solved|Il s’agit de means it is about, or it concerns.
h|Choose the best translation. // Je suis d’accord avec elle.|I agree with her|I am friends with her|I am in the choir with her|I am together with her|Être d’accord means to agree.
h|Choose the best translation. // Il pleuvait quand nous sommes arrivés.|It was raining when we arrived|It rained after we arrived|He was crying when we arrived|It is raining, and we have arrived|Pleuvait is from pleuvoir, to rain. He was crying is il pleurait.
h|Choose the best translation. // Tu devrais faire plus attention.|You should be more careful|You must be more careful|You had to be more careful|You do not need to be careful|Devrais is the conditional of devoir: should.
m|Choose the best translation. // Nous y sommes allés à pied.|We went there on foot|We went on two feet|We are going there on foot|We had to walk back|Y means there, and à pied means on foot.
h|Choose the best translation. // Peu de gens le savent.|Few people know it|A few people know him|Many people know it|People know it a little|Peu de means few, or not many. Un peu de means a little.
h|Choose the best translation. // Il ne lui reste que deux euros.|He only has two euros left|He does not have two euros|He stayed for two more euros|He gave him two euros back|Il reste means there is left, and ne … que means only.
h|Choose the best translation. // Ce n’est pas la peine de crier.|There is no need to shout|It does not hurt to shout|It is not a shame to shout|It is hard not to shout|Ce n’est pas la peine de means it is not worth, or there is no need to.
m|Choose the best translation. // Je me suis bien amusée.|I had a good time|I found myself amusing|I will have fun|I was funny|S’amuser means to have fun.
h|Choose the best translation. // Elle a l’air fatiguée.|She looks tired|She has tired hair|She is out of breath|She needs some air|Avoir l’air means to look, or to seem.
h|Choose the best translation. // On ferait mieux de partir.|We had better leave|We did better by leaving|We would like to leave|They would leave later|Faire mieux de in the conditional means had better.
h|Choose the best translation. // Dès mon arrivée, j’ai appelé ma mère.|As soon as I arrived, I called my mother|Before I arrived, I called my mother|Two hours after I arrived, I called my mother|My mother called me when I arrived|Dès means from, or as soon as.
`,
  },
  frtofr: {
    name: 'Translating into French',
    rows: `
m|Choose the correct French. // “I am hungry.”|J’ai faim.|Je suis faim.|Je fais faim.|J’ai une faim.|Hunger, thirst, heat, cold, fear and age all use avoir.
m|Choose the correct French. // “She is right.”|Elle a raison.|Elle est raison.|Elle est droite.|Elle fait raison.|Avoir raison means to be right, and avoir tort means to be wrong.
m|Choose the correct French. // “I am going to visit my cousins.”|Je vais rendre visite à mes cousins.|Je vais visiter à mes cousins.|Je vais visité mes cousins.|Je suis allé visiter mes cousins.|Visiter is for places. Rendre visite à is for people.
h|Choose the correct French. // “I listen to music.”|J’écoute de la musique.|J’écoute à la musique.|Je suis écoutant de la musique.|J’écoute pour la musique.|Écouter already means to listen to, so do not add à.
h|Choose the correct French. // “I am waiting for the bus.”|J’attends le bus.|J’attends pour le bus.|Je suis attendant le bus.|J’attends au bus.|Attendre already means to wait for.
h|Choose the correct French. // “I am looking for my keys.”|Je cherche mes clés.|Je cherche pour mes clés.|Je regarde pour mes clés.|Je suis chercher mes clés.|Chercher already means to look for.
h|Choose the correct French. // “I asked my teacher a question.”|J’ai posé une question à mon prof.|J’ai demandé une question mon prof.|J’ai posé une question mon prof.|J’ai questionné à mon prof.|In French you “put” a question to somebody.
m|Choose the correct French. // “I went to the beach with my friends.” (a girl is speaking)|Je suis allée à la plage avec mes amis.|J’ai allée à la plage avec mes amis.|Je suis allé à la plage avec mes amis.|Je suis allée au plage avec mes amis.|Aller takes être, and a girl adds an e.
h|Choose the correct French. // “When I was younger, I used to live in Wales.”|Quand j’étais plus jeune, j’habitais au pays de Galles.|Quand j’ai été plus jeune, j’ai habité au pays de Galles.|Quand je suis plus jeune, j’habitais en Galles.|Quand j’étais plus jeune, j’habiterais au pays de Galles.|Both parts describe how things used to be, so use the imperfect twice.
h|Choose the correct French. // “They will spend a week in Canada.”|Ils passeront une semaine au Canada.|Ils passeraient une semaine au Canada.|Ils dépenseront une semaine au Canada.|Ils passeront une semaine en Canada.|You pass time, but you dépenser money.
h|Choose the correct French. // “I would like to work abroad.”|J’aimerais travailler à l’étranger.|J’aimerai travailler à l’étranger.|J’aimerais travaille à l’étranger.|J’aimais travailler dans l’étranger.|J’aimerais, with -ais, is the conditional.
h|Choose the correct French. // “We have been living here for ten years.”|Nous habitons ici depuis dix ans.|Nous avons habité ici depuis dix ans.|Nous habitons ici pour dix ans.|Nous habitions ici il y a dix ans.|It is still true, so use the present with depuis.
h|Choose the correct French. // “My brother no longer plays football.”|Mon frère ne joue plus au foot.|Mon frère ne joue pas plus au foot.|Mon frère joue ne plus au foot.|Mon frère ne joue jamais au foot.|Ne … plus goes round the verb.
h|Choose the correct French. // “It is the best film I have seen.”|C’est le meilleur film que j’ai vu.|C’est le mieux film que j’ai vu.|C’est le plus bon film qui j’ai vu.|C’est le meilleur film qui j’ai vu.|Very formal French uses the subjunctive here: que j’aie vu.
h|Choose the correct French. // “I gave it to my mother.” (le cadeau)|Je l’ai donné à ma mère.|J’ai le donné à ma mère.|Je lui ai donné ma mère.|J’ai donné le à ma mère.|The pronoun goes before avoir.
h|Choose the correct French. // “There were a lot of people.”|Il y avait beaucoup de monde.|Il y avait beaucoup des personnes.|Ils étaient beaucoup de monde.|Il y a eu beaucoup de le monde.|Beaucoup de monde is the natural phrase, and beaucoup is always followed by de.
h|Choose the correct French. // “I hurt my leg.” (a boy is speaking)|Je me suis fait mal à la jambe.|J’ai fait mal ma jambe.|Je suis mal à la jambe.|Je me suis fait mal à ma jambe de.|French uses “the leg”, because “me” already shows whose it is.
m|Choose the correct French. // “It is raining.”|Il pleut.|Il est pleut.|Il fait pluie.|C’est pleuvoir.|Il pleut is from pleuvoir. Il fait is for beau, chaud, froid and mauvais.
h|Choose the correct French. // “I am interested in history.”|Je m’intéresse à l’histoire.|Je suis intéressant en histoire.|J’intéresse l’histoire.|Je m’intéresse en l’histoire.|S’intéresser à. Je suis intéressant means I am an interesting person!
h|Choose the correct French. // “He told me that he was tired.”|Il m’a dit qu’il était fatigué.|Il m’a dit il est fatigué.|Il a dit moi qu’il était fatigué.|Il m’a parlé qu’il était fatigué.|You can never leave out que in French.
h|Choose the correct French. // “the people I know”|les gens que je connais|les gens je connais|les gens qui je connais|les gens que je sais|English can leave out “that”, but French needs que. Connaître is for knowing people.
h|Choose the correct French. // “I know how to swim.”|Je sais nager.|Je connais nager.|Je peux nager comment.|Je sais comment nage.|Savoir plus an infinitive means to know how to.
h|Choose the correct French. // “My parents let me go out.”|Mes parents me laissent sortir.|Mes parents laissent moi sortir.|Mes parents me quittent sortir.|Mes parents me laissent de sortir.|Laisser is followed straight away by an infinitive.
h|Choose the correct French. // “We should recycle more.”|On devrait recycler plus.|On doit recyclé plus.|On devra recycler plus.|On devait recycler plus.|Devrait is the conditional of devoir: should.
m|Choose the correct French. // “last year”|l’année dernière|la dernière année|l’an dernière|l’année passé|La dernière année means the final year.
m|Choose the correct French. // “I play the guitar.”|Je joue de la guitare.|Je joue à la guitare.|Je joue la guitare.|Je joue du guitare.|Instruments use jouer de.
h|Choose the correct French. // “She got up early.”|Elle s’est levée tôt.|Elle a levé tôt.|Elle s’a levée tôt.|Elle est levé tôt.|Se lever is reflexive, so it takes être and agrees.
h|Choose the correct French. // “Nobody understands me.”|Personne ne me comprend.|Personne me comprend pas.|Ne personne me comprend.|Je ne comprends personne.|Personne ne comes first. The last one means “I don’t understand anybody”.
h|Choose the correct French. // “I will have to work harder.” (use: aller, devoir)|Je vais devoir travailler plus dur.|Je vais dois travailler plus dur.|Je vais devoir travaille plus dur.|Je suis devoir travailler plus dur.|After vais, both verbs stay in the infinitive.
h|Choose the correct French. // “Before going to university, I would like to travel.”|Avant d’aller à l’université, j’aimerais voyager.|Avant allant à l’université, j’aimerais voyager.|Avant que aller à l’université, j’aimerai voyager.|Avant d’aller à l’université, je voyageais.|Avant de plus an infinitive, and then the conditional.
`,
  },
  frread: {
    name: 'Reading: what is it really saying?',
    rows: `
m|How does Léa get to school now? // Avant, Léa allait au lycée en voiture avec son père. Depuis septembre, elle prend le bus, mais elle voudrait y aller à vélo.|by bus|by car|by bike|on foot|Avant is the past, depuis septembre is now, and voudrait is only a wish.
m|What would Léa like to do? // Avant, Léa allait au lycée en voiture avec son père. Depuis septembre, elle prend le bus, mais elle voudrait y aller à vélo.|cycle to school|drive to school|get a lift from her father|take the bus with her father|Voudrait is the conditional: she would like.
h|What does Karim think of his job? // Karim travaille dans un restaurant. Le salaire n’est pas terrible et il rentre tard, mais pour rien au monde il ne changerait de métier.|He would not swap it for anything|He thinks the pay is great|He wants to change jobs|He gets home early|Pour rien au monde means not for anything in the world. Pas terrible means not very good.
h|What is Karim’s pay like? // Karim travaille dans un restaurant. Le salaire n’est pas terrible et il rentre tard, mais pour rien au monde il ne changerait de métier.|not very good|excellent|terrifying|the best thing about the job|Pas terrible is a trap. It means not great.
h|Why did Manon stop using social media? // Manon a supprimé ses comptes l’an dernier. Ce n’était pas à cause des insultes : elle avait simplement remarqué qu’elle ne lisait plus.|She had stopped reading|She was being insulted|Her parents made her|Her accounts were hacked|Ce n’était pas à cause des insultes rules that one out.
h|What does “supprimer” mean here? // Manon a supprimé ses comptes l’an dernier. Elle n’utilise donc plus les réseaux sociaux.|to delete|to create|to surprise|to share|She no longer uses social networks, so she must have deleted them. Working out meaning is a skill in the exam.
h|What is the writer’s view? // Certes, le tourisme crée des emplois. Pourtant, quand je vois l’état de nos plages en août, je me demande si cela en vaut vraiment la peine.|The harm may be greater than the benefits|Tourism brings only good things|Tourism creates no jobs|August is the best month for a visit|Certes gives one side, and pourtant introduces what the writer really thinks.
h|What is true of the village? // Il y a vingt ans, le village comptait trois écoles. Aujourd’hui, il n’en reste qu’une, et elle risque de fermer.|It has one school left|It has three schools|It has no schools|A new school is opening|Il n’en reste qu’une means there is only one of them left.
h|What might happen to the school? // Il y a vingt ans, le village comptait trois écoles. Aujourd’hui, il n’en reste qu’une, et elle risque de fermer.|It might close|It might move|It has already closed|It might get bigger|Risquer de means there is a risk of something happening.
m|When is the shop closed? // Le magasin est ouvert tous les jours sauf le mardi. Le dimanche, il ferme à midi.|all day on Tuesday|all day on Sunday|every morning|on Tuesday afternoon only|Sauf means except.
h|How did Hugo do in the race? // Hugo s’entraînait depuis six mois. Il n’a pas gagné, mais il a battu son propre record.|He beat his own best time|He won|He came last|He could not finish|Son propre record means his own record. Before the noun, propre means own.
h|What does the singer say about fame? // « Au début, être reconnue dans la rue m’amusait. Maintenant, je rêve de pouvoir faire mes courses tranquillement. »|She used to enjoy it, but now it tires her|She has always hated it|She never gets recognised|She enjoys it more and more|M’amusait is the imperfect: it used to amuse me.
h|Who will pay? // Les moins de 18 ans et les demandeurs d’emploi peuvent entrer gratuitement. Pour tous les autres, le billet coûte huit euros.|a 30-year-old teacher|a 17-year-old student|somebody looking for a job|a child of ten|Les demandeurs d’emploi are people looking for work.
h|What does the doctor advise? // « Vous n’avez pas besoin de médicaments. Couchez-vous plus tôt, et laissez votre portable dans une autre pièce. »|Keep your phone out of the bedroom|Take some medicine|Go to bed later|Use a sleep app|Pièce is a room here. Une pièce can also be a coin or a play.
h|What do we know about Inès? // Bien qu’elle ait grandi à Londres, Inès parle français sans accent. Chez elle, personne ne parlait anglais.|Her family spoke French at home|She grew up in France|She has a strong accent|Her family spoke English at home|Bien que means although, and personne ne means nobody.
m|What is the weather going to be like? // Aujourd’hui il pleut, mais demain le soleil reviendra et il fera plus chaud qu’hier.|sunny and warmer|rainy and cold|cloudy|the same as today|Reviendra and fera are both in the future.
h|What did Paul’s parents think? // Paul a annoncé qu’il quittait l’université. À sa grande surprise, ses parents l’ont félicité.|They were pleased for him|They were angry|They were not told|They wanted him to stay|Féliciter means to congratulate.
h|Which activity does Zoé no longer do? // Zoé fait de la natation et de la danse. Elle a dû abandonner le judo après son accident, et elle n’a jamais aimé le tennis.|judo|swimming|dance|tennis|Abandonner means to give up. She never liked tennis, so she did not stop it.
h|What does the article say about young people? // On dit que les jeunes ne lisent plus. C’est faux : ils n’ont jamais autant lu, mais ils lisent autrement.|They read more than ever, but in a different way|They have stopped reading|They only read at school|They read the same things as their parents|C’est faux tells you the first sentence is wrong.
h|How does the writer feel about zoos? // Voir un tigre tourner en rond dans sa cage m’a mis en colère. Je n’y remettrai jamais les pieds.|angry, and will never go back|happy, and will go back|bored, but might go back|frightened of tigers|Ne jamais remettre les pieds means never to set foot there again.
m|What is included in the price? // Hôtel près de la plage. Petit déjeuner compris. Parking payant : 10 € par jour.|breakfast|parking|dinner|beach towels|Compris means included, and payant means you have to pay.
h|What is Samir’s problem? // Samir gagne bien sa vie, mais il ne voit presque jamais ses enfants. « À quoi bon ? » se demande-t-il souvent.|He has no time for his family|He does not earn enough|He wants more children|He has lost his job|À quoi bon ? means what is the point?
h|What does the sign ask you to do? // Merci de ne pas nourrir les animaux.|not feed the animals|thank the animals|photograph the animals|feed the animals quietly|Merci de plus an infinitive is a polite way of giving an order.
h|Why was the match cancelled? // Le match n’aura pas lieu ce soir. Ce n’est pas la neige qui pose problème : la plupart des joueurs sont malades.|Most of the players are ill|It is snowing|The ground is full|The referee is late|Ce n’est pas la neige rules out the weather.
`,
  },
  frfaux: {
    name: 'False friends and word detective',
    rows: `
m|False friend! What does “la journée” mean?|day|journey|journal|journalist|A journey is le voyage, or le trajet.
m|False friend! What does “rester” mean?|to stay|to rest|to restore|to restart|To rest is se reposer.
h|False friend! What does “assister à” mean?|to attend|to assist|to insist|to sit down|To help is aider.
h|False friend! What does “actuellement” mean?|at the moment|actually|exactly|actively|Actually is en fait.
m|False friend! What does “la librairie” mean?|bookshop|library|librarian|bookcase|A library is la bibliothèque.
h|False friend! What does “blesser” mean?|to injure|to bless|to bleed|to blame|Il s’est blessé means he hurt himself.
h|False friend! What does “sensible” mean?|sensitive|sensible|sensational|senseless|Sensible is raisonnable.
m|False friend! What does “le car” mean?|coach|car|card|carriage|A car is la voiture. Car can also mean because.
h|False friend! What does “la chance” mean?|luck|chance|change|chant|Bonne chance ! A chance to do something is une occasion.
h|False friend! What does “l’occasion” usually mean?|opportunity|occupation|only occasionally|cushion|J’ai eu l’occasion de voyager means I had the opportunity to travel. D’occasion means second-hand.
h|False friend! What does “la formation” mean?|training|form to fill in|information|format|A form to fill in is un formulaire.
m|False friend! What does “la monnaie” mean?|change, coins|money|monastery|month|Money is l’argent.
h|False friend! What does “crier” mean?|to shout|to cry|to carry|to create|To cry is pleurer.
h|False friend! What does “quitter” mean?|to leave|to quieten|to quote|to queue|Elle a quitté la maison means she left the house.
m|False friend! What does “passer un examen” mean?|to sit an exam|to pass an exam|to mark an exam|to miss an exam|To pass is réussir, or être reçu à.
h|False friend! What does “large” mean?|wide|large|long|late|Large is grand.
h|False friend! What does “gentil” mean?|kind|gentle|gentleman|genuine|Gentle is doux.
h|False friend! What does “éventuellement” mean?|possibly|eventually|every time|evenly|Eventually is finalement.
h|False friend! What does “la location” mean?|rental, hire|location|locker|local shop|La location d’une voiture means car hire. A location is un endroit.
m|Word detective. If “porter” is to carry, who is “le porteur”?|somebody who carries things|a door|a kind of harbour|something being carried|Adding -eur to a verb gives the person who does it.
h|Word detective. If “consommer” is to consume, what is “le consommateur”?|consumer|consumption|shop|sum of money|The ending -ateur makes the person who does the action.
h|Word detective. If “utile” is useful, what is “inutile”?|useless|very useful|used|user|The prefix in- or im- turns a word into its opposite.
h|Word detective. If “croire” is to believe, what is “incroyable”?|unbelievable|believer|faithful|belief|In- means not, and -able means that it can be done.
h|Word detective. If “loger” is to house somebody, what is “le logement”?|accommodation|landlord|suitcase|log fire|The ending -ment often makes a noun from a verb.
h|Word detective. If “deux” is two, what is “le deuxième”?|the second|the double|the twice|the twelfth|Add -ième to a number: troisième, dixième, vingtième.
h|Word detective. If “laver” is to wash, what does “jetable” mean, from “jeter”?|disposable|washable|jet-black|throwing|Lavable is washable, and jetable can be thrown away.
h|Word detective. What does “refaire” mean?|to do again|to do badly|to undo|to refuse|The prefix re- means again, as in revoir, to see again. To undo is défaire.
h|Two meanings. Which one fits? // Il a volé une voiture.|stole|flew|wanted|drove|Voler means to fly and to steal.
h|Two meanings. Which one fits? // J’ai laissé mes affaires dans le train.|belongings|business deals|love affairs|fairs|Les affaires can mean business, but here it means things.
h|Two meanings. Which one fits? // Les élèves jouent dans la cour.|playground|court case|course|cure|La cour can also be a court. Le cours is a lesson.
h|Which word means “weather” and “time”?|le temps|l’heure|la fois|la météo|Je n’ai pas le temps means I don’t have time. Quel temps fait-il ? asks about the weather.
h|Fill the gap. // Je l’ai vu trois ____. (three times)|fois|temps|heures|époques|Use fois for how many times, and temps for time in general.
h|Fill the gap. // Il n’a ni frère ni sœur. Il est enfant ____.|unique|seul|solitaire|même|Un enfant unique means an only child. Seul on its own means alone.
m|What does “la rentrée” mean?|going back to school in September|the school entrance|the end of term|rent|It is a big event in France, and a favourite in reading texts.
m|What does “le lycée” mean?|sixth form or upper secondary school|primary school|university|lesson|French pupils go to le collège from 11 to 15, and then to le lycée.
`,
  },
  frplus: {
    name: 'Going for grade 9',
    rows: `
h|Which phrase best introduces a balanced argument?|D’un côté … de l’autre côté …|Il était une fois …|Je voudrais bien savoir …|À bientôt …|On the one hand … on the other hand … D’une part … d’autre part … is even smarter.
h|What does “ce qui m’inquiète, c’est…” mean?|what worries me is…|who is worrying me is…|it does not worry me that…|the person I worry about is…|Ce qui at the start gives your opinion real style. It is above the exam list, but you can use it.
h|Fill the gap. // ____ me plaît, c’est l’ambiance. (what)|Ce qui|Ce que|Qui|Quoi|Ce qui is the subject of plaît. Ce que is the object: ce que j’aime, c’est…
h|Fill the gap. // ____ j’aime, c’est la musique. (what)|Ce que|Ce qui|Que|Quoi|J’ is the subject, so “what” is the object: ce que.
h|Finish the sentence. // Si j’étais riche, …|j’achèterais une île.|j’achèterai une île.|j’achetais une île.|j’ai acheté une île.|Si plus the imperfect is followed by the conditional.
h|Finish the sentence. // S’il fait beau demain, …|on ira à la plage.|on irait à la plage.|on allait à la plage.|on est allés à la plage.|Si plus the present is followed by the future.
h|Which is correct? // “If I had more time, I would learn Italian.”|Si j’avais plus de temps, j’apprendrais l’italien.|Si j’aurais plus de temps, j’apprendrais l’italien.|Si j’ai plus de temps, j’apprenais l’italien.|Si j’avais plus de temps, j’apprendrai l’italien.|Never put -rais straight after si. This is a classic mistake.
h|Fill the gap. // Il faut que tu ____ tes devoirs. (faire)|fasses|fais|feras|faire|Il faut que needs the subjunctive. One or two of these can lift your writing.
h|Fill the gap. // Bien que ce ____ cher, j’aime y aller. (être)|soit|est|sera|était|Bien que, meaning although, needs the subjunctive.
h|Fill the gap. // Je veux que tu ____ heureux. (être)|sois|es|seras|étais|Vouloir que needs the subjunctive: sois.
h|Which phrase does NOT need the subjunctive?|je pense que|bien que|il faut que|avant que|Je pense que is followed by a normal verb: je pense que c’est vrai.
h|What does “le livre dont je t’ai parlé” mean?|the book I told you about|the book you gave me|the book I spoke to|the book that talks to you|Dont means of which, or about which. It is above the exam list, but handy for reading.
h|What does “j’aurais dû t’écouter” mean?|I should have listened to you|I will have to listen to you|I had to listen to you|I would like to listen to you|J’aurais dû plus an infinitive means I should have.
h|What does “j’aurais voulu” mean?|I would have liked|I will want|I wanted to have|I would like to have it|It is the conditional perfect. You are more likely to read it than to need to write it.
h|Which phrase means “in my opinion”?|à mon avis|à mon aise|à mon tour|à ma place|À mon tour means it is my turn. Selon moi and d’après moi also give an opinion.
h|What does “cela dit” mean?|that said|he said that|so it is said|say that again|Cela dit is an elegant way to say however.
h|What does “non seulement … mais aussi …” mean?|not only … but also …|not alone … but together …|neither … nor …|only … but not …|Il est non seulement doué, mais aussi modeste.
h|What does “plus je l’écoute, plus je l’aime” mean?|the more I listen to it, the more I like it|I no longer listen to it, but I still like it|I like listening to it most of all|I have listened to it more than anyone|Plus … plus … means the more … the more …
h|Which sentence uses three time frames?|Avant je jouais, maintenant je regarde, et un jour je serai entraîneur.|J’aime jouer, j’aime regarder et j’aime courir.|J’ai joué, j’ai regardé et j’ai couru.|Je jouerai, je regarderai et je courrai.|Past, present and future in one sentence shows real control.
h|Which is the most precise way to say “It was good”?|C’était une expérience inoubliable.|C’était bien.|C’était très bon bien.|J’ai aimé c’était bien.|Precise adjectives such as inoubliable, unforgettable, show your range.
h|What does “je me suis rendu compte que” mean?|I realised that|I gave up because|I counted that|I went back to say that|Realise is a false friend: réaliser traditionally means to achieve.
h|Which is correct? // “I had already eaten.”|J’avais déjà mangé.|J’ai déjà mangé.|J’étais déjà mangé.|J’aurais déjà mangé.|The pluperfect: the imperfect of avoir or être, and a past participle.
h|What does “elle était déjà partie” mean?|she had already left|she was leaving already|she has already left|she would already leave|The imperfect of être with a past participle means had done.
h|Translate this. // Il ne m’a même pas dit merci.|He didn’t even thank me|He didn’t thank me either|He never thanks me|He himself said thank you to me|Même pas means not even.
h|Translate this. // N’importe qui peut le faire.|Anybody can do it|Nobody can do it|It doesn’t matter who did it|The important people can do it|N’importe qui means anybody, no matter who.
h|What does “quoi qu’il en soit” mean?|be that as it may, anyway|what is it|whatever you like|who knows|It is a very smart way to move on to your next point.
h|Which question would start a 150-word essay well? // Topic: les réseaux sociaux|Peut-on encore vivre sans réseaux sociaux ?|C’est quoi ?|Tu aimes ?|Où sont les réseaux ?|A question to the reader makes a strong opening line.
h|Choose the best ending. // Pour conclure, …|je dirais que les avantages sont plus nombreux que les inconvénients.|je dirai que les avantages est plus nombreux.|je disais que les avantages sont plus que nombreux.|je dirais que les avantages soient nombreux plus.|Je dirais is the conditional, and sont agrees with les avantages.
h|What does “avoir du mal à” mean?|to find it hard to|to be bad at being|to have a pain in|to wish somebody harm|J’ai du mal à me lever means I find it hard to get up.
h|What does “il se peut que” mean?|it is possible that|he can do it|it is certain that|he is powerful|It is followed by the subjunctive: il se peut qu’il vienne.
`,
  },
};
