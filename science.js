/* SCIENCE AND NATURE, of medium difficulty, for older children, teenagers and adults. Most of it is about discoveries and events from 2021 to 2026.
   Laid out exactly like questions.js:  level | question | right answer | wrong | wrong | wrong | why
   Recent events were checked in December 2026. Anything that can change is tied to a date in the question, so that it stays true.
   Topic names here must be different from the ones in the other question files. */
const SCIENCE = {
  nspace: {
    name: 'Space missions',
    rows: `
e|In which year did astronauts fly around the Moon on Artemis II?|2026|2022|2023|2025|It launched on 1 April 2026 and splashed down on 10 April.
e|How many astronauts flew on Artemis II?|4|2|3|7|They were Reid Wiseman, Victor Glover, Christina Koch and Jeremy Hansen.
h|Artemis II astronaut Jeremy Hansen comes from which country?|Canada|Australia|The UK|Germany|He was the first person from outside the United States to travel to the Moon.
h|Artemis II beat a record for the furthest humans have been from Earth. Which mission set the old one?|Apollo 13|Apollo 11|Apollo 17|Skylab|Apollo 13 set it by accident in 1970, when an explosion forced it to swing around the Moon and come home.
h|About how far from Earth did the Artemis II crew get?|407,000 km|40,000 km|150,000 km|1.5 million km|That is further than anybody has ever been.
m|In which ocean did the Artemis II capsule splash down?|The Pacific|The Atlantic|The Indian|The Arctic|It came down off the coast of California.
h|Who was the commander of Artemis II?|Reid Wiseman|Jeremy Hansen|Butch Wilmore|Tim Peake|Victor Glover was the pilot.
m|Which toy sheep flew around the Moon on the uncrewed Artemis I mission in 2022?|Shaun the Sheep|Dolly the Sheep|Lamb Chop|Timmy|The European Space Agency gave him his place on board.
m|How did SpaceX catch a returning Starship booster in October 2024?|With giant arms on its launch tower|In a huge net on a ship at sea|With a hook under a helicopter|In a deep pool of water nearby|The arms are nicknamed chopsticks.
e|What is the name of SpaceX's giant rocket, the largest ever flown?|Starship|Saturn V|Soyuz|Ariane 6|It is taller than Big Ben's tower.
m|In August 2023, which country became the first to land a spacecraft near the Moon's south pole?|India|China|Russia|Japan|The mission was called Chandrayaan-3.
h|What was the name of the rover that India landed on the Moon in 2023?|Pragyan|Zhurong|Yutu|Sojourner|The name means wisdom in Sanskrit.
m|Why do space agencies want to explore the Moon's south pole?|There is ice in its craters|It is the warmest place|It has the smoothest ground|It always faces Earth|Some craters there never see sunlight, so ice can last for billions of years.
h|How did Japan's SLIM lander end up after reaching the Moon in January 2024?|Tipped over on its nose|Buried under thick dust|Stuck in orbit for a year|Split into two pieces|It still worked, and it landed very close to its target.
m|Which country brought back the first samples from the far side of the Moon, in June 2024?|China|The United States|India|Russia|The mission was Chang'e 6.
h|What was Odysseus, which reached the Moon in February 2024?|The first successful private Moon lander|The first space station around the Moon|The first Moon buggy driven by a robot|The first telescope on the Moon|It was built by the company Intuitive Machines, and it tipped onto its side.
m|What did NASA's DART spacecraft do on purpose in September 2022?|Crash into an asteroid|Land on a volcano|Fly through the Sun's edge|Follow a comet's tail|It was a test of how we might protect Earth.
h|What is the name of the small asteroid that DART hit?|Dimorphos|Bennu|Ceres|Apophis|It orbits a larger asteroid called Didymos.
m|What changed when DART hit its asteroid?|The asteroid's orbit got shorter|The asteroid blew apart|The asteroid stopped spinning|The asteroid began to glow|Each lap around its bigger partner became about half an hour shorter.
h|Which European spacecraft was launched in 2024 to inspect the asteroid that DART hit?|Hera|Gaia|Rosetta|Philae|It carries two smaller spacecraft with it.
h|A NASA capsule brought pieces of which asteroid back to Earth in September 2023?|Bennu|Vesta|Psyche|Eros|The mission was called OSIRIS-REx, and the capsule landed in the Utah desert.
m|What did scientists report finding in the asteroid Bennu samples in January 2025?|Chemical building blocks of life|Tiny living bacteria in the dust|Pieces of an ancient spaceship|Fossil shells from a dried-up sea|They included amino acids, which join together to make proteins.
e|Which NASA rover landed on Mars in February 2021?|Perseverance|Opportunity|Spirit|Curiosity|It is collecting rock samples that may one day come back to Earth.
e|What was Ingenuity, which flew on Mars from 2021?|A small helicopter|A hot-air balloon|A glider|A rocket|It made the first powered flight on another planet.
m|Ingenuity was built to make five flights on Mars. How many did it make?|72|12|28|150|A damaged blade ended its flying in January 2024.
m|A rock found on Mars in 2024 had markings that might be a sign of ancient microbes. What were they nicknamed?|Leopard spots|Tiger stripes|Snake scales|Zebra lines|Nobody can be sure until the rock is studied in a lab on Earth.
h|In which crater did the Perseverance rover land?|Jezero|Gale|Shackleton|Tycho|It held a lake billions of years ago.
m|Which moon is NASA's Europa Clipper, launched in October 2024, going to study?|A moon of Jupiter|A moon of Saturn|A moon of Mars|Our own Moon|It should arrive in 2030.
m|What do scientists think lies under the ice of Jupiter's moon Europa?|A salty ocean|Solid gold|A sea of lava|Empty caves|It may hold more water than all of Earth's oceans.
h|Which is the largest moon in the Solar System, and the main target of Europe's Juice mission?|Ganymede|Titan|Callisto|Io|It is bigger than the planet Mercury.
m|Which spacecraft flew closer to the Sun than any other, in December 2024?|Parker Solar Probe|Solar and Heliospheric Observatory|Voyager 2|New Horizons|It came within about 6 million kilometres.
h|Which planet did the BepiColombo mission go into orbit around in November 2026?|Mercury|Venus|Neptune|Mars|The journey took eight years.
h|BepiColombo is shared between the European Space Agency and which country?|Japan|China|Brazil|South Africa|Each of them has its own orbiter.
e|Which spacecraft is the furthest from Earth?|Voyager 1|Pioneer 10|Cassini|Juno|It was launched in 1977 and has left the Sun's protective bubble.
m|In November 2026, a radio signal took how long to reach Voyager 1?|One day|One minute|One hour|One month|That makes it one light-day away, about 26 billion kilometres.
m|Which company's Starliner left two astronauts on the space station for nine months from June 2024?|Boeing|SpaceX|Blue Origin|Airbus|They were only meant to stay for about a week.
h|Which two astronauts had their stay in space stretched to nine months in 2024 and 2025?|Butch Wilmore and Suni Williams|Tim Peake and Helen Sharman|Bob Behnken and Doug Hurley|Buzz Aldrin and Jim Lovell|They came home in a SpaceX capsule in March 2025.
h|What is China's own space station called?|Tiangong|Mir|Skylab|Shenzhou|The name means heavenly palace. The first part went up in 2021.
m|Which Star Trek actor went to the edge of space at the age of 90 in October 2021?|William Shatner|Patrick Stewart|George Takei|Leonard Nimoy|He flew on a Blue Origin rocket.
h|What did the Polaris Dawn mission achieve in September 2024?|The first spacewalk by a private crew|The first wedding held in space|The first crewed trip around Venus|The first film made on the Moon|Jared Isaacman, who paid for the flight, later became the head of NASA.
m|British astronaut John McFall was the first person with what to be cleared for a space station mission?|A physical disability|A pilot's licence|A knighthood|A twin brother|He lost a leg in a motorbike accident and won a Paralympic medal in sprinting.
h|NASA's Psyche mission, launched in 2023, is heading for an asteroid that may be rich in what?|Metal|Water|Coal|Salt|It could be part of the core of a planet that never finished forming.
h|NASA's Lucy, launched in 2021, is visiting the Trojan asteroids. Which planet do they share an orbit with?|Jupiter|Saturn|Earth|Uranus|The mission is named after a famous fossil.
h|Which country sent the Hope probe, which reached Mars in February 2021?|The United Arab Emirates|The Republic of Korea|Saudi Arabia|Israel|It was the first mission to another planet from the Arab world.
h|What was the name of China's first Mars rover, which landed in 2021?|Zhurong|Chang'e|Tianhe|Yutu|It is named after a god of fire.
h|Which rocket launched the Nancy Grace Roman Space Telescope in August 2026?|Falcon Heavy|Saturn V|Ariane 5|Soyuz|It lifted off from Kennedy Space Center in Florida.
e|What was the name of the first dog to orbit the Earth, in 1957?|Laika|Belka|Rex|Lassie|She was a stray from the streets of Moscow.
m|Who was the first British person in space?|Helen Sharman|Tim Peake|Rosemary Coogan|Michael Foale|She flew to the Mir space station in 1991.
m|What was the first satellite put into orbit?|Sputnik 1|Explorer 1|Telstar|Hubble|The Soviet Union launched it in 1957.
h|Who was the first woman in space, in 1963?|Valentina Tereshkova|Sally Ride|Mae Jemison|Christina Koch|She orbited the Earth 48 times.
`,
  },
  nuniv: {
    name: 'Stars, planets and telescopes',
    rows: `
e|What kind of light does the James Webb Space Telescope mainly see?|Infrared|Ultraviolet|X-rays|Radio waves|Infrared light passes through dust and shows very distant galaxies.
h|How many gold-coated segments make up the main mirror of the James Webb Space Telescope?|18|6|12|50|Each one is a hexagon, so they fit together like a honeycomb.
h|How far from Earth is the James Webb Space Telescope?|1.5 million km|500 km|36,000 km|50 million km|That is about four times as far away as the Moon.
m|In May 2022, scientists showed the first picture of what at the centre of our galaxy?|A black hole|A second Sun|A wormhole|A giant planet|It is called Sagittarius A*, and it is about four million times as heavy as the Sun.
h|The Vera C. Rubin Observatory released its first images in June 2025. Which country is it in?|Chile|Spain|Australia|South Africa|The mountains there have very dry, clear skies.
m|What is record-breaking about the camera at the Vera C. Rubin Observatory?|It is the largest digital camera ever built|It is the oldest camera still working|It is the first camera sent to another star|It is the lightest camera ever made|It is the size of a small car and has 3,200 megapixels.
h|Astronomer Vera Rubin is famous for finding strong evidence of what?|Dark matter|Life on Mars|Pluto|The Big Bang|She saw that galaxies spin too fast for the matter that we can see.
h|Who was the Roman Space Telescope, launched in 2026, named after?|NASA's first chief astronomer|The first emperor of ancient Rome|The city where it was designed|A Greek goddess of the night|Nancy Grace Roman is known as the Mother of Hubble.
m|How does the view of the Roman Space Telescope compare with Hubble's?|About 100 times wider|About half as wide|Almost exactly the same|About twice as wide|It can survey the sky far faster.
h|What are astronomers using Europe's Euclid telescope, launched in 2023, to study?|Dark matter and dark energy|Storms and lightning on Venus|Old craters on the Moon|Rubbish in orbit around Earth|Together they make up about 95% of the universe.
m|What was special about the comet 3I/ATLAS, spotted in July 2025?|It came from outside our Solar System|It was made almost entirely of iron|It was heading straight for Jupiter|It had been seen by the Romans|It was only the third visitor of its kind ever seen.
h|What was the name of the first known object from another star system, seen in 2017?|'Oumuamua|Borisov|Halley|Apophis|The name is Hawaiian for a messenger from far away.
m|In early 2025, astronomers briefly thought asteroid 2024 YR4 might do what in 2032?|Hit the Earth|Hit the Sun|Break apart|Become a moon|The chance rose to about 3%, and then better measurements ruled it out.
m|Which planet has the most known moons, after 128 more were announced in March 2025?|Saturn|Jupiter|Uranus|Neptune|It now has 274, which is far more than all the other planets together.
h|In August 2025, the James Webb telescope helped to find a new moon around which planet?|Uranus|Mars|Venus|Saturn|It is only about 10 kilometres across.
m|What is an exoplanet?|A planet that orbits another star|A planet that has exploded|A very small planet|A planet with no moons|The first ones were found in the 1990s.
h|In September 2025, NASA's count of confirmed planets around other stars passed which number?|6,000|600|60,000|6 million|Thousands more are waiting to be checked.
h|In April 2025, a Cambridge team reported possible hints of a gas linked to life on which planet?|K2-18b|Proxima b|Kepler-22b|TRAPPIST-1e|Many other scientists were not convinced.
e|In May 2024, people all over the UK saw which rare light show in the sky?|The northern lights|A total eclipse|A meteor storm|A blue Moon|A powerful solar storm pushed the lights much further south than usual.
e|What causes the northern lights?|Particles from the Sun|Moonlight on the ice|Lightning in high clouds|City lights on snow|They make gases high in the atmosphere glow.
m|Which European country was in the path of the total solar eclipse on 12 August 2026?|Spain|Italy|Poland|The UK|Iceland and Greenland were in it too. The UK saw a deep partial eclipse.
m|What happens in a total solar eclipse?|The Moon blocks the Sun|The Earth blocks the Moon|The Sun blocks Venus|Clouds hide the Sun|The Moon's shadow falls on part of the Earth.
h|When will a total solar eclipse next be seen from the mainland of the UK?|2090|2027|2045|2061|The last one was in Cornwall in August 1999.
h|The most massive collision of its kind, announced in July 2025, was between two what?|Black holes|Comets|Moons|Gas clouds|It made a new one about 225 times as heavy as the Sun, and was found through gravitational waves.
h|What are gravitational waves?|Ripples in space and time|Sounds from the Sun|Waves on the sea|A type of radio signal|Einstein predicted them, and they were first detected in 2015.
m|The European spacecraft Gaia was switched off in 2025. What did it spend its time doing?|Mapping stars in the Milky Way|Filming storms on the Earth|Looking for water under Mars|Hunting for comets near Neptune|It measured nearly two billion stars.
h|Results from the DESI survey in 2024 and 2025 hinted that what may be changing over time?|Dark energy|The speed of light|The age of the Moon|The Sun's colour|If that is right, our picture of the universe will have to change.
h|The bright galaxy MoM-z14 is seen as it was how long after the Big Bang?|280 million years|28 seconds|5 billion years|13 billion years|That was astonishingly early for such a bright galaxy.
h|What did a study in 2025 say about the Milky Way and the Andromeda galaxy?|They may never collide|They have already merged|They are the same age|They are shrinking|It put the chance of a crash in the next 10 billion years at about 50-50.
m|About how old is the universe?|13.8 billion years|4.5 billion years|1 billion years|100 billion years|The Earth is about 4.5 billion years old.
m|Which is the hottest planet in the Solar System?|Venus|Mercury|Mars|Jupiter|Its thick atmosphere traps heat, so it is hotter than Mercury.
h|On which planet is a day longer than a year?|Venus|Mars|Saturn|Neptune|It turns very slowly, and backwards.
e|On which planet is the Great Red Spot?|Jupiter|Mars|Saturn|Venus|It is a storm wider than the Earth.
m|How long does sunlight take to reach the Earth?|About 8 minutes|About 1 second|About 1 day|About 1 year|The Sun is about 150 million kilometres away.
h|Which star is the nearest to the Sun?|Proxima Centauri|Sirius|Betelgeuse|The Pole Star|It is about 4.2 light years away.
e|What is the name of our galaxy?|The Milky Way|Andromeda|The Whirlpool|Orion|It contains at least 100 billion stars.
m|Olympus Mons is the tallest volcano in the Solar System. Where is it?|Mars|Earth|Venus|The Moon|It is about two and a half times as tall as Mount Everest.
m|Which planet spins on its side?|Uranus|Saturn|Earth|Mercury|A huge collision long ago may have knocked it over.
m|What do stars like the Sun turn hydrogen into?|Helium|Oxygen|Carbon dioxide|Iron|This is nuclear fusion, and it is what makes stars shine.
m|Titan is a moon of which planet?|Saturn|Jupiter|Mars|Neptune|It has lakes of liquid methane.
m|How often does the Sun reach the busiest part of its cycle?|About every 11 years|Every year|About every 50 years|Every month|A peak around 2024 and 2025 brought many displays of the northern lights.
h|In which year was Pluto changed from a planet to a dwarf planet?|2006|1986|1999|2016|Astronomers had found other worlds of a similar size nearby.
h|What did scientists use as a giant detector to find a hum of slow gravitational waves in 2023?|Spinning stars called pulsars|The icy rings around Saturn|Sound waves in the oceans|A network of old satellites|Pulsars flash so regularly that they work like clocks.
e|What is a light year a measure of?|Distance|Time|Brightness|Speed|It is how far light travels in one year.
m|The Artemis II crew saw something rare as they passed behind the Moon in April 2026. What was it?|A solar eclipse|A new planet|A comet hitting the Moon|A second Moon|The Moon blocked out the Sun and left a glowing ring.
m|In 2022, the James Webb telescope took a famous picture of towers of gas and dust. What are they called?|The Pillars of Creation|The Towers of Titan|The Gates of Heaven|The Fingers of Orion|They are in the Eagle Nebula, and new stars are forming inside them.
h|A space rock called 2025 MN45 set a record. How long does it take to spin round once?|Less than 2 minutes|About 2 hours|About 2 days|About 2 weeks|The Rubin Observatory found it. It must be made of solid rock, or it would fly apart.
m|What did ESA publish in December 2026, using half of its data from the Gaia spacecraft?|A huge new star map|A weather forecast|A recipe book|A list of new moons|Gaia watched the sky for about 11 years.
`,
  },
  nanim: {
    name: 'Amazing animals',
    rows: `
m|Veronika, an Austrian cow, amazed scientists in January 2026. What did she do?|Used a stick to scratch herself|Learned to count up to twenty|Opened a gate to free the herd|Painted a picture with her tongue|It was the first time a cow had been shown to use a tool in different ways.
m|A study in 2024 suggested that wild elephants in Kenya do what?|Call each other by name|Paint with mud|Count to ten|Hold funerals for lions|They seem to make a particular rumble for each elephant.
m|In 2024, scientists described how a wild orangutan called Rakus did what?|Treated a wound with a healing plant|Built a bridge across a wide river|Made fire by rubbing sticks together|Raised a kitten as if it were his own|He chewed the leaves and pressed them onto a cut on his face.
m|Off the coasts of Spain and Portugal, which animals have been ramming boats since 2020?|Orcas|Great white sharks|Seals|Swordfish|Many scientists think that it is a kind of game.
h|In 2025, orcas near Washington State were filmed doing what with pieces of kelp?|Rubbing each other's skin|Building nests for their young|Tying up fish to eat later|Hiding from passing boats|It was the first time that whales had been seen making a tool for grooming.
m|What did scientists in London see bumblebees do in an experiment in 2022?|Roll little balls for fun|Fly backwards in a line|Sleep in pairs on leaves|Copy human faces|They got no reward for it, so it looked like play.
h|In 2023, scientists reported the first known virgin birth in which animal?|A crocodile|A dolphin|A gorilla|A horse|She had lived alone for 16 years in a zoo in Costa Rica.
m|Jonathan, the world's oldest known land animal, is what?|A giant tortoise|An Asian elephant|A grey parrot|A Shetland pony|He was born in about 1832, and his genome was published in 2026.
h|On which island does Jonathan the tortoise live?|St Helena|Madagascar|Jersey|Fiji|It is a British territory in the South Atlantic.
m|Which animal was filmed alive in its natural home for the first time in March 2025, a century after it was named?|The colossal squid|The blue whale|The giant panda|The coelacanth|The one on film was a baby, only about 30 cm long.
h|A fish was filmed more than 8,300 metres down in 2022, the deepest ever at the time. What kind was it?|A snailfish|A clownfish|A tuna|A pike|It was swimming in a trench near Japan.
m|Trillions of which insects came out of the ground in the United States in spring 2024?|Cicadas|Locusts|Ladybirds|Wasps|Two groups, one with a 13-year cycle and one with a 17-year cycle, came out together for the first time since 1803.
h|In 2022, a young bar-tailed godwit flew from Alaska to Tasmania without stopping. About how long was the trip?|13,500 km|1,350 km|5,000 km|40,000 km|It took 11 days with no food, water or rest.
h|Which bird was voted New Zealand's Bird of the Century in 2023, after a campaign by comedian John Oliver?|The puteketeke|The kiwi|The kea|The kakapo|It is a crested grebe with a strange courtship dance.
e|Moo Deng, who became famous online in 2024, is what kind of animal?|A pygmy hippo|A red panda|A koala|A baby elephant|She lives in a zoo in Thailand, and her name means bouncy pork.
m|Pesto, a very large fluffy star of 2024, was what kind of animal?|A king penguin chick|A polar bear cub|An owl|A seal pup|He weighed more than both of his parents together at an aquarium in Melbourne.
m|Flaco became famous after escaping from a zoo in New York in 2023. What was he?|An owl|A monkey|A peacock|A wolf|He lived free in the city for about a year.
e|Which extinct animal did a company say it had brought back in 2025, using edited grey wolf DNA?|The dire wolf|The mammoth|The dodo|The sabre-toothed cat|Many scientists say that the pups are really grey wolves with some edited genes.
m|In March 2025, scientists showed off mice with long, thick coats. Which animal inspired them?|The woolly mammoth|The musk ox|The polar bear|The yak|They changed several mouse genes at once.
m|Wisdom, the oldest known wild bird, laid an egg in 2024 at the age of about 74. What is she?|An albatross|A flamingo|A parrot|A swan|She nests on Midway Atoll in the Pacific.
h|A new species of small wild cat was named in 2026. In which country was it found?|Bolivia|Egypt|Norway|Japan|It is called Leopardus tilcayo, and lives in the cloud forest.
h|A new monkey called the Likweli was named in 2026. In which country does it live?|The Democratic Republic of the Congo|The United Republic of Tanzania|Papua New Guinea|Madagascar|It is a kind of colobus monkey.
m|In 2024, scientists found that some ants do what to help injured nest mates?|Bite off a damaged leg|Carry them to water|Feed them honey|Bury them|Ants whose wounds were treated in this way were much more likely to survive.
m|Researchers said in 2024 that sperm whales may have something like an alphabet. What is it made of?|Clicks|Bubbles|Tail slaps|Colours|They change the rhythm and tempo of the clicks.
m|Which animal turned up in record numbers off Devon and Cornwall in 2025?|Octopus|Walrus|Penguin|Turtle|Warmer water helped them to thrive, and they ate a lot of crabs and lobsters.
m|Which insect, found for the first time in the wild in Iceland in October 2025, had been missing from that country?|The mosquito|The wasp|The bee|The moth|Antarctica is now the only place in the world without any.
h|Which sea creature was given a glowing gene from another animal in 2026, a first for its group?|A dwarf cuttlefish|A blue octopus|A giant squid|A striped nautilus|Scientists hope to watch its brain cells light up as they work.
m|Why are beekeepers in the UK worried about the Asian hornet?|It eats honeybees|It steals wax|It damages flowers|It blocks hives|People are asked to report every sighting.
h|What did a complete map finished in 2024 show for the first time in an adult fruit fly?|Every connection in its brain|Every hair on its body|Every place it had flown|Every egg it had laid|There are about 140,000 brain cells and more than 50 million connections.
h|Two species of which giant snake were told apart by their DNA in 2024?|The green anaconda|The king cobra|The black mamba|The adder|They look the same, but their DNA differs by over 5%.
e|Which is the fastest bird when it dives?|The peregrine falcon|The golden eagle|The swan|The magpie|It can reach over 300 km/h.
m|A snake from New Guinea was named in 2026 after which rock guitarist, who loves reptiles?|Slash|Brian May|Jimi Hendrix|Eric Clapton|Its scientific name is Lielaphis slashi.
e|What is the only mammal that can truly fly?|The bat|The flying squirrel|The lemur|The sugar glider|The others glide.
m|Why are flamingos pink?|Because of the food they eat|To hide from hungry lions|Because they are sunburnt|To keep warm in cold water|Colour from algae and shrimps ends up in their feathers.
m|What shape is wombat poo?|Cubes|Spirals|Stars|Rings|The shape stops it from rolling away, so it marks their territory well.
m|In seahorses, which parent carries the babies?|The father|The mother|Both take turns|Neither|He has a pouch on his front.
m|Which bird can fly backwards?|The hummingbird|The swallow|The gull|The owl|Its wings beat dozens of times a second.
m|How do honeybees tell each other where to find flowers?|They do a waggle dance|They leave a trail of honey|They buzz in code|They flash their wings|The angle of the dance shows the direction.
m|Which animal can regrow lost legs and even parts of its heart?|The axolotl|The hamster|The crow|The hedgehog|It is a salamander from lakes near Mexico City.
m|Which tiny animal can survive in the vacuum of space?|The tardigrade|The flea|The ant|The shrimp|It is also called a water bear.
m|How do bats find their way in the dark?|They listen for echoes|They follow the stars|They smell the ground|They glow|It is called echolocation.
h|Which bird makes the longest migration every year?|The Arctic tern|The robin|The swallow|The cuckoo|It flies from the Arctic to the Antarctic and back.
m|About how long is an elephant pregnant?|22 months|6 months|9 months|40 months|It is the longest pregnancy of any land mammal.
m|What is unusual about the platypus?|It is a mammal that lays eggs|It is a bird that cannot fly|It is a fish that breathes air|It is a reptile with fur|Echidnas are the only other mammals that do this.
h|Why is octopus blood blue?|It contains copper|It is very cold|It contains salt|It has no oxygen|Our blood is red because it uses iron instead.
h|What is a group of flamingos called?|A flamboyance|A murder|A parliament|A pride|They often gather in thousands.
e|How many legs does a spider have?|8|6|10|12|Insects have six.
h|Which shark can live for hundreds of years?|The Greenland shark|The hammerhead|The basking shark|The tiger shark|It grows very slowly in icy water.
h|Which mantis shrimp skill has inspired engineers?|A very fast punch|A loud song|A sticky tongue|A bright light|It strikes so quickly that the water around it boils for an instant.
m|Hvaldimir, who died off Norway in 2024, was a famous animal. What was he?|A tame whale that wore a harness|A parrot that could sing opera|A dog that crossed the Atlantic|A bear that joined an army|People wondered if the friendly beluga had been trained in Russia as a spy.
`,
  },
  nwild: {
    name: 'Wildlife and conservation',
    rows: `
e|Which large animals were released into woods in Kent in 2022, the first wild ones in Britain for thousands of years?|Bison|Bears|Elk|Wolves|They knock over trees and make clearings, which helps other wildlife.
m|Why are beavers often called ecosystem engineers?|Their dams create new wetlands|They dig coal|They plant trees|They build nests for birds|The ponds help fish, insects and birds, and can slow down floods.
h|In which county did England's first officially approved release of beavers into the wild take place, in March 2025?|Dorset|Essex|Norfolk|Durham|The National Trust released them at Studland.
m|Which huge birds of prey have been released on the Isle of Wight since 2019?|White-tailed eagles|Andean condors|Griffon vultures|Great snowy owls|They had been missing from southern England for about 240 years.
m|In 2026, the government set aside £1 million to explore bringing back which bird to England?|The golden eagle|The great auk|The bald eagle|The puffin|England's last one died in the Lake District in 2016.
h|At which castle did the first wild chough for over 200 years hatch in Kent, in 2024?|Dover|Leeds|Hever|Windsor|The chough is a member of the crow family with a red bill and red legs.
m|Which rare animals were released in the Cairngorms from 2023 to save them from dying out in Britain?|Wildcats|Pine martens|Lynx|Otters|They are sometimes called Highland tigers.
m|Which animals were found after being released illegally in the Scottish Highlands in January 2025?|Lynx|Wolves|Beavers|Raccoons|Four were caught within days, and one of them later died.
m|Which sea animal was moved from Endangered to Least Concern on the Red List in 2025?|The green turtle|The vaquita|The blue whale|The great white shark|Decades of protecting nests and beaches have paid off.
h|Which wild cat recovered enough by 2024 to move from Endangered to Vulnerable?|The Iberian lynx|The tiger|The lion|The snow leopard|There were fewer than 100 adults in about 2002, and over 2,000 cats twenty years later.
m|How many northern white rhinos were left in the world in 2025?|2|12|50|200|Najin and her daughter Fatu live under guard in Kenya.
h|What did scientists achieve with rhinos for the first time, as announced in January 2024?|A pregnancy using IVF|A clone of a dead rhino|A calf born with no horn|A birth of healthy triplets|They hope that it can save the northern white rhino.
h|The vaquita is the world's rarest sea mammal, with about 10 left. What kind of animal is it?|A porpoise|A seal|A manatee|An otter|It lives only in the Gulf of California in Mexico.
m|Which big cats were flown from Namibia to India in 2022?|Cheetahs|Leopards|Lions|Jaguars|They had died out in India about 70 years before.
m|In 2022, which Australian animal was listed as endangered in much of eastern Australia?|The koala|The red kangaroo|The emu|The dingo|Fire, disease and loss of trees have cut its numbers.
m|What is the 30 by 30 target, agreed by countries in 2022?|Protect 30% of land and sea by 2030|Plant 30 trees for every person by 2030|Save 30 rare species in 30 years|Cut the use of cars by 30% in 30 days|It was agreed at a meeting in Montreal, Canada.
h|What does the High Seas Treaty, which came into force in January 2026, protect?|Oceans outside any country's waters|Rivers that flow through big cities|Beaches that are used by tourists|Harbours that are more than a century old|These waters cover nearly half of the planet.
e|What is happening to coral when it bleaches?|It is stressed by warm water|It is growing faster than usual|It is being cleaned by fish|It is getting ready to lay eggs|It loses the tiny algae that feed it and give it colour.
h|About how much of the world's coral reef area was hit by the mass bleaching that began in 2023?|84%|8%|25%|50%|It was the worst bleaching event ever recorded.
m|What did divers find near the Solomon Islands in 2024?|The world's largest single coral|The world's oldest sunken city|The world's biggest pearl|The world's deepest cave|It is longer than a blue whale and can be seen from space.
m|What has the National Trust grown from the Sycamore Gap tree since it was cut down in 2023?|New saplings|A hedge|Mushrooms|Apples|Young trees have gone to places all over the UK.
m|Which fungus disease is killing millions of trees in the UK?|Ash dieback|Oak rot|Pine fever|Dutch rust|It may kill up to 80% of ash trees.
m|Why did the UK stop boats fishing for sandeels in the English North Sea in 2024?|To feed seabirds such as puffins|To save fuel on fishing boats|To stop nets catching submarines|To protect divers from the nets|Puffins and kittiwakes feed their chicks on them.
m|Which disease killed tens of thousands of seabirds around the UK in 2022?|Bird flu|Malaria|Measles|Rabies|Gannets and great skuas were hit very hard.
m|Which bird has topped the RSPB's Big Garden Birdwatch for more than 20 years?|House sparrow|Wood pigeon|Robin|Blackbird|Even so, its numbers have fallen a lot since the 1970s.
m|The State of Nature report in 2023 said that how many species in Great Britain are at risk of being lost?|1 in 6|1 in 2|1 in 50|1 in 100|Changes in farming and the climate are two of the main causes.
m|Butterfly Conservation declared an emergency in 2024. Why?|Its count was the lowest it had been|A new pest had arrived from France|Too many butterflies were being kept as pets|A rare moth had taken over gardens|A wet spring and summer added to years of decline.
m|Which big white birds nested in Sussex in 2020, for the first time in Britain in centuries?|Storks|Cranes|Swans|Pelicans|They bred on the rewilded Knepp estate.
m|What does rewilding mean?|Letting nature take care of itself again|Moving zoo animals into city parks|Teaching pets how to hunt their food|Building more playgrounds in the woods|It often starts by bringing back missing animals.
m|Which animal's return to Yellowstone Park in 1995 changed the whole landscape?|The wolf|The moose|The skunk|The horse|Deer and elk moved more, so trees and rivers could recover.
e|On 8 May 2026, which naturalist and broadcaster turned 100?|Sir David Attenborough|Professor Alice Roberts|Chris Packham|Steve Backshall|More than 50 species have been named after him.
m|Which creature was named after Sir David Attenborough for his 100th birthday?|A tiny wasp from Chile|A giant spider from Peru|A small whale from Japan|A green parrot from Fiji|Its name is Attenboroughnculus tau.
m|What did Sir David Attenborough's film Ocean, released in 2025, show for the first time in close-up?|Bottom trawling|A whale giving birth|A sunken plane|An underwater volcano|Heavy nets are dragged across the sea floor and scrape up nearly everything.
m|Which famous series did the BBC announce a third part of in 2026?|Blue Planet|Life on Earth|Dynasties|Walking with Dinosaurs|Sir David Attenborough was announced as the narrator.
m|Attenborough's long-beaked echidna was filmed for the first time in 2023. Which country does it live in?|Indonesia|Brazil|Kenya|Iceland|It had not been recorded by scientists for more than 60 years.
h|De Winton's golden mole was found again in South Africa in 2023. What helped the searchers?|DNA left in the sand|Satellite photos|A drone|Old maps|A sniffer dog called Jessie helped too.
m|Which animals did Dr Jane Goodall, who died in October 2025, spend her life studying?|Chimpanzees|Gorillas|Elephants|Dolphins|She discovered that they make and use tools.
h|In which year did the last known Tasmanian tiger die?|1936|1836|1966|1996|It died in a zoo in Hobart, Australia.
h|Which bird was officially declared extinct in October 2025?|Slender-billed curlew|White-tailed eagle|Kakapo|Great crested grebe|It was last seen for certain in Morocco in 1995.
m|What is the Red List?|A list of how threatened species are|A list of plants that are poisonous|A list of volcanoes that may erupt|A list of chemicals that are banned|It is kept by the IUCN and covers more than 170,000 species.
h|Which island off Wales is a stronghold of the red squirrel?|Anglesey|Skomer|Caldey|Bardsey|Grey squirrels, which carry squirrel pox, were removed from it.
m|Which woodland animals were released on Dartmoor in 2024 after about 150 years away?|Pine martens|Badgers|Wild boar|Red deer|They are in the same family as otters and weasels.
h|Since 2024, new building projects in England must usually leave nature better off by at least how much?|10%|1%|50%|100%|This is called biodiversity net gain.
m|Which animal is Ratty from The Wind in the Willows?|A water vole|A brown rat|A mink|A shrew|Water voles have vanished from most of the places where they used to live.
h|What is a keystone species?|One that many others depend on|One that lives only on rocks|One that is larger than all others|One that people keep as pets|Take it away, and the whole ecosystem can change.
m|How many tigers did India count in its 2022 survey?|About 3,700|About 370|About 37,000|About 100|That is roughly three quarters of the world's wild tigers.
h|Which antelope went from Critically Endangered to Near Threatened in 2023?|The saiga|The impala|The kudu|The gazelle|It has a very odd, bulging nose. Most of them live in Kazakhstan.
m|In 2021, China said that which animal was no longer endangered in the wild?|The giant panda|The Siberian tiger|The golden monkey|The river dolphin|There are now more than 1,800 in the wild.
m|What do leaky dams, made of logs across a stream, help to do?|Reduce flooding|Make electricity|Catch fish|Clean boats|They slow the water down, just as beaver dams do.
`,
  },
  ndino: {
    name: 'Dinosaurs, fossils and early humans',
    rows: `
m|What was the new species Spinosaurus mirabilis, named in February 2026, famous for?|A tall curved crest on its head|Two long tails with spikes|Wings that were ten metres wide|A hard shell like a tortoise's|It was found in the Sahara Desert in Niger.
m|In 2025, scientists showed that small fossils once thought to be young T. rexes were really what?|A smaller species, Nanotyrannus|Baby Triceratops with no horns|Giant birds called Titanis|Fakes made out of plaster|One of them was fully grown at about 20 years old.
m|A study in 2023 suggested that T. rex had what?|Lips covering its teeth|A trunk like an elephant's|Bright blue feathers|Hooves on its back feet|Its teeth were probably hidden when its mouth was closed.
h|What did scientists test in 2026 to work out that T. rex was warm-blooded?|Its teeth|Its footprints|Its eggs|Its feathers|Chemical bonds in them showed a body temperature of about 36°C.
m|In which county was a huge trackway of about 200 dinosaur footprints announced in January 2025?|Oxfordshire|Kent|Cornwall|Cumbria|A worker noticed bumps while digging clay in a quarry.
m|Which sea monster's huge skull was dug out of a cliff in Dorset and shown on television in January 2024?|A pliosaur|A megalodon|A mosasaur|A giant squid|Sir David Attenborough presented the programme.
m|What was found at Rutland Water nature reserve in 2021?|A giant ichthyosaur|A buried Viking ship|A woolly mammoth|A Roman bath house|At about 10 metres long, it was nicknamed the Rutland Sea Dragon.
m|How old was Ruby Reynolds when she found part of a giant ichthyosaur on a beach in Somerset in 2020?|11|5|25|60|She helped to name the species, Ichthyotitan severnensis, in 2024.
m|Which fossil hunter got a statue in Lyme Regis in 2022, after a campaign started by a schoolgirl?|Mary Anning|Marie Curie|Ada Lovelace|Beatrix Potter|She found the first complete plesiosaur in 1823.
m|A dinosaur skeleton called Apex sold for $44.6 million in July 2024. What was it?|A Stegosaurus|A Diplodocus|A T. rex|A Velociraptor|It was a record price for a fossil.
h|The dinosaur Nagatitan was named in 2026. Which country did it come from?|Thailand|Canada|Ireland|Egypt|It weighed about 27 tonnes.
h|Where were the fossils of Paludohadros, a British dinosaur named in 2026, dug up?|A brickworks in Surrey|A beach in South Wales|A loch in the Highlands|A royal park in London|It was a plant-eater that lived in the Cretaceous period.
m|Which English island is famous for new dinosaurs, including Invictibellatrix, named in 2026?|The Isle of Wight|The Isle of Man|Lundy|Holy Island|Its cliffs crumble quickly and keep showing new bones.
m|Where did the asteroid that ended the age of the dinosaurs hit?|Mexico|Russia|Australia|Antarctica|The Chicxulub crater is about 180 kilometres wide.
h|A study in 2022 worked out the season when that asteroid hit. Which one?|Spring|Summer|Autumn|Winter|Fossil fish that died that day had bones showing spring growth.
e|Which animals alive today are the descendants of dinosaurs?|Birds|Crocodiles|Snakes|Turtles|Crocodiles are relatives, but only birds come from dinosaurs.
m|Baby Yingliang, revealed in December 2021, is a beautifully preserved what?|Dinosaur curled up in its egg|Mammoth calf frozen in ice|Penguin chick on a nest|Early human wrapped in fur|It was tucked in just as a bird is before it hatches.
h|In 2025, scientists described the first known stomach contents of a sauropod. What had it eaten?|Plants, hardly chewed|Fish|Smaller dinosaurs|Insects|Microbes in its gut did most of the work.
h|What was special about the skin of Haolong, a plant-eating dinosaur named in 2026?|It had hollow spikes|It was see-through|It glowed|It had stripes of gold|It was found in China.
h|A titanosaur bone was picked up in Antarctica in 1985. When did scientists work out what it was?|2026|1990|2001|2010|It is the first dinosaur bone ever collected there.
h|Perucetus, described in 2023, may have been one of the heaviest animals ever. What was it?|A whale|A dinosaur|A shark|A turtle|It lived about 39 million years ago in what is now Peru.
h|How long could megalodon have grown, according to a study in 2025?|24 metres|4 metres|10 metres|60 metres|That is as long as two buses, and longer than people had thought.
m|What did scientists find frozen in Siberia and describe in November 2024?|A sabre-toothed kitten|A cave bear family|A baby dinosaur|A giant penguin|It still had its fur and whiskers after about 35,000 years.
h|In 2022, scientists read the oldest DNA ever found at the time. How old was it?|2 million years|2,000 years|200,000 years|200 million years|It came from soil in Greenland, and showed that mastodons once lived there.
h|DNA tests in 2025 showed that the Dragon Man skull from China belonged to which group?|Denisovans|Neanderthals|Vikings|Homo erectus|It gave us the first good idea of what their faces looked like.
h|Svante Pääbo won a Nobel Prize in 2022 for reading the DNA of which people?|Neanderthals|The ancient Egyptians|The Romans|The Aztecs|Many people today carry a small amount of their DNA.
m|What had been done to a Neanderthal tooth about 59,000 years old, according to a study in 2026?|It had been drilled by a dentist|It had been painted|It had been capped with gold|It had been swapped|It is the oldest dental work ever found, and it was in Siberia.
m|What did scientists say in December 2025 that early humans were making in Suffolk 400,000 years ago?|Fire|Wheels|Bread|Pottery|It is the oldest known evidence of people lighting it for themselves.
m|A hand stencil announced in 2026 is the world's oldest known cave art of its kind. How old is it?|At least 67,800 years|About 5,000 years|About 20,000 years|About 1 million years|It is on Muna Island in Indonesia.
h|Fossil footprints in New Mexico, announced in 2021, changed our idea of when what happened?|People first reached America|Dinosaurs finally died out|Horses were tamed by people|Farmers first grew maize|They are more than 21,000 years old.
h|In 2023, archaeologists in Zambia described a wooden structure about how old?|476,000 years|4,760 years|47,000 years|4 million years|It was made before our own species existed.
m|What did new DNA work in 2023 show about Ötzi the Iceman?|He was going bald and had dark skin|He had red hair and freckles|He was a Viking from Norway|He was related to the Pharaohs|His frozen body was found in the Alps in 1991.
h|In 2024, scientists found that Stonehenge's Altar Stone came from where?|Northern Scotland|South-west Wales|Northern France|Eastern Ireland|It must have been moved about 700 kilometres.
m|What have computers and AI been used to read since 2023, without opening them?|Burnt Roman scrolls|Locked Egyptian tombs|Viking graves|Fossil eggs|The scrolls were buried at Herculaneum by the eruption of Vesuvius.
h|Whose tomb, found near Luxor in Egypt, was announced in February 2025?|Thutmose II|Cleopatra|Rameses the Great|Nefertiti|It was the first royal tomb of its kind to be found since Tutankhamun's.
h|A shipwreck found off Türkiye was recognised in 2026 as the oldest known. About how old is it?|4,500 years|450 years|1,500 years|45,000 years|It sank at about the time when Stonehenge was being built.
h|Which story was written on papyrus found with an Egyptian mummy in 2026?|The Iliad|The Odyssey|Aesop's Fables|Gilgamesh|It is a Greek poem about the Trojan War.
m|Which explorer's ship, Endurance, was found in March 2022?|Ernest Shackleton's|Captain Scott's|Captain Cook's|Roald Amundsen's|It was 3 kilometres down in the Weddell Sea, and very well preserved.
h|Lucy is a famous fossil found in 1974. In which country?|Ethiopia|China|France|Peru|She lived about 3.2 million years ago and walked upright.
e|What is a scientist who studies fossils called?|A palaeontologist|A geographer|A meteorologist|A botanist|An archaeologist studies people of the past.
e|What does the word dinosaur mean?|Terrible lizard|Enormous bird|Ancient bones|Scary monster|Richard Owen, a British scientist, made it up in 1842.
m|Which period came first?|Triassic|Jurassic|Cretaceous|Ice Age|Dinosaurs appeared in the Triassic, about 230 million years ago.
m|What was a pterosaur?|A flying reptile|A type of dinosaur|A sea turtle|An early bird|They lived alongside the dinosaurs, but were not dinosaurs.
m|What is amber, which can hold ancient insects?|Fossil tree resin|Melted gold|Old honey|Volcanic glass|Pieces from Myanmar hold insects nearly 100 million years old.
m|How many horns did a Triceratops have on its face?|3|1|2|5|Its name means three-horned face.
m|About how long ago did the dinosaurs die out?|66 million years|6 million years|660 million years|600,000 years|Only birds survived.
h|What did a study of bat genomes and fossils in 2026 say about when bats appeared?|About 65 million years ago|About 1 million years ago|About 300 million years ago|About 10,000 years ago|That is soon after the dinosaurs died out, and it was probably in Europe.
m|A 2024 report described Yana, a very well-preserved baby what?|Mammoth|Dinosaur|Rhinoceros|Seal|She was found in thawing ground in Siberia, and was over 50,000 years old.
`,
  },
  nmed: {
    name: 'Medicine and health',
    rows: `
m|Which kind of vaccine won its inventors a Nobel Prize in 2023?|mRNA vaccines|Nasal vaccines|Sugar vaccines|DNA vaccines|Katalin Karikó and Drew Weissman's work made two of the main COVID vaccines possible.
m|What does an mRNA vaccine do?|Teaches cells to make a harmless piece of a virus|Puts a live but sleepy virus into your blood|Kills all the bacteria hiding in your body|Makes your blood too thick for a virus|The immune system learns to recognise that piece.
m|In 2021, the World Health Organization recommended the first vaccine for children against which disease?|Malaria|The common cold|Asthma|Diabetes|It is spread by mosquitoes, and kills hundreds of thousands of people a year.
m|Which university developed the R21 malaria vaccine, approved in 2023?|Oxford|Cambridge|Harvard|Durham|It is cheap to make, and has been given to millions of children in Africa.
h|In 2023, the UK became the first country to approve a treatment using which gene-editing tool?|CRISPR|MRI|PCR|ECG|The treatment is called Casgevy.
h|Which illness was the first CRISPR treatment, Casgevy, approved for?|Sickle cell disease|Severe asthma|Chickenpox|Rheumatoid arthritis|It also treats a blood condition called beta thalassaemia.
m|What was special about the treatment given to a baby called KJ in the United States in 2025?|It was gene editing made just for him|It was made from a rainforest plant|It was given by a robot working alone|It was the first medicine sent by drone|Doctors made it in about six months to fix one mistake in his DNA.
m|From which animal did a living person receive a kidney for the first time in March 2024?|A pig|A sheep|A chimpanzee|A cow|The pig's genes had been edited to make rejection less likely.
m|Which organ from a pig was put into a person for the first time in January 2022?|A heart|A lung|A brain|A stomach|The patient, David Bennett, lived for two more months.
m|Weight-loss jabs such as Wegovy copy a natural hormone. What does it do?|Makes people feel full|Makes hair grow|Helps people sleep|Builds muscle|The hormone is called GLP-1.
m|Ozempic was first approved to treat which condition?|Type 2 diabetes|Bad migraines|Winter flu|Sleeping problems|Doctors noticed that patients also lost weight.
h|Which animal's venom helped to inspire the first drugs of the same type as Ozempic?|The Gila monster|The cobra|The scorpion|The jellyfish|It is a slow lizard from the deserts of North America.
h|Lenacapavir, approved in 2025 to prevent HIV, is given how often?|Twice a year|Every day|Every week|Once in a lifetime|In one large trial, it stopped every infection among the women who were given it.
h|Daraxonrasib was big news in 2026. Which cancer did it help patients to live longer with?|Pancreatic cancer|Skin cancer|Throat cancer|Bladder cancer|In a trial, patients lived for about twice as long as those who had chemotherapy.
m|By which year does England hope to have got rid of cervical cancer?|2040|2027|2060|2100|The HPV vaccine and screening could make it possible.
m|Which cancer is the HPV vaccine best known for preventing?|Cervical cancer|Lung cancer|Brain cancer|Skin cancer|In the UK, it is offered to girls and boys at school.
m|Gene therapy has helped some children born deaf since 2023. What does it do?|Gives cells a working copy of a gene|Replaces the ear with a new one|Adds a tiny speaker inside the ear|Teaches the eyes to hear sounds|One of the first was a British girl called Opal Sandy.
h|What was transplanted for the first time, along with part of a face, in New York in 2023?|A whole eye|A whole brain|A nose and mouth|A set of teeth|The eye looked healthy, but it could not see.
m|Baby Amy, announced in April 2025, was the first in the UK born after her mother had what?|A womb transplant|A heart transplant|Twins|Brain surgery|Her mother's sister had donated the womb.
h|Doctors in Newcastle announced in 2025 that eight babies had been born using DNA from how many people?|3|2|4|8|The method prevents serious diseases that are passed on by mothers.
m|What was monkeypox renamed in 2022?|Mpox|Covid|Zika|Mumps|The old name was unfair and misleading, as it is mostly carried by rodents.
m|Which COVID variant was first reported in November 2021?|Omicron|Alpha|Delta|Beta|It spread faster than the ones before it.
m|In which year did the World Health Organization end the global COVID emergency?|2023|2021|2020|2025|It had lasted for more than three years.
m|Disposable versions of which product were banned in the UK in June 2025?|Vapes|Lighters|Razors|Nappies|They were harming children and littering streets.
m|Which illness did the NHS begin to vaccinate young children against in January 2026?|Chickenpox|The common cold|Tonsillitis|Hay fever|It is given together with the MMR vaccine.
h|Which virus, dangerous for babies and older people, did the NHS begin to offer a vaccine for in 2024?|RSV|HIV|Zika|Ebola|It is a common cause of coughs, and can damage the lungs.
m|What does Martha's Rule, introduced in England in 2024, give patients and families?|The right to ask for a second opinion|The right to choose the hospital food|The right to have a private room|The right to visit at any time of night|It is named after Martha Mills, who died aged 13.
h|The blood group Gwada negative was announced in 2025. How many people were then known to have it?|1|About 50|About 1,000|About 1 million|She is the only person known to have it, so she can only receive her own blood.
h|The 2024 Nobel Prize for medicine was for tiny molecules that control genes. What are they called?|MicroRNA|Vitamins|Platelets|Antibodies|They were first found in a tiny worm.
m|The 2025 Nobel Prize for medicine was for cells that stop which system from attacking the body?|The immune system|The digestive system|The nervous system|The skeleton|They are called regulatory T cells.
h|The 2026 Nobel Prize for medicine was for optogenetics. What does it use to control nerve cells?|Light|Sound|Magnets|Heat|Proteins from algae made it possible.
m|A personal vaccine from Moderna and Merck is being used to stop which cancer from coming back?|Melanoma, a skin cancer|Leukaemia, a blood cancer|Glioma, a brain cancer|Sarcoma, a bone cancer|It is made to match each patient's own tumour.
h|In March 2026, a surgeon in London operated on a patient how far away, using a robot?|1,500 miles|15 miles|150 miles|15,000 miles|The patient was in Gibraltar.
h|What was announced in September 2025 about a new gene therapy for Huntington's disease?|It slowed the disease by about 75%|It cured the disease in one day|It had made the disease worse|It worked only on mice and rats|It was the first treatment to slow it down.
h|In 2024, NHS scientists solved a 50-year mystery by finding a new what?|Blood group|Bone|Sense|Vitamin|It is called MAL, and the puzzle began with a blood sample from 1972.
h|In which city was the polio virus found in sewage in 2022?|London|Paris|Rome|Berlin|Children under 10 there were offered an extra vaccine.
h|Lecanemab, approved in the United States in 2023, slightly slows which disease?|Alzheimer's|Asthma|Malaria|Epilepsy|Experts still argue about whether the benefit is big enough to matter.
m|In 2025, larger trials began of kidneys from which gene-edited animal?|Pigs|Goats|Rabbits|Horses|There are not enough human kidneys for everybody who needs one.
e|Antibiotics do not work against which of these?|Viruses|Bacteria|Skin infections|Tonsillitis caused by bacteria|That is why doctors do not give them for colds.
m|What is antibiotic resistance?|Bacteria that drugs no longer kill|People who refuse to take medicine|An allergy to all kinds of pills|A vaccine that has gone out of date|Using antibiotics too often makes it worse.
m|Which disease was declared wiped out in 1980?|Smallpox|Measles|Polio|Cholera|It is the only human disease that has been completely wiped out.
h|What did a small trial in 2025 show that a single dose of gene editing could lower?|Cholesterol|Body temperature|Height|Hearing|It switches off a gene in the liver.
h|What did John Snow trace to a water pump in London in 1854?|Cholera|The plague|Smallpox|Scurvy|It showed that the disease spread in dirty water.
h|Who discovered X-rays in 1895?|Wilhelm Röntgen|Isaac Newton|Albert Einstein|Joseph Lister|One of his first pictures was of his wife's hand.
m|Which part of the body did a 2024 trial of new drugs, called orexin agonists, aim to help?|The brain, to control sleepiness|The skin, to stop sunburn|The hair, to stop it falling out|The knees, to stop them aching|They treat narcolepsy, which makes people fall asleep suddenly.
m|What does an MRI scanner use to see inside the body?|Magnets and radio waves|Strong beams of X-rays|Very high sounds|Bright red lasers|That is why metal is not allowed in the room.
m|A large study in 2025 found big health benefits at how many steps a day?|7,000|700|17,000|30,000|The famous 10,000 target came from a Japanese advert in the 1960s.
`,
  },
  nbody: {
    name: 'The human body',
    rows: `
h|The first truly complete human genome was published in which year?|2022|1953|1990|2010|The famous version from 2003 had gaps in about 8% of it.
h|Which chromosome was fully read for the first time in 2023?|The Y chromosome|The X chromosome|Chromosome 1|Chromosome 21|It is full of repeats, which make it very hard to read.
h|About how many genes does a human have?|20,000|200|2 million|100|That is fewer than a tomato or a grain of wheat.
m|What was found in human blood for the first time in 2022?|Tiny pieces of plastic|Specks of gold dust|Crystals of sea salt|Grains of pollen|They have since been found in many other parts of the body.
h|According to a study in 2024, at about which two ages does the human body go through bursts of ageing?|44 and 60|10 and 20|18 and 30|70 and 90|Scientists tracked thousands of molecules in volunteers.
m|A Cambridge study in 2025 said that the brain's teenage phase lasts until about what age?|32|18|21|45|It found four turning points, at about 9, 32, 66 and 83.
h|What does a drug being tested in Japan since 2024 aim to grow back?|Teeth|Hair|Fingers|Eyelashes|It blocks a protein that stops new ones from growing.
m|Ethel Caterham from Surrey became the world's oldest living person in 2025. How old was she?|115|100|107|125|The record for the longest life is 122, held by Jeanne Calment.
h|Scientists published a study in 2025 of Maria Branyas, who had been the world's oldest person. How long did she live?|117 years|107 years|101 years|130 years|Scientists found that her cells behaved as if they were much younger.
h|What did scientists publish in 2023 that uses DNA from 47 people, instead of mostly one?|The human pangenome|The human calendar|The body clock|The blood map|It shows the variety in human DNA much better.
m|Which part of the body uses about 20% of its energy, but is only about 2% of its weight?|The brain|The heart|The liver|The stomach|It keeps working hard even while you sleep.
h|About how many bones does a baby have?|300|206|100|500|Some of them join together as a child grows, leaving 206.
m|Where is the smallest bone in the body?|The ear|The nose|The little finger|The toe|It is called the stirrup, and is about 3 mm long.
e|Which is the longest bone in the body?|The thigh bone|The shin bone|The upper arm bone|The collarbone|It is also called the femur.
e|How many chambers does the human heart have?|4|2|3|6|Two are called atria, and two are called ventricles.
m|Where are red blood cells made?|In bone marrow|In the heart|In the lungs|In the skin|The body makes about two million every second.
m|What does haemoglobin carry around the body?|Oxygen|Sugar|Water|Heat|It contains iron, which makes blood red.
m|What is the hardest substance in the human body?|Tooth enamel|Bone|Fingernail|Cartilage|It cannot grow back once it has gone.
m|How many teeth does a full adult set have?|32|20|28|40|That includes four wisdom teeth. Children have 20 milk teeth.
e|Which organs filter waste out of the blood to make urine?|The kidneys|The lungs|The intestines|The tonsils|They clean all your blood many times a day.
m|Which muscle under the lungs helps you to breathe?|The diaphragm|The biceps|The hamstring|The tongue|Hiccups happen when it twitches.
m|Which acid is found in the stomach?|Hydrochloric acid|Citric acid|Sulphuric acid|Lactic acid|It kills germs and helps to break down food.
m|Which part of the eye turns light into signals for the brain?|The retina|The eyelid|The cornea|The iris|It is at the back of the eye.
m|What do cone cells in the eye let us see?|Colour|Movement at night|Distance|Heat|Rods are used for seeing in dim light.
h|How many chromosomes are in most human cells?|46|23|32|64|They come in 23 pairs, with half from each parent.
h|What do platelets do?|Help blood to clot|Carry the oxygen|Fight off viruses|Break down fat|They plug the hole when you cut yourself.
e|Which blood cells fight infection?|White blood cells|Red blood cells|Blue blood cells|Platelets|Some of them swallow germs whole.
h|Which hormone helps you to feel sleepy at night?|Melatonin|Adrenaline|Insulin|Testosterone|Bright screens can delay it.
m|Which hormone makes your heart race when you are frightened?|Adrenaline|Melatonin|Insulin|Oestrogen|It gets the body ready to fight or run.
m|What does VO2 max measure?|How much oxygen your body can use|How fast you can run a mile|How much weight you can lift|How long you can hold your breath|It goes up when you train your heart and lungs.
m|What builds up in the blood when you run very fast?|Lactate|Chlorine|Calcium|Iron|Training helps the body to clear it and use it as fuel.
m|Which tendon joins the calf to the heel?|The Achilles|The hamstring|The bicep|The ACL|It is named after a Greek hero with one weak spot.
m|About how much blood does an adult have?|5 litres|1 litre|2 litres|15 litres|A donation takes just under half a litre.
h|What are hair and nails made of?|Keratin|Calcium|Collagen|Starch|A rhino's horn is made of the same thing.
m|Which vitamin does skin make in sunlight?|Vitamin D|Vitamin C|Vitamin K|Vitamin A|It helps to keep bones strong.
m|What is the nickname of mitochondria?|The powerhouse of the cell|The brain of the cell|The wall of the cell|The skin of the cell|They turn food into energy that cells can use.
m|About what share of people are left-handed?|10%|1%|30%|50%|Scientists are still working out why.
h|In 2025, scientists reported that what had been building up in human brains since 2016?|Microplastics|Silver|Seaweed|Caffeine|Nobody is sure yet how much harm they do.
m|What is the body's normal temperature?|About 37°C|About 30°C|About 42°C|About 25°C|A fever is a sign that the body is fighting an infection.
m|Which part of the ear helps you to balance?|The inner ear|The ear lobe|The eardrum|The outer ear|Liquid moving in tiny loops tells the brain which way is up.
h|In 2021, two scientists won a Nobel Prize for work on touch. Which vegetable did one of them use to find the body's heat sensor?|Chilli pepper|Carrot|Onion|Potato|A chemical in it, capsaicin, makes your mouth feel as if it is burning.
`,
  },
  ntech: {
    name: 'Technology and inventions',
    rows: `
m|Neuralink put its first chip into a person in January 2024. Where?|In the brain|In the hand|In the ear|In the heart|The patient, Noland Arbaugh, can move a computer cursor by thinking.
h|AlphaFold, which helped to win the 2024 chemistry Nobel Prize, predicts the shape of what?|Proteins|Clouds|Galaxies|Snowflakes|Demis Hassabis and John Jumper of Google DeepMind shared the prize.
m|Geoffrey Hinton shared the 2024 physics Nobel Prize. What is he often called?|The godfather of AI|The father of the internet|The king of robots|The mother of maths|He now warns that the technology could be dangerous.
h|Google's Willow chip, announced in December 2024, is for which kind of computer?|A quantum computer|A games console|A smart watch|A pocket calculator|It did in five minutes a test that would take a supercomputer longer than the age of the universe.
m|What does a quantum computer use instead of ordinary bits?|Qubits|Pixels|Bytes|Atoms of gold|A qubit can be a mixture of 0 and 1 at the same time.
h|The UK's most powerful supercomputer, Isambard-AI, was switched on in 2025. Which city is it in?|Bristol|Leeds|Cardiff|Belfast|It is named after the engineer Isambard Kingdom Brunel.
m|What ran a half marathon alongside people in Beijing in April 2025?|Humanoid robots|Horses|Driverless cars|Drones|The fastest robot took about 2 hours and 40 minutes.
m|In July 2025, AI systems reached gold-medal standard in which contest for students?|The International Mathematical Olympiad|The World Schools Debating Championship|The European Union Science Contest|The World Chess Championship|They solved five of the six problems.
m|What did AI systems such as GraphCast and GenCast get very good at from 2023?|Forecasting the weather|Cooking healthy meals|Driving trains safely|Writing pop songs|They make a ten-day forecast in minutes.
m|The UK's last power station using which fuel closed in September 2024?|Coal|Gas|Uranium|Wood|It was at Ratcliffe-on-Soar in Nottinghamshire.
m|In the first half of 2025, renewables made more of the world's electricity than which fuel for the first time?|Coal|Oil|Gas|Uranium|Solar power grew the fastest.
m|Which company launched ChatGPT in November 2022?|OpenAI|Apple|Google|Microsoft|It reached 100 million users in about two months.
h|What does LLM, the type of AI behind chatbots, stand for?|Large language model|Long logic machine|Live learning mode|Light linked memory|It learns patterns from huge amounts of text.
m|What is it called when an AI chatbot makes up something false?|A hallucination|A daydream|A power cut|A brainstorm|It is always worth checking facts with another source.
e|What is a deepfake?|A false video or picture made by AI|A copy of an expensive handbag|A robot that explores the sea bed|A password that nobody can guess|They can make it look as if somebody said something they never said.
m|In December 2022, scientists in the United States got more energy out of what than the lasers put in?|Nuclear fusion|A wind turbine|A battery|A solar panel|It happened at the National Ignition Facility in California.
m|What does nuclear fusion copy?|The way the Sun makes energy|The way plants make food|A volcano|Lightning|It joins small atoms together instead of splitting big ones.
h|Before it closed in December 2023, JET set a world record for fusion energy. In which county was it?|Oxfordshire|Devon|Suffolk|Lancashire|It ran for 40 years.
h|Where is the UK planning to build its first prototype fusion power station?|Nottinghamshire|Northumberland|Cornwall|Pembrokeshire|It is called STEP, and will stand on the site of an old coal power station.
m|Which North Sea project is being built as the world's largest offshore wind farm?|Dogger Bank|London Array|Hornsea Pier|Sizewell|Each blade is over 100 metres long.
h|Perovskite is a material being used to improve what?|Solar panels|Mobile phone screens|Car tyres|Paper|It can catch parts of sunlight that silicon misses.
h|Which cheap, common element is starting to replace lithium in some batteries?|Sodium|Gold|Helium|Carbon|It is found in ordinary salt.
m|What did the Boom XB-1 aircraft do in January 2025?|Broke the sound barrier|Flew around the world|Landed on water|Flew with no fuel|The company wants to bring back supersonic passenger flights.
h|What is special about NASA's X-59 jet, which first flew in October 2025?|It is built to go supersonic quietly|It is built to fly without any wings|It is built to run only on sea water|It is built to land on the Moon|It should make a soft thump instead of a sonic boom.
m|What went on sale for the first time in the UK in 2025, as a treat for dogs?|Meat grown in a laboratory|Ice cream made from insects|Toys that can be eaten|Bones made on a 3D printer|It was chicken grown from cells taken from a single egg.
m|What does Starlink provide?|Internet from satellites|Photos of the weather|Holidays in space|Electricity from the Sun|It has thousands of satellites in low orbit.
m|Which mathematician and codebreaker appeared on the new £50 note in 2021?|Alan Turing|Isaac Newton|Ada Lovelace|Stephen Hawking|He helped to break the Enigma code at Bletchley Park.
m|What is a passkey, which many websites now offer?|A way to sign in without a password|A plastic key that starts a car|A code for sharing your screen|A cable that charges two phones|It uses your fingerprint, face or PIN.
h|What did Princeton researchers use in 2026 to build a small computing device?|About 70,000 living brain cells|About 70,000 frozen drops of water|About 70,000 wings from dead bees|About 70,000 broken mobile phones|It could be programmed to recognise patterns.
h|Google DeepMind's AlphaGenome, published in January 2026, helps scientists to understand what?|Changes in DNA|Ancient languages|Traffic|Bird song|It predicts what a small change in the code might do.
m|Since 2023, what has helped some people who cannot speak to talk through a computer?|Brain implants that read signals|Glasses that follow the eyes|Gloves that read sign language|Whistles that copy a voice|A computer turns the signals into words and a voice.
m|In 2025, the NHS in England began offering a cancer treatment in a much quicker way. How?|As an injection|As a sandwich|As a phone app|As a nasal spray|Nivolumab takes a few minutes as a jab, instead of up to an hour through a drip.
m|The first images from the Roman Space Telescope were released in December 2026. Which one showed off its wide view?|The Carina Nebula|The rings of Saturn|The surface of Mars|The far side of the Moon|Stars are being born in this huge cloud of gas and dust.
h|Which very thin, strong material was first made in Manchester in 2004, using sticky tape?|Graphene|Nylon|Kevlar|Perspex|It is a single layer of carbon atoms.
m|What does GPS stand for?|Global Positioning System|General Phone Service|Great Plane Signal|Ground Path Sensor|It needs signals from at least four satellites.
m|Which tiny switches are packed in billions onto computer chips?|Transistors|Magnets|Diodes|Levers|The first one was made in 1947.
m|Which Scottish inventor is famous for the telephone?|Alexander Graham Bell|Robert Watson-Watt|John Logie Baird|James Watt|Baird was a pioneer of television.
m|What does a 3D printer do?|Builds objects layer by layer|Prints on both sides of the paper|Makes copies of living things|Shows films that jump out at you|Houses, rockets and even body parts have been made in this way.
h|Rentosertib, a drug designed with the help of AI, had good trial results in 2025. What does it treat?|A lung disease|Baldness|Toothache|Travel sickness|The drug, rentosertib, treats scarring of the lungs.
m|What does a heat pump do?|Moves heat from outside into a home|Burns gas slowly to save money|Stores hot water in a tank for a week|Blows cold air out of the windows|It works a bit like a fridge in reverse.
h|El Capitan became the world's fastest supercomputer in 2024. Which country is it in?|United States|South Korea|Japan|Germany|It can do more than a billion billion sums every second.
h|In 2024, AlphaFold's makers won a Nobel Prize. Which British scientist, once a child chess star, was one of them?|Demis Hassabis|Tim Berners-Lee|Brian Cox|Stephen Hawking|He started the company DeepMind in London.
h|A giant leap for clean power came in April 2025, when Spain first ran for a weekday on what alone?|Renewable energy|Batteries|Gas|Nuclear fusion|Wind, solar and water power met all the demand for a time.
`,
  },
  nphys: {
    name: 'Physics and chemistry',
    rows: `
m|What did CERN scientists carry in the back of a lorry for the first time in March 2026?|Antimatter|Plutonium|A black hole|Liquid gold|Magnets kept the particles from touching the sides, as they would vanish on contact.
m|An experiment at CERN in 2023 showed that antimatter does what when it is dropped?|Falls down|Floats up|Stays still|Turns to water|Some people had wondered if it might fall upwards.
m|In 2025, scientists at the Large Hadron Collider turned a tiny amount of lead into what?|Gold|Silver|Diamond|Oil|It lasted for only a tiny fraction of a second.
m|LK-99 caused great excitement in 2023. What did people wrongly think it was?|A superconductor that works at room temperature|A metal that can heal itself when it breaks|A battery that never needs to be charged|A plastic that dissolves in the sea|Other teams tested it and found that it was not.
m|What is special about a superconductor?|Electricity flows with no resistance|It is so light that it floats in air|It glows brightly in the dark|It never melts, however hot it gets|The ones we know need to be very cold or squeezed very hard.
m|In 2025, scientists said that five people had seen a brand new colour. What did they use?|Lasers aimed at the eye|A new type of paint|Glasses made of quartz|A very bright rainbow|They called it olo, a very strong blue-green.
m|The 2025 physics Nobel Prize was for showing quantum effects in what?|A circuit big enough to hold|A star bigger than the Sun|A single glass of water|A living human brain|The work helped to make quantum computers possible.
h|The 2025 chemistry Nobel Prize was for metal-organic frameworks. What are they like?|Sponges full of tiny holes|Mirrors only an atom thick|Liquids that act like magnets|Glues that work under water|They can catch carbon dioxide or pull water out of desert air.
h|The 2023 chemistry Nobel Prize was for quantum dots. Where might you find them at home?|In a television screen|In a kettle|In a carpet|In a loaf of bread|Their colour depends on their size.
h|The 2023 physics Nobel Prize was for flashes of light lasting attoseconds. What do they let us study?|Electrons|Planets|Volcanoes|Bones|There are more attoseconds in one second than there have been seconds since the Big Bang.
h|The 2022 physics Nobel Prize was for work on particles linked over a distance. What is this link called?|Entanglement|Magnetism|Friction|Fusion|Einstein called it spooky action at a distance.
h|The 2022 chemistry Nobel Prize was for click chemistry. What does it do?|Snaps molecules together quickly|Makes clocks that never stop|Records sound inside crystals|Cools metal to absolute zero|One of the winners, Barry Sharpless, won the prize for a second time.
h|The 2026 physics Nobel Prize was for work with neutrinos. Where is the IceCube detector that found them?|The South Pole|The Moon|The Sahara|Iceland|Its sensors are frozen into a cubic kilometre of ice.
h|What is remarkable about neutrinos?|They pass through almost everything|They can be seen only by cats|They are the heaviest particles known|They are made only by people|Trillions of them pass through you every second.
h|The 2026 chemistry Nobel Prize was linked to a puzzle about molecules that are what?|Mirror images of each other|Round like tiny footballs|Too small for a microscope|Made of nothing but gold|Life mostly uses only the left- or right-handed kind, just as your hands differ.
m|Which particle, found in 2012, is named after a British physicist who died in April 2024?|The Higgs boson|The electron|The photon|The neutron|Peter Higgs had predicted it in 1964.
m|The 2021 climate scientists who won the physics Nobel Prize had built early models of what?|The Earth's climate|The Titanic|The human heart|The stock market|Syukuro Manabe showed how carbon dioxide warms the planet.
m|David Smith from Yorkshire found a remarkable shape in 2022. What can the hat do?|Cover a floor without ever repeating|Stand on one point without falling|Fold itself flat when it gets wet|Roll uphill without being pushed|He was a retired printing technician who did maths as a hobby.
h|How many digits did the largest known prime number have when it was found in October 2024?|41 million|41|4,100|41 billion|It took a year of work by a network of computers.
h|What were ronna and quetta, added in 2022?|New prefixes for huge numbers|New elements made in Japan|New moons found around Saturn|New vitamins found in fruit|A quettagram is 1 followed by 30 zeros, in grams.
m|What did the United Nations name 2025 the International Year of?|Quantum science|Volcanoes|Dinosaurs|Electricity|Quantum physics was then 100 years old.
h|Nuclear clocks are being built with which element?|Thorium|Iron|Neon|Calcium|They could be even more accurate than atomic clocks.
h|Off the coast of which island did a detector spot the most energetic neutrino ever, as reported in February 2025?|Sicily|Jersey|Cuba|Tasmania|The detector sits at the bottom of the Mediterranean Sea.
m|How many elements are in the periodic table?|118|92|64|200|The last four were named in 2016.
h|Who created the first widely accepted periodic table, in 1869?|Dmitri Mendeleev|Isaac Newton|Marie Curie|John Dalton|He left gaps for elements that had not been found yet.
e|Which element has the symbol Au?|Gold|Silver|Aluminium|Argon|It comes from the Latin word aurum.
m|Which metal has the symbol Fe?|Iron|Lead|Fluorine|Tin|It comes from the Latin word ferrum.
m|Which metal is liquid at room temperature?|Mercury|Lead|Zinc|Nickel|It was once used in thermometers.
m|Which gas makes up most of the air?|Nitrogen|Oxygen|Carbon dioxide|Hydrogen|It is about 78% of the air. Oxygen is about 21%.
e|Which is the lightest element?|Hydrogen|Helium|Oxygen|Lithium|It is also the most common element in the universe.
e|Diamonds and pencil lead are both made of which element?|Carbon|Lead|Silicon|Iron|The atoms are arranged in different ways.
h|Which pair of metals, found in batteries, makes the lumps on the deep sea floor so valuable?|Nickel and cobalt|Gold and silver|Tin and lead|Iron and zinc|They take millions of years to grow by a few millimetres.
m|What is the chemical name for table salt?|Sodium chloride|Calcium carbonate|Potassium nitrate|Hydrogen peroxide|Its formula is NaCl.
m|What is rust?|Iron oxide|Copper sulphate|Carbon dust|Zinc chloride|It forms when iron meets oxygen and water.
m|What did scientists make in 2025 that behaves like a solid and flows like a liquid, using light?|A supersolid|A black hole|A rainbow|A magnet|Supersolids had been made before, but only from very cold atoms.
m|In which of these does sound travel fastest?|Steel|Air|Water|Space|Its particles are packed tightly together. In space there is no sound at all.
h|What is absolute zero?|-273°C|0°C|-100°C|-1,000°C|It is the lowest temperature there can be.
e|What is force measured in?|Newtons|Watts|Volts|Litres|It is named after Isaac Newton.
m|Who was the first person to win two Nobel Prizes?|Marie Curie|Albert Einstein|Linus Pauling|Alexander Fleming|She won for physics in 1903 and chemistry in 1911.
m|Whose X-ray work helped to reveal the shape of DNA?|Rosalind Franklin|Dorothy Hodgkin|Marie Curie|Jane Goodall|DNA is shaped like a twisted ladder, called a double helix.
m|Which group of elements hardly react with anything?|The noble gases|The metals|The halogens|The acids|They include helium, neon and argon.
m|What is dry ice?|Frozen carbon dioxide|Frozen salt water|Very old ice|Powdered glass|It turns straight into gas without melting.
m|Why does a straw look bent in a glass of water?|Light bends as it leaves the water|Water makes the straw go soft|Cold glass shrinks on one side|Bubbles push the straw over|This is called refraction.
m|What is a molecule?|Two or more atoms joined together|One atom that has split in half|A tiny animal that lives in water|A metal that cannot be melted|A water molecule has two hydrogen atoms and one oxygen atom.
m|Which part of an atom has a negative charge?|The electron|The proton|The neutron|The nucleus|Protons are positive, and neutrons have no charge.
m|What do all acids do to blue litmus paper?|Turn it red|Turn it green|Burn it|Make it shine|Alkalis turn red litmus paper blue.
h|In 2024, CERN confirmed one of the rarest particle decays ever seen. About how often does it happen?|Once in 10 billion|Once in 10|Once in 1,000|Every time|Particles called kaons decay in this way. Rare events could show us new physics.
h|What did CERN discover in March 2026 that is like a heavy cousin of the proton?|A particle with two charm quarks|A particle made of light|A particle as big as a pea|A particle with no mass|It is about four times as heavy as a proton.
m|What does the Large Hadron Collider do?|Smashes tiny particles together|Turns sea water into fuel|Takes photos of black holes|Makes the world's best magnets|It is in a tunnel 27 kilometres long, under France and Switzerland.
`,
  },
  nearth: {
    name: 'Earth, weather and climate',
    rows: `
m|What did scientists say about the El Niño that developed in 2026?|It was the strongest on record|It was the first one ever seen|It cooled the whole planet|It lasted for only one day|It pushed temperatures up and changed rainfall around the world.
m|What is El Niño?|A warming of the Pacific Ocean|A volcano in Peru|A cold wind from the Arctic|A kind of tornado|It comes back every few years. Its cool opposite is called La Niña.
m|November 2026 was the first month on record to be more than how much warmer than before the industrial age?|2°C|0.5°C|5°C|10°C|It was the warmest November ever measured.
m|Which was the first full calendar year to be more than 1.5°C warmer than before the industrial age?|2024|2000|2012|2019|Countries agreed in Paris in 2015 to try to stay below that level in the long term.
h|In which country was the COP31 climate summit held in November 2026?|Türkiye|Brazil|Egypt|Canada|It was in the city of Antalya.
m|The COP30 climate summit in 2025 was held in a city by which rainforest?|The Amazon|The Congo|The Daintree|The Black Forest|It was in Belém, in Brazil.
m|A huge eruption in January 2022 sent water vapour to the edge of space. Which country was it in?|Tonga|Japan|Italy|Chile|The bang was heard thousands of kilometres away, in Alaska.
m|A volcano buried homes on which Canary Island in 2021?|La Palma|Tenerife|Lanzarote|Gran Canaria|It erupted for 85 days.
m|The Icelandic town of Grindavik was evacuated in November 2023. Why?|A volcano was about to erupt|A tsunami was on its way|A glacier had started to melt|A polar bear was in the streets|Lava has reached the edge of the town several times since.
m|Which two countries were hit by terrible earthquakes in February 2023?|Türkiye and Syria|Spain and Portugal|Peru and Chile|India and Nepal|More than 50,000 people died.
h|One of the ten strongest earthquakes ever recorded struck in July 2025. Where?|Kamchatka in Russia|Sicily in Italy|Wales|Kenya|It measured 8.8, and set off tsunami warnings around the Pacific.
m|Which Caribbean island was hit by the very powerful Hurricane Melissa in October 2025?|Jamaica|Barbados|Trinidad|St Lucia|It was the strongest hurricane ever to reach the island.
m|Which Spanish region suffered deadly floods in October 2024?|Valencia|Galicia|Catalonia|Mallorca|A year of rain fell in about eight hours in some places.
m|What was the UK's highest temperature on record, set in July 2022?|40.3°C|35.1°C|38.7°C|45.6°C|It was measured at Coningsby in Lincolnshire.
m|The Met Office said that which season of 2025 was the UK's warmest on record at the time?|Summer|Winter|Autumn|None of them|There were four heatwaves.
m|What was A23a, which ran aground near South Georgia in 2025?|An enormous iceberg|A container ship|A satellite|A whale|It had been the largest in the world, at more than twice the size of Greater London.
h|Which glacier in Antarctica is nicknamed the Doomsday Glacier?|Thwaites|Vatnajökull|Aletsch|Franz Josef|If it collapsed completely, the sea would rise by over half a metre.
m|What did scientists map in great detail in January 2026?|The land under Antarctica's ice|The caves inside the Moon|Every single tree in Russia|The bottom of Loch Ness|They found hills and valleys that nobody had known about.
h|What do scientists fear could happen to the AMOC, a system of currents in the Atlantic?|It could slow down or collapse|It could get as hot as a bath|It could turn completely to ice|It could start to flow uphill|It carries warmth to Europe, so British winters could become much colder.
m|A UN report in January 2023 had good news about what?|The ozone layer is healing|The rainforest has doubled|Sea levels have fallen|Deserts are shrinking|It should recover over most of the world by about 2040.
m|What does the ozone layer protect us from?|Ultraviolet light from the Sun|Rocks falling from space|Cold winds from the poles|Lightning in big storms|Countries agreed in 1987 to stop using the gases that damaged it.
h|What was unusual about 5 July 2024?|It was the shortest day since atomic clocks began|It was the longest day since records were first kept|It was the first day with two sunsets in Britain|It was the coldest July day ever seen in Rome|The Earth turned about 1.7 thousandths of a second faster than normal.
h|What did a study in 2024 say about the Earth's inner core?|It has slowed its spin|It is hollow|It has turned to water|It has split in two|It is a ball of iron and nickel nearly as hot as the surface of the Sun.
h|Which mostly sunken continent did scientists finish mapping in 2023?|Zealandia|Atlantis|Pangaea|Arcadia|About 95% of it is under water. New Zealand is part of the rest.
h|In 2024, geologists voted against naming a new age after humans. What would it have been called?|The Anthropocene|The Plasticene|The Holocene|The Jurassic|We are officially still in the Holocene, which began about 11,700 years ago.
h|The United Nations made 2025 the International Year of what?|Glaciers|Rivers|Deserts|Hurricanes|Those in the Alps have lost a large part of their ice since 2000.
h|What buried most of the Swiss village of Blatten in May 2025?|A collapsing glacier|A lava flow|A sandstorm|A flood from a dam|The people had been moved out in time.
m|Which gas is mainly to blame for global warming?|Carbon dioxide|Carbon monoxide|Nitrogen|Hydrogen|There is about 50% more of it in the air than before the industrial age.
m|Which strong greenhouse gas do cows burp?|Methane|Neon|Chlorine|Argon|It also leaks from rice fields, rubbish tips and gas pipes.
h|Since about 2015, what has happened to the speed of global warming, according to a study in 2026?|It has got faster|It has stopped|It has gone into reverse|It has halved|It has risen from about 0.2°C to 0.35°C in each decade.
e|What is the deepest known place in the ocean?|The Mariana Trench|The English Channel|The Dead Sea|The Red Sea|It is nearly 11 kilometres deep.
m|Which is the thickest layer of the Earth?|The mantle|The crust|The inner core|The atmosphere|It is made of hot rock that moves very slowly.
e|What was the name of the giant continent that broke up to form today's continents?|Pangaea|Zealandia|Atlantis|Eurasia|It began to split about 200 million years ago.
m|What type of rock forms when lava cools?|Igneous|Sedimentary|Metamorphic|Chalk|Granite and basalt are examples.
h|What type of rock is marble?|Metamorphic|Igneous|Sedimentary|Volcanic|It is limestone that has been changed by heat and pressure.
h|Which tall clouds bring thunderstorms?|Cumulonimbus|Cirrostratus|Altocumulus|Stratus|They can be taller than Mount Everest.
m|Which is the largest desert in the world?|Antarctica|The Sahara|The Gobi|The Kalahari|A desert is a place with very little rain or snow. It does not have to be hot.
e|What usually causes a tsunami?|An earthquake under the sea|Strong winds near the coast|A very high spring tide|A full Moon in summer|The sea floor moves suddenly and pushes the water up.
m|What does the Beaufort scale measure?|Wind speed|Rainfall|Earthquakes|Temperature|It goes from 0, which is calm, to 12, which is a hurricane.
m|How tall is Mount Everest, to the nearest kilometre?|9 km|5 km|12 km|20 km|The official height is 8,849 metres.
m|What causes the seasons?|The Earth is tilted|The Earth moves closer to the Sun|The Sun gets hotter|The Moon blocks light|When the north leans towards the Sun, it is summer in the UK.
m|What is the name for a scientist who studies the weather?|A meteorologist|A geologist|An astronomer|A biologist|A meteor is really a shooting star.
m|What is the eye of a hurricane like?|Calm|The windiest part|The coldest part|Full of lightning|The strongest winds are in the wall around it.
m|What do we call the boundary regions where most earthquakes happen?|Plate boundaries|Trade routes|Tide lines|Time zones|The Ring of Fire runs around the edge of the Pacific.
h|What did an ice core drilled in Antarctica in 2025 contain?|Air more than a million years old|Eggs from a feathered dinosaur|Wood from an explorer's ship|Salt that had come from Mars|The bubbles show what the climate was like long ago.
h|In January 2026, a store of what was opened at Concordia Station in Antarctica?|Ice from the world's glaciers|Seeds from the world's crops|Books from the world's libraries|Frozen food for explorers|Scientists want to save samples before the glaciers melt.
m|What was record-breaking about Storm Éowyn in January 2025?|It brought Ireland's strongest wind|It lasted for a month|It had no rain|It was the first storm with a name|A gust reached 184 km/h in County Galway.
`,
  },
  nplant: {
    name: 'Plants, fungi and oceans',
    rows: `
m|In 2022, scientists found that a huge seagrass meadow in Australia was really what?|One single plant|A painted carpet|A type of coral|A million species|It had spread over about 180 kilometres by copying itself.
m|A new giant species was recognised at Kew Gardens in 2022, after 177 years there. What was it?|A water lily|A cactus|A daffodil|A fern|It comes from Bolivia, and its leaves can be three metres wide.
m|Kew's top ten new species list in January 2026 included a zombie fungus. What does it attack?|Spiders|Snakes|Mice|Bees|It grows out through the spider's trapdoor to spread its spores.
h|A new plant from Peru was named after the fire demon in which film?|Howl's Moving Castle|How to Train Your Dragon|Frozen|The Lion King|The demon is called Calcifer, and the flowers look like flames.
m|Kew's bloodstained orchid tricks male flies. What do its flowers look like?|Female flies|Rotting meat|Spiders|Drops of water|It grows in Ecuador, where much of its forest has been cleared.
m|What is the Cornish Candy Cane, named in 2026 after a public vote?|A pink striped seaweed|A sweet made in Truro|A red and white lighthouse|A snail with a curly shell|It lives in the sea off Cornwall.
h|What do living stones from southern Africa turn out to be?|Plants|Tortoises|Beetles|Crystals|They look like pebbles, so animals do not eat them.
m|A corpse flower called Putricia drew huge crowds in Sydney in January 2025. What does it smell of?|Rotting meat|Fresh vanilla|Strong mint|Burnt toast|The smell attracts the flies and beetles that spread its pollen.
m|Scientists in Israel reported in 2023 that thirsty plants do what?|Make clicking sounds|Turn their leaves blue|Walk slowly to water|Glow faintly at night|The sounds are too high for people to hear.
m|In 2022, scientists grew plants for the first time in soil from where?|The Moon|Mars|An asteroid|The sea floor|Apollo astronauts had brought it back. The cress grew, but it was stressed.
m|A new kind of tomato went on sale to gardeners in the United States in 2024. What colour is it inside?|Purple|Blue|White|Black|It has genes from snapdragon flowers.
m|A law passed in England in 2023 allows farmers to grow crops that have been what?|Gene-edited|Frozen|Painted|Grown underground|It covers small changes that could also have happened naturally.
m|What did scientists report from the deep sea in 2024, leading to a big argument?|Oxygen made in the dark|A forest growing in mud|Fish that could talk|Ice that was boiling hot|Lumps of metal might be splitting sea water. Other scientists are not convinced.
m|What do some companies want to collect from the deep sea floor?|Lumps rich in metals|Whale bones|Fresh water|Sand for beaches|They contain nickel and cobalt, which are used in batteries.
m|A live broadcast from the deep sea off Argentina in 2025 made a star of which creature?|A starfish that looked like Patrick|A crab that seemed to sing|A golden fish with two tails|An octopus that waved at the camera|Hundreds of thousands of people watched the scientists at work.
h|How many ocean species that were new to science did the Ocean Census announce in March 2025?|866|12|75|10,000|They included a new guitar shark.
m|Which ocean did National Geographic officially recognise as the world's fifth in 2021?|The Southern Ocean|The Arctic Ocean|The Coral Sea|The Black Sea|It surrounds Antarctica.
m|About how much of the world's oxygen is made in the ocean?|Half|None|A tenth|All of it|Most of it comes from tiny drifting plankton.
m|Why are people planting seagrass around the UK?|It stores carbon and shelters fish|It makes the water taste sweeter|It stops ships from sinking|It keeps sharks away from swimmers|Up to 90% of the UK's seagrass may have been lost.
m|What is coral?|An animal|A plant|A rock|A fungus|Reefs are built by millions of tiny animals called polyps.
e|What causes the tides?|The pull of the Moon|The push of the wind|The swimming of whales|The rain from storms|The Sun helps too.
m|What do hydrothermal vents do?|Release hot water from the sea floor|Make the biggest waves in the ocean|Suck small fish down into caves|Freeze the water at the North Pole|Strange animals live around them without any sunlight.
m|What is the Great Pacific Garbage Patch?|A huge area of floating plastic|A rubbish tip near a beach in Hawaii|A cargo ship that sank in a storm|A type of seaweed that smells bad|Much of it comes from fishing nets.
e|Which process do plants use to make food from sunlight?|Photosynthesis|Digestion|Evaporation|Pollination|They take in carbon dioxide and give out oxygen.
e|Which green substance in leaves catches sunlight?|Chlorophyll|Keratin|Sap|Nectar|Leaves change colour in autumn as it breaks down.
h|What kind of tree is the tallest in the world?|Coast redwood|English oak|Coconut palm|Copper beech|It is called Hyperion, and stands about 116 metres tall in California.
m|Which plant can grow almost a metre in a day?|Bamboo|Ivy|Nettle|Bluebell|It is really a giant grass.
h|Fungi are more closely related to which of these?|Animals|Oak trees|Ferns|Seaweed|Unlike plants, they cannot make their own food from sunlight.
h|What is mycelium?|A web of fungus threads|A leaf shaped like a heart|The middle of a flower|A disease of old trees|A mushroom is only the part that shows above the ground.
h|What is one of the largest living things on Earth, found in Oregon in the United States?|A honey fungus|A blue whale|An elephant|A spider's web|It spreads under almost 10 square kilometres of forest.
e|What does a Venus flytrap eat?|Insects|Seeds|Fish|Grass|It grows in poor soil, and gets extra nutrients from them.
h|How does mistletoe get its water?|From the tree it grows on|From rain in its flowers|From its own roots in soil|From birds|It is partly a parasite.
m|Vanilla comes from which kind of plant?|An orchid|A rose|A palm tree|A mushroom|Most of the flowers are pollinated by hand.
m|Saffron, one of the most expensive spices, comes from which flower?|A crocus|A tulip|A daisy|A sunflower|Each flower gives only three tiny threads.
m|Where is the Svalbard Seed Vault, which protects the world's crops?|Inside a mountain in the Arctic|In a tunnel deep under London|In a cave in the Sahara Desert|On a ship that never stops moving|It holds more than a million samples from almost every country.
h|The Millennium Seed Bank is the largest collection of wild plant seeds in the world. Which county is it in?|Sussex|Yorkshire|Cumbria|Devon|It is run by Kew, and marked its 25th birthday in 2025.
m|How do peas and beans help the soil?|They add nitrogen|They kill worms|They dry it out|They add salt|Bacteria in their roots take it from the air.
e|How can you tell the age of a tree that has been cut down?|Count its rings|Weigh it|Measure its leaves|Smell its bark|There is usually one ring for each year.
m|Which mushroom causes most of the deaths from mushroom poisoning?|The death cap|The button mushroom|The puffball|The chanterelle|It is common in British woods. Never eat a wild mushroom unless an expert has checked it.
m|What is kelp?|A large brown seaweed|A small silver fish|A crab from the deep sea|A coral shaped like a fan|It forms underwater forests around the British coast.
h|What are the tiny holes in leaves called?|Stomata|Petals|Spores|Sepals|They let gases in and out.
h|Which of these plants appeared first on Earth?|Mosses|Roses|Grasses|Apple trees|Flowers only appeared in the time of the dinosaurs.
h|What did scientists find in 2024 inside a sea alga, the first of its kind in any complex cell?|A part that takes nitrogen from the air|A part that makes electricity for fish|A part that turns salt into sugar|A part that can see colours|It is called the nitroplast, and began as a bacterium that moved in.
h|Three quarters of flowering plants not yet named by science may already be what, said Kew in 2023?|Threatened with extinction|Growing in Britain|Poisonous|Extinct for a century|Some could hold the secret of new medicines.
m|Why do some scientists feed bees yeast with changed genes, in work published in 2026?|It gives them missing nutrients|It turns their honey blue|It helps them to fly at night|It stops them from stinging|Colonies raised up to 15 times as many young.
m|What is the UK's largest native fish, a gentle giant that eats plankton?|The basking shark|The salmon|The cod|The great white shark|It is the second largest fish in the world.
h|Eugenia venteri, a tree from Papua New Guinea, was named in 2025. What does its fruit taste of?|Banana and guava|Fish and chips|Mint and lemon|Coffee and cream|It was in Kew's list of ten favourite discoveries of the year.
h|Which plant named in 2025 has stems that look like a crowd of caterpillars?|An orchid|A cactus|A daisy|A nettle|It was found in Indonesia.
m|In January 2024, scientists mapped the world's largest known deep-sea coral reef. Off which country?|The United States|Iceland|Italy|Egypt|It covers an area about three times the size of Yellowstone National Park.
`,
  },
};
