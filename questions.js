/* QUESTION BANK
   One question per line:  level | question | right answer | wrong | wrong | wrong | why
     level: e, m or h.   " // " starts the example sentence.   _word_ is underlined.   ____ is a gap.
   Do not use the | character inside a question. The game shuffles the four answers.
   Reading questions end in @name, which shows that passage from the list at the bottom of this file.
   To add a question, add a line to the right topic. */
const TOPICS = {
  grammar: {
    name: 'Grammar',
    rows: `
e|What type of word is underlined? // The _gigantic_ whale leapt out of the water.|adjective|noun|verb|adverb|Gigantic describes the whale, and a word that describes a noun is an adjective.
e|What type of word is underlined? // Maya _whispered_ the secret to her brother.|verb|noun|adjective|adverb|Whispered is what Maya did, so it is a verb.
e|What type of word is underlined? // The cat crept _silently_ along the wall.|adverb|adjective|verb|noun|Silently tells us how the cat crept, so it is an adverb.
e|What type of word is underlined? // The _lighthouse_ stood at the edge of the cliff.|noun|verb|adjective|adverb|Lighthouse names a thing, so it is a noun.
e|What type of word is underlined? // The keys are _under_ the sofa.|preposition|conjunction|adverb|adjective|Under shows where the keys are in relation to the sofa, so it is a preposition.
e|What type of word is underlined? // Ravi was tired, _but_ he finished the race.|conjunction|preposition|pronoun|determiner|But joins two clauses together, so it is a conjunction.
e|What type of word is underlined? // Ella dropped the vase and _it_ smashed.|pronoun|noun|determiner|conjunction|It stands in for the vase, so it is a pronoun.
e|Which word is a proper noun?|Canterbury|cathedral|city|river|A proper noun names one particular person, place or thing and has a capital letter.
e|Which word is the verb in this sentence? // The hungry seagull stole my chips.|stole|hungry|seagull|chips|Stole is the action in the sentence.
e|Which word is the adjective in this sentence? // An enormous wave crashed onto the shore.|enormous|wave|crashed|shore|Enormous describes the wave.
e|Which word is the adverb in this sentence? // The old man slowly climbed the steep hill.|slowly|old|climbed|steep|Slowly tells us how he climbed.
e|Which word is the preposition in this sentence? // The dog raced through the muddy puddle.|through|raced|muddy|puddle|Through links the action to the puddle and shows direction.
e|Which word is the pronoun in this sentence? // After lunch, she cycled to the library.|she|lunch|cycled|library|She takes the place of a person's name.
e|Which sentence is a question?|Where did you put my boots|Put your boots by the door|What a muddy pair of boots those are|My boots are by the door|It asks for information, so it needs a question mark.
e|Which sentence is a command?|Close the gate behind you.|The gate is closed.|Is the gate closed?|What a squeaky gate that is!|A command tells somebody to do something. It often starts with a verb such as close.
e|Which sentence is a statement?|The train leaves at noon.|Does the train leave at noon?|Catch the noon train.|What a long train that is!|A statement gives information.
e|Which sentence is written in the past tense?|We walked along the beach.|We walk along the beach.|We are walking along the beach.|We will walk along the beach.|Walked shows that the action has already happened.
e|Which sentence is written in the present tense?|Owls hunt at night.|Owls hunted at night.|The owl flew away.|The owl will hunt tonight.|Hunt is the present tense form here.
e|Which sentence is about the future?|Dad will bake a cake tomorrow.|Dad baked a cake yesterday.|Dad bakes a cake every week.|Dad has baked a cake.|Will bake shows something that has not happened yet.
e|What is the plural of the word 'loaf'?|loaves|loafs|loafes|loavs|Many words that end in f change to ves in the plural.
e|What is the plural of the word 'mouse', when it means the animal?|mice|mouses|mousies|meece|Mouse has an irregular plural: mice.
e|What is the plural of the word 'city'?|cities|citys|cityes|citties|When a word ends in a consonant and y, change the y to i and add es.
e|Choose the correct word for the gap. // The children ____ playing in the park when it started to rain.|were|was|is|be|Children is plural, so we use were.
e|Choose the correct word for the gap. // My sister ____ her homework before tea yesterday.|did|done|do|doed|Did is the simple past of do. Done needs a helper such as has.
e|Which sentence is written in Standard English?|I did not see anything.|I did not see nothing.|I never seen nothing.|I ain't seen anything.|Standard English avoids double negatives and words such as ain't.
e|Choose the correct word for the gap. // She ate ____ apple on the way to school.|an|a|any|many|Use an before a word that starts with a vowel sound.
e|What is the past tense of the verb 'bring'?|brought|bringed|brang|bought|Bring becomes brought. Bought is the past tense of buy.
e|What is the past tense of the verb 'swim'?|swam|swimmed|swum|swim|We say I swam. Swum needs a helper: I have swum.
e|Which conjunction best fits the gap? // I took an umbrella ____ it was raining.|because|but|or|unless|Because gives the reason for taking the umbrella.
e|Which conjunction best fits the gap? // Would you like soup ____ a sandwich?|or|because|so|but|Or links two choices.
e|Which word completes the comparison? // This puzzle is ____ than the last one.|harder|hardest|more harder|hard|Comparing two things needs the er form: harder.
e|Which word completes the sentence? // Of all the runners, Sam was the ____.|fastest|faster|most fastest|more fast|Comparing three or more needs the est form: fastest.
e|Which word is a collective noun for wolves?|pack|flock|shoal|swarm|A group of wolves is called a pack.
e|Which words are adjectives in this sentence? // The brave knight entered the dark cave.|brave and dark|knight and cave|brave and knight|entered and dark|Brave describes the knight and dark describes the cave.
e|Which pronoun can replace the underlined words? // _Ben and I_ won the relay.|We|Us|They|Them|Ben and I are the subject and include the speaker, so use we.
e|Choose the correct word for the gap. // Those books belong to Aisha. They are ____.|hers|her|she|her's|Hers is a possessive pronoun. It never has an apostrophe.
e|Which word is a noun made from the verb 'enjoy'?|enjoyment|enjoyable|enjoying|enjoyed|Adding ment turns the verb enjoy into a noun.
e|Which word is an adverb made from the adjective 'happy'?|happily|happiness|happier|happyly|Change the y to i and add ly.
e|Which sentence uses the correct verb?|He has eaten his lunch.|He has ate his lunch.|He have eaten his lunch.|He has eated his lunch.|After has we use eaten.
e|Which word is a modal verb?|might|jump|quickly|green|Modal verbs such as might, could, should and must show how possible or necessary something is.
e|What does the word 'and' do in this sentence? // Tom washed the car and Priya dried it.|joins two clauses|describes the car|replaces a noun|shows where the car is|And is a conjunction joining two clauses.
e|Which of these is a complete sentence?|The kettle boiled.|Under the old bridge.|Running down the hill.|Because it was late.|A complete sentence needs a subject and a full verb and must make sense alone.
e|Which word is the subject of this sentence? // Grace painted the fence.|Grace|painted|the|fence|The subject is the person or thing doing the action.
e|Which word best fits the gap? // The football belongs to the boys. It is ____ football.|their|there|they're|theirs|Their shows that something belongs to them.
m|What is the underlined part of the sentence? // _Before breakfast_, Leo walked the dog.|a fronted adverbial|a main clause|a relative clause|a noun phrase|It comes at the front of the sentence and tells us when the action happened.
m|What is the underlined part of the sentence? // The bridge, _which was built in 1890_, needs repairs.|a relative clause|a main clause|a fronted adverbial|a command|A relative clause gives more about a noun and often starts with who, which or that.
m|What is the underlined part of the sentence? // Although it was freezing, _we swam in the sea_.|a main clause|a subordinate clause|a relative clause|a prepositional phrase|It makes sense on its own, so it is the main clause.
m|What is the underlined part of the sentence? // _When the bell rang_, everyone cheered.|a subordinate clause|a main clause|a relative clause|a noun phrase|It has a verb but cannot stand alone, so it is a subordinate clause.
m|What is the underlined part of the sentence? // _The old wooden boat with a torn sail_ drifted away.|an expanded noun phrase|a subordinate clause|an adverbial phrase|a main clause|The words all build up detail around the noun boat.
m|Which word is the subordinating conjunction? // We stayed inside until the storm passed.|until|stayed|inside|passed|Until introduces the subordinate clause.
m|Which of these is a co-ordinating conjunction?|but|although|because|while|The co-ordinating conjunctions include for, and, nor, but, or, yet and so.
m|Which word is the relative pronoun? // The girl who lives next door plays the drums.|who|girl|next|plays|Who introduces the relative clause and refers back to the girl.
m|Which word is a determiner in this sentence? // Several birds landed on Nan's roof.|Several|birds|landed|on|Several comes before a noun and tells us how many.
m|Which word is the modal verb? // You should drink water before a long run.|should|drink|before|long|Should gives advice, so it is a modal verb.
m|Which modal verb shows the most certainty?|will|might|could|may|Will says that something is certain. The others only say it is possible.
m|Which sentence is in the passive voice?|The window was broken by a ball.|A ball broke the window.|The boys broke the window.|The window looks new.|The window receives the action, and by a ball tells us what did it.
m|Which sentence is in the active voice?|The chef prepared the soup.|The soup was prepared by the chef.|The soup had been prepared.|The soup is being prepared.|The subject, the chef, does the action.
m|What is the object of this sentence? // The goalkeeper caught the ball.|the ball|the goalkeeper|caught|goalkeeper caught|The object receives the action of the verb.
m|Which sentence uses the present perfect?|I have lost my ticket.|I lost my ticket.|I had lost my ticket.|I am losing my ticket.|The present perfect uses have or has with a past participle.
m|Which sentence uses the past progressive?|She was reading a comic.|She read a comic.|She has read a comic.|She had read a comic.|The past progressive uses was or were with an ing verb.
m|Which word best fits the gap? // Neither of the twins ____ ready.|was|were|are|have|Neither means not one, so it takes a singular verb in formal English.
m|Which word best fits the gap? // By the time we arrived, the film ____ started.|had|has|have|is|Had started shows it happened before another past event.
m|Which is correct? // Mum took ____ to the museum.|Joe and me|Joe and I|I and Joe|Joe and myself|Take Joe away: Mum took me, not Mum took I.
m|Which is correct? // ____ are going to the park.|Joe and I|Joe and me|Me and Joe|Him and me|Take Joe away: I am going, not me am going.
m|Which question tag fits? // You have finished your work, ____|haven't you?|isn't it?|don't you?|didn't you?|The tag matches the helper verb have, so it is haven't you?
m|Which question tag fits? // Sofia can swim, ____|can't she?|doesn't she?|isn't she?|won't she?|The tag matches the modal verb can, so it is can't she?
m|What type of word is underlined? // We ate our picnic _beside_ the river.|preposition|conjunction|adverb|pronoun|Beside shows where the picnic was in relation to the river.
m|What type of word is underlined? // _Honesty_ is an important quality.|abstract noun|proper noun|adjective|verb|Honesty is an idea that cannot be touched, so it is an abstract noun.
m|What type of pronoun is underlined? // That blue coat is _mine_.|possessive pronoun|relative pronoun|personal pronoun|question word|Mine shows who the coat belongs to.
m|Which word is an adverb of possibility?|perhaps|yesterday|loudly|nearby|Perhaps tells us how likely something is.
m|What does the adverb tell us in this sentence? // Eventually, the snow melted.|when it happened|where it happened|how it looked|why it happened|Eventually is an adverb of time.
m|Which sentence is the most formal?|We regret to inform you that the event is cancelled.|Sorry, but the event's off.|Bad news, the event isn't happening.|Guess what, no event!|Formal writing avoids contractions and chatty words.
m|Which verb form completes this sentence? // The choir ____ sung at three concerts this year.|has|have been|having|is|Here the choir is one group: the choir has sung.
m|Which word turns the adjective 'dark' into a noun?|darkness|darken|darkly|darker|The suffix ness makes a noun from an adjective.
m|Which word turns the noun 'terror' into a verb?|terrify|terrible|terrifyingly|terrific|The suffix ify can turn a noun into a verb.
m|Which word is used as a verb in this sentence? // Please book a table by the window.|book|table|window|Please|Book is often a noun, but here it means to reserve, so it is a verb.
m|In which sentence is 'light' an adjective?|She carried a light bag.|Please light the fire.|Turn off the light.|The light faded slowly.|In that sentence light describes the bag.
m|In which sentence is 'fast' an adverb?|He ran fast.|He is a fast runner.|She had a fast car.|They went on a fast for a day.|Fast tells us how he ran.
m|Which sentence has a relative clause?|The coat that I bought is too small.|I bought a coat, but it is small.|When I bought the coat, it was small.|My new coat is far too small.|That I bought tells us which coat it is.
m|Which conjunction best fits the gap? // ____ she had trained hard, Amy felt nervous.|Although|Because|So|Unless|Although introduces a contrast between training hard and feeling nervous.
m|Which conjunction best fits the gap? // You cannot go out ____ you finish your homework.|unless|because|although|so|Unless means except if.
m|What is wrong with this sentence? // We was late for the bus.|The verb should be 'were'.|The noun should be 'busses'.|It needs a question mark.|The word 'late' should be 'lately'.|We is plural, so it needs were.
m|Which sentence is a true exclamation sentence, starting with 'what' or 'how'?|How brave you were!|You were brave!|Were you brave?|Be brave!|In primary grammar, an exclamation starts with what or how and contains a verb.
m|What does the pronoun 'it' refer to? // Ali kicked the ball over the fence, and it landed in a pond.|the ball|the fence|the pond|Ali|The ball is the thing that landed in the pond.
m|Which word is the head noun in this phrase? // the tall man in the grey raincoat|man|tall|grey|raincoat|The whole phrase is about the man.
m|Which verb is irregular?|teach|jump|paint|laugh|Teach becomes taught. The others simply add ed.
h|Which sentence uses the subjunctive form correctly?|If I were taller, I would reach it.|If I was being taller, I would reach it.|If I am taller, I would reach it.|If I be taller, I would reach it.|The subjunctive uses were for an imagined situation.
h|Which verb completes this formal sentence? // The head teacher insisted that he ____ on time.|be|is|was|being|After verbs such as insist and demand, formal English uses the subjunctive be.
h|Which verb completes this formal sentence? // I suggest that she ____ a doctor.|see|sees|saw|seeing|After suggest that, the subjunctive uses the plain form: see.
h|Rewrite in the passive voice. // The storm damaged the pier.|The pier was damaged by the storm.|The storm was damaging the pier.|The pier damaged the storm.|The storm had damaged the pier.|The pier becomes the subject and the storm follows by.
h|Rewrite in the active voice. // The trophy was lifted by the captain.|The captain lifted the trophy.|The trophy lifted the captain.|The captain was lifted by the trophy.|The trophy was being lifted.|The person doing the action becomes the subject.
h|Which sentence is passive, although it does not say who did the action?|The results were announced at noon.|The judges announced the results.|The results surprised everyone.|The announcement took an hour.|The results received the action. The people who announced them are left out.
h|Which word is the subject of this sentence? // Down the lane galloped a frightened horse.|horse|lane|galloped|frightened|The subject can come after the verb. The horse did the galloping.
h|What is the underlined part of the sentence? // Exhausted _by the long climb_, Nia sat down.|a prepositional phrase|a main clause|a relative clause|a subordinating conjunction|It starts with the preposition by and has no verb.
h|What is the job of the underlined clause? // The house _where I was born_ has been sold.|to tell us which house|to tell us when it was sold|to tell us who bought it|to give a command|It is a relative clause describing the house.
h|Which sentence contains a relative clause with the pronoun left out?|The cake you made was delicious.|You made a delicious cake.|The cake was delicious and rich.|Making the cake was tricky.|You could add that: the cake that you made.
h|What type of word is 'before' in this sentence? // We ate before the guests arrived.|a subordinating conjunction|a preposition|an adverb|an adjective|It introduces a clause with a verb, arrived, so it is a conjunction.
h|What type of word is 'before' in this sentence? // We ate before the match.|a preposition|a conjunction|an adverb|a determiner|It is followed by a noun phrase with no verb, so it is a preposition.
h|What type of word is 'that' in this sentence? // That bicycle needs new tyres.|a determiner|a relative pronoun|a conjunction|an adverb|It comes before a noun and points out which one.
h|What type of word is 'that' in this sentence? // The bicycle that I ride needs new tyres.|a relative pronoun|a determiner|a preposition|a modal verb|It introduces a relative clause about the bicycle.
h|What type of word is 'well' in this sentence? // Omar played well despite his cold.|adverb|adjective|noun|preposition|Well tells us how Omar played.
h|Which word is an adverb in this sentence? // The friendly nurse arrived early.|early|friendly|nurse|arrived|Early tells us when the nurse arrived. Friendly ends in ly but is an adjective.
h|Which of these words is an adjective, not an adverb?|lonely|quickly|badly|gently|Lonely describes a noun, as in a lonely child.
h|Which sentence uses 'fewer' or 'less' correctly?|There are fewer cars today.|There are less cars today.|There is fewer traffic today.|I have less pencils than you.|Use fewer for things you can count and less for things you cannot.
h|Which sentence is correct in formal English?|To whom did you give the letter?|To who did you give the letter?|Whom gave you the letter?|Whom is at the door?|Whom is used as an object, especially after a preposition such as to.
h|Which is correct? // Between you and ____, I think it will rain.|me|I|myself|mine|Between is a preposition, so it needs the object pronoun me.
h|Which verb agrees with the subject? // The box of old photographs ____ in the attic.|is|are|were|have been|The subject is box, which is singular, not photographs.
h|Which verb agrees with the subject? // Each of the players ____ a medal.|receives|receive|are receiving|have received|Each is singular, so it needs receives.
h|Which verb agrees with the subject? // Not only the captain but also the players ____ tired.|were|was|is|has been|The verb agrees with the nearer subject, players.
h|What is the tense of the underlined verb? // By June, I _will have finished_ the book.|future perfect|present perfect|simple future|past perfect|Will have finished looks back from a point in the future.
h|What is the tense of the underlined verb? // They _had been waiting_ for an hour.|past perfect progressive|present perfect progressive|simple past|past progressive|Had been with an ing verb is the past perfect progressive.
h|Which sentence means that Zara no longer lives in Kent?|Zara lived in Kent for six years before she moved.|Zara has lived in Kent for six years.|Zara has been living in Kent for six years.|Zara lives in Kent.|The simple past shows the time is over. Has lived suggests that it continues.
h|Which sentence has a dangling modifier, so that it says something silly?|Running for the bus, my bag burst open.|Running for the bus, I dropped my bag.|As I ran for the bus, my bag burst open.|My bag burst open while I was running.|It sounds as if the bag was running for the bus.
h|Which adverb best links these ideas? // The path was flooded. ____, we reached the village on time.|Nevertheless|Therefore|Furthermore|Similarly|Nevertheless means in spite of that.
h|Which adverb best links these ideas? // The bridge had collapsed. ____, the road was closed.|Consequently|However|Meanwhile|Otherwise|Consequently shows that one thing caused the other.
h|What is the function of 'to win' in this sentence? // Lena trained all summer to win.|It explains why she trained.|It explains where she trained.|It describes Lena.|It names the object of trained.|To win gives her purpose.
h|How many clauses are in this sentence? // When the rain stopped, we packed up the tent and we drove home.|three|one|two|four|Count the main verbs: stopped, packed and drove.
h|Which sentence contains only one clause?|The tired explorers rested beside the river.|The explorers rested because they were tired.|The explorers who were tired rested.|The explorers rested, but the guide kept watch.|It has just one verb: rested.
h|Which word is the auxiliary (helper) verb? // The puppies have chewed my slippers.|have|puppies|chewed|slippers|Have helps the main verb chewed to form the perfect tense.
h|What is the indirect object, the person who receives something? // Grandpa gave Hugo a compass.|Hugo|Grandpa|a compass|gave|The compass was given to Hugo.
h|Which sentence reports this speech correctly? // "I am leaving now," said Kit.|Kit said that he was leaving then.|Kit said that I am leaving now.|Kit said that he is left now.|Kit says he will be leaving.|In reported speech the pronoun, tense and time word all change.
h|Which word has been missed out (ellipsis)? // Some children chose tennis; others, hockey.|chose|children|tennis|some|The full version is: others chose hockey. The verb is understood.
h|Which verb form is correct? // The sun ____ at five this morning.|rose|rised|raised|risen|Rise becomes rose. Raise means to lift something.
h|Which verb form is correct? // The book has ____ on that shelf for years.|lain|laid|lay|lied|The verb lie, to rest somewhere, becomes has lain.
h|Which sentence uses 'laid' correctly?|He laid the map on the table.|He laid on the sofa all day.|She has laid in bed since noon.|The dog laid asleep by the fire.|You lay something down. Without an object, the past tense of lie is lay.
h|What effect does the passive have here? // Mistakes were made.|It hides who made the mistakes.|It names who made the mistakes.|It shows the mistakes will happen soon.|It turns the sentence into a question.|The passive lets a writer leave out who did the action.
h|Which pair of words are determiners in this sentence? // My cousin caught three fish in deep water.|My and three|cousin and fish|three and deep|My and deep|Determiners come before nouns: my shows whose and three shows how many.
h|Which sentence uses 'however' as an adverb linking two ideas?|It was late. However, nobody was sleepy.|However hard I try, I cannot whistle.|Do it however you like.|However did you find me?|There, however shows a contrast with the sentence before it.
h|Which is the correct form? // If I had known, I ____ helped you.|would have|would of|will have|had of|Would have is correct. Would of is a common mistake caused by how would've sounds.
m|Which word is a possessive determiner? // Our tent leaked all night.|Our|tent|leaked|all|Our comes before the noun and shows who owns the tent.
h|Which word is the relative pronoun showing possession? // The boy whose bike was stolen called the police.|whose|boy|stolen|police|Whose links the boy to the bike that belongs to him.
h|What type of word is 'fishing' in this sentence? // Fishing calms my uncle.|a noun|an adjective|an adverb|a preposition|Fishing is the name of an activity and the subject of the sentence, so it works as a noun.
e|How many verbs are in this sentence? // The farmer yawned and opened the gate.|two|one|three|four|The verbs are yawned and opened.
e|How many verbs are in this sentence? // The brown hen pecked at the corn.|one|two|three|none|Pecked is the only action.
e|How many verbs are in this sentence? // Ducks paddled, dived and splashed in the pond.|three|one|two|four|The verbs are paddled, dived and splashed.
m|How many verbs are in this sentence? // The donkey barely lifted its head and shut its eyes once more.|two|one|three|four|The verbs are lifted and shut. Barely is an adverb.
m|How many verbs are in this sentence? // Grandad whistled, the dog barked and the sheep scattered.|three|one|two|four|The verbs are whistled, barked and scattered.
m|How many adjectives are in this sentence? // The small, nervous foal hid behind its gentle mother.|three|one|two|four|The adjectives are small, nervous and gentle.
m|How many adverbs are in this sentence? // The fox slowly and silently crossed the yard.|two|one|three|none|Slowly and silently both tell us how the fox crossed.
m|Which word is an adverb in this sentence? // The old horse simply snorted at the visitors.|simply|old|snorted|visitors|Simply tells us more about the verb snorted.
h|How many nouns are in this sentence? // The rooster strutted across the yard and ignored the rain.|three|one|two|four|The nouns are rooster, yard and rain.
h|How many verbs are in this sentence? // She paused, listened and quietly slid back the rusty bolt.|three|two|four|five|The verbs are paused, listened and slid.
h|Which word is NOT a verb in this sentence? // The calf stumbled, blinked and gave a hungry moo.|moo|stumbled|blinked|gave|Here moo is a noun: it is the thing the calf gave.
h|What type of word is 'warm' in this sentence? // The children came inside to warm their hands.|verb|adjective|noun|adverb|Warm is usually an adjective, but here it is something the children do.
e|Which word best fits the gap? // We took umbrellas ____ it was raining.|because|but|or|unless|Because introduces the reason.
m|Which phrase would best introduce a second reason in an argument?|In addition|On the other hand|In conclusion|For example|In addition tells the reader that another point is coming.
m|Which phrase would best introduce the opposite view?|On the other hand|In addition|As a result|For instance|On the other hand signals a contrast.
m|Which phrase would best introduce the final paragraph of an argument?|In conclusion|To begin with|For example|Meanwhile|In conclusion tells the reader that you are summing up.
m|Which phrase would best introduce an example?|For instance|Nevertheless|Therefore|Finally|For instance means the same as for example.
h|Which word best fits the gap? // Trips can be expensive; ____, they are worth every penny.|nevertheless|therefore|similarly|firstly|Nevertheless means in spite of that.
h|Which word best fits the gap? // The coach broke down. ____, we missed the start of the show.|Therefore|Nevertheless|Similarly|In contrast|Therefore introduces a result.
m|Which sentence is the most polite and formal?|I would be grateful if you could reply.|Write back, OK?|You had better reply to me by tomorrow.|Reply to me now.|Would and could make a request more polite.
h|Which is the most formal way to say 'get rid of'?|abolish|chuck out|bin|ditch|Abolish means to end something officially. The others are chatty.
h|Which word class is 'value' in this sentence? // I value the time we spend outdoors.|verb|noun|adjective|adverb|Here value is something that I do, so it is a verb.
e|What type of words are underlined? // The lake _shimmered_ and the reeds _swayed_ in the breeze.|verbs|nouns|adverbs|adjectives|Both words tell us what something did.
e|What type of words are underlined? // A _rusty_ gate led to the _silent_ garden.|adjectives|nouns|verbs|adverbs|Rusty describes the gate and silent describes the garden.
m|What type of words are underlined? // The _courage_ of the crew gave the captain _hope_.|nouns|verbs|adjectives|adverbs|Courage and hope are abstract nouns: you cannot touch them.
m|What type of words are underlined? // Snow fell _softly_, and we _seldom_ spoke.|adverbs|verbs|adjectives|nouns|Softly tells us how, and seldom tells us how often.
h|What type of words are underlined? // The path ran _between_ the hedges and _beyond_ the mill.|prepositions|adverbs|conjunctions|determiners|Each one comes before a noun phrase and shows position.
m|What is the main clause in this sentence? // Humming to herself, and swinging her bag, Asha skipped down the lane.|Asha skipped down the lane|Humming to herself|Humming to herself, and swinging her bag|down the lane|Only this part has a subject and a full verb, so it makes sense alone.
m|What is the main clause in this sentence? // Because the bridge was closed, we took the ferry.|we took the ferry|Because the bridge was closed|the bridge was|Because the bridge|It makes sense on its own. The part that begins with because does not.
h|What is the main clause in this sentence? // Tired but happy, the climbers cheered when they saw the hut.|the climbers cheered|Tired but happy|when they saw the hut|they saw the hut|The when clause depends on it, and the opening phrase has no verb.
h|What is the main clause in this sentence? // The parcel, which had travelled for a week, was empty.|The parcel was empty|which had travelled for a week|had travelled for a week|The parcel, which had|Take out the relative clause and the main clause is left.
m|What is the underlined part of the sentence? // _Late last night_, a fox crossed our garden.|an adverbial phrase|a main clause|a subordinate clause|a relative clause|It tells us when, and it has no verb of its own.
m|What is the underlined part of the sentence? // The candles flickered _as the door swung open_.|a subordinate clause|a main clause|an adverbial phrase|a noun phrase|It has a verb, swung, but it cannot stand alone because of as.
h|What is the underlined part of the sentence? // My uncle, _who collects clocks_, is always late.|an embedded clause|a main clause|an adverbial phrase|a noun phrase|It is a clause placed in the middle of another clause.
h|What is the underlined part of the sentence? // The heron stood _in the shallow water_.|a prepositional phrase|a main clause|a subordinate clause|a relative clause|It begins with the preposition in and has no verb.
e|Which sentence is in the future tense?|The old cinema will reopen in May.|The old cinema reopened in May.|The old cinema has reopened.|The old cinema reopens for a week every May.|Will reopen shows that it has not happened yet.
m|What tense is this sentence in, and which type of word tells you? // Spiders spin webs to catch flies.|present tense, shown by the verb|past tense, shown by the verb|present tense, shown by a noun|future tense, shown by an adverb|The verb spin tells us that this happens now or regularly.
m|What tense is this sentence in, and which type of word tells you? // The puppy chewed my slipper.|past tense, shown by the verb|present tense, shown by the verb|past tense, shown by a noun|future tense, shown by the verb|The verb chewed shows that it has already happened.
m|Which sentence is this one in the past tense? // When the bell rings, the baker takes out the bread.|When the bell rang, the baker took out the bread.|When the bell rung, the baker taked out the bread.|When the bell rings, the baker took out the bread.|When the bell rang, the baker takes out the bread.|Both verbs must change: rings to rang, and takes to took.
h|Which sentence is this one in the past tense? // She wakes, drinks her tea and goes out.|She woke, drank her tea and went out.|She woke, drunk her tea and went out.|She waked, drank her tea and goed out.|She woke, drank her tea and goes out.|Woke, drank and went are all irregular past tense verbs.
m|Which sentence uses the passive voice?|The window was broken by a ball.|A ball broke the window.|The ball bounced off the window.|The girl kicked a ball.|In the passive, the subject has the action done to it.
h|Which sentence uses the passive voice?|The cakes had been eaten.|The guests had eaten the cakes.|The guests were eating cakes.|The cakes looked delicious.|Had been eaten is passive, even though we are not told who ate them.
h|Which is the passive form of this sentence? // The storm destroyed the pier.|The pier was destroyed by the storm.|The storm was destroying the pier.|The pier destroyed the storm.|The storm had destroyed the pier.|The pier becomes the subject, but it still receives the action.
m|How many nouns are in this sentence? // The nervous clown dropped his hat into the muddy pond.|three|two|four|five|The nouns are clown, hat and pond.
m|How many adjectives are in this sentence? // The busy market sold fresh bread and ripe pears.|three|two|four|one|The adjectives are busy, fresh and ripe.
m|Which is the best way to join these into one complex sentence? // The rain stopped. The match began.|When the rain stopped, the match began.|The rain stopped, the match began.|The rain stopped and then, at last, the match began.|The rain stopped the match began.|When makes a subordinate clause. Joining with and makes a compound sentence.
h|Which is the best way to join these into one complex sentence? // The boy sang loudly. He was painting a fence.|The boy, who was painting a fence, sang loudly.|The boy sang loudly and painted a fence.|The boy sang loudly, he was painting a fence.|The boy sang loudly; he was painting a fence.|A complex sentence needs a subordinate clause, and who was painting a fence is one.
h|Which of these is a complex sentence?|Although it was late, the shop was still open.|It was late, but the shop was still open.|The shop was always open late on Friday nights.|It was late and the shop was open.|It has a main clause and a subordinate clause that begins with although.
`,
  },

  punctuation: {
    name: 'Punctuation',
    rows: `
e|Which punctuation mark should end this sentence? // Where is the nearest station|question mark|full stop|comma|colon|It is a question, so it needs a question mark.
e|Which punctuation mark should end this sentence? // What a wonderful view that is|exclamation mark|question mark|comma|semi-colon|It starts with what and shows strong feeling, so it is an exclamation.
e|Which sentence uses capital letters correctly?|On Monday, Tom visited Dover.|On monday, Tom visited Dover.|On Monday, tom visited Dover.|on Monday, Tom visited dover.|Days, names of people, names of places and the first word all need capitals.
e|Which sentence uses commas in a list correctly?|I packed socks, boots, a torch and a map.|I packed, socks boots, a torch and a map.|I packed socks boots, a torch, and, a map.|I packed socks, boots a torch and a map.|Commas separate the items in a list.
e|What is the contraction of 'did not'?|didn't|did'nt|didnt'|didnt|The apostrophe goes where the letter o is missing.
e|What is the contraction of 'they are'?|they're|their|there|theyr'e|The apostrophe replaces the missing a.
e|What is the contraction of 'will not'?|won't|willn't|wont|wo'nt|Will not has an unusual contraction: won't.
e|What does the contraction 'she'd' stand for? // She'd already eaten.|she had|she did|she should|she would|She had already eaten makes sense here.
e|Which shows one dog with one bone?|the dog's bone|the dogs bone|the dogs' bone|the dogs bone'|For one owner, add an apostrophe and s.
e|Which sentence uses the apostrophe correctly?|Ella's coat is blue.|Ellas' coat is blue.|Ella coat's is blue.|Ellas coat is blue'.|The coat belongs to Ella, so write Ella's.
e|Which plural is written correctly?|two bananas|two banana's|two bananas'|two bananaes|Ordinary plurals never need an apostrophe.
e|Where should the comma go? // After tea we played chess.|after 'tea'|after 'After'|after 'we'|after 'played'|After tea is a fronted adverbial, so a comma follows it.
e|Which sentence uses inverted commas (speech marks) correctly?|"Come here," said Dad.|"Come here, said Dad."|Come here, "said Dad."|"Come" here, said Dad.|The marks go around only the words that are spoken.
e|Which sentence is punctuated correctly?|"Are you cold?" asked Mia.|"Are you cold" asked Mia?|"Are you cold"? asked Mia.|Are you cold? "asked Mia."|The question mark belongs to the spoken words, so it goes inside the speech marks.
e|How many capital letters are missing? // my friend omar lives in kent.|three|one|two|four|My, Omar and Kent all need capitals.
e|How many full stops does this need? // The bus was late we walked home it was dark|three|one|two|four|There are three separate sentences.
e|Which mark shows that letters are missing in a word such as 'can't'?|apostrophe|comma|hyphen|colon|An apostrophe shows where letters have been left out.
e|Which of these needs a capital letter?|thames|river|bridge|boat|The Thames is the name of a particular river.
e|Which pair of marks can go around extra information?|brackets|full stops|question marks|apostrophes|Brackets, or a pair of dashes or commas, can hold extra information.
e|Which sentence needs a question mark?|Can you ride a bike|I asked if you ride a bike|Ride your bike|What a shiny bike that is|Only that sentence asks a direct question.
e|What is missing from this sentence? // Its raining again.|an apostrophe|a question mark|a capital letter|a comma|It's is short for it is, so it needs an apostrophe.
e|Which sentence uses a comma correctly?|Yes, I would love to come.|Yes I would, love to come.|Yes I, would love to come.|Yes I would love, to come.|A comma follows yes or no at the start of a reply.
e|Which sentence uses a comma to show who is being spoken to?|Let's eat, Grandma.|Let's, eat Grandma.|Let's eat Grandma.|Lets' eat Grandma.|Without the comma it sounds as if Grandma is the meal!
e|Which title is written correctly?|The Lion and the Lantern|the lion and the lantern|The lion And The lantern|the Lion and the Lantern|Titles use capitals for the first word and the important words.
e|What is the contraction of 'I have'?|I've|Iv'e|Ive|I'v|The apostrophe replaces the missing letters h and a.
e|Which sentence is punctuated correctly?|We ran, jumped and skipped.|We ran jumped, and skipped.|We, ran jumped and skipped.|We ran jumped and, skipped.|A comma separates the first two verbs in the list.
e|Which word needs an apostrophe? // The birds sat on the farmers tractor.|farmers|birds|sat|tractor|The tractor belongs to the farmer: the farmer's tractor.
e|Where do speech marks open? // Sit down, said the coach.|before 'Sit'|before 'down'|before 'said'|before 'the'|They open before the first spoken word.
e|Which sentence is a correctly punctuated command?|Please shut the door.|Please shut the door?|please shut the door.|Please, shut, the door.|A command ends with a full stop or an exclamation mark.
e|What does the apostrophe show in 'Sam's kite'?|The kite belongs to Sam.|There are many Sams.|A letter is missing.|Sam is a kite.|This apostrophe shows possession.
m|Which shows several girls who share one changing room?|the girls' changing room|the girl's changing room|the girls changing room|the girls's changing room|For a plural that ends in s, put the apostrophe after the s.
m|Which is punctuated correctly?|the children's toys|the childrens' toys|the childrens toys|the children toys'|Children is already plural and does not end in s, so add 's.
m|Which is punctuated correctly?|the men's race|the mens' race|the mens race|the men race's|Men is already plural, so add 's.
m|Which sentence uses 'its' and 'it's' correctly?|It's wagging its tail.|Its wagging it's tail.|It's wagging it's tail.|Its wagging its tail.|It's means it is. Its shows belonging and has no apostrophe.
m|Which punctuation mark best fits the gap? // You will need three things ____ paper, scissors and glue.|colon|semi-colon|comma|hyphen|A colon can introduce a list after a complete clause.
m|Which punctuation mark best fits the gap? // The tide was out ____ the boats lay on the sand.|semi-colon|comma|apostrophe|question mark|A semi-colon joins two closely linked main clauses. A comma alone would be a mistake.
m|Which sentence uses brackets correctly?|Mr Shah (our coach) blew the whistle.|Mr Shah our (coach blew) the whistle.|Mr (Shah our coach) blew the whistle.|Mr Shah our coach (blew the whistle.|If you remove the words in brackets, the sentence must still make sense.
m|Which sentence uses a pair of commas correctly?|My aunt, who is a pilot, lives in Leeds.|My aunt who, is a pilot lives, in Leeds.|My aunt who is, a pilot, lives in Leeds.|My, aunt who is a pilot, lives in Leeds.|The commas go around the extra information.
m|Which sentence has a comma splice, two sentences joined wrongly by a comma?|The sun set, the air grew cold.|The sun set, and the air grew cold.|As the sun set, the air grew cold.|The sun set; the air grew cold.|Two main clauses cannot be joined by a comma alone.
m|Which sentence punctuates speech correctly?|Ben said, "The gate is open."|Ben said "The gate is open".|Ben said, "the gate is open."|Ben said, The gate is open."|A comma comes before the speech, which begins with a capital. The full stop goes inside.
m|Which sentence punctuates speech correctly?|"I'm lost," admitted Finn.|"I'm lost." admitted Finn.|"I'm lost", admitted Finn.|"I'm lost" admitted, Finn.|In British school style, the comma goes inside the speech marks.
m|Which sentence punctuates the split speech correctly?|"If it rains," said Jo, "we will stay in."|"If it rains," said Jo, "We will stay in."|"If it rains" said Jo "we will stay in."|"If it rains, said Jo, we will stay in."|The second part carries on the same sentence, so it has a small letter.
m|What do the dashes do here? // My brother – the tallest in his class – plays basketball.|mark extra information|show a missing letter|introduce a list|show possession|The dashes work like brackets around extra information.
m|Which hyphen makes this sentence clear? // I met a man eating shark.|man-eating|shark-met|a-man|I-met|A man-eating shark is a shark that eats people. Without the hyphen, a man is eating shark!
m|Where should the comma go? // Although he was tired Jake kept running.|after 'tired'|after 'Although'|after 'Jake'|after 'kept'|A comma separates the opening subordinate clause from the main clause.
m|What does the ellipsis do? // He opened the door and saw...|It creates suspense.|It shows possession.|It introduces a list.|It joins two words.|Three dots can leave the reader waiting for more.
m|Which sentence contains an apostrophe mistake?|The bus's are late today.|The bus's engine is noisy.|The buses are late today.|The buses' engines are noisy.|The plural of bus is buses, with no apostrophe.
m|Which sentence means that there is more than one teacher?|The teachers' car park was full.|The teacher's car park was full.|The teacher's car was parked.|The teacher parked her car.|The apostrophe after the s shows a plural owner.
m|What does this sentence need after 'instruments'? // She plays two instruments the flute and the cello.|a colon|an apostrophe|a question mark|a hyphen|The colon introduces the two instruments.
m|Which sentence is punctuated correctly?|However, the shop was closed.|However the shop, was closed.|However the shop was, closed.|How, ever the shop was closed.|A comma follows however when it links to an earlier idea.
m|Which is the correct contraction of 'should have'?|should've|should of|shouldve|should'have|The apostrophe replaces the missing h and a.
m|Which sentence uses 'who's' or 'whose' correctly?|Whose turn is it?|Who's turn is it?|Whose coming to tea?|Who's bag is this?|Whose shows belonging. Who's means who is or who has.
m|Which sentence uses 'you're' or 'your' correctly?|You're late for your lesson.|Your late for you're lesson.|You're late for you're lesson.|Your late for your lesson.|You're means you are. Your shows belonging.
m|Which part of this sentence is parenthesis (extra information)? // The castle, built in 1080, is now a museum.|built in 1080|The castle|is now a museum|now a museum|It can be removed and the sentence still makes sense.
m|Which sentence uses bullet or list punctuation correctly?|Bring: a hat, a coat and gloves.|Bring a hat: a coat: and gloves.|Bring; a hat; a coat; and gloves.|Bring a: hat, coat and gloves.|The colon comes before the whole list and commas separate the items.
m|Which sentence tells one person called Leo to stop?|Stop, Leo!|Stop Leo!|Stop. Leo.|Stop Leo?|The comma shows that Leo is being spoken to. Without it, somebody else must stop him.
m|What mistake is in this sentence? // "Where are you going" asked Mum.|The question mark is missing.|The speech marks are in the wrong place.|Mum should not have a capital.|A comma is needed after 'asked'.|The spoken words ask a question, so the mark goes before the closing speech marks.
m|Which date is punctuated correctly in a sentence?|On Friday, 6 May, we set sail.|On friday, 6 may, we set sail.|On Friday 6, May we, set sail.|On, Friday 6 May we set, sail.|Days and months need capitals, and commas can mark off the date.
m|Which phrase shows that the boots belong to James?|James's boots|Jame's boots|James boot's|Jamess' boots|James's is correct, and James' is also accepted. The apostrophe never goes inside the name.
m|Which mark can show a sudden break or surprise in informal writing? // I opened the box ____ it was empty!|dash|apostrophe|hyphen|question mark|A single dash can mark a dramatic break.
h|Which punctuation mark best fits the gap? // He had only one fear ____ spiders.|colon|semi-colon|hyphen|apostrophe|A colon can introduce an explanation, even of one word. A semi-colon needs a full clause on both sides.
h|Which sentence uses a semi-colon correctly?|Tea was ready; nobody was hungry.|Tea was ready; because we were hungry.|After tea; we went out.|We had tea; and cake.|There must be a complete main clause on each side.
h|Which list uses semi-colons correctly?|We saw a lion, asleep; two cubs, playing; and an old, grey elephant.|We saw; a lion asleep, two cubs playing, and an old; grey elephant.|We saw a lion; asleep, two cubs; playing, and an old grey; elephant.|We; saw a lion, asleep, two cubs, playing, and an old, grey elephant.|Semi-colons separate items that already contain commas.
h|Which sentence uses a colon correctly?|The reason was simple: the clock had stopped.|The reason: was simple the clock had stopped.|The reason was: simple the clock had stopped.|The reason was simple the clock: had stopped.|The part after the colon explains the complete clause before it.
h|What is the difference? // My brother, who lives in York, is a chef.|The commas suggest I have only one brother.|The commas suggest I have many brothers.|The commas show my brother is speaking.|The commas show that he moved.|The commas make it extra information, not a way of saying which brother.
h|Which sentence says that only some of the pupils got a prize?|The pupils who finished got a prize.|The pupils, who finished, got a prize.|The pupils finished and got a prize.|The pupils, having finished, got a prize.|Without commas, the clause picks out which pupils.
h|Which sentence means that all of the apples were rotten?|The apples, which were rotten, were thrown away.|The apples which were rotten were thrown away.|The apples that were rotten were thrown away.|Only the rotten apples were thrown away.|The commas make it extra information about all the apples.
h|Which sentence is punctuated correctly?|The film was long; however, it was gripping.|The film was long, however, it was gripping.|The film was long however; it was gripping.|The film was long however, it was, gripping.|Use a semi-colon before however and a comma after it when it joins two main clauses.
h|Which sentence is punctuated correctly?|"Did you hear," asked Raj, "what she said?"|"Did you hear?" asked Raj, "what she said."|"Did you hear," asked Raj, "What she said?"|"Did you hear" asked Raj "what she said?"|The question runs through both parts, so the mark comes at the very end.
h|Which sentence is punctuated correctly?|"Stop!" she cried. "The bridge is out."|"Stop!" she cried, "The bridge is out."|"Stop"! she cried. "The bridge is out."|"Stop!" She cried. "the bridge is out."|The second part is a new sentence, so a full stop follows cried.
h|Which phrase describes one house owned by two sisters together?|my two sisters' house|my two sister's house|my two sisters house|my two sisters's house|Sisters is plural, so the apostrophe follows the s.
h|Which is correct?|two weeks' holiday|two week's holiday|two weeks holiday's|two weeks's holiday|The holiday of two weeks: the plural weeks takes an apostrophe after the s.
h|Which is correct?|a day's rest|a days' rest|a days rest|a day rest's|One day, so the apostrophe goes before the s.
h|Which hyphen changes the meaning to 'cover again'?|re-cover the chair|recover the chair|re cover the chair|recove-r the chair|Recover means get better or get back. The hyphen in re-cover makes it mean cover again.
h|Which phrase means more than twenty small baskets?|twenty-odd small baskets|twenty odd, small baskets|twenty odd-small baskets|twenty odd small-baskets|Twenty-odd means a few more than twenty. Without the hyphen, the baskets are odd.
h|Which compound adjective is hyphenated correctly?|a well-known author|a well known-author|a-well known author|a well known auth-or|The two words work together to describe the author.
h|Which sentence does NOT need a hyphen added?|The author is well known.|She has a green eyed cat.|It was a ten mile run.|He is a six year old boy.|After the noun, well known has no hyphen. Before a noun, we write ten-mile and six-year-old.
h|How many apostrophes are missing? // Its a shame that the dogs lead wasnt in Toms bag.|four|two|three|five|It's, dog's, wasn't and Tom's all need one.
h|How many apostrophes are missing? // The boys boots werent theirs.|two|one|three|none|Boys' (or boy's) and weren't need one. Theirs never does.
h|How many commas are needed? // On Sunday if it is dry we will walk swim and picnic.|three|one|two|four|On Sunday, if it is dry, we will walk, swim and picnic.
h|Which sentence uses dashes correctly?|The answer – if there is one – is hidden.|The answer – if there is one is hidden.|The – answer if there is one – is hidden.|The answer if – there is one – is hidden.|A pair of dashes must go around the whole of the extra information.
h|Where should the colon go? // Dad has one rule no phones at the table.|after 'rule'|after 'has'|after 'one'|after 'phones'|The words after the colon explain what the rule is.
h|Where should the semi-colon go? // The attic was dusty the cellar was worse.|after 'dusty'|after 'attic'|after 'the cellar'|after 'was worse'|It goes between the two complete clauses.
h|Which sentence is wrongly punctuated?|I like: apples, plums and figs.|I like these fruits: apples, plums and figs.|I like apples, plums and figs.|I like three fruits: apples, plums and figs.|Do not split a verb from its objects with a colon. I like is not complete.
h|Which version makes it clear that Mum is a doctor and that she is the only person mentioned?|I met Mum, a doctor.|I met Mum and a doctor.|I met Mum, a doctor, and a nurse.|I met Mum; a doctor and a nurse.|A doctor gives extra information about Mum.
h|Which sentence contains no mistakes?|"It's yours," he said, "isn't it?"|"Its yours," he said, "isn't it?"|"It's your's," he said, "isn't it?"|"It's yours" he said, "is'nt it?"|It's and isn't need apostrophes. Yours never does.
h|Which sentence contains no mistakes?|The ladies' hats were on Mrs Hill's shelf.|The ladie's hats were on Mrs Hills' shelf.|The ladies hat's were on Mrs Hill's shelf.|The ladys' hats were on Mrs Hill's shelf.|Several ladies own the hats, and one Mrs Hill owns the shelf.
h|Why is the comma important in this sentence? // While we were cooking, the dog sat on the mat.|It stops us reading that we cooked the dog.|It shows that the dog is speaking.|It shows that the mat is extra information.|It separates the items in a list.|Without the comma, a reader might first see: we were cooking the dog.
h|What does the punctuation tell us about how this is said? // "I... I didn't mean it."|The speaker is hesitating.|The speaker is shouting.|The speaker is asking a question.|The speaker is joking.|The ellipsis shows a pause and a repeated word shows hesitation.
h|What is the job of the comma here? // The tall, crooked chimney leaned over.|It separates two adjectives.|It marks extra information.|It introduces speech.|It follows a fronted adverbial.|Both adjectives describe the chimney equally, so a comma separates them.
e|What is the contraction of 'we will'?|we'll|well|wel'l|we'ill|The apostrophe replaces the missing w and i.
e|Which sentence uses capital letters correctly?|Mia and I speak French.|Mia and i speak French.|Mia and I speak french.|mia and I speak French.|The word I, names and languages all need capitals.
e|Which marks go around spoken words?|inverted commas|brackets|dashes|colons|Inverted commas are also called speech marks.
m|What does the apostrophe show in 'the horses' stable'?|Several horses share the stable.|One horse has a stable.|A letter is missing.|The stable has many horses for sale.|The apostrophe after the s shows a plural owner.
m|Which sentence is punctuated correctly?|After the storm, the sky cleared.|After, the storm the sky cleared.|After the storm the sky, cleared.|After the, storm the sky cleared.|A comma follows the fronted adverbial.
h|Which phrase describes the coats of more than one woman?|the women's coats|the womens' coats|the womans' coats|the woman's coats|Women is already plural and does not end in s, so add 's.
h|Which punctuation mark best fits the gap? // The hall was silent ____ the exam had begun.|semi-colon|comma|hyphen|apostrophe|Two linked main clauses need a semi-colon here. A comma would be a comma splice.
e|Which punctuation mark is missing from the end? // Where has the goat gone|question mark|full stop|exclamation mark|comma|The sentence asks for information.
m|Which sentence is punctuated correctly?|"Come back!" called Ben.|"Come back" called Ben!|"Come back! called Ben."|Come back! "called Ben."|The exclamation mark belongs to the spoken words, so it goes inside the speech marks.
m|Which sentence uses the apostrophe correctly?|One sheep's wool was tangled.|One sheeps wool was tangled.|One sheeps' wool was tangled.|One sheep wool's was tangled.|The wool belongs to one sheep, so add 's.
m|When should you start a new line in a story with speech?|when a different person speaks|after every comma|when a sentence is becoming too long|after every full stop|A new speaker needs a new line, so that the reader can follow who is talking.
h|Which sentence is punctuated correctly?|"If you wait," said Nan, "I will come too."|"If you wait", said Nan, "I will come too."|"If you wait," said Nan, "i will come too."|"If you wait" said Nan "I will come too."|The first comma goes inside the speech marks, and another comma comes after Nan.
h|Which sentence is punctuated correctly?|The barn was warm, dry and quiet.|The barn was, warm dry and quiet.|The barn, was warm dry, and quiet.|The barn was warm dry, and quiet.|Commas separate the items in a list.
e|Which greeting is punctuated correctly for a letter?|Dear Mrs Hope,|dear Mrs Hope,|Dear mrs hope,|Dear, Mrs Hope|Use capital letters for Dear and for the name, and put a comma after it.
m|Which sentence uses commas correctly?|Trips build teamwork, courage and skill.|Trips, build teamwork courage and skill.|Trips build, teamwork courage, and skill.|Trips build teamwork courage, and, skill.|A comma separates the items, and the word and joins the last two.
h|Which sentence uses the semi-colon correctly?|Trips are costly; the memories are priceless.|Trips are; costly the memories are priceless.|Trips are costly the memories; are priceless.|Trips; are costly the memories are priceless.|A semi-colon joins two complete sentences that are closely linked.
h|Which sentence is punctuated correctly?|In my opinion, the pupils' safety comes first.|In my opinion the pupil's, safety comes first.|In my opinion, the pupils safety come's first.|In my, opinion the pupils' safety comes first.|A comma follows the opening phrase, and pupils' shows that the safety belongs to all of them.
e|Which punctuation mark should go at the end? // Look out, the roof is falling|exclamation mark|question mark|comma|colon|It is a shouted warning.
m|Which punctuation mark should go in the gap? // Our cat hates two things ____ rain and the vacuum cleaner.|colon|semi-colon|full stop|hyphen|The words before the gap are a full sentence, and the list explains it.
m|Which punctuation mark should go in the gap? // The café was packed ____ a famous singer had just walked in.|semi-colon|comma|hyphen|apostrophe|Both halves are complete sentences and they are closely linked.
m|Which sentence should have a colon in it?|She packed three things a map, a torch and a flask.|She packed her map and her torch.|The boys' coats hung in the hall.|Mr Lee, who is our neighbour, grows some giant leeks.|A colon should go after things, to introduce the list.
h|Which sentence should have a colon in it?|Only one word described the soup disgusting.|The soup was cold but nobody complained.|After lunch, the soup was thrown away.|The two cooks' soup was famous all over the town.|A colon should go after soup, because disgusting is the word being introduced.
h|In which sentence are the commas NOT used correctly?|The train was late, we missed the show.|The train, which was late, was full.|Because the train was late, we ran.|We took a train, a bus and then a taxi home.|A comma cannot join two complete sentences. This mistake is called a comma splice.
h|In which sentence are the commas NOT used correctly?|My sister, plays the drums, every day.|My sister, a drummer, practises daily.|Every day, my sister plays the drums.|My sister plays drums, bass and piano.|Commas should not separate a subject from its verb.
m|In which sentence is the direct speech NOT punctuated correctly?|"Hurry up" called Nan "the bus is here."|"Hurry up!" called Nan. "The bus is here."|Nan called, "Hurry up! The bus is here."|"Hurry up, the bus is here!" called Nan.|There should be punctuation inside the speech marks after up, and more after Nan.
h|In which sentence is the direct speech NOT punctuated correctly?|Ali asked, "are we nearly there"?|Ali asked, "Are we nearly there?"|"Are we nearly there?" asked Ali.|"Are we," asked Ali, "nearly there?"|Speech starts with a capital letter, and its question mark belongs inside the speech marks.
m|Which sentence has all its apostrophes in the right place?|It's a shame that the cat hurt its paw.|Its a shame that the cat hurt it's paw.|It's a shame that the cat hurt it's paw.|Its a shame that the cat hurt its' paw.|It's means it is. Its shows belonging and has no apostrophe.
h|Which sentence has all its apostrophes in the right place?|The children's coats weren't dry.|The childrens' coats weren't dry.|The children's coats were'nt dry.|The childrens coat's weren't dry.|Children is already plural, so add 's. The apostrophe in weren't replaces the o.
h|Which sentence has all its apostrophes in the right place?|The two dogs' bowls are full of biscuits.|The two dog's bowls are full of biscuits.|The two dogs bowls' are full of biscuits.|The two dogs' bowls are full of biscuit's.|Two dogs own the bowls, so the apostrophe follows the s. Biscuits is just a plural.
`,
  },

  vocabulary: {
    name: 'Vocabulary',
    rows: `
e|Which word is closest in meaning to 'enormous'?|huge|narrow|quiet|early|Enormous means very large.
e|Which word is closest in meaning to 'begin'?|start|finish|carry|borrow|To begin is to start.
e|Which word is closest in meaning to 'brave'?|courageous|careless|polite|weary|A brave person faces danger with courage.
e|Which word is closest in meaning to 'silent'?|noiseless|crowded|bright|clumsy|Silent means making no sound.
e|Which word is closest in meaning to 'angry'?|furious|patient|lonely|grateful|Furious means very angry.
e|Which word is closest in meaning to 'rapid'?|quick|gentle|dull|heavy|Rapid means very fast.
e|Which word is closest in meaning to 'odd'?|strange|ordinary|round|cheap|Odd can mean strange or unusual.
e|Which word is closest in meaning to 'difficult'?|challenging|simple|pleasant|soft|Something difficult is hard to do.
e|Which word is closest in meaning to 'wealthy'?|rich|healthy|generous|clever|Wealthy means having a lot of money.
e|Which word is closest in meaning to 'damp'?|moist|dusty|frozen|smooth|Damp means slightly wet.
e|Which word is closest in meaning to 'gather'?|collect|scatter|repair|refuse|To gather is to bring together.
e|Which word is closest in meaning to 'reply'?|answer|question|listen|forget|To reply is to answer.
e|Which word is closest in meaning to 'delighted'?|overjoyed|worried|puzzled|sleepy|Delighted means very pleased.
e|Which word is closest in meaning to 'fragile'?|delicate|sturdy|expensive|shiny|Fragile things break easily.
e|Which word is closest in meaning to 'vanish'?|disappear|arrive|shrink|sparkle|To vanish is to disappear suddenly.
e|Which word is most nearly the opposite of 'ancient'?|modern|old|historic|dusty|Ancient means very old, so its opposite is modern.
e|Which word is most nearly the opposite of 'generous'?|mean|kind|giving|wealthy|A generous person gives freely. A mean person does not.
e|Which word is most nearly the opposite of 'victory'?|defeat|triumph|battle|prize|Victory is winning and defeat is losing.
e|Which word is most nearly the opposite of 'expand'?|shrink|grow|stretch|explode|To expand is to get bigger.
e|Which word is most nearly the opposite of 'shallow'?|deep|low|narrow|wet|Shallow water is not deep.
e|Which word is most nearly the opposite of 'permit'?|forbid|allow|ticket|invite|To permit is to allow. To forbid is to say no.
e|Which word is most nearly the opposite of 'rough'?|smooth|bumpy|hard|loud|Rough surfaces are uneven.
e|Which word is most nearly the opposite of 'arrive'?|depart|reach|travel|enter|To depart is to leave.
e|Which word is most nearly the opposite of 'cruel'?|kind|harsh|unfair|bold|Cruel means deliberately unkind.
e|Which word is most nearly the opposite of 'scarce'?|plentiful|rare|frightened|tiny|Scarce means that there is very little of something.
e|Which word is most nearly the opposite of 'ascend'?|descend|climb|rise|follow|To ascend is to go up. To descend is to go down.
e|Which word is most nearly the opposite of 'temporary'?|permanent|brief|early|sudden|Temporary things last for a short time.
e|Which word is most nearly the opposite of 'guilty'?|innocent|ashamed|criminal|proud|Innocent means having done nothing wrong.
e|What does 'exhausted' mean?|extremely tired|very hungry|slightly bored|badly lost|An exhausted runner has no energy left.
e|What does 'astonished' mean?|very surprised|very careful|rather sleepy|badly hurt|Astonished means amazed.
e|What does 'orchard' mean?|a place where fruit trees grow|a group of musicians|a place where boats are kept|a type of flower|Apples and pears often grow in an orchard.
e|What does 'nocturnal' mean?|active at night|living in water|eating only plants|able to fly|Owls and bats are nocturnal.
e|What does 'predator' mean?|an animal that hunts others|a person who tells the future|an animal that is hunted|a machine that prints|A predator hunts its prey.
e|What does 'drought' mean?|a long time without rain|a sudden flood|a strong wind|a cold drink|In a drought, there is too little water.
e|What does 'hesitate' mean?|to pause before acting|to run away|to speak loudly|to repeat something|People often hesitate when they are unsure.
e|What does 'summit' mean?|the top of a mountain|the bottom of the sea|the edge of a forest|the middle of a river|Climbers aim for the summit.
e|What does 'reluctant' mean?|not wanting to do something|eager to begin|full of energy|easily broken|A reluctant swimmer does not want to get in.
e|Which prefix makes the opposite of 'possible'?|im|un|dis|mis|Impossible means not possible.
e|Which prefix makes the opposite of 'honest'?|dis|un|im|in|Dishonest means not honest.
e|Which prefix makes the opposite of 'lucky'?|un|dis|mis|in|Unlucky means not lucky.
e|Which prefix means 'again', as in ____build?|re|pre|un|sub|Rebuild means build again.
e|What does the prefix 'mis' mean in 'misbehave'?|badly or wrongly|again|before|too much|To misbehave is to behave badly.
e|What does the suffix 'less' mean in 'fearless'?|without|full of|able to be|more than|Fearless means without fear.
e|Which word fits the sentence best? // The sleepy cat ____ in the sunshine.|dozed|galloped|argued|floated|To doze is to sleep lightly.
e|Which word fits the sentence best? // The soup was so hot that it ____ my tongue.|scalded|tickled|polished|folded|To scald is to burn with hot liquid or steam.
e|Which word fits the sentence best? // The detective found a vital ____ under the rug.|clue|clock|cloud|crowd|A clue helps to solve a mystery.
e|Which word does NOT belong with the others?|table|robin|sparrow|eagle|The others are all birds.
e|Which word does NOT belong with the others?|whisper|sprint|jog|dash|The others are all ways of running.
e|Which word means a person who writes books?|author|editor|librarian|reader|An author writes books.
m|Which word is closest in meaning to 'abundant'?|plentiful|empty|bouncy|costly|Abundant means more than enough.
m|Which word is closest in meaning to 'conceal'?|hide|reveal|agree|calm|To conceal is to hide something.
m|Which word is closest in meaning to 'obstinate'?|stubborn|helpful|nervous|distant|Obstinate people refuse to change their minds.
m|Which word is closest in meaning to 'cautious'?|careful|reckless|cheerful|curious|Cautious people take care to avoid danger.
m|Which word is closest in meaning to 'perilous'?|dangerous|valuable|pearly|playful|Perilous comes from peril, which means danger.
m|Which word is closest in meaning to 'commence'?|begin|praise|combine|complete|To commence is to begin.
m|Which word is closest in meaning to 'elated'?|thrilled|disappointed|related|delayed|Elated means extremely happy.
m|Which word is closest in meaning to 'feeble'?|weak|strong|foolish|gentle|Feeble means lacking strength.
m|Which word is closest in meaning to 'courteous'?|polite|brave|rude|curved|Courteous people have good manners.
m|Which word is closest in meaning to 'peculiar'?|strange|popular|common|private|Peculiar means strange or unusual.
m|Which word is closest in meaning to 'assist'?|help|insist|hinder|gather|To assist is to help.
m|Which word is closest in meaning to 'vast'?|immense|swift|tiny|empty|Vast means extremely large.
m|Which word is closest in meaning to 'weary'?|tired|wary|worried|thirsty|Weary means tired. Wary means careful.
m|Which word is closest in meaning to 'genuine'?|real|clever|fake|generous|Genuine means real and not fake.
m|Which word is closest in meaning to 'barren'?|infertile|noble|fertile|hidden|On barren land, very little can grow.
m|Which word is most nearly the opposite of 'humble'?|arrogant|modest|poor|shy|Humble people do not boast. Arrogant people think they are better than others.
m|Which word is most nearly the opposite of 'transparent'?|opaque|clear|glassy|delicate|You can see through something transparent, but not something opaque.
m|Which word is most nearly the opposite of 'flexible'?|rigid|bendy|weak|flat|Rigid means stiff and unable to bend.
m|Which word is most nearly the opposite of 'optimistic'?|pessimistic|hopeful|realistic|cheerful|An optimist expects good things. A pessimist expects bad ones.
m|Which word is most nearly the opposite of 'compulsory'?|optional|necessary|strict|legal|Compulsory means that you must do it.
m|Which word is most nearly the opposite of 'artificial'?|natural|false|artistic|plastic|Artificial things are made by people.
m|Which word is most nearly the opposite of 'hostile'?|friendly|angry|foreign|homely|Hostile means unfriendly.
m|Which word is most nearly the opposite of 'accelerate'?|decelerate|hurry|accept|race|To accelerate is to speed up. To decelerate is to slow down.
m|Which word is most nearly the opposite of 'praise'?|criticise|applaud|pray|encourage|To criticise is to point out faults.
m|Which word is most nearly the opposite of 'reveal'?|conceal|display|discover|announce|To reveal is to show. To conceal is to hide.
m|Which word is most nearly the opposite of 'vague'?|precise|unclear|vain|distant|Vague means unclear and precise means exact.
m|Which word is most nearly the opposite of 'tranquil'?|chaotic|peaceful|sleepy|gentle|Tranquil means calm, so chaotic is its opposite.
m|Which word is most nearly the opposite of 'inferior'?|superior|lower|interior|cheaper|Inferior means lower in quality. Superior means higher.
m|What does 'inevitable' mean?|certain to happen|unable to be seen|easy to avoid|full of danger|Something inevitable cannot be avoided.
m|What does 'deserted' mean?|empty of people|very sweet|covered in sand|full of life|A deserted street has nobody in it.
m|What does 'anonymous' mean?|with no name given|with great fame|with many friends|with no money|An anonymous letter does not say who wrote it.
m|What does 'indignant' mean?|angry about something unfair|proud of doing well|unable to speak|happy to help|People feel indignant when treated unfairly.
m|What does 'sinister' mean?|suggesting evil or harm|making people laugh|belonging to a sister|simple and plain|A sinister figure seems threatening.
m|What does 'glimpse' mean?|a quick, brief look|a long, hard stare|a loud, sudden noise|a small, bright light|You catch a glimpse of something for only a moment.
m|What does 'devour' mean?|to eat greedily|to promise|to destroy a building|to share fairly|Hungry wolves devour their food.
m|What does 'meticulous' mean?|very careful about detail|very loud|easily annoyed|quick to forget|A meticulous worker checks every detail.
m|What does 'remorse' mean?|deep regret for doing wrong|great joy at winning|fear of the dark|a kind of code|Someone who feels remorse is truly sorry.
m|What does 'sceptical' mean?|doubting that something is true|sure of winning|frightened of heights|kind to strangers|A sceptical person wants proof.
m|Which prefix means 'between', as in ____national?|inter|sub|anti|over|International means between nations.
m|Which prefix means 'under', as in ____marine?|sub|super|trans|pre|A submarine travels under the sea.
m|Which prefix means 'before', as in ____historic?|pre|post|re|un|Prehistoric means before written history.
m|Which prefix makes the opposite of 'legal'?|il|un|ir|im|Before the letter l, the prefix in often changes to il.
m|Which prefix makes the opposite of 'responsible'?|ir|il|un|dis|Before the letter r, the prefix in often changes to ir.
m|The root 'aqua' in 'aquarium' and 'aquatic' means what?|water|fish|air|glass|Aqua is the Latin word for water.
m|The root 'graph' in 'autograph' and 'paragraph' has to do with what?|writing|sound|light|walking|Graph comes from the Greek for writing.
m|The root 'tele' in 'telescope' and 'telephone' means what?|far away|very small|very loud|clear|Tele is Greek for far off.
m|Which word fits the sentence best? // The judge listened to both sides and remained ____.|impartial|impatient|impolite|imperfect|Impartial means fair and not taking sides.
m|Which word fits the sentence best? // The path was so ____ that only one person could walk along it.|narrow|scenic|lengthy|familiar|A narrow path has little width.
m|Which word fits the sentence best? // After weeks without food, the stray dog looked ____.|gaunt|plump|sleek|glossy|Gaunt means thin and bony, often from hunger.
m|Which word does NOT belong with the others?|bellow|murmur|whisper|mumble|Bellow means to shout. The others are quiet ways to speak.
m|Which word does NOT belong with the others?|jubilant|miserable|gloomy|sorrowful|Jubilant means joyful. The others all mean sad.
m|Which word means 'to look at closely and carefully'?|scrutinise|glance|glimpse|ignore|To scrutinise is to examine in detail.
m|Complete the pair in the same way. // Hot is to cold as ancient is to ____.|modern|old|history|warm|Each pair is made of opposites.
m|Complete the pair in the same way. // Author is to novel as composer is to ____.|symphony|orchestra|violin|audience|An author creates a novel and a composer creates a symphony.
m|Which word has two meanings: part of a tree, and the sound a dog makes?|bark|branch|trunk|growl|Bark covers a tree, and it is also a dog's call.
h|Which word is closest in meaning to 'benevolent'?|kindly|violent|wealthy|ancient|Benevolent people wish to do good. Bene means well.
h|Which word is closest in meaning to 'candid'?|frank|sugary|secretive|hopeful|A candid answer is honest and open.
h|Which word is closest in meaning to 'tedious'?|monotonous|exciting|tiny|tidy|Tedious means long, slow and dull.
h|Which word is closest in meaning to 'frugal'?|thrifty|wasteful|fruity|fragile|Frugal people are careful with money and food.
h|Which word is closest in meaning to 'lethargic'?|sluggish|energetic|deadly|legal|Lethargic means lacking energy.
h|Which word is closest in meaning to 'audacious'?|daring|timid|noisy|obedient|Audacious means boldly daring.
h|Which word is closest in meaning to 'amiable'?|friendly|hostile|able|aimless|An amiable person is pleasant and friendly.
h|Which word is closest in meaning to 'diligent'?|hard-working|lazy|delicate|diluted|Diligent people work with steady care.
h|Which word is closest in meaning to 'ominous'?|threatening|promising|enormous|obvious|Ominous signs suggest that something bad will happen.
h|Which word is closest in meaning to 'placate'?|soothe|annoy|place|replace|To placate is to calm someone who is angry.
h|Which word is closest in meaning to 'verbose'?|wordy|brief|active|silent|Verbose writing uses more words than it needs.
h|Which word is closest in meaning to 'zealous'?|enthusiastic|jealous|bored|careless|Zealous means full of energy and passion for a cause.
h|Which word is closest in meaning to 'futile'?|pointless|useful|future|fertile|A futile attempt has no chance of success.
h|Which word is closest in meaning to 'vivacious'?|lively|dull|vicious|visible|Vivacious people are full of life. Viv comes from the Latin for live.
h|Which word is most nearly the opposite of 'novice'?|expert|beginner|nun|student|A novice is a beginner.
h|Which word is most nearly the opposite of 'scarcity'?|abundance|shortage|fear|safety|Scarcity is a shortage. Abundance is a plentiful supply.
h|Which word is most nearly the opposite of 'conceited'?|modest|vain|hidden|clever|Conceited people are too proud of themselves.
h|Which word is most nearly the opposite of 'prosperous'?|impoverished|wealthy|successful|hopeful|Prosperous means doing well and rich. Impoverished means made poor.
h|Which word is most nearly the opposite of 'exacerbate'?|alleviate|worsen|examine|exaggerate|To exacerbate is to make worse. To alleviate is to make a problem less severe.
h|Which word is most nearly the opposite of 'taciturn'?|talkative|silent|tactful|moody|A taciturn person says very little.
h|Which word is most nearly the opposite of 'lucid'?|confusing|clear|bright|lucky|Lucid means clear and easy to understand.
h|Which word is most nearly the opposite of 'turbulent'?|calm|stormy|muddled|swift|Turbulent water or weather is rough and disturbed.
h|Which word is most nearly the opposite of 'deter'?|encourage|prevent|delay|decide|To deter is to put someone off doing something.
h|Which word is most nearly the opposite of 'frivolous'?|serious|playful|silly|frozen|Frivolous means silly and not serious.
h|Which word is most nearly the opposite of 'commend'?|condemn|recommend|applaud|begin|To commend is to praise. To condemn is to say that something is very wrong.
h|Which word is most nearly the opposite of 'affluent'?|poor|wealthy|flowing|fluent|Affluent means rich.
h|What does 'ephemeral' mean?|lasting a very short time|very old and valuable|difficult to climb|loved by everyone|The beauty of blossom is ephemeral.
h|What does 'ambiguous' mean?|having more than one meaning|having great ambition|using both hands|moving very slowly|An ambiguous sentence can be understood in two ways.
h|What does 'resilient' mean?|able to recover quickly from difficulty|shining in the dark|refusing to speak|living alone|Resilient people bounce back.
h|What does 'gregarious' mean?|enjoying the company of others|afraid of strangers|greedy for food|hard to believe|A gregarious person loves being with people.
h|What does 'nostalgia' mean?|a longing for the past|a pain in the nose|a fear of the future|a sense of direction|Old photographs can fill people with nostalgia.
h|What does 'inquisitive' mean?|eager to find things out|asking for money|unable to sleep|full of anger|An inquisitive child asks lots of questions.
h|What does 'pragmatic' mean?|practical and sensible|full of wild dreams|rude and unkind|worried by small things|A pragmatic person looks for what works.
h|What does 'aloof' mean?|distant and not friendly|high in the air|loud and cheerful|foolish|Someone aloof keeps apart from others.
h|What does 'melancholy' mean?|a deep, lasting sadness|a sweet melody|a type of melon|a sudden burst of joy|Melancholy is a thoughtful, gloomy sadness.
h|What does 'unprecedented' mean?|never having happened before|not yet paid for|happening every year|without any purpose|There is no earlier example, or precedent.
h|What does 'incredulous' mean?|unwilling or unable to believe|too good to be true|very easily tricked|full of praise|An incredulous person does not believe it. Incredible describes the thing itself.
h|What does 'surreptitious' mean?|done secretly|done with great noise|done again and again|done for money|A surreptitious glance is one you hope nobody sees.
h|The root 'bene' in 'benefit' and 'benevolent' means what?|good or well|bad or evil|big or great|new or fresh|Bene is Latin for well.
h|The root 'mal' in 'malicious' and 'malfunction' means what?|bad|good|male|small|Mal comes from the Latin for badly.
h|The root 'omni' in 'omnivore' and 'omnibus' means what?|all|none|food|travel|An omnivore eats all kinds of food.
h|The root 'chron' in 'chronicle' and 'chronological' means what?|time|colour|story|metal|Chronological order is the order of time.
h|Which word fits the sentence best? // Her ____ excuse did not fool the teacher for a moment.|implausible|convincing|incredulous|immaculate|Implausible means hard to believe.
h|Which word fits the sentence best? // The king was a ____ who allowed nobody to disagree with him.|tyrant|diplomat|hermit|pacifist|A tyrant rules cruelly and without fairness.
h|Which word fits the sentence best? // The scientist's theory was ____ by new evidence that proved it wrong.|refuted|reinforced|admired|recited|To refute is to prove that something is wrong.
h|Which word does NOT belong with the others?|miserly|generous|charitable|lavish|Miserly means mean with money. The others all involve giving freely.
h|Which word does NOT belong with the others?|serene|frantic|agitated|flustered|Serene means calm. The others describe people who are upset or rushed.
h|Complete the pair in the same way. // Drizzle is to downpour as breeze is to ____.|gale|wind|cloud|draught|A downpour is a much stronger drizzle and a gale is a much stronger breeze.
h|Complete the pair in the same way. // Botanist is to plants as geologist is to ____.|rocks|maps|stars|animals|A botanist studies plants and a geologist studies rocks.
h|Complete the pair in the same way. // Famished is to hungry as terrified is to ____.|scared|brave|horror|calm|The first word is a stronger version of the second.
h|Which sentence uses 'disinterested' to mean fair and not taking sides?|A disinterested judge decided the case.|I was disinterested and fell asleep.|The disinterested pupil yawned.|He seemed disinterested in football.|In careful English, disinterested means impartial. Uninterested means bored.
e|What does the underlined word mean here? // By the end of the long car journey, the twins were _restless_.|unable to keep still|fast asleep|feeling very hungry|without a seat|Somebody who is restless fidgets because they are bored or worried.
e|What does the underlined word mean here? // The shed was _latched_, so the wind could not blow it open.|fastened shut|painted|broken|made of wood|A latch is a small bar that keeps a door or gate closed.
e|What does the underlined word mean here? // Sam _nudged_ his friend to get his attention.|pushed gently|shouted at|ran after|tripped up|A nudge is a small push, often with an elbow.
e|What does the underlined word mean here? // The snow was _crisp_ under our boots.|firm and crunchy|wet and slushy|dirty|warm|Frozen snow makes a crunching sound when you step on it.
m|What does the underlined word mean here? // We cheered and clapped, but the captain _merely_ nodded.|only|happily|angrily|often|Merely means that he did no more than nod.
m|What does the underlined word mean here? // Unable to sleep, Dad _paced_ up and down the hall.|walked back and forth|hopped|swept the floor|sang softly|People often pace when they are worried or bored.
m|What does the underlined word mean here? // Lost in the city, Eva longed to see a _familiar_ face.|known to her|friendly but new|famous|like her mother's|Something familiar is something you already know.
m|What does the underlined word mean here? // Frost _clung_ to the window all morning.|stuck tightly|melted quickly|made a noise|shone brightly|Clung is the past tense of cling, which means to hold on.
m|What does the underlined word mean here? // To our great _relief_, the lost puppy was safe.|feeling that a worry is over|sudden surprise at some bad news|anger|tiredness|You feel relief when something you feared does not happen.
m|Which verb best replaces 'went' to show excitement? // The excited piglet went across the yard.|scampered|trudged|crawled|limped|To scamper is to run with quick, playful steps.
h|What does the underlined word mean here? // The cottage was _secluded_, with no other house for miles.|hidden away from others|newly built by its owner|very crowded|falling down|The clue is that there are no other houses for miles.
h|What does the underlined word mean here? // Rosa was so _engrossed_ in her book that she missed the bell.|completely absorbed|slightly bored|badly confused|deeply disappointed|She noticed nothing else, so the book had all her attention.
h|What does the underlined word mean here? // The lamb took a few _tentative_ steps on the ice.|hesitant and careful|bold and heavy|graceful and quick|noisy|Tentative means unsure, as you would be on ice.
h|What does the underlined word mean here? // Nothing grew on the _bleak_ moor, and the wind never stopped.|cold, bare and exposed|green and leafy|small and cosy|busy and cheerful|The clues are that nothing grew there and it was always windy.
h|What does the underlined word mean here? // Nan gave the rude salesman a _withering_ look.|scornful|admiring|sleepy|puzzled|A withering look is meant to make somebody feel small.
h|Which verb best replaces 'said' to show fear? // "Who is there?" said Leo.|quavered|boomed|chuckled|snapped|To quaver is to speak in a shaking voice.
m|What does the underlined word mean here? // The wardrobe was so _cumbersome_ that it took four people to move it.|heavy and awkward|old and valuable|light and handy|broken and dirty|The clue is that it took four people to move it.
h|What does the underlined word mean here? // Dad stared in _incredulity_ as the cat opened the fridge by itself.|disbelief|anger|boredom|relief|Dad cannot believe what he is seeing.
m|What does the underlined word mean here? // A _horde_ of shoppers rushed in when the doors opened.|large crowd|small group|careful line|family|Take care: a hoard is a hidden store of things.
m|What does the underlined word mean here? // The sledge went _hurtling_ down the slope.|moving at great speed|creeping carefully|sliding sideways slowly|spinning on the spot|Something that hurtles moves fast and with little control.
m|What does the underlined word mean here? // Her first _instinct_ was to run.|natural reaction|carefully made plan|funny joke|bad habit|An instinct happens before you have time to think.
m|What does the underlined word mean here? // The nurse treated everybody with _compassion_.|kindness and understanding|great speed and medical skill|strict discipline|surprise and confusion|Compassion makes you want to help somebody who is suffering.
h|What does the underlined word mean here? // It was _reckless_ to cycle down the icy hill without brakes.|careless of danger|clever and brave|slow and boring|carefully planned|A reckless person does not stop to think about the risks.
h|What does the underlined word mean here? // The queen looked _serene_, although the palace was in chaos.|peaceful and untroubled|angry and very impatient|worried and pale|proud and rude|The word although tells you that she is the opposite of chaotic.
e|What does the underlined word mean here? // The boat was _tangled_ in weeds.|twisted up|painted green|hidden safely|floating freely|Tangled things are knotted together and hard to separate.
e|What does the underlined word mean here? // With a _desperate_ leap, he caught the last branch.|made with almost no hope left|done as a joke to amuse people|lazy and slow|quiet and graceful|The last branch is his only chance.
m|What does the underlined word mean here? // Fresh air is _beneficial_ to your health.|helpful|harmful|unimportant|strange|Beneficial shares its root with benefit.
m|What does the underlined word mean here? // The trip gave pupils more _independence_.|ability to do things for themselves|money to spend in the shops|time to finish their homework|chances to get lost and make a mess|Independent people do not need to rely on others.
h|What does the underlined word mean here? // Her results have been _consistent_ all year.|staying at much the same level|getting much worse every month|changing every week|kept secret|Something consistent does not change much.
h|Which pair of words are both to do with fear?|dread and terror|glee and delight|fury and rage|envy and greed|Glee is joy, fury is anger and envy is wanting what others have.
e|Which word is an antonym of 'polite'?|rude|kind|quiet|formal|An antonym is a word with the opposite meaning.
e|Which word is a synonym of 'shiver'?|tremble|sweat|shout|freeze|A synonym is a word with a similar meaning.
m|Which word is an antonym of 'reckless'?|cautious|careless|brave|speedy|A cautious person thinks about danger.
m|Which word is a synonym of 'drab'?|dull|bright|cosy|damp|Drab things are colourless and dreary.
h|Which word is an antonym of 'meagre'?|plentiful|scanty|bitter|modest|A meagre meal is very small, so plentiful is the opposite.
h|Which word is an antonym of 'severe'?|mild|harsh|sudden|serious|A severe storm is fierce, and a mild one is gentle.
m|Which prefix means 'against'?|anti|pre|sub|re|Antifreeze works against freezing.
m|Which prefix means 'after'?|post|pre|anti|inter|A postscript is added after the end of a letter.
h|Which prefix means 'across'?|trans|sub|anti|mis|A transatlantic flight goes across the Atlantic.
h|Which prefix means 'too much'?|over|under|out|un|To overcook something is to cook it too much.
m|What does the underlined word mean here? // His coat was so _threadbare_ that the wind blew through it.|worn thin with age|brightly patterned|made of thick wool|much too big|The clue is that the wind blew through it.
m|What does the underlined word mean here? // The _wretched_ hut had no roof and no door.|in a miserable state|newly painted|surprisingly large and grand|well hidden|The missing roof and door are clues.
h|What does the underlined word mean here? // Weeds were _encroaching_ on the path.|slowly spreading over|dying beside|decorating|growing far away from|To encroach is to move little by little into a space.
h|What does the underlined word mean here? // Their _dwelling_ was a cave above the river.|home|garden|boat|hiding game|To dwell means to live somewhere.
h|What does the underlined word mean here? // Leo was so _dumbstruck_ that no words came out.|shocked into silence|bored by the lesson|too foolish to care|sleepy|Somebody who is dumbstruck can hardly speak because of surprise.
m|What does the underlined word mean here? // The bull went _berserk_ and charged at the fence.|wild and out of control|quietly and calmly to sleep|slowly backwards|lame in one leg|The clue is that it charged at the fence.
`,
  },

  spelling: {
    name: 'Spelling and homophones',
    rows: `
e|Which is the correct British spelling?|believe|beleive|belive|beleeve|There is a lie in believe.
e|Which is the correct British spelling?|friend|freind|frend|frind|You see your friend at the end: fri-end.
e|Which is the correct British spelling?|different|diffrent|diferent|differant|Say all three parts: dif-fer-ent.
e|Which is the correct British spelling?|beautiful|beutiful|beautifull|butiful|Big elephants are ugly starts the word: b-e-a-u.
e|Which is the correct British spelling?|necessary|neccessary|necesary|neccesary|One collar and two sleeves: one c, two s.
e|Which is the correct British spelling?|separate|seperate|separete|sepperate|There is a rat in separate.
e|Which is the correct British spelling?|library|libary|librery|libarry|Remember both r sounds: li-brar-y.
e|Which is the correct British spelling?|surprise|suprise|surprize|supprise|Do not miss the first r: sur-prise.
e|Which is the correct British spelling?|February|Febuary|Februry|Febrary|There is an r after the b: Feb-ru-ary.
e|Which is the correct British spelling?|Wednesday|Wensday|Wednsday|Wendesday|Say it to yourself as Wed-nes-day.
e|Which is the correct British spelling?|calendar|calender|calander|callendar|It ends in ar, like a date in the year.
e|Which is the correct British spelling?|knowledge|knowlege|nowledge|knowledg|Know plus ledge.
e|Which is the correct British spelling?|disappear|dissapear|disapear|dissappear|Dis plus appear: one s, two p.
e|Which is the correct British spelling?|tomorrow|tommorow|tommorrow|tomorow|One m and two r.
e|Which is the correct British spelling?|address|adress|addres|adres|Two d and two s.
e|Which is the correct British spelling?|caught|cort|cought|caughte|Caught has augh, like taught.
e|Which is the correct British spelling?|heard|heared|hurd|heerd|You hear with your ear, so hear is inside heard.
e|Which is the correct British spelling?|weight|wieght|waight|weigt|Eight is inside weight.
e|Which is the correct British spelling?|height|hieght|heigth|heigt|Height has eigh, like eight, but a different sound.
e|Which is the correct British spelling?|breathe|breeth|brethe|breeathe|The verb breathe ends in e. The noun breath does not.
e|Choose the correct word for the gap. // We left ____ coats on the bus.|our|are|hour|or|Our shows belonging.
e|Choose the correct word for the gap. // I can ____ the waves from here.|hear|here|hare|heir|You hear with your ear.
e|Choose the correct word for the gap. // She has ____ many pencils to carry.|too|to|two|tow|Too means more than enough.
e|Choose the correct word for the gap. // The knight rode ____ the dark forest.|through|threw|though|thorough|Through means from one side to the other.
e|Choose the correct word for the gap. // I do not ____ the answer.|know|no|now|knew|To know is to have the answer in your mind.
e|Choose the correct word for the gap. // The wind ____ my hat away.|blew|blue|blow|blown|Blew is the past tense of blow. Blue is a colour.
e|Choose the correct word for the gap. // We need some ____ to bake the bread.|flour|flower|floor|flow|Flour is used for baking. A flower grows.
e|Choose the correct word for the gap. // The queen sat on her ____.|throne|thrown|throwing|threw|A throne is a royal chair.
e|Choose the correct word for the gap. // Please ____ your name at the top.|write|right|rite|wright|To write is to make words on paper.
e|Choose the correct word for the gap. // There was a ____ in my sock.|hole|whole|holy|hall|A hole is a gap. Whole means complete.
e|Choose the correct word for the gap. // The ____ was shining brightly.|sun|son|soon|sung|The sun is in the sky. A son is a child.
e|Choose the correct word for the gap. // I would like a ____ of cake.|piece|peace|peas|pease|You can have a piece of pie. Peace is calm.
e|Choose the correct word for the gap. // We will meet ____ at noon.|there|their|they're|the're|There can mean a place.
e|Choose the correct word for the gap. // He has ____ his drink on the floor.|spilt|split|spelt|spoilt|Spilt means tipped out by accident.
e|Choose the correct word for the gap. // The deer ran ____ us.|past|passed|paste|passt|Past shows direction. Passed is a verb, as in we passed the deer.
e|Choose the correct word for the gap. // My jumper is made of soft ____.|wool|wall|whole|will|Wool comes from sheep.
e|What is the correct spelling when you add 'ing' to 'run'?|running|runing|runeing|runnning|Double the n after a short vowel sound.
e|What is the correct spelling when you add 'ing' to 'hope'?|hoping|hopeing|hopping|hopin|Drop the e before ing. Hopping comes from hop.
e|What is the correct spelling when you add 'ed' to 'carry'?|carried|carryed|carryd|caried|Change the y to i, then add ed.
e|Which word has a silent 'k'?|knock|kettle|basket|trick|You do not hear the first k in knock.
m|Which is the correct British spelling?|definitely|definately|definitly|definatly|Finite is inside definitely.
m|Which is the correct British spelling?|accommodate|accomodate|acommodate|acomodate|There is room for two c and two m.
m|Which is the correct British spelling?|embarrass|embarass|embarras|embarress|Two r and two s.
m|Which is the correct British spelling?|rhythm|rythm|rhythym|rythem|Rhythm helps your two hips move gives the letters in order.
m|Which is the correct British spelling?|privilege|priviledge|privelege|privilige|There is no d in privilege.
m|Which is the correct British spelling?|parliament|parliment|parlament|parliamant|Remember the i and a in the middle: parl-i-a-ment.
m|Which is the correct British spelling?|government|goverment|governmant|govenment|Govern plus ment.
m|Which is the correct British spelling?|environment|enviroment|enviornment|environmant|Environ plus ment, so keep the n.
m|Which is the correct British spelling?|conscience|concience|consience|conscence|Con plus science.
m|Which is the correct British spelling?|exaggerate|exagerate|exaggarate|exagarate|Two g and one r.
m|Which is the correct British spelling?|queue|que|queu|quewe|A q followed by two pairs of vowels waiting in line: ue, ue.
m|Which is the correct British spelling?|restaurant|restaraunt|resturant|restaurent|Rest-au-rant.
m|Which is the correct British spelling?|interrupt|interupt|interruppt|interrupped|Inter plus rupt, so there are two r.
m|Which is the correct British spelling?|temperature|temprature|temperture|tempreture|Say it slowly: tem-per-a-ture.
m|Which is the correct British spelling?|marvellous|marvelous|marvelluos|marvellos|British spelling has two l.
m|Which is the correct British spelling?|neighbour|nieghbour|neighbor|naybour|British spelling ends in our, after eigh.
m|Which is the correct British spelling?|soldier|soldger|soljer|soldeir|A soldier may die for his country: sol-die-r.
m|Which is the correct British spelling?|vegetable|vegtable|vegatable|vegetible|There is a get in the middle: ve-get-able.
m|Which is the correct British spelling?|yacht|yaught|yatch|yot|The ch is silent. The word came from Dutch.
m|Which is the correct British spelling?|foreign|foriegn|forein|foregn|Foreign is an exception: e comes before i.
m|Choose the correct word for the gap. // The medicine will ____ how you feel.|affect|effect|effects|afect|Affect is usually the verb. Effect is usually the noun.
m|Choose the correct word for the gap. // The new rule had a good ____.|effect|affect|affects|efect|Effect is usually the noun.
m|Choose the correct word for the gap. // My coach gave me some useful ____.|advice|advise|advices|advize|Advice is the noun. Advise is the verb.
m|Choose the correct word for the gap. // I need to ____ the piano every day.|practise|practice|practize|practis|In British English, practise with an s is the verb.
m|Choose the correct word for the gap. // Hockey ____ starts at six.|practice|practise|practises|practiss|In British English, practice with a c is the noun. Ice is a noun too.
m|Choose the correct word for the gap. // Please ____ my apology.|accept|except|expect|exept|Accept means receive. Except means apart from.
m|Choose the correct word for the gap. // Everyone came ____ Hugo.|except|accept|expect|accepts|Except means apart from.
m|Choose the correct word for the gap. // We crossed the hot, sandy ____.|desert|dessert|deserted|dissert|Dessert has two s because you want seconds.
m|Choose the correct word for the gap. // The ____ of the school greeted us.|principal|principle|princeable|principel|The principal is the main person. A principle is a belief or rule.
m|Choose the correct word for the gap. // The car was ____ in the traffic.|stationary|stationery|stationry|stationarey|Stationary with an a means at rest. Stationery with an e means envelopes.
m|Choose the correct word for the gap. // Be careful not to ____ your ticket.|lose|loose|loss|looze|Lose means misplace. Loose means not tight.
m|Choose the correct word for the gap. // The horse is ____ than the pony.|quieter|quiter|quiteer|quietter|Quieter comes from quiet. Quite is a different word.
m|Choose the correct word for the gap. // I cannot decide ____ to stay.|whether|weather|wether|whither|Whether introduces a choice. Weather is rain and sun.
m|Choose the correct word for the gap. // She paid me a kind ____ about my drawing.|compliment|complement|complament|complimint|A compliment is praise: I like compliments. To complement is to go well with.
m|Choose the correct word for the gap. // We walked down the ____ of the church.|aisle|isle|I'll|ail|An aisle is a walkway. An isle is an island.
m|Choose the correct word for the gap. // He is the ____ to the throne.|heir|air|hair|hare|An heir will inherit something. The h is silent.
m|What is the correct spelling when you add 'able' to 'rely'?|reliable|relyable|relible|reliabel|Change the y to i, then add able.
m|What is the correct spelling when you add 'ed' to 'refer'?|referred|refered|reffered|refferred|The stress is on fer, so double the r.
m|Which word has a silent 'b'?|doubt|label|cabin|robust|The b in doubt is silent, as in debt.
m|Which word is completed by 'cial'?|offi____|par____|essen____|poten____|Official has cial. Partial, essential and potential end in tial.
h|Which is the correct British spelling?|conscientious|concientious|consientious|conscientous|It starts like conscience and ends in tious.
h|Which is the correct British spelling?|mischievous|mischievious|mischeivous|mischivous|It has three parts, mis-chie-vous, with no extra i near the end.
h|Which is the correct British spelling?|pronunciation|pronounciation|pronunceation|pronunciasion|The verb is pronounce, but the noun has nun in it.
h|Which is the correct British spelling?|hindrance|hinderance|hindrence|hindrants|Hinder loses its e in hindrance.
h|Which is the correct British spelling?|occurrence|occurence|ocurrence|occurrance|Two c and two r, then ence.
h|Which is the correct British spelling?|perseverance|perserverance|perseverence|persaverance|There is no r before the v: per-se-ver-ance.
h|Which is the correct British spelling?|guarantee|garantee|guarentee|gaurantee|Start with gua, then ran, then tee.
h|Which is the correct British spelling?|correspondence|correspondance|corespondence|corrispondence|Two r, and it ends in ence.
h|Which is the correct British spelling?|liaison|liason|laison|liasion|There is an i on both sides of the a: l-i-a-i-s-o-n.
h|Which is the correct British spelling?|supersede|supercede|superseed|superceed|It is the only common English word that ends in sede.
h|Which is the correct British spelling?|questionnaire|questionaire|questionnare|questionairre|Question plus naire, so there are two n.
h|Which is the correct British spelling?|miniature|minature|miniture|miniatuer|Remember the silent-sounding a: mini-a-ture.
h|Which is the correct British spelling?|manoeuvre|manouvre|manoevre|maneuvre|British spelling has o, e, u together and ends in vre.
h|Which is the correct British spelling?|silhouette|silouette|sillhouette|silhouete|It has a silent h and ends in ette.
h|Which is the correct British spelling?|desperate|desparate|despirate|desperete|Unlike separate, desperate has per in the middle.
h|Which is the correct British spelling?|sufficient|sufficent|suficient|suffitient|Two f, and cient is an exception to i before e except after c.
h|Which is the correct British spelling?|recommend|reccomend|recomend|reccommend|Re plus commend: one c and two m.
h|Which is the correct British spelling?|disastrous|disasterous|dissastrous|disastruous|Disaster loses its e before rous.
h|Which is the correct British spelling?|bruise|bruize|briuse|bruse|Bruise has ui, like fruit and juice.
h|Which is the correct British spelling?|programme|programm|progamme|programe|A television programme has two m and an e in British spelling.
h|Choose the correct word for the gap. // The colours of the scarf and coat ____ each other.|complement|compliment|complament|compliments|Complement, with an e, means go well together or complete.
h|Choose the correct word for the gap. // The council will ____ a new plan.|devise|device|devize|divise|Devise is the verb, to invent. A device is a gadget.
h|Choose the correct word for the gap. // You need a ____ to drive a car.|licence|license|lisence|licents|In British English, licence with a c is the noun.
h|Choose the correct word for the gap. // The ____ of the story is that honesty pays.|moral|morale|morral|mural|A moral is a lesson. Morale is how confident a group feels.
h|Choose the correct word for the gap. // After three defeats, the team's ____ was low.|morale|moral|morall|mortal|Morale is the confidence and spirit of a group.
h|Choose the correct word for the gap. // The volcano was on the point of an ____ eruption.|imminent|eminent|immanent|eminant|Imminent means about to happen. Eminent means famous and respected.
h|Choose the correct word for the gap. // The ____ surgeon was known around the world.|eminent|imminent|emminent|iminent|Eminent means famous and respected.
h|Choose the correct word for the gap. // The magician created an ____ that fooled us all.|illusion|allusion|elusion|ilusion|An illusion is a false appearance. An allusion is an indirect mention.
h|Choose the correct word for the gap. // The police tried to ____ a confession.|elicit|illicit|ellicit|elisit|Elicit means draw out. Illicit means against the law.
h|Choose the correct word for the gap. // After the break, we will ____ with the lesson.|proceed|precede|proseed|preceed|Proceed means carry on. Precede means come before.
h|Choose the correct word for the gap. // The river ____ its banks after the storm.|breached|breeched|broached|beached|To breach is to break through. Breeches are trousers.
h|Choose the correct word for the gap. // The farmer put the ____ on the horse.|bridle|bridal|bridel|briddle|A bridle goes on a horse. Bridal is to do with a bride.
h|Choose the correct word for the gap. // A good leader must be ____ when giving bad news.|discreet|discrete|discreat|descrete|Discreet means careful and tactful. Discrete means separate.
h|Choose the correct word for the gap. // The ____ of the bell could be heard for miles.|peal|peel|peele|pele|A peal is the ringing of bells. Peel is the skin of fruit.
h|Choose the correct word for the gap. // He gave his ____ to the plan.|assent|ascent|accent|assant|Assent is agreement. Ascent is a climb.
h|What is the correct spelling when you add 'ible' to the root of 'sense'?|sensible|senseible|sensable|sencible|Drop the e and add ible.
h|What is the noun made from the verb 'maintain'?|maintenance|maintainance|maintenence|maintainence|The spelling changes: main-ten-ance.
h|What is the noun made from the verb 'explain'?|explanation|explaination|explanasion|explenation|The i disappears in explanation.
h|Which of these words is spelt wrongly?|recieve|ceiling|deceive|chief|It should be receive: i before e except after c.
h|Which of these words is spelt wrongly?|wierd|protein|seize|caffeine|It should be weird, one of the exceptions to i before e.
e|Which word is spelled correctly?|breakfast|brekfast|breakfest|breckfast|You break your fast in the morning.
e|Which word is spelled correctly?|whispered|wispered|whisperd|whispard|Whisper starts with wh, like when and where.
m|Which word is spelled correctly?|favourite|favourate|faverite|favrite|Favour plus ite makes favourite.
m|Which word is spelled correctly?|orchard|orcherd|orchad|orchurd|Orchard ends in ard, like yard.
m|Which word is spelled correctly?|adventure|advencher|adventchure|advenchure|The cher sound at the end is spelled ture.
h|Which word is spelled correctly?|familiar|familar|familier|fammiliar|Familiar has one m and ends in iar.
m|Which word is spelled correctly?|sincerely|sincerly|sincearly|sinserely|Keep the whole word sincere and add ly.
m|Which word is spelled correctly?|faithfully|faithfuly|faithfuley|fathfully|Faithful plus ly has a double l.
m|Which word is spelled correctly?|experience|experiance|expirience|experence|Experience ends in ience, like science.
h|Which word is spelled correctly?|independent|independant|indipendent|independint|Independent ends in ent, and every vowel after the first i is an e.
h|Which word is spelled correctly?|beneficial|benificial|beneficiel|benefitial|Think of benefit, then cial.
e|Which word is spelled correctly?|opinion|oppinion|opinnion|opinon|Opinion has one p and single n's.
e|Which homophones fill the gaps? // I think ____ going to the park, but I don't know ____ it is.|they're / where|their / where|there / were|they're / wear|They're means they are, and where asks about a place.
m|Which homophones fill the gaps? // ____ coat is this, and ____ going to pick it up?|Whose / who's|Who's / whose|Whose / whose|Who's / who's|Whose shows belonging. Who's means who is.
m|Which homophones fill the gaps? // I wonder ____ the ____ will improve.|whether / weather|weather / whether|wether / weather|whether / wether|Whether is about a choice, and weather is rain or sunshine.
h|Which words fill the gaps? // The heat had no ____ on Mia, but it did ____ her dog.|effect / affect|affect / effect|effect / effect|affect / affect|An effect is a result (noun). To affect is to change something (verb).
m|Which homophones fill the gaps? // It took ____ long ____ find the ____ keys.|too / to / two|to / too / two|two / to / too|too / two / to|Too means more than enough, and two is the number.
m|Which homophone fits the gap? // The ____ stirred her cauldron.|witch|which|wich|whitch|A witch casts spells. Which asks about a choice.
h|Which homophones fill the gaps? // The ____ of our school stuck to her ____.|principal / principles|principle / principals|principal / principals|principle / principles|The principal is the head of a school. Principles are beliefs about what is right.
h|Which homophones fill the gaps? // We ____ the lorry on the road that goes ____ the mill.|passed / past|past / passed|passed / passed|past / past|Passed is a verb, and past shows position here.
e|Which homophones fill the gaps? // I can ____ the band from over ____.|hear / here|here / hear|hear / hear|here / here|You hear with your ear. Here is a place.
m|Which homophones fill the gaps? // The ____ in the castle walls was made by a ____ cannonball.|hole / whole|whole / hole|hole / hole|whole / whole|A hole is a gap. Whole means complete.
`,
  },

  techniques: {
    name: 'Writer’s techniques',
    rows: `
e|Which technique is used most clearly here? // The snow was like a white blanket.|simile|metaphor|personification|onomatopoeia|A simile compares using like or as.
e|Which technique is used most clearly here? // The stars danced in the night sky.|personification|simile|onomatopoeia|rhyme|Dancing is a human action given to the stars.
e|Which technique is used most clearly here? // Six silly snakes slid silently.|alliteration|simile|personification|metaphor|The same sound starts several nearby words.
e|Which technique is used most clearly here? // The bacon sizzled in the pan.|onomatopoeia|simile|personification|metaphor|Sizzled sounds like the noise it describes.
e|Which technique is used most clearly here? // He was as brave as a lion.|simile|metaphor|alliteration|personification|It compares using as ... as.
e|Which technique is used most clearly here? // The classroom was a zoo.|metaphor|simile|onomatopoeia|alliteration|It says one thing is another, without like or as.
e|Which technique is used most clearly here? // The wind whispered through the trees.|personification|simile|metaphor|rhyme|Whispering is something a person does.
e|Which technique is used most clearly here? // Big brown bears bounced by.|alliteration|simile|metaphor|personification|The b sound is repeated.
e|Which technique is used most clearly here? // The bees buzzed around the hive.|onomatopoeia|simile|metaphor|personification|Buzzed sounds like the noise that bees make.
e|Which technique is used most clearly here? // Her smile was as warm as sunshine.|simile|metaphor|personification|onomatopoeia|As warm as makes it a simile.
e|Which technique is used most clearly here? // I have told you a million times!|exaggeration (hyperbole)|simile|personification|onomatopoeia|Nobody has really said it a million times. It is exaggerated for effect.
e|Which technique is used most clearly here? // The old car groaned up the hill, begging for a rest.|personification|simile|rhyme|alliteration|The car is given human feelings.
e|Which word is an example of onomatopoeia?|crash|table|quickly|yellow|Crash sounds like the noise it names.
e|Which word is an example of onomatopoeia?|splash|water|swim|deep|Splash sounds like the noise it names.
e|Which pair of words rhymes?|bear and chair|bear and near|bear and hear|bear and fear|Bear and chair have the same ending sound.
e|Which pair of words rhymes?|though and snow|though and rough|though and cough|though and bough|Though and snow both end with a long o sound.
e|Complete the well-known simile. // as light as a ____|feather|brick|river|lemon|A feather weighs almost nothing.
e|Complete the well-known simile. // as busy as a ____|bee|snail|stone|cloud|Bees are always at work.
e|What does this simile tell us? // Leo ran like the wind.|Leo ran very fast.|Leo ran on a windy day.|Leo was blown over.|Leo ran noisily.|The wind can move quickly, so he was fast.
e|What does this metaphor tell us? // The baby is a little angel.|The baby is good and sweet.|The baby can fly.|The baby has wings.|The baby is asleep.|Angels are thought of as good.
e|What does this saying mean? // it is raining cats and dogs|it is raining heavily|animals are falling|pets are outside|it has stopped raining|This idiom is about very heavy rain.
e|What does this saying mean? // a piece of cake|something very easy|a tasty snack|a small amount|a birthday party|If a test is a piece of cake, it is easy.
e|What does this saying mean? // to feel under the weather|to feel ill|to be caught in the rain|to be outdoors|to feel excited|It means to feel slightly unwell.
e|What does this saying mean? // to let the cat out of the bag|to give away a secret|to free an animal|to go shopping|to lose something|It means to reveal a secret, often by accident.
e|What does this saying mean? // to have butterflies in your stomach|to feel nervous|to feel full|to like insects|to feel sleepy|Many people have butterflies before a race.
e|What does this saying mean? // to be over the moon|to be very happy|to be very tall|to be an astronaut|to be lost|It means to be delighted.
e|What does this saying mean? // to keep an eye on something|to watch it carefully|to paint it|to touch it|to ignore it|It means to look after or watch something.
e|What do we call a group of lines in a poem?|a verse|a chapter|a paragraph|a caption|Poems are often divided into verses, also called stanzas.
e|Which of these is a simile?|as cold as ice|very cold indeed|cold and wet|colder|It compares the cold to ice.
e|Which sentence uses alliteration?|Peter picked purple plums.|Ben ate six oranges.|The dog ran home.|Rain fell all day.|The p sound is repeated.
m|Which technique is used most clearly here? // Time is a thief.|metaphor|simile|onomatopoeia|alliteration|Time is said to be a thief, with no like or as.
m|Which technique is used most clearly here? // The waves clawed greedily at the cliffs.|personification|simile|onomatopoeia|rhyme|The waves are described as if they were alive and greedy.
m|Which technique is used most clearly here? // The city was a jungle of glass and steel.|metaphor|simile|personification|onomatopoeia|The city is said to be a jungle.
m|Which technique is used most clearly here? // My rucksack weighs a tonne!|hyperbole|simile|alliteration|personification|Hyperbole is deliberate exaggeration.
m|Which technique is used most clearly here? // What time is it? Who knows? Who even cares?|rhetorical questions|similes|onomatopoeia|metaphors|The speaker does not expect an answer to who cares.
m|Which technique is used most clearly here? // The leaves crunched and crackled underfoot.|onomatopoeia|simile|metaphor|hyperbole|Crunched and crackled sound like the noises they describe.
m|Which technique is used most clearly here? // The fog crept into the town on silent feet.|personification|simile|alliteration|hyperbole|Fog is given feet and the ability to creep.
m|Which technique is used most clearly here? // Her words were daggers.|metaphor|simile|onomatopoeia|alliteration|Her words are said to be daggers because they hurt.
m|Which technique is used most clearly here? // He ran, and ran, and ran.|repetition|simile|metaphor|personification|Repeating ran shows that it went on for a long time.
m|Which technique is used most clearly here? // The moon hung like a lantern above the bay.|simile|metaphor|hyperbole|onomatopoeia|The moon is compared to a lantern using like.
m|Which technique is used most clearly here? // The sun smiled down on the picnic.|personification|simile|alliteration|hyperbole|Smiling is a human action.
m|Which technique is used most clearly here? // She has a heart of stone.|metaphor|simile|onomatopoeia|personification|Her heart is described as stone to show that she is unfeeling.
m|What does the metaphor suggest? // The exam was a mountain to climb.|It was a big challenge.|It was outdoors.|It was very short.|It was enjoyable.|Climbing a mountain takes great effort.
m|What mood does this create? // Shadows crept along the walls and a floorboard creaked.|tense|joyful|peaceful|comic|Shadows, creeping and a creak suggest danger.
m|What mood does this create? // Golden light spilled over the quiet meadow.|peaceful|threatening|angry|panicky|Golden light and a quiet meadow feel calm.
m|What does the simile suggest? // The news hit her like a bucket of cold water.|It was a sudden shock.|It was refreshing.|It was raining.|It made her thirsty.|Cold water is sudden and unpleasant.
m|Why might a writer use short sentences? // He stopped. He listened. Nothing.|to build tension|to add detail|to describe scenery|to explain facts|Short sentences slow the reader down and feel tense.
m|What does the word 'marched' suggest here? // Mrs Bell marched into the room.|She was determined or cross.|She was sleepy.|She was a soldier.|She was lost.|Marched suggests strong, purposeful steps.
m|Which verb makes the giant seem heaviest? // The giant ____ across the bridge.|thundered|tiptoed|drifted|skipped|Thundered suggests great weight and noise.
m|What is a narrator?|the voice that tells the story|the main villain|the person who draws the pictures|the end of a story|The narrator tells the events of the story.
m|Which sentence is written in the first person?|I opened the letter.|She opened the letter.|You opened the letter.|They opened the letter.|First person uses I or we.
m|What does this saying mean? // to be on thin ice|to be in a risky situation|to be ice skating|to be very cold|to be on holiday|It means that you may soon be in trouble.
m|What does this saying mean? // to turn over a new leaf|to make a fresh start|to read quickly|to do gardening|to change your clothes|It means to begin behaving better.
m|What does this saying mean? // to bite off more than you can chew|to take on too much|to eat too fast|to have toothache|to tell a lie|It means to try something too big to manage.
m|What does this saying mean? // to hit the nail on the head|to be exactly right|to build something|to hurt yourself|to give up|It means to describe something perfectly.
m|What does this saying mean? // to burn the midnight oil|to work late into the night|to start a fire|to waste money|to cook supper|People once read by the light of oil lamps.
m|What does this saying mean? // once in a blue moon|very rarely|every night|once a month|very early|A blue moon does not happen often.
m|What does this proverb mean? // Actions speak louder than words.|What you do matters more than what you say.|You should shout.|Never talk to strangers.|Moving about is noisy.|It means that behaviour shows more than promises do.
m|What does this proverb mean? // Don't count your chickens before they hatch.|Don't rely on something before it happens.|Look after your animals.|Practise your counting.|Eggs break easily.|It warns against being too sure too soon.
m|What does this proverb mean? // Many hands make light work.|A job is easier when people share it.|Lamps need many people.|Heavy things are hard to lift.|Hands should be clean.|Sharing work makes it easier.
h|Which technique is used most clearly here? // The silence was deafening.|oxymoron|simile|alliteration|onomatopoeia|An oxymoron puts opposite ideas together.
h|Which technique is used most clearly here? // The slippery snake slid past, hissing softly.|sibilance|simile|hyperbole|metaphor|Sibilance is the repeated s sound, which here matches the snake.
h|Which technique is used most clearly here? // Lovely. Another flat tyre. Just what I needed.|sarcasm (irony)|simile|personification|alliteration|The speaker means the opposite of what is said.
h|Which technique is used most clearly here? // The White House has announced a new law.|metonymy: a place stands for the people in it|simile: one thing is compared to another|onomatopoeia: a word sounds like a noise|alliteration: first sounds repeat|The building does not speak. It stands for the president and staff.
h|Which technique is used most clearly here? // Hope is the thing that sings in the dark.|metaphor|simile|onomatopoeia|hyperbole|Hope is described as being something that sings, with no like or as.
h|Which technique is used most clearly here? // Do we want clean rivers? Do we want safe parks?|rhetorical questions|similes|metaphors|onomatopoeia|The writer expects the reader to agree, not to answer.
h|Which technique is used most clearly here? // We need courage, we need patience and we need hope.|rule of three|simile|onomatopoeia|oxymoron|Three linked points make a message memorable.
h|Which technique is used most clearly here? // The leaves lay like lost letters along the lane.|both simile and alliteration|only a metaphor|only onomatopoeia|both rhyme and hyperbole|Like makes a comparison and the l sound repeats.
h|Which technique is used most clearly here? // The house glared at us through its broken windows.|personification|simile|sibilance|oxymoron|The house is given the human action of glaring.
h|Which technique is used most clearly here? // It was a bitter-sweet farewell.|oxymoron|simile|personification|onomatopoeia|Bitter and sweet are opposites placed together.
h|What does the image suggest? // The boat was a toy in the hands of the storm.|The boat was helpless.|The boat was colourful.|The boat was made by children.|The storm was gentle.|A toy has no control over whoever holds it.
h|What does the image suggest? // His anger simmered all through dinner.|It was held back but growing.|It had disappeared.|It exploded at once.|He was hungry.|Something that simmers is just below boiling.
h|What does the image suggest? // Doubt gnawed at her as she waited.|It bothered her steadily.|It made her laugh.|It made her hungry.|It quickly left her.|Gnawing is slow, repeated biting.
h|What does the word choice suggest? // The mansion loomed over the village.|It seemed large and threatening.|It seemed cosy.|It was under construction.|It was hard to see.|Loomed suggests something big appearing in a menacing way.
h|What is this an example of? // Dark clouds gathered as Tom ignored the warning sign.|foreshadowing|a flashback|dialogue|a rhyme|Foreshadowing hints at trouble to come.
h|What is a flashback?|a scene that goes back to an earlier time|a sudden bright light|a hint about the ending|a conversation between characters|A flashback interrupts the story to show the past.
h|What is pathetic fallacy?|using weather or nature to reflect mood|telling a sad joke|making an argument with a mistake in it|ending a story suddenly|Rain when a character is sad is a common example.
h|Which sentence uses pathetic fallacy?|Rain wept down the windows as she said goodbye.|She said goodbye and closed the door.|It rained for two hours on Tuesday.|He waved as the train left.|The weather mirrors her sadness.
h|How does the character feel? // Nell twisted the ring on her finger and glanced at the clock again.|anxious|bored and sleepy|proud|furious|Fidgeting and checking the time suggest worry.
h|What does this show about Mr Pike? // Mr Pike counted his coins twice and gave the beggar none.|He is mean with money.|He is bad at counting.|He is generous.|He is poor.|His actions show his character without the writer telling us directly.
h|What does 'show, not tell' mean in writing?|revealing feelings through actions and details|adding drawings to the page|explaining everything directly|reading the story aloud|His hands shook shows fear without saying he was afraid.
h|What is the effect of the list? // He forgot his bag, his boots, his lunch and his bus fare.|It stresses how much went wrong.|It slows down time.|It makes him seem organised.|It creates a rhyme.|Piling up items emphasises how forgetful he was.
h|What does this saying mean? // to beat about the bush|to avoid saying something directly|to go gardening|to win easily|to search for something|It means not getting to the point.
h|What does this saying mean? // to have a chip on your shoulder|to feel resentful about something|to carry a heavy load|to be a messy eater|to have a sore arm|It describes someone who often feels badly treated.
h|What does this saying mean? // to be caught red-handed|to be found in the act of doing wrong|to have painted hands|to feel embarrassed|to catch a ball|It means there is no doubt that you did it.
h|What does this saying mean? // to add insult to injury|to make a bad situation worse|to call an ambulance|to do a sum|to apologise twice|It means to upset someone who is already suffering.
h|What does this saying mean? // a wild goose chase|a hopeless search|a country walk|an exciting race|a type of hunting dog|It means a search that is a waste of time.
h|What does this proverb mean? // A stitch in time saves nine.|Fixing a problem early prevents a bigger one.|Sewing takes nine minutes.|Nine is a lucky number.|Always wear a watch.|Mend a small hole now and you will need fewer stitches later.
h|What does this proverb mean? // People in glass houses shouldn't throw stones.|Don't criticise others for faults you have too.|Be careful near windows.|Greenhouses are fragile.|Never throw anything.|It warns against judging others when you are no better.
h|What does this proverb mean? // The pen is mightier than the sword.|Words can have more power than force.|Pens are very sharp.|Soldiers should write letters.|Writing is dangerous.|Ideas and writing can change more than violence can.
e|Which technique is used most clearly here? // The clock went tick-tock all night.|onomatopoeia|simile|personification|metaphor|Tick-tock sounds like the noise that a clock makes.
e|Which technique is used most clearly here? // The lake was as smooth as glass.|simile|metaphor|personification|onomatopoeia|As smooth as makes it a simile.
e|Which technique is used most clearly here? // The flowers nodded to say good morning.|personification|simile|onomatopoeia|hyperbole|Greeting people is something a person does.
m|Which technique is used most clearly here? // The lawyer has a mind like a steel trap.|simile|metaphor|personification|onomatopoeia|Like shows that it is a simile.
m|Which technique is used most clearly here? // I am so hungry I could eat a horse!|hyperbole|simile|onomatopoeia|personification|It is an exaggeration for effect.
h|Which technique is used most clearly here? // She was clearly confused by the open secret.|oxymoron|simile|onomatopoeia|personification|Open and secret are opposites placed together.
h|Which technique is used most clearly here? // The engine coughed, spluttered and gave up.|personification|simile|oxymoron|hyperbole|Giving up is a human decision, given here to an engine.
e|Which technique is used most clearly here? // The scarecrow's sleeves flapped like broken wings.|simile|metaphor|onomatopoeia|hyperbole|The word like compares the sleeves to wings.
e|Which technique is used most clearly here? // Poor Percy Pig plodded past the pond.|alliteration|simile|metaphor|hyperbole|Most of the words begin with p.
e|Which technique is used most clearly here? // Clank! Clang! The milk churns rolled away.|onomatopoeia|simile|metaphor|personification|Clank and clang sound like metal being hit.
e|Which sense does this description appeal to most? // The stable reeked of leather and old oats.|smell|hearing|touch|sight|To reek is to smell strongly.
m|Which technique is used most clearly here? // No hay, no water, no way home.|repetition|simile|onomatopoeia|personification|The word no is repeated to stress how bad things are.
m|Which technique is used most clearly here? // The barn was a warm blanket around the animals.|metaphor|simile|onomatopoeia|hyperbole|It says that the barn was a blanket, without like or as.
m|Which technique is used most clearly here? // The farmhouse windows winked in the sunset.|personification|simile|onomatopoeia|hyperbole|Winking is a human action.
m|Which sense does this description appeal to most? // The hay scratched and prickled my bare legs.|touch|taste|hearing|smell|Scratched and prickled describe how something feels on skin.
m|Which sentence describes the farm most vividly?|Mud sucked at my boots and a rooster screeched.|The farm was nice.|There was a farm and it had lots of different animals.|I went to a farm and it was good.|Strong verbs and details of touch and sound help the reader to imagine it.
m|Which sentence is written in the third person?|She crept into the stable.|I crept into the stable.|We crept into the stable.|You crept into the stable.|Third person uses he, she, it or they.
m|What is most likely to happen next? // The ewe bleated at the broken fence. Farmer Lowe saw her lamb on the wrong side and grabbed his coat.|He will go to fetch the lamb.|He will go to bed.|The lamb will drive home.|The ewe will mend the fence.|Grabbing his coat shows that he is about to go outside.
h|Which technique is used most clearly here? // The frost bit my fingers and pinched my nose.|personification|simile|onomatopoeia|oxymoron|The frost is given the actions of a living thing.
h|What does this description show about the foal? // The foal skipped, spun and kicked at shadows.|It is playful and full of energy.|It is ill and too weak to stand.|It is old and wise.|It is lazy.|The three lively verbs show its character.
h|What does the repetition suggest? // No lights. No voices. No footsteps.|The place feels empty and lonely.|The place is full of noisy people.|The writer is in a good mood.|The place is very small.|Each No takes away another sign of life.
h|What does the verb suggest about Dad? // Dad crumpled into his chair.|He was exhausted.|He was proud.|He was in a hurry.|He was excited.|Paper crumples when it has no strength left, and so does Dad.
h|Which sentence shows, rather than tells, that Ana is lonely?|Ana ate her lunch facing the wall.|Ana was very lonely at her new school.|Ana felt sad and alone.|Ana had a lonely lunch.|Her action lets the reader work out the feeling.
h|Which sentence shows, rather than tells, that Raj is scared?|Raj's hand shook as he reached for the latch.|Raj was very scared of the big, dark old barn.|Raj felt terrified.|Raj was a frightened boy.|A shaking hand is evidence of fear.
h|Which ending links back best to this opening line? // Nobody had remembered to shut the gate.|This time, Meg checked the gate twice.|Then they all went home and had pizza.|The sky was blue.|Meg liked maths best.|Mentioning the gate again makes the story feel complete.
m|Who is telling this story? // I knew that the letter was a mistake the moment I posted it.|a character in the story|a narrator outside the story|the reader|nobody|I shows a first-person narrator, who is part of the story.
h|Which point of view is used here? // Mo hated the plan. Lena, meanwhile, was secretly delighted, and the dog was thinking about sausages.|third person, knowing everybody's thoughts|third person, knowing only Mo's thoughts|first person, told by Mo|second person, speaking to the reader|The narrator can see into every mind. This is called an omniscient narrator.
h|Which point of view is used here? // You push open the door. You smell smoke.|second person|first person|third person, one character|third person, all characters|Second person speaks to the reader as you.
h|Rewrite this in the third person. // I lost my way, but I kept calm.|She lost her way, but she kept calm.|You lost your way, but you kept calm.|We lost our way, but we kept calm.|I lost my way, but she kept calm.|Every I and my must change to she and her.
e|What type of story is this most likely to be from? // The dragon folded its wings and asked politely for more tea.|a fantasy|a history book|a newspaper report|a recipe|Talking dragons belong to an imaginary world.
m|What type of story is this most likely to be from? // Inspector Vale studied the muddy footprint. "Only one guest wears boots like these," she said.|a detective story|a fairy tale|a science fiction story|a sports report|An inspector, a clue and suspects are signs of a mystery.
m|What type of story is this most likely to be from? // The ship's computer counted down as the red planet filled the window.|science fiction|a fairy tale|a historical novel|a detective story|Space travel and talking computers are signs of science fiction.
m|Which sentence builds the most suspense?|The handle turned, although the house was empty.|The house had a blue front door.|We went into the house for tea.|The house was sold last week to a young family.|We want to know who, or what, is turning the handle.
h|What is the effect on the reader? // The torch flickered once, twice, and died.|We feel uneasy about what the darkness hides.|We feel certain that everybody is completely safe.|We feel cheerful about the evening.|We learn how torches are made.|Losing the only light makes the character seem helpless.
h|What does the movement suggest about the horse? // The horse's eyes rolled as it reared and kicked at the gate.|It is terrified.|It is sleepy.|It is proud.|It is curious.|Rolling eyes and wild kicking are signs of panic.
h|What is the effect of this simile? // Her hair was as silver as starlight.|It makes her seem magical and beautiful.|It makes her seem old, tired and grumpy.|It makes her seem ordinary.|It makes her seem dangerous.|Starlight is delicate, bright and far away, so the image feels magical.
m|What does a persuasive writer do?|tries to make the reader agree|tells a made-up story|lists facts without a purpose|explains how to make something|Persuasive writing gives reasons to change what somebody thinks or does.
m|Which sentence is an opinion?|School trips are the best way to learn.|Our whole class visited a castle in May.|The coach held fifty people.|The museum opens at ten.|Best is a judgement. The others can be checked.
m|Which sentence is the most persuasive?|Imagine the pride of building your own rocket!|There is a science club for Year 6 every Tuesday.|Some pupils like science.|The club is in Room 4.|It speaks to the reader and appeals to their feelings.
m|Which persuasive technique is used here? // Nine out of ten pupils enjoyed the trip.|statistics|a rhetorical question|a metaphor|repetition|Numbers used as evidence are called statistics.
m|Which persuasive technique is used here? // You can make a difference today.|speaking directly to the reader|using statistics as evidence|using onomatopoeia|quoting an expert|The word you makes the reader feel involved.
h|Which persuasive technique is used here? // These poor, shivering puppies have nobody but you.|emotive language|statistics|a balanced argument|onomatopoeia|Poor and shivering are chosen to make the reader feel pity.
h|Which persuasive technique is used here? // Dr Khan, a sleep scientist, says that children need more rest.|quoting an expert|exaggeration|a rhetorical question|personification|An expert's opinion makes the argument more convincing.
h|What is a counter-argument?|a point against the writer's view|the last line of a formal letter|a list of numbers|a very angry speech|Strong writers mention the other side and then answer it.
h|Which sentence deals best with the other side of an argument?|Although trips cost money, their value lasts for years.|Trips are great, and I will not listen to anybody else.|Anybody who hates trips is silly.|Trips, trips and more trips!|It accepts one point against trips and then answers it politely.
m|Which opening suits a letter to a headteacher best?|I am writing to share my views on school trips.|Hey, you will never guess what I think about trips!|Once upon a time, there was a trip.|Trips. Love them. Do you?|A formal letter gives its reason politely and clearly.
m|You begin a letter 'Dear Mr Hall'. How should you end it?|Yours sincerely|Yours faithfully|Lots of love|See you later|Use Yours sincerely when you have named the person.
h|You begin a letter 'Dear Sir or Madam'. How should you end it?|Yours faithfully|Yours sincerely|Best mates|Cheers|Use Yours faithfully when you do not know the person's name.
h|Which reason best supports the view that trips help pupils to learn?|Seeing a real castle brings history to life.|The coach has very comfortable reclining seats.|You can buy sweets on the way.|Lessons finish early that day.|Only this reason is about learning.
m|What does this saying mean? // a hard nut to crack|a difficult person or problem|a tasty but unhealthy snack|a noisy visitor|a broken tooth|Some nuts are hard to open, just as some problems are hard to solve.
m|What does this saying mean? // to give up the ghost|to stop working or die|to stop being afraid|to tell a spooky story|to hand over a present|People often say it about old machines.
h|What does this saying mean? // to sweat blood for something|to work extremely hard for it|to be badly injured because of it|to be afraid of it|to run a race for it|It is an exaggeration that shows great effort.
h|What does this saying mean? // to repeat something like a parrot|to say it again and again|to shout it from a tree|to sing it cheerfully|to say it in another language|Parrots copy the same words over and over.
m|Which technique is used most clearly here? // Curious stars peeped through the hole in the roof.|personification|simile|onomatopoeia|hyperbole|Being curious and peeping are things that people do.
m|Which technique is used most clearly here? // Dad's face turned beetroot.|metaphor|simile|onomatopoeia|alliteration|His face is said to be beetroot, without like or as.
h|Which technique is used most clearly here? // The old oak groaned slow and low.|assonance|sibilance|simile|oxymoron|The same long o sound is repeated in old, oak, groaned, slow and low.
m|Which technique is used most clearly here? // The gulls screeched and the engine clattered.|onomatopoeia|metaphor|simile|hyperbole|Screeched and clattered sound like the noises that they describe.
h|Which two techniques are used here? // Fifty pounds! Fifty pounds! Do you think I am made of money?|repetition and a rhetorical question|simile and alliteration|onomatopoeia and a simile|personification and the use of sibilance|Fifty pounds is repeated, and the speaker does not want an answer.
h|What does the animal image suggest about Mr Grey? // Mr Grey circled the class like a shark.|He is waiting to pounce on somebody.|He is an excellent swimmer.|He is worried about being late for lunch.|He is gentle and sleepy.|Sharks circle their prey, so he seems threatening.
h|What does the animal image suggest about the family? // The whole family lived in a rabbit hutch of a flat.|Their home is small and cramped.|Their home is full of rabbits.|Their home is warm and grand.|Their home is in the countryside.|A hutch is a tiny space, so the flat must be tiny too.
h|What does the animal image suggest about Nan? // Nan pecked at her food like a sparrow.|She ate tiny amounts.|She ate very greedily.|She ate in the garden.|She sang while she ate.|Sparrows take quick, tiny bites.
h|What is the effect of this simile? // The crowd surged forward like a flood.|It makes the crowd seem powerful and unstoppable.|It makes the crowd seem small and well behaved.|It tells us that everybody was wearing wet clothes.|It makes the crowd seem calm and peaceful.|A flood sweeps everything along with it.
m|Which opening sentence would best hook a reader?|The tiger was asleep in my bed.|I am going to write about a tiger.|Tigers are a type of big cat.|It was a normal day and nothing happened.|A surprise makes the reader ask questions and want to read on.
`,
  },
  reading: {
    name: 'Reading',
    rows: `
e|How does Biscuit get out of the farm? // @goat|She chews her rope and squeezes under the fence.|She jumps over the gate.|She follows the farm dog through the open gate.|Somebody forgets to tie her up that day.|The first two sentences say she chewed through the rope and squeezed under the fence.
e|What sound is heard as Biscuit trots into the lane? // @goat|a tinkling bell|a barking dog|a creaking gate|a farmer shouting|The passage says 'her bell tinkling'.
m|What does 'marvellous' mean in this passage? // @goat|wonderful|frightening|puzzling|ordinary|Biscuit is enjoying herself at this point, so it means wonderful.
m|What makes Biscuit's mood change? // @goat|A lorry roars past.|It starts to rain.|The farm dog wakes up.|She eats a daisy.|The word 'Then' marks the change, just as the lorry goes by.
m|Which quotation best shows that Biscuit is afraid? // @goat|'Biscuit's knees trembled'|'She nibbled a hedge'|'her bell tinkling'|'splashed through a puddle and sneezed'|Trembling knees are a sign of fear.
h|What does 'like an endless grey ribbon' suggest about the lane? // @goat|It seems to go on for ever.|It is soft and pretty.|It is busy with traffic.|It is a cheerful place for a goat to be.|Endless is the clue: Biscuit cannot see where the lane stops.
h|What does the verb 'tiptoed' suggest about Biscuit? // @goat|She is sly and does not want to be caught.|She has hurt her feet on the hard ground.|She is showing off her bell.|She is afraid of the lane.|She tiptoes past the sleeping dog so that she does not wake him.
e|What can Idris smell in the attic? // @attic|mothballs and old paper|fresh paint|smoke and damp leaves|candle wax|The third sentence tells us what the air smelled of.
e|What does Idris use to light the attic? // @attic|a torch|a candle|a lantern|a match|The passage says 'He swung his torch'.
m|What does 'gloom' mean in this passage? // @attic|darkness|sadness|coldness|silence|Gloom can also mean sadness, but here he needs a torch, so it means darkness.
m|Which technique is 'plink, plink, plink'? // @attic|onomatopoeia|metaphor|simile|hyperbole|Plink sounds like a drip of water.
m|Which technique is used in 'Trunks crouched in the corners'? // @attic|personification|simile|onomatopoeia|alliteration|Crouching is something a living thing does, not a trunk.
h|Why does Idris keep one foot on the ladder? // @attic|He is nervous and wants a quick way out.|He is too short to climb in.|He is holding the ladder still for somebody else.|He is waiting for a friend.|He says it is only junk, but his actions show that he is uneasy.
h|What does 'he told himself firmly' suggest? // @attic|He is trying to calm his own fear.|He is cross with somebody who is downstairs.|He plans to throw the junk away.|He enjoys talking to toys.|He is trying to persuade himself that there is nothing to fear.
e|What scent comes from the dumpling stall? // @market|ginger|orange|fish|coffee|The steam carries 'the scent of ginger'.
e|What do the stallholders stack into pyramids? // @market|oranges|dumplings|crates|fish|The second sentence mentions 'pyramids of oranges'.
m|Which technique is used in 'the square was a river of people'? // @market|metaphor|simile|onomatopoeia|alliteration|It says the square was a river, without using like or as.
m|Which word is closest in meaning to 'bellowed' here? // @market|shouted|whispered|sang|wrote|He has to be heard over the noise, so he shouts loudly.
m|Which quotation best shows that Gran is enjoying the market? // @market|'her eyes sparkling'|'Mina clutched Gran's sleeve'|'the clatter of crates'|'Stallholders yawned'|Sparkling eyes suggest excitement and pleasure.
h|What does the image 'a river of people' suggest? // @market|A moving crowd filled the square.|The square had flooded.|Hardly anybody had come.|Everyone was standing perfectly still.|A river is full and keeps flowing, just like the crowd.
h|Why does Mina most likely clutch Gran's sleeve? // @market|She is worried about getting lost in the crowd.|She wants Gran to buy her a new coat like hers.|She is angry with Gran.|She is trying to wake Gran.|The square is packed, and Gran tells her to stay close.
e|How long has the storm lasted? // @light|three days|one night|two days|ninety-nine days|The first sentence says 'For three days'.
e|What did Mr Abara run out of first? // @light|bread|milk|lamp oil|soap|Bread ran out on Tuesday and milk on Wednesday.
m|What does 'battered' mean in this passage? // @light|hit again and again|covered in flour and egg|gently rocked|lit up brightly|The storm keeps striking the rock. Batter for cooking is a different meaning.
m|Which technique is used in 'Waves hurled themselves at the lighthouse'? // @light|personification|simile|onomatopoeia|hyperbole|The waves act as if they have chosen to attack.
m|Which word best describes Mr Abara? // @light|dedicated|careless|greedy|timid|He keeps the lamp shining even when his food has run out.
h|What do Mr Abara's words 'Ships first, supper second' show? // @light|He puts other people's safety before his own comfort.|He plans to eat his supper on a ship as soon as he can.|He has forgotten how to cook.|He wishes he were a sailor.|The light keeps ships safe, and he will not eat until it is done.
h|What is the effect of comparing the wind to 'a hungry wolf'? // @light|It makes the wind seem fierce and dangerous.|It makes the wind seem playful.|It tells us that wolves live near the lighthouse.|It makes the wind seem gentle.|A hungry wolf is a threat, so the storm seems threatening too.
e|How many buttons are on Zofia's blazer? // @school|five|three|four|nine|She counts the buttons, and the next word is 'Five'.
e|What does Bea have on her nose? // @school|ink|jam|mud|glasses|She is 'a girl with ink on her nose'.
m|What does 'knots' mean in this passage? // @school|small, close groups|tangled ropes|school ties|long queues|The children stand close together in threes and fours.
m|Why does Zofia most likely count her buttons twice? // @school|She is nervous.|One of them has fallen off.|She is doing her homework.|Somebody asked her to.|Repeating a small action is a sign of nerves.
m|Which quotation best suggests that Zofia feels left out? // @school|'Nobody looked her way'|'Are you new?'|'ink on her nose'|'she almost laughed'|The other children take no notice of her.
h|What does 'Zofia's shoulders dropped' show? // @school|She begins to relax.|She is falling asleep.|She is in pain.|She has decided to go home.|Her shoulders were tense. They drop as Bea's friendliness calms her.
h|Why does Bea most likely say that she got lost nine times? // @school|to make Zofia feel better about being new|to boast about her memory|to ask Zofia for directions to class|to complain about the teachers|She is sharing her own mistakes to put Zofia at ease.
e|When have swifts left Britain by? // @swift|August|May|June|December|They 'leave by August'.
e|What do swifts eat? // @swift|flying insects|seeds and berries|small fish|worms|The second sentence says that they feed on flying insects.
m|What does 'on the wing' mean in this passage? // @swift|while flying|under its wing|on a high rooftop|inside the nest|The young swift does not land, so it does these things in flight.
m|According to the passage, why have swift numbers fallen? // @swift|The gaps where they nest have been sealed.|They can no longer find their way to Britain.|They have forgotten how to land.|People have put up nest boxes.|'As a result' links the fall to the sealed gaps.
m|What is the main purpose of the last sentence? // @swift|to suggest how readers can help|to make readers laugh|to describe exactly what swifts look like|to explain why swifts can fly|It offers a simple solution: a nest box.
h|Which technique is used in 'tireless travellers'? // @swift|alliteration|simile|onomatopoeia|hyperbole|Both words begin with the same t sound.
h|Which statement is an opinion, not a fact? // @swift|Swifts are remarkable birds.|Swifts eat flying insects.|Swifts arrive in May.|Swifts nest under roofs.|Remarkable is a judgement. The others can be checked.
e|What colour is Daniel Marsh's vest? // @race|red|blue|green|white|Kofi watches 'the red vest'.
e|What did Kofi do on this hill last year? // @race|He stopped and sat on a wall.|He won the race by a long way.|He lost his glasses.|He overtook Daniel.|The passage says he had stopped here and sat on the wall.
m|What does 'stride' mean in this passage? // @race|a long step|a loud breath|a wet sock|a steep path|His shoe squelches each time he takes a step.
m|Which technique is used in 'bobbed like a buoy on a rough sea'? // @race|simile|metaphor|personification|onomatopoeia|The word like compares the vest to a buoy.
m|Which word best describes Kofi in this race? // @race|determined|relaxed|boastful|careless|He says 'Not today' and pushes on, although it hurts.
h|What is the effect of the short sentence 'One more hill.'? // @race|It sounds like his tired, breathless thoughts.|It shows that the race is over.|It describes the hill in a lot of detail.|It makes the reader laugh.|Short sentences can copy the way somebody thinks when they are out of breath.
h|What does 'Kofi's lungs burned' suggest? // @race|He is running so hard that breathing hurts.|He is standing too close to a large fire.|The weather is very hot.|He has only just started.|Burned is a metaphor for the pain of hard effort.
e|At what time does the doll come to life? // @doll|midnight|noon|dawn|teatime|The clock strikes midnight, and then the doll blinks.
e|What are the doll's arms made of? // @doll|wood|glass|cloth|stone|She stretches 'her wooden arms'.
m|What does 'faded' mean in 'the guard's footsteps faded'? // @doll|grew quieter|lost their colour|became faster|came closer|Sounds fade when they move away. Her tunic is faded in a different way: it has lost its colour.
m|How does the doll feel about the museum's visitors? // @doll|irritated|grateful|frightened|curious|She grumbles about noses pressed against her window.
m|Which quotation best shows that the doll is in a bad mood? // @doll|'she grumbled'|'the Roman doll blinked'|'the silent statues'|'she froze'|To grumble is to complain in a bad-tempered way.
h|What is most likely to happen next? // @doll|The guard will look for the missing doll.|The visitors will come in.|The guard will go away on a long holiday.|The statues will be sold.|He is staring at the empty case, so he has noticed that she has gone.
h|Why does the doll freeze? // @doll|She does not want the guard to see her move.|The museum is very cold in the middle of the night.|Her arms have broken.|She has fallen asleep.|The torchlight means that the guard is near.
e|What is Mrs Finch leaning on? // @valley|her gate|her walking stick|a beech tree|a bridge|The passage says she 'leaned on her gate'.
e|Which birds have already left the valley? // @valley|swallows|robins|owls|finches|The passage says that the swallows had already gone.
m|Which sense does 'breathed in woodsmoke and wet leaves' appeal to most? // @valley|smell|touch|hearing|sight|She breathes in the scents of autumn.
m|What does the verb 'blazed' suggest about the beech trees? // @valley|Their colours were bright and fiery.|They had caught fire.|They had already lost all their leaves.|They were falling over.|Copper and gold leaves look like flames.
m|Which technique is used in 'Autumn had crept into the valley'? // @valley|personification|simile|onomatopoeia|hyperbole|Autumn moves quietly, as a person might.
h|What does 'old friend' suggest about Mrs Finch? // @valley|She knows the valley well and is fond of it.|She is talking to a neighbour.|She has forgotten where she is and feels lost.|She wants to leave the valley.|She greets the valley as she would somebody she loves.
h|Which words best describe the mood of this passage? // @valley|calm and thoughtful|tense and frightening|noisy and exciting|bitter and angry|Soft mist, one bird's song and a smile create a peaceful mood.
e|Why does Mum leave the room? // @cake|to answer the door|to feed the dog|to find a knife|to make a phone call|The first sentence says that she went to answer the door.
e|What is on the outside of the cake? // @cake|chocolate|strawberries|lemon icing|candles|The cake is 'glossy with chocolate'.
m|What does 'edged nearer' mean in this passage? // @cake|moved closer little by little|ran away|cut the edges off|jumped forwards|To edge is to move slowly and carefully.
m|Why does Theo study the ceiling 'with great interest'? // @cake|He is pretending to be innocent.|He has just seen a big spider.|He wants to paint it.|He is looking for the dog.|He is avoiding Mum's eye because he feels guilty.
m|Which technique is used when the cake 'looked back' at Theo? // @cake|personification|simile|onomatopoeia|alliteration|A cake cannot look at anybody. It is given a human action.
h|What does 'the corner became a crater' suggest? // @cake|Theo ate much more than he meant to.|The cake was badly baked.|Mum had dropped the cake on the floor.|The cake came from the moon.|A crater is a huge hole, so a lot of cake has gone.
h|How does Mum work out that Theo ate the cake? // @cake|His face is dirty.|The dog tells her.|He owns up.|She was watching him.|She says that the dog has a clean face and Theo has not.
m|From whose point of view is this story told? // @clock|a narrator who follows Amara's feelings|Amara, telling her own story as 'I'|Pip, telling his own story|the creature on the ceiling|It says 'she' and 'her', so it is third person, and we share only Amara's feelings.
e|Who is Pip? // @clock|Amara's younger brother|Amara's pet dog|a boy who works in the library|the creature on the ceiling|The passage calls him 'her little brother'.
e|What bounces on the floor? // @clock|a button|a book|a coin|a pencil|A button flies off Amara's cardigan and bounces twice.
m|What is the first clue that something strange is happening? // @clock|The clock strikes thirteen.|The radiator hisses with heat.|A button flies off.|Amara closes her book.|Clocks strike twelve at most, so thirteen is impossible.
m|Which quotation best shows that Pip is frightened? // @clock|'gripped her cardigan so hard'|'It bounced twice'|'Amara closed her book'|'the radiator beside her hissed'|Holding on tightly to his sister is a sign of fear.
h|Amara's 'hands turned to ice', although the radiator is hot. How does this affect the reader? // @clock|It helps us to feel how frightened she is.|It makes us think that the heating is broken.|It makes the scene funny and light-hearted.|It shows us that she is calm and relaxed.|The cold comes from fear, not from the room.
h|How does the last sentence build tension? // @clock|It hints that the creature has heard them.|It proves that the creature has gone home.|It explains where the creature came from.|It tells us that the danger is over.|The button makes a noise, and then the tapping stops. We fear what comes next.
h|How is the reader most likely to feel about Amara when she says 'Stay behind me'? // @clock|We admire her for protecting Pip.|We think that she is being selfish.|We are bored by her bossiness.|We suspect that she is the villain.|She is scared herself, but she thinks of her brother first.
e|What does Captain Reyes drop? // @harbour|his sandwich|his fishing net|his telescope|his shoes|The passage says that he 'dropped his sandwich'.
e|What does the simile 'as big as a bus' tell us about the creature's head? // @harbour|It is enormous.|It is bright red.|It is very noisy.|It is full of people.|A bus is a familiar thing, so it helps us to picture the size.
m|What does 'mournful' mean in this passage? // @harbour|full of sadness|full of joy|very high in pitch|very short|The creature is hurt, so it makes a sad sound.
m|What has nobody believed for sixty years? // @harbour|that Captain Reyes had seen a creature|that Captain Reyes could swim|that the harbour was too deep for boats|that Tamsin was a good fisherman|The captain speaks as the creature appears, so it must be what he had told people about.
m|Why does the creature most likely cry out? // @harbour|The net is hurting it.|It is hungry for a sandwich.|It wants to scare the town.|It is singing to the captain.|The net is 'cutting deep' into its neck.
h|What is the effect of 'as still as a held breath'? // @harbour|It suggests that something is about to happen.|It suggests that nobody lives in the town any more.|It shows that the captain is a good swimmer.|It makes the harbour sound noisy and busy.|You hold your breath while you wait, so the reader waits too.
h|What does 'She kicked off her shoes' suggest about Tamsin? // @harbour|She is going to swim out and help.|She wants to go home and sleep.|She is angry with the captain.|She is hiding from the giant creature.|She has just noticed the net, and nobody swims in shoes.
h|How are the reader's feelings about the creature likely to change? // @harbour|from fear to sympathy|from sympathy to hatred|from boredom to anger|from joy to jealousy|A huge head is alarming at first, but then we learn that it is in pain.
e|Where was the narrator cleaning the trombone? // @trombone|in the bath|in the kitchen|in the garden|at the fire station|The third sentence says 'in the bath'.
e|Who is telling this story? // @trombone|a character in the story, using 'I'|the narrator's sister|a firefighter|a narrator outside the story|The words I and my show that it is written in the first person.
m|What does 'merely' mean in this passage? // @trombone|only|happily|loudly|nearly|The narrator claims to have been doing nothing more than cleaning.
m|Which words best describe the tone of this passage? // @trombone|humorous and playful|sad and serious|angry and bitter|frightening and tense|The silly events and the narrator's excuses are meant to amuse us.
m|Which technique is used in 'Or that a wet trombone is so slippery?' // @trombone|a rhetorical question|a simile|onomatopoeia|alliteration|The narrator does not expect an answer.
h|Why is 'as any sensible person would' funny? // @trombone|What the narrator did was not sensible at all.|The narrator is the most sensible person there.|All sensible people own a trombone.|The bath was the wrong colour.|Nobody sensible cleans a trombone in the bath at three in the morning.
h|What impression do we get of the narrator? // @trombone|somebody who makes excuses|somebody who is always honest|somebody who hates music|somebody who is very shy|The narrator blames other things: the sister, the phone and the slippery trombone.
h|What did the firefighter really want? // @trombone|a signature on some paperwork|a famous person's autograph|a trombone lesson|a photograph with Dad|The last sentence says that the autograph 'turned out to be for a form'.
e|What falls past Hari into the dark? // @ice|chips of ice|a boot|a tent pole|the rope|The passage says 'Chips of ice skittered past'.
e|What does Suki tell Hari not to do? // @ice|look down|let go|shout|climb higher|She calls, 'Don't look down.'
m|What does 'skittered' mean in this passage? // @ice|slid quickly and lightly|melted slowly in the sun|stuck fast|exploded loudly|The chips are small and light, and they are falling fast.
m|Which words best describe Suki? // @ice|calm and reliable|nervous and clumsy|cruel and impatient|lazy and careless|Her voice is steady, and she pulls Hari up with care.
m|Whose thoughts and feelings does the reader share? // @ice|Hari's|Suki's|everybody's|nobody's|We are with Hari as he looks, scrapes and waits. We see Suki only from the outside.
h|'He waited to hear them land.' What does this suggest about the drop? // @ice|It is terrifyingly deep.|It is covered in soft snow.|It is safe to jump down.|It is only a few steps.|He never hears the ice land, so the bottom must be a very long way down.
h|What is the effect of the short sentence 'He looked down.'? // @ice|It makes the reader feel sudden dread.|It makes the reader feel relaxed.|It gives a detailed picture of the ice.|It shows that Hari is disobedient at school.|It comes straight after the warning, so we know that he will see the danger.
h|How does 'inch by inch' keep up the suspense? // @ice|Hari's rescue is slow and not yet certain.|Hari's rescue is quick, easy and painless.|It shows that Suki has gone away.|It tells us how tall Hari is.|Slow progress leaves us wondering whether he will be safe.
e|What does Dev want? // @letter|the library to stay open at lunchtime|a new library to be built|more books for Year 6|a longer lunch break for the whole school|The first sentence explains why he is writing.
e|How many children borrowed books at lunchtime last term? // @letter|140|14|104|6|The letter says 'last term 140 children borrowed books at lunchtime'.
m|What is the main purpose of this letter? // @letter|to persuade|to entertain|to apologise|to advertise a book|Dev wants to change somebody's mind, so he gives reasons.
m|Which word introduces Dev's reply to the other side of the argument? // @letter|However|First|Secondly|Surely|However shows a contrast with what some people say.
m|Which of these is a fact that supports Dev's argument? // @letter|140 children borrowed books at lunchtime.|The library is like a garden.|Closing the library would be a terrible shame.|The playground is horrible.|A number can be checked. The others are opinions or comparisons.
h|Why does Dev mention that closing the library would save money? // @letter|so that he can answer the point against him|because he agrees that the library should close|because he wants to buy the library|so that the letter sounds longer|Dealing with the other side's point makes his own case stronger.
h|What does 'like a garden without water' suggest about a school without an open library? // @letter|Its pupils cannot grow and flourish.|Its pupils will be very thirsty.|Its flowers need cutting back.|Its library should be moved outdoors.|Plants need water to grow. Dev suggests that pupils need books in the same way.
h|What is the effect of beginning a sentence with 'Surely'? // @letter|It suggests that any sensible reader would agree.|It shows that Dev is confused by his own idea.|It tells the reader that the letter is a joke.|It proves that the statement is true.|Surely puts gentle pressure on the reader to agree.
e|How long did the local school try having a reading dog? // @pets|a year|a week|a term|a weekend|The passage says 'for a year'.
e|Which problem with school pets does the passage mention? // @pets|Some children have allergies.|Animals chew the furniture.|Dogs bark loudly during lessons.|Rabbits escape too often.|Allergies are listed along with cost and weekend care.
m|What type of writing is this? // @pets|a balanced argument|a ghost story|a set of instructions|a diary entry|It gives points for and against before reaching a conclusion.
m|What does 'permanent' mean in this passage? // @pets|staying all the time|very well behaved|visiting now and then|costing a lot|It is contrasted with a visiting animal, which goes home again.
m|What does the writer decide in the end? // @pets|A visiting animal would be better.|Every class should own a rabbit.|Animals should never enter schools.|Dogs are better than rabbits.|The phrase 'On balance' introduces the writer's decision.
h|What is the job of the sentence 'Others are less convinced.'? // @pets|to introduce the other side of the argument|to finish the argument with a final decision|to describe one of the pets in detail|to make the reader laugh out loud|It moves from the points in favour to the points against.
h|Why does the writer add 'nobody can be sure that the dog was the reason'? // @pets|to avoid claiming more than the evidence shows|to prove that the reading dog was badly trained|to show that attendance did not matter|to blame the school for the results|Two things can happen together without one causing the other.
e|What is pinned to Ivy's coat? // @label|a label|a flower|a medal|a ticket|The first sentence mentions the label.
e|What does the woman have on her sleeves? // @label|flour|mud|paint|snow|She is 'a woman with flour on her sleeves'.
m|What is most likely happening in the village hall? // @label|Children from London are being given homes.|Children are being picked for a football team.|Parents are collecting children from a party.|Children are waiting to buy train tickets.|They arrived by train with labels on, and the grown-ups are choosing whom to take.
m|Which quotation shows most clearly that Ivy will not leave Stanley? // @label|'We come together'|'The train had gone'|'So I see'|'We'll take the girl'|She insists that they stay as a pair.
h|What does 'as if she were a parcel' suggest? // @label|Ivy feels treated like an object.|Ivy is wrapped in brown paper.|Ivy is excited about her presents.|Ivy works for the post office.|Parcels are labelled and sent away without being asked.
h|What does 'Her voice wobbled, but her chin did not' show about Ivy? // @label|She is frightened but determined.|She is about to start laughing.|She is confident and bored.|She is too ill to speak.|The wobble shows fear, and the steady chin shows courage.
h|What does the woman's question about apple pie suggest? // @label|She has decided to take both children.|She is too busy to help either of the children.|She has not listened to Ivy at all.|She wants Ivy to cook the supper.|She laughs, accepts Ivy's words and offers a welcome.
h|How is the reader most likely to respond to Ivy? // @label|by admiring her loyalty|by disliking her rudeness|by laughing at her fear|by envying her new coat|She risks losing a home so that she can stay with Stanley.
e|Where are the cows standing? // @storm|under the oak|by the river|in the barn|beside the washing|The cows 'huddled under the oak'.
e|What is Nana folding? // @storm|the washing|a letter|a map|an umbrella|The passage says 'Nana folded the washing'.
m|What is about to arrive in this passage? // @storm|a thunderstorm|a heatwave|a herd of cows|a visitor|The heat, the dark sky and the first drops of rain are all clues.
m|What does 'huddled' mean in this passage? // @storm|crowded close together|ran around in circles|slept peacefully|ate hungrily|Animals often huddle when they sense bad weather.
m|Which word best describes the atmosphere before the rain falls? // @storm|uneasy|joyful|sleepy|festive|Silent birds, a silent Nana and a banging door make us feel that something is wrong.
h|What is the effect of describing the sky as 'the colour of a bruise'? // @storm|It makes the sky seem dark and threatening.|It makes the sky seem bright and cheerful.|It shows that somebody has been hurt.|It suggests that the evening will be calm.|A bruise is purple and painful, so it hints at violence.
h|What impression of nature does the passage give? // @storm|It is powerful and rather frightening.|It is gentle and always kind.|It is weak and easily controlled by people.|It is colourful and good fun.|The heat presses, the sky cracks and the animals shelter.
h|What does 'the whole sky cracked open' suggest about the storm? // @storm|It begins suddenly and violently.|It fades away little by little.|It is too far away to be heard.|It is only a light shower.|Cracked is a sharp, forceful verb, like the sound of thunder.
e|Who wore the boots before Rafi? // @boots|two of his cousins|his older brother|his mum|a famous footballer|The first sentence says that they 'had belonged to two cousins'.
e|What has Mum put inside the boots? // @boots|newspaper|straw|socks|cardboard|She 'had stuffed them with newspaper'.
m|Which technique is used in 'flapped like a hungry mouth'? // @boots|simile|metaphor|onomatopoeia|hyperbole|The word like compares the loose sole to a mouth.
m|Which detail best shows that the family is short of money? // @boots|Mum gives Rafi her own potato.|Rafi goes to school every day.|Rafi has a letter in his pocket.|Mum speaks to Rafi at supper.|There is not enough food for them both to have a full plate.
h|Why does Mum most likely say 'I ate earlier'? // @boots|so that Rafi will not feel guilty about eating|because she had a large lunch at work|because she has never liked potatoes at all|so that Rafi will wash the plates for her|Her plate is still clean, so she has not eaten. She is protecting his feelings.
h|Why does Rafi fold the letter so small? // @boots|He wants to hide the problem from Mum.|He is making a paper aeroplane for a friend.|He is too tired to read it properly.|He wants to keep his pockets tidy.|He knows that she cannot afford new boots, and he does not want to worry her.
h|How is the reader most likely to feel about Mum? // @boots|We admire her for putting Rafi first.|We dislike her for being so mean.|We laugh at her for being so clumsy.|We envy her for having such an easy life.|She goes hungry so that her son can eat.
e|What does the narrator want to borrow? // @grandpa|a bike|a fish|a jumper|a torch|The narrator asks, 'Can I borrow your bike?'
m|What does the first sentence suggest about talking to Grandpa Joe? // @grandpa|Getting an answer is very difficult.|He only wants to talk about the sea.|He always answers straight away.|He lives beside a rocky beach.|Limpets cling tightly to rocks, so they are very hard to pull off.
m|Which technique is used in 'my face was a tomato'? // @grandpa|metaphor|simile|alliteration|onomatopoeia|It says that the face was a tomato, without like or as.
h|Why does Grandpa Joe say 'Pike?' // @grandpa|He is pretending to mishear, as a joke.|He wants fish for his supper.|He does not own a bike.|He is angry about all of the shouting.|He admits later that he heard the first time.
m|What does 'hooting like an owl' suggest about Grandpa's laugh? // @grandpa|It is loud and hard to stop.|It is quiet and rather polite.|It is cruel and cold.|It happens only at night.|The laugh grows from a chuckle into a hoot.
m|Which words best describe how these two get on? // @grandpa|playful and affectionate|cold and distant|formal and extremely polite|jealous and angry|Grandpa teases, calls the narrator 'sunshine' and lends the bike.
h|Why is the ending funny? // @grandpa|He says to mind the brakes, but there are none.|He gives the narrator a fish instead of a bike.|He decides to ride the bike himself.|He forgets what the narrator asked for.|The advice sounds sensible until the last three words.
e|What does the narrator hold on to? // @train|a pole|a seat|a door|a bag|The narrator 'gripped the pole'.
e|Who has the green lights? // @train|the engineers|the driver|the police|the passengers|The voice explains that it is 'Only the engineers'.
m|Why do the narrator's knuckles ache? // @train|from holding on too tightly|from knocking on the glass|from the cold in the tunnel|from carrying a heavy bag|Gripping hard is a sign of fear.
m|Which technique is used in 'metal moaned'? // @train|personification|simile|hyperbole|oxymoron|Moaning is something a person does when they are in pain.
m|Which technique builds tension in the middle of the passage? // @train|a series of questions|a list of adjectives|a long and detailed description|a funny joke|Three questions in a row show the narrator's growing worry.
h|What is the effect of the three questions? // @train|We share the narrator's rising panic.|We learn exactly what has gone wrong.|We feel certain that everybody is safe.|We begin to find the journey boring.|The narrator has no answers, so neither do we.
h|What does 'my stomach dropped like a stone' suggest? // @train|a sudden rush of fear|a sudden feeling of hunger|a slow feeling of boredom|a wonderful surprise|People often feel fear in the stomach, and a stone falls fast.
h|What does 'The whole carriage breathed out' show? // @train|Everybody was relieved.|Everybody was asleep.|Everybody was angry.|The windows had been opened.|They had all been holding their breath with worry.
e|What flavour is Oscar's jelly? // @hall|raspberry|lemon|orange|lime|Miss Crake says, 'Raspberry'.
e|Where does the jelly land? // @hall|on Miss Crake's shoe|on Oscar's jumper|on the dining table|on another child's tray|It lands 'on her polished shoe'.
h|What does 'like a hawk above a field of mice' suggest? // @hall|Miss Crake is watchful and the children fear her.|Miss Crake is kind and the children love her.|Miss Crake keeps a cage of pet mice in the dining hall.|Miss Crake likes to stand on the tables.|Hawks hunt mice, so she seems powerful and they seem helpless.
m|Why would a child 'shrink into a jumper'? // @hall|to avoid being noticed|to keep warm at lunch|to hide a stolen pudding|to make a friend laugh|The child wants to seem small when Miss Crake looks their way.
m|Which technique is used in 'soft, sorry splat'? // @hall|sibilance|simile|hyperbole|a rhetorical question|The s sound is repeated at the start of each word.
m|What does 'astonishment' mean in this passage? // @hall|great surprise|deep sadness|loud laughter|quiet anger|Nobody expected Miss Crake to wink.
h|What is the first sign that Miss Crake is not angry? // @hall|The corner of her mouth twitches.|Her long neck turns.|The hall freezes.|Her sharp eyes settle on a child.|The twitch suggests that she is trying not to smile.
h|How does our view of Miss Crake change? // @hall|She seems fierce, and then kinder.|She seems kind, and then cruel.|She seems silly, and then very clever.|She seems shy, and then boastful.|The wink shows a sense of humour that nobody had seen before.
e|What does the narrator's brother do when he is frightened? // @tide|He counts.|He sings.|He cries.|He runs.|He counts 'under his breath'.
e|What do they see high above them? // @tide|a torch|a boat|a bird|the moon|The last words are 'somebody's torch'.
m|What is the danger in this passage? // @tide|The tide has cut them off.|A thief is following them.|The cliff is on fire.|A shark is in the bay.|The water has covered the path, and behind them is only cliff.
m|Which technique is used in 'slipped behind us like a thief'? // @tide|simile|metaphor|onomatopoeia|oxymoron|The word like compares the water to a thief.
h|What does comparing the water to a thief suggest? // @tide|It crept up without being noticed.|It carried away their money.|It was loud and easy to hear.|It was running away from them in fear.|Thieves are quiet and sly, and the water has 'stolen the path'.
h|What does 'There was no up' suggest? // @tide|There is no easy way to escape.|The cliff has steps cut into it.|They are standing at the very top.|Nell is making a joke to cheer them up.|The cliff is steep and slimy, so they are trapped.
h|Why does the writer break up the brother's counting with a wave? // @tide|to show that the danger keeps interrupting him|to show that he has always been bad at counting|to teach the reader some numbers|to show that the sea is calm|He tries to stay calm, but the sea will not let him.
h|What does the last sentence give the reader? // @tide|hope that they will be rescued|proof that Nell was wrong|fear that it is getting hotter|a reason to dislike the brother|A light means that somebody is there.
e|What does Mr Pym take without asking? // @pym|the last biscuit|the bucket of water|a ring|a chair leg|He is 'helping himself to the last biscuit'.
e|What has Mr Pym had to sell? // @pym|a yacht|a ring|a house|a car|He says that he has sold 'one of the yachts'.
m|Who is Mr Pym most likely to be? // @pym|Aunt Bea's landlord|Aunt Bea's doctor|Aunt Bea's brother|Aunt Bea's old teacher|He tells her that the rent must go up.
m|Which detail shows that the home is in poor repair? // @pym|There is a bucket under a leak.|Mr Pym wears a lot of rings.|Aunt Bea has some biscuits to share.|Mr Pym shakes hands with her.|The ceiling drips, so the roof must need mending.
m|Which word best describes Mr Pym? // @pym|selfish|generous|shy|thoughtful|He takes the only chair and the last biscuit, and then he asks for more money.
h|What tone does Aunt Bea most likely use for 'You poor thing'? // @pym|sarcastic|loving|frightened|admiring|A man who owns several yachts does not need her pity.
h|What is the effect of 'one of the yachts'? // @pym|It shows that he is not poor at all.|It shows that he is a brave sailor.|It makes us feel very sorry for him.|It tells us that he lives by the sea.|He claims that times are hard, but he still owns other yachts.
h|What does 'smiled with her teeth and nothing else' suggest? // @pym|Aunt Bea is hiding her anger.|Aunt Bea is truly delighted.|Aunt Bea has bad toothache.|Aunt Bea is about to fall asleep.|A real smile reaches the eyes. This one is only for show.
`,
  },
};

/* SHORT PASSAGES for the Reading questions. A question shows one with  // @name  after it. */
const PASSAGES = {
  goat: `Biscuit the goat had chewed through her rope again. She tiptoed past the sleeping farm dog, squeezed under the fence and trotted into the lane, her bell tinkling. At first, everything was marvellous. She nibbled a hedge, splashed through a puddle and sneezed at a daisy. Then a lorry roared by, as loud as thunder, and the hedge no longer tasted sweet. Biscuit's knees trembled. The lane stretched away like an endless grey ribbon, and she could not see her gate anywhere.`,
  attic: `Nobody had opened the attic for years. Idris pushed the hatch, and a shower of dust drifted down like dirty snow. The air smelled of mothballs and old paper. Somewhere in the gloom, water dripped: plink, plink, plink. He swung his torch. Trunks crouched in the corners, and a rocking horse stared at him with one glass eye. "It's only junk," he told himself firmly, but he kept one foot on the ladder.`,
  market: `The market woke before the sun did. Stallholders yawned, stamped their feet and stacked pyramids of oranges. By eight o'clock the square was a river of people. Steam curled from the dumpling stall, carrying the scent of ginger, and a fishmonger bellowed his prices over the clatter of crates. Mina clutched Gran's sleeve. "Stay close," said Gran, her eyes sparkling. "And save room for a dumpling."`,
  light: `For three days the storm had battered Gull Rock. Waves hurled themselves at the lighthouse, and the wind howled down the chimney like a hungry wolf. Inside, Mr Abara polished the great lamp as calmly as ever. He had run out of bread on Tuesday and milk on Wednesday, but the light had not failed once. "Ships first, supper second," he murmured, and he climbed the ninety-nine steps again.`,
  school: `Zofia stood at the school gates and counted the buttons on her blazer. Five. She counted them again. Around her, children shrieked and swapped holiday stories in little knots of three and four. Nobody looked her way. Her lunchbox felt as heavy as a brick. Then a girl with ink on her nose skidded to a halt beside her. "Are you new? Brilliant! I'm Bea. I was new last year, and I got lost nine times." Zofia's shoulders dropped, and she almost laughed.`,
  swift: `Swifts are among the most remarkable birds in Britain. They arrive in May, feed on flying insects and leave by August. A young swift may not land for two or three years after it leaves the nest: it eats, drinks and even sleeps on the wing. Swifts nest in small gaps under roofs, but many old buildings have been repaired and the gaps sealed. As a result, their numbers have fallen sharply. A simple nest box can offer these tireless travellers a home.`,
  race: `Kofi's lungs burned. One more hill. Rain streamed down his glasses, and his left shoe squelched with every stride. Ahead, the red vest of Daniel Marsh bobbed like a buoy on a rough sea. Last year, Kofi had stopped here. He had sat on the wall and watched everyone pass. "Not today," he hissed through his teeth. He fixed his eyes on the red vest, lowered his head and pushed.`,
  doll: `The museum clock struck midnight, and the guard's footsteps faded. Behind the glass, the Roman doll blinked. "At last," she grumbled, stretching her wooden arms until they clicked. "Twelve hours of noses pressed against my window!" She hopped down, smoothed her faded tunic and set off between the silent statues. Suddenly, a beam of torchlight swept across the floor. Quick as a whisker, she froze. The guard frowned, scratched his chin and stared at the empty case.`,
  valley: `Autumn had crept into the valley overnight. Mist lay along the river, soft as a sleeping cat, and the beech trees blazed copper and gold. Old Mrs Finch leaned on her gate and breathed in woodsmoke and wet leaves. A robin sang one thin, silver note. The swallows had already gone, and soon the first frost would come. "Well, old friend," she said to the valley, "here we are again." She turned up her collar and smiled.`,
  cake: `"Nobody touch that cake," said Mum, and she went to answer the door. Theo looked at the cake. The cake, glossy with chocolate, looked back. He edged nearer. Just one crumb, he thought. Nobody would miss a crumb. One crumb became a corner, and the corner became a crater. When Mum returned, Theo was studying the ceiling with great interest. "Theo," she said slowly, "why has the dog got a clean face, when you haven't?"`,
  clock: `When the library clock struck thirteen, Amara closed her book. Clocks did not strike thirteen. Between the shelves, the shadows began to ripple like black water, and something with far too many legs tapped across the ceiling. Her hands turned to ice, though the radiator beside her hissed with heat. "Stay behind me, Pip," she whispered. Her little brother gripped her cardigan so hard that a button flew off. It bounced twice. On the ceiling, the tapping stopped.`,
  harbour: `The harbour was as still as a held breath. Then the water bulged, and a head as big as a bus rose from the waves, draped in weed and shells. Old Captain Reyes dropped his sandwich. "Sixty years," he breathed, "and nobody believed me." The creature blinked its lamp-yellow eyes. One long, mournful note rolled from its throat and rattled every window in the town. Only then did Tamsin notice the fishing net, cutting deep into its enormous neck. She kicked off her shoes.`,
  trombone: `I should explain about the trombone. It was not my idea to play it at three in the morning, whatever my sister tells you. I was merely cleaning it, quietly, in the bath, as any sensible person would. How was I supposed to know that Dad kept his phone on the window sill? Or that a wet trombone is so slippery? Still, the fire brigade were very polite. One of them even asked for my autograph, although that turned out to be for a form.`,
  ice: `The rope creaked. Below Hari, the ice fell away into blue darkness. Above him, the wind screamed over the ridge. "Don't look down," called Suki, her voice as steady as a hand on his shoulder. He looked down. His boots scraped for a hold and found nothing but air. Chips of ice skittered past and dropped into the dark. He waited to hear them land. He was still waiting when Suki began, inch by inch, to pull.`,
  letter: `Dear Mrs Okoro, I am writing to ask you to keep our school library open at lunchtime. First, it is the only quiet place for pupils who find the playground too noisy. Secondly, last term 140 children borrowed books at lunchtime, which shows how popular it is. Some people say that closing it would save money. However, our Year 6 helpers would run it for nothing. Surely a school without an open library is like a garden without water? I hope that you will consider our request. Yours sincerely, Dev`,
  pets: `Should schools keep pets? Supporters argue that a class rabbit teaches responsibility and calms anxious pupils. Others are less convinced. Animals need care at weekends, they can be costly, and some children have allergies. One local school tried having a reading dog for a year. Attendance rose slightly, although nobody can be sure that the dog was the reason. On balance, a visiting animal may be wiser than a permanent one. Pupils would enjoy the benefits, and the animal would still go home to a family.`,
  label: `The label pinned to Ivy's coat said LONDON, as if she were a parcel. The train had gone. In the village hall, grown-ups walked along the line of children, nodding at some and frowning at others. "We'll take the girl," said a woman with flour on her sleeves, "but not the boy." Ivy's fingers tightened around Stanley's. "We come together," she said. Her voice wobbled, but her chin did not. The woman looked at her for a long moment, and then she laughed. "So I see. Do you like apple pie?"`,
  storm: `All afternoon the heat pressed down on Fen Lane like a giant thumb. No birds sang. The cows huddled under the oak with their tails to the west, where the sky had turned the colour of a bruise. Nana folded the washing without a word and looked up at the chimney. Somewhere a door banged, although there was no wind. Then one fat drop of rain burst on the path, and another, and the whole sky cracked open.`,
  boots: `Rafi's boots had belonged to two cousins before him, and both had been hard on their feet. The left sole flapped like a hungry mouth. The right one let in rain. Mum had stuffed them with newspaper, so he walked to school on last week's football scores. At supper she slid her potato on to his plate. "I ate earlier," she said, although her own plate was still clean on the shelf. Rafi looked at the potato, and then at the school letter in his pocket. New football boots needed by Friday, it said. He folded it until it was as small as a stamp.`,
  grandpa: `Getting an answer out of Grandpa Joe was like getting a limpet off a rock. "Can I borrow your bike?" I asked. "Pike?" he said. "Never cared for it. Too bony." "BIKE!" I bellowed, until my face was a tomato. Grandpa's shoulders began to shake. A wheezy chuckle leaked out of him, then another, and soon he was hooting like an owl. "I heard you the first time, sunshine," he said, wiping his eyes. "I just like your face when it goes that colour. Take it. Mind the brakes, though. There aren't any."`,
  train: `The train stopped between stations. The lights flickered and went out. For a moment nobody spoke. Somewhere ahead, metal moaned, long and low. I gripped the pole until my knuckles ached. Was it a signal? Was it a fault? Why had nobody told us anything? A baby began to wail. Then, behind the glass, two small green lights swung towards us out of the dark, and my stomach dropped like a stone. "Evening, all," said a cheerful voice. "Only the engineers, folks." The whole carriage breathed out.`,
  hall: `Miss Crake ruled the dining hall like a hawk above a field of mice. Nothing escaped her: not a dropped pea, not a whispered joke. Her long neck turned, her sharp eyes settled, and some poor child would shrink into a jumper. So when Oscar's jelly slid off his tray, wobbled, and landed on her polished shoe with a soft, sorry splat, the hall froze. Miss Crake looked down. The corner of her mouth twitched. "Raspberry," she said at last. "My favourite." And, to the astonishment of two hundred children, she winked.`,
  tide: `We should have turned back at the second rock. By the time Nell noticed the water, it had slipped behind us like a thief and stolen the path. Foam hissed at our ankles. "Up," said Nell. There was no up, only a wall of black cliff, slimy with weed. My brother began to count under his breath, as he does when he is frightened. One, two, three. A wave smacked the stone and soaked us to the waist. Four, five. And then, high above, as small and bright as a star, somebody's torch.`,
  pym: `Mr Pym's belly arrived in the room a moment before the rest of him. His rings clicked as he shook hands, two on every finger. "Times are hard," he sighed, sinking into the only chair. "Terribly hard. I have had to sell one of the yachts." Aunt Bea looked at the bucket catching drips from the ceiling. "You poor thing," she said. "And yet," said Mr Pym, helping himself to the last biscuit, "I am afraid that the rent must go up." Aunt Bea smiled with her teeth and nothing else.`,
};
