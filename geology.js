/* GEOLOGY for the first years of GCSE, and for anybody who likes rocks. It follows the content of the Eduqas GCSE (9-1) in Geology, checked on 30 December 2026, topic by topic, with some general knowledge at the end.
   Laid out exactly like questions.js:  level | question | right answer | wrong | wrong | wrong | why
   Sizes, hardness values and named examples are the ones in the syllabus. Topic names here must be different from the ones in the other question files. */
const GEOLOGY = {
  geomin: {
    name: 'Minerals',
    rows: `
e|What is a mineral?|A natural solid with its own chemical make-up|Any stone found on a beach|A mixture of several different rocks|A fossil that has turned to stone|Rocks are made of minerals. Granite, for example, is a mixture of quartz, feldspar and mica.
e|What does the Mohs scale measure?|Hardness|Density|Colour|Age|It runs from 1, which is talc, to 10, which is diamond.
e|Which mineral is the hardest on the Mohs scale?|Diamond|Quartz|Topaz|Calcite|Diamond is 10. Quartz is 7.
e|Which is the softest mineral on the Mohs scale?|Talc|Gypsum|Halite|Mica|You can scratch talc with a fingernail. It is used in talcum powder.
m|What is the hardness of a fingernail on the Mohs scale?|About 2.5|About 0.5|About 5.5|About 7|It scratches gypsum, which is 2, but not calcite, which is 3.
m|What is the hardness of a copper coin on the Mohs scale?|About 3.5|About 1.5|About 5.5|About 8|It will scratch calcite, which is 3.
m|What is the hardness of a steel pin on the Mohs scale?|About 5.5|About 2.5|About 3.5|About 9|It scratches calcite but not quartz, which is an easy way to tell them apart.
h|A mineral is scratched by a copper coin but not by a fingernail. What is its hardness?|About 3|About 1|About 5|About 7|A fingernail is about 2.5 and a coin is about 3.5, so it lies between them.
h|A white mineral cannot be scratched by a steel pin. Which one could it be?|Quartz|Calcite|Halite|Gypsum|Quartz is 7, which is harder than steel at about 5.5.
m|What is the streak of a mineral?|The colour of its powder|The lines on its surface|The way it reflects light|The shape of its crystals|You find it by rubbing the mineral on an unglazed white tile.
m|What colour is the streak of haematite?|Red-brown|Black|White|Bright green|The mineral itself can look silver-grey or black, so the streak is a very good test.
m|What colour is the streak of galena?|Grey|Yellow|Red-brown|White|Galena is the main ore of lead.
h|Why is streak often more useful than colour?|One mineral can come in many colours|Streak is easier to see at night|Colour changes when it rains|Streak shows how old a mineral is|Quartz can be clear, white, pink or purple, but its powder is always white.
e|What does lustre describe?|How a mineral shines|How heavy a mineral is|How a mineral smells|How a mineral dissolves|Words for it include metallic, glassy and dull.
m|What is the lustre of quartz?|Glassy|Metallic|Earthy|Silky|Another word for glassy is vitreous.
m|What is the lustre of fresh galena?|Metallic|Glassy|Pearly|Dull|It shines like polished metal.
m|What is cleavage in a mineral?|The way it splits along flat planes|The way it bends without breaking|The way it bubbles in acid|The way it changes colour in light|It happens where the bonds between the atoms are weaker.
m|Which mineral splits into thin, flexible sheets?|Mica|Quartz|Olivine|Garnet|It has one perfect cleavage.
m|Galena and halite both break into which shape?|Cubes|Needles|Thin sheets|Curved shells|They have three cleavages at right angles.
h|Which shape does calcite break into?|A rhomb, like a leaning box|A cube with square corners|A long, thin needle|A thin, bendy sheet|It has three cleavages that are not at right angles.
m|Quartz has no cleavage. How does it break?|With curved, shell-like surfaces|Into neat cubes with flat sides|Into thin, bendy sheets|Into perfect leaning boxes|This is called a conchoidal fracture. Glass and flint break in the same way.
e|Which mineral fizzes when you add dilute hydrochloric acid?|Calcite|Quartz|Feldspar|Mica|The bubbles are carbon dioxide.
m|Which gas is given off when acid is added to calcite?|Carbon dioxide|Oxygen|Hydrogen|Nitrogen|Calcite is calcium carbonate, and carbonates give off carbon dioxide with acid.
m|What is the chemical name for calcite?|Calcium carbonate|Sodium chloride|Silicon dioxide|Iron oxide|Its formula is CaCO₃.
h|What is the chemical name for quartz?|Silicon dioxide|Calcium carbonate|Lead sulphide|Iron oxide|Its formula is SiO₂.
m|What is the chemical name for halite?|Sodium chloride|Calcium sulphate|Lead sulphide|Magnesium oxide|It is rock salt, the same as the salt on your chips.
h|What is the chemical name for galena?|Lead sulphide|Iron oxide|Zinc carbonate|Copper sulphate|Its formula is PbS.
h|What is the chemical name for haematite?|Iron oxide|Iron sulphide|Lead sulphide|Aluminium oxide|Its formula is Fe₂O₃. It is an important ore of iron.
m|How does halite usually form?|When salty water evaporates|When lava cools quickly|When mud is squashed|When limestone is heated|Rocks made in this way are called evaporites.
h|Which of these minerals crystallises from cooling magma?|Feldspar|Halite|Gypsum|Haematite in veins|Quartz, mica, olivine and augite form from magma as well.
h|Which red mineral often grows when rocks are changed by heat and pressure?|Garnet|Halite|Olivine|Galena|Garnet crystals are common in schist.
h|What fills a hydrothermal vein?|Minerals left by hot, watery fluids|Sand blown in by the wind|Fossils washed in by floods|Lava that cooled at the surface|The fluids move through cracks, cool down and leave minerals behind.
h|What does gangue mean?|Worthless minerals found with an ore|A group of miners|The most valuable part of a vein|A crack filled with water|Quartz and calcite are common gangue minerals.
m|What is an ore?|Rock with enough metal to be worth mining|Any rock that contains crystals|A rock made only of one mineral|Metal that has been melted|Haematite is an ore of iron, and galena is an ore of lead.
m|Two samples are the same size, but the galena feels much heavier than the quartz. Why?|Galena is denser|Galena is harder|Galena is older|Galena is wetter|Judging weight in your hand like this is called hefting.
e|What is the formula for density?|Mass divided by volume|Volume divided by mass|Mass times volume|Mass plus volume|It is often given in grams per cubic centimetre.
h|A mineral has a mass of 150 g and a volume of 20 cm³. What is its density?|7.5 g/cm³|3.0 g/cm³|130 g/cm³|3,000 g/cm³|150 ÷ 20 = 7.5. That matches galena.
h|How can you find the volume of a lump of mineral with an uneven shape?|See how much water it displaces|Measure round it with string|Weigh it on a balance|Scratch it with a steel pin|Each millilitre of water pushed out is one cubic centimetre.
h|Which two minerals act as natural cement in sandstone?|Quartz and calcite|Olivine and augite|Galena and garnet|Mica and halite|They grow from water in the spaces between the grains.
h|Which mineral is pale, breaks along two cleavages at about 90°, and is common in granite?|Feldspar|Galena|Olivine|Haematite|It is often pink or white, and has a hardness of 6.
m|Which green mineral is common in peridotite?|Olivine|Calcite|Halite|Gypsum|Its name comes from its olive green colour.
m|Which mineral tastes salty?|Halite|Quartz|Calcite|Galena|Never taste samples in class, though. Some minerals, such as galena, are poisonous.
`,
  },
  geoign: {
    name: 'Igneous rocks and volcanoes',
    rows: `
e|How do igneous rocks form?|Molten rock cools and sets hard|Sand is squashed together|Rocks are changed by heat without melting|Sea creatures pile up on the sea bed|Igneous comes from the Latin word for fire.
e|What is molten rock called while it is still under the ground?|Magma|Lava|Ash|Mantle|It is called lava once it reaches the surface.
e|What decides the size of the crystals in an igneous rock?|How fast it cooled|How old it is|How deep the sea was|How hard it rained|Slow cooling gives crystals more time to grow.
e|Granite has large crystals. What does this tell you?|It cooled slowly underground|It cooled quickly in the air|It formed in a desert|It was laid down by a river|It can take many thousands of years for a large body of magma to cool.
e|Basalt has tiny crystals. What does this tell you?|It cooled quickly|It cooled very slowly|It never melted|It formed under a glacier|Lava loses heat fast at the surface or in the sea.
m|How big are the crystals in a coarse-grained igneous rock, at GCSE?|More than 3 mm|Less than 1 mm|Exactly 2 mm|More than 3 cm|Fine means less than 1 mm, and medium is in between.
m|How big are the crystals in a fine-grained igneous rock, at GCSE?|Less than 1 mm|1 to 3 mm|More than 3 mm|More than 1 cm|You usually need a hand lens to see them.
m|Which igneous rock is pale, coarse-grained and contains quartz, feldspar and mica?|Granite|Basalt|Peridotite|Andesite|Dartmoor and Land's End are made of it.
m|Which igneous rock is dark, fine-grained and makes up the ocean floor?|Basalt|Granite|Andesite|Marble|The Giant's Causeway is made of it too.
h|Which coarse, green igneous rock makes up much of the upper mantle?|Peridotite|Granite|Andesite|Slate|It is rich in olivine.
m|Which igneous rock is named after a mountain range in South America?|Andesite|Basalt|Granite|Peridotite|It comes from volcanoes above subduction zones, such as those in the Andes.
h|What does equigranular mean?|All the crystals are about the same size|All the crystals are round|The rock has two crystal sizes|The rock has no crystals at all|It shows that the rock cooled at a steady rate.
h|What is a porphyritic texture?|Large crystals set in finer ones|Crystals all of one size|Holes left by gas bubbles|Crystals in wavy bands|It shows that the magma cooled in two stages.
h|What does a porphyritic texture tell you about how a rock cooled?|Slowly at first, and then quickly|Quickly at first, and then slowly|At the same speed all the way|It melted twice and never set|The large crystals grew deep down, and the rest set fast nearer the surface.
h|What are the large crystals in a porphyritic rock called?|Phenocrysts|Vesicles|Xenoliths|Septa|The finer part around them is called the groundmass.
m|What are vesicles?|Holes left by gas bubbles in lava|Large crystals in granite|Cracks made by frost|Pieces of older rock|Pumice has so many of them that it can float.
h|What is a xenolith?|A piece of older rock caught up in magma|A large crystal that grew slowly in magma|A gas bubble trapped in cooling lava|A mineral vein cutting through granite|The name means foreign rock.
m|What does viscosity mean?|How thick and sticky a liquid is|How hot a liquid is|How heavy a rock is|How fast a crystal grows|Treacle has a high viscosity, and water has a low one.
h|What makes lava more viscous?|More silica and a lower temperature|Less silica and a higher temperature|More iron and more water|A steeper slope|Hot basalt lava is low in silica, so it is runny.
m|Which lava is the runniest?|Basaltic lava|Granitic lava|Andesitic lava|They are all the same|It is hot, at about 1,100 to 1,200°C, and low in silica.
m|What shape of volcano does runny lava build?|A wide shield with gentle slopes|A tall cone with steep sides|A deep round hole|A thin tower of rock|Mauna Loa and Kilauea in Hawaii are shield volcanoes.
m|What shape of volcano does sticky lava and ash build?|A steep composite cone|A low, wide shield|A flat plain|A long crack in the ground|Pinatubo and Mount St Helens are examples.
m|Which of these is a shield volcano?|Mauna Loa|Mount St Helens|Pinatubo|Mount Fuji|It is in Hawaii, and is one of the largest volcanoes on Earth.
m|Which of these is a composite volcano?|Mount St Helens|Kilauea|Mauna Loa|The Giant's Causeway|It erupted violently in the United States in 1980.
h|Why do volcanoes with sticky magma erupt violently?|Gas cannot escape easily, so pressure builds up|The magma is hotter than any other|The lava runs down too quickly|They are always under the sea|In runny magma, the gas bubbles out more gently.
m|What is a fissure eruption?|Lava pouring from a long crack|Ash blasting from one round vent|A volcano that collapses|Steam rising from a lake|These eruptions are fairly gentle, and are common in Iceland.
h|What are pillow lavas evidence of?|Lava that erupted under water|Lava that cooled in a desert|A very violent explosion|Magma that cooled deep down|The outside of each blob chills at once and makes a rounded shape.
m|What are the six-sided pillars of rock at the Giant's Causeway called?|Columnar joints|Pillow lavas|Cross beds|Slickensides|They formed as lava cooled, shrank and cracked.
h|Why does columnar jointing form?|Lava shrinks as it cools|Lava is squeezed by folding|Waves wear the rock away|Crystals grow too large|The cracks meet at angles of about 120°, which often makes hexagons.
m|What is a sill?|A sheet of igneous rock that lies between the layers|A sheet of igneous rock that cuts across the layers|A large dome of granite|A lava flow under the sea|The Whin Sill, under part of Hadrian's Wall, is a famous one.
m|What is a dyke in geology?|A sheet of igneous rock that cuts across the layers|A sheet of igneous rock between the layers|A bank built to stop floods|A crater full of lava|Dykes are often steep. Sills run along the bedding.
h|What is a pluton?|A large body of igneous rock that cooled deep down|A small volcano on the sea bed|A flat sheet of lava|A lump of rock thrown from a volcano|Many are made of granite.
m|What does intrusive mean?|It set underground|It erupted at the surface|It formed under a glacier|It was carried by a river|Sills, dykes and plutons are intrusive. Lava flows are extrusive.
h|What is a chilled margin?|The fine-grained edge of an intrusion|The coldest part of a glacier|The coarse centre of a dyke|A layer of ice in a lava flow|The edge cooled fast against the cold rock beside it.
h|What is a baked margin?|Older rock that was heated by an intrusion|The coarse centre of a large pluton|The fine-grained edge of the intrusion itself|Mud that was dried and cracked by the Sun|It shows that the intrusion is younger than the rock around it.
h|How can you tell a sill from a buried lava flow?|A sill has baked the rock above it as well as below|A sill has gas bubbles and a rough, broken top|A sill is always made of granite, and lava of basalt|A sill cuts across the beds at a steep angle|There was no rock on top of a lava flow when it was hot.
m|In the jelly lava experiment, what happens when the jelly is warmer?|It flows faster|It flows more slowly|It does not move|It turns to crystals|Warmer jelly is less viscous, just as hotter lava is.
m|In the jelly lava experiment, why should you change only one thing at a time?|So that the test is fair|So that it finishes sooner|So that the jelly stays cold|So that the slope is steep|If you change both the slope and the temperature, you cannot tell which one mattered.
m|What is pumice?|A very light rock full of gas bubbles|A heavy rock full of iron|A limestone made of shells|A type of coal|It is a frothy volcanic glass, and people use it to rub hard skin off their feet.
h|What is obsidian?|Volcanic glass|A black limestone|A type of slate|Burnt sandstone|It cooled so fast that no crystals had time to grow.
m|What is volcanic ash made of?|Tiny pieces of rock and glass|Burnt wood and other plants|Soot from burning gas|Fine salt from sea water|It is sharp and heavy, and very different from ash in a fireplace.
m|What is a caldera?|A huge hollow left when a volcano collapses|A small vent on a volcano's side|A river of mud|A lake of lava that never cools|The ground falls in when the magma chamber empties.
h|Order these by crystal size, largest first.|Granite, medium-grained rock, basalt|Basalt, medium-grained rock, granite|Basalt, granite, medium-grained rock|Medium-grained rock, granite, basalt|Granite cooled the most slowly, so it has the largest crystals.
`,
  },
  geosed: {
    name: 'Sedimentary rocks',
    rows: `
e|How do most sedimentary rocks form?|Layers of sediment are squashed and cemented|Magma cools slowly under the ground|Older rocks are changed by heat and pressure|Lava sets quickly when it reaches the sea|Compaction squashes the grains together, and minerals then cement them.
e|What is weathering?|Rock breaking down where it is|Rock being carried away|Sediment being dropped|Rock being melted|Erosion is different, because it moves the pieces.
e|What is erosion?|Wearing rock away and moving it|Rock breaking down without moving|Sediment turning into rock|Lava cooling|Rivers, waves, wind and ice all do it.
e|What is deposition?|Sediment being dropped|Sediment being picked up|Rock being folded|Rock being melted|It happens when water, wind or ice loses energy.
m|How does freeze-thaw weathering work?|Water freezes in cracks and expands|Ice scrapes the surface smooth|Acid rain dissolves the rock|Roots push the rock apart|Water grows by about 9% as it turns to ice.
m|Which type of weathering dissolves limestone?|Carbonation|Freeze-thaw|Abrasion|Attrition|Rain takes in carbon dioxide and becomes a weak acid.
m|Which type of weathering do plant roots cause?|Biological|Chemical only|Glacial|Volcanic|They grow into cracks and force them open.
m|What is abrasion?|Rock being scraped by the sediment that is carried past|Pieces of sediment knocking into each other|Rock dissolving in water|The force of water alone|It works like sandpaper.
m|What is attrition?|Pieces of sediment knocking together and getting smaller|Sediment scraping and wearing away the river bed|Water dissolving minerals and carrying them away|Water being forced into cracks and breaking the rock|This is why pebbles become round.
m|What is hydraulic action?|The force of moving water breaking rock|Sand and stones scraping the bed and banks|Weak acid in water dissolving limestone|Pebbles knocking into each other|Waves squeeze air into cracks in cliffs.
e|What happens to pebbles as a river carries them further?|They become smaller and rounder|They become larger and sharper|They stay exactly the same|They turn into crystals|The corners are knocked off by attrition.
m|What does well sorted mean?|The grains are all about the same size|The grains are many different sizes|The grains are all sharp|The layers are in the right order|Wind sorts sand very well, but a glacier hardly sorts anything.
m|What do large pebbles in a rock tell you about the water that carried them?|It had a lot of energy|It had very little energy|It was very salty|It was still|Slow water can only carry fine mud.
m|Where would you expect mud to settle?|In still, quiet water|In a fast mountain stream|On a stormy beach|At a waterfall|Tiny grains need very low energy before they can sink.
m|Which rock is made of angular pieces larger than 2 mm?|Breccia|Conglomerate|Shale|Sandstone|The sharp corners show that the pieces did not travel far, as on a scree slope.
m|Which rock is made of rounded pebbles larger than 2 mm?|Conglomerate|Breccia|Shale|Limestone|The round shape shows that they were carried a long way or rolled about by waves.
m|What is the difference between breccia and conglomerate?|The shape of the pieces|The size of the pieces|The age of the rock|The colour of the rock|Breccia has angular pieces, and conglomerate has rounded ones.
m|Which rock is very fine-grained and splits into thin layers?|Shale|Conglomerate|Breccia|Granite|Its grains are smaller than 1/16 mm.
m|How small are the grains in a fine-grained sedimentary rock, at GCSE?|Less than 1/16 mm|Less than 2 mm|Less than 1 cm|Less than 3 mm|You cannot see them without a microscope.
m|Which sedimentary rock fizzes with dilute acid?|Limestone|Sandstone made of quartz|Shale|Coal|It is made mostly of calcite.
m|What is limestone often made from?|Shells and skeletons of sea creatures|Grains of quartz from old deserts|Layers of ash from volcanoes|Remains of trees from swamps|These creatures take calcium carbonate from the water.
m|What is chalk?|A pure, white, fine limestone|A soft white sandstone|A type of salt|A pale volcanic rock|It is made of the remains of microscopic algae.
m|What is coal made from?|Plants that were buried in swamps|The shells of sea creatures|Volcanic ash|Animal bones|Most coal in Britain formed in the Carboniferous period.
m|Which of these is an evaporite?|Gypsum|Shale|Basalt|Coal|Evaporites are left behind when salty water dries up.
m|What do thick beds of halite tell you about the past?|A salty lake or sea dried up in a hot place|The area was covered by a glacier|A volcano erupted under water|A large river reached the sea|There is a lot of it under Cheshire.
h|What is tillite?|Hardened sediment left by glaciers|A desert sandstone|A rock made of plant remains|Lava with many holes|It has a mixture of sizes, from clay to boulders, and is very badly sorted.
h|Which feature shows the direction of an ancient wind or current?|Cross bedding|Desiccation cracks|Cleavage|Vesicles|The sloping layers dip in the direction in which the wind or water was flowing.
m|Large-scale cross bedding in red, well-rounded sandstone suggests which place?|Desert dunes|A deep ocean|A coral reef|A swamp|The red colour comes from iron oxide on the grains.
h|What is graded bedding?|Coarse grains at the bottom, and finer ones above|Fine grains at the bottom, and coarser ones above|Sloping layers inside a bed|Grains that are all one size|The heaviest grains settle first as the current slows.
m|What do desiccation cracks show?|Mud dried out in the Sun|Water was very deep|Lava cooled quickly|Rock was folded|They are also called mud cracks.
m|What do ripple marks in a rock show?|Water or wind moved over sand|Rock was heated by magma|Mud dried in the Sun|A glacier scraped past|You can see new ones forming on a beach today.
h|How can you tell ripples made by waves from ripples made by a current?|Wave ripples are the same on both sides|Wave ripples are always larger|Current ripples are the same on both sides|Current ripples only form in deserts|A current makes one gentle side and one steep side.
h|What is a turbidite?|A deposit from an underwater avalanche of sediment|A limestone built by corals in a warm, shallow sea|A sandstone laid down by the wind in a desert|A mixture of clay and boulders left by a glacier|Turbidites often show graded bedding, and form in deep seas.
h|Which rock suggests a deep, quiet sea with little oxygen?|Black shale|Conglomerate|Desert sandstone|Breccia|Dead plankton did not rot completely, and made the mud black.
m|What does porosity mean?|How much space there is between the grains|How easily water passes through|How hard the grains are|How well the grains are cemented|It is usually given as a percentage.
h|What does permeability mean?|How easily fluid can flow through a rock|How many holes there are in a rock|How heavy a rock is when wet|How fast a rock wears away|The spaces have to be joined up for water to get through.
h|Clay has many tiny pores. Why is it still impermeable?|The pores are too small and badly connected|It has no water in it|The grains are too large|It is always cemented by quartz|So high porosity does not always mean high permeability.
h|What happens to porosity when a sandstone is well cemented?|It falls|It rises|It stays the same|It doubles|Minerals fill the spaces between the grains.
h|A dry rock has a mass of 200 g, and 210 g when full of water. Its volume is 50 cm³. What is its porosity?|20%|5%|10%|50%|The rock holds 10 g of water, which is 10 cm³. 10 ÷ 50 = 20%.
m|Which environment produces breccia at the foot of a cliff?|A scree slope|A deep ocean|A coral reef|A river delta|Frost breaks off sharp pieces, and they fall in a heap.
h|Which list matches a river delta?|Sandstone, shale and coal|Halite and gypsum|Tillite and boulders|Basalt and pumice|Swamps on the top of the delta can turn into coal.
h|In a graphic log, what does the width of each bed usually show?|Grain size|Age|Colour|Porosity|The height shows how thick the bed is.
e|What are the flat layers in sedimentary rock called?|Beds|Joints|Veins|Folds|The surfaces between them are called bedding planes.
m|What is lamination?|Very thin layers, less than 1 cm thick|Layers more than 1 metre thick|Layers that have been folded|Cracks filled with minerals|Shale often shows it.
`,
  },
  geofos: {
    name: 'Fossils and life on Earth',
    rows: `
e|What is a fossil?|Remains or traces of ancient life in rock|Any very old rock|A crystal shaped like an animal|The bones of an animal that died last year|They include shells, bones, leaves, footprints and burrows.
e|In which type of rock are most fossils found?|Sedimentary|Igneous|Metamorphic|Volcanic|Heat and pressure destroy most fossils in the other types.
e|What is a trace fossil?|A sign of life, such as a footprint|A fossil that is hard to see|A bone that has broken|A fossil drawn on paper|Burrows and fossil droppings count as well.
m|What do reef-building corals tell you about an ancient environment?|It was a warm, shallow sea|It was a cold, deep ocean|It was a hot desert|It was a freshwater lake|They need sunlight for the algae that live inside them.
m|Where did trilobites live?|In the sea|On dry land|In rivers|In trees|They were relatives of crabs, insects and spiders.
h|What are the three parts of a trilobite, from front to back?|Cephalon, thorax, pygidium|Thorax, cephalon, pygidium|Pygidium, cephalon, thorax|Septa, thorax, stipe|The cephalon is the head and the pygidium is the tail.
m|What is the pygidium of a trilobite?|Its tail|Its head|Its eye|Its leg|It is a set of segments joined together.
m|What is the cephalon of a trilobite?|Its head|Its tail|Its middle|Its shell opening|The eyes are on it.
m|What are the thin walls inside a coral called?|Septa|Stipes|Sutures|Segments|They spread out from the centre like the spokes of a wheel.
h|What is the wavy line on an ammonite's shell, where the inner walls meet the outside?|The suture line|The strike line|The growth ring|The axial plane|It became more and more complicated as ammonites evolved.
m|Which living animal is most like an ammonite?|The nautilus|The snail|The crab|The starfish|Ammonites were related to squid and octopuses, and not to snails.
h|Which cephalopods had the simplest, zigzag suture lines?|Goniatites|Ammonites|Ceratites|Belemnites|Goniatites came first, then ceratites, and then ammonites.
h|Put these in order, oldest first.|Goniatites, ceratites, ammonites|Ammonites, ceratites, goniatites|Ceratites, ammonites, goniatites|Ammonites, goniatites, ceratites|Their suture lines became more complicated over time.
m|What do graptolites often look like in rock?|Pencil marks or tiny saw blades|Coiled shells with wavy lines|Woodlice with three parts|Cups with walls like wheel spokes|Their name means writing on the rocks.
h|What are the branches of a graptolite called?|Stipes|Septa|Limbs|Sutures|The tiny cups along them, where the animals lived, are called thecae.
h|What are the thecae of a graptolite?|Little cups where the animals lived|Long branches that held it together|Thin walls that divided the shell|Segments along the middle of the body|They sit along the stipes, and give the saw-tooth look.
h|What are graptolites used to date?|Lower Palaeozoic rocks|Cretaceous rocks|Ice Age gravels|Modern beaches|They changed quickly, floated in the sea, and spread all over the world.
h|What makes a good zone fossil?|It lived for a short time but over a wide area|It lived for a long time in one small place|It is very rare|It lived only on land|It also needs to be common and easy to recognise.
m|What do fossil footprints usually show?|An animal walked on land or soft mud|An animal swam in deep water|A plant grew there|A volcano erupted|They can also tell you how fast an animal moved.
m|What do fossil burrows usually suggest at GCSE?|A shallow sea|A high mountain|A deep desert|A lava flow|Animals dug into the soft sediment to hide or to feed.
m|What can fossil plants tell geologists about?|The climate in the past|The speed of earthquakes|The depth of the mantle|The hardness of minerals|Tropical plants, for example, show that it was once warm and wet.
m|Why are soft-bodied animals rare as fossils?|They rot before they can be buried|They never lived in the sea|They are always too small|They turn into crystals|Hard parts such as shells, teeth and bones last much longer.
m|Which condition gives the best chance of becoming a fossil?|Quick burial in fine sediment|Lying on the surface for years|Being carried down a fast river|Being covered by hot lava|It keeps out scavengers and oxygen.
h|Why is the fossil record incomplete?|Most living things never became fossils|Fossils only formed in one period|Scientists have found them all|Rocks cannot hold fossils for long|It is also biased towards sea creatures with hard shells.
m|About when did life begin on Earth?|3,500 million years ago|65 million years ago|540 million years ago|4,600 years ago|That is about a billion years after the Earth formed.
m|Where may life on Earth have started?|Around hot springs on the sea floor|In cold lakes on high mountains|In hot, dry sand in deserts|Inside ice sheets at the poles|Black smokers release hot water full of minerals.
m|What was the first life on Earth like?|Single cells|Small fish|Ferns|Worms|Bigger, many-celled life came much later.
m|Which is the correct order, earliest first?|Fish, amphibians, reptiles, mammals|Reptiles, fish, mammals, amphibians|Mammals, reptiles, amphibians, fish|Amphibians, fish, reptiles, mammals|Birds came later still, and humans are very recent.
h|What does a cladogram show?|How living things are related|How old a rock is|Where fossils are found|How a fossil is preserved|Each branching point stands for a shared ancestor.
m|What is the Burgess Shale in Canada famous for?|Fossils that show soft parts|The largest dinosaur|The first birds|Fossils of early humans|The animals lived about 508 million years ago, in the Cambrian period.
m|Which fossil has feathers like a bird, and teeth and a bony tail like a reptile?|Archaeopteryx|Tyrannosaurus|Ichthyosaurus|Trilobite|It comes from the Jurassic of Germany, and shows a link between reptiles and birds.
m|What does the skeleton of Lucy show?|Early human relatives walked upright|Early humans could fly|Dinosaurs lived with people|Humans came from Europe|She was found in Ethiopia, and lived about 3.2 million years ago.
m|Why is it hard to work out what a dinosaur looked like?|Often only a few scattered bones are found|Their bones were made of metal|They have no living relatives|All of their fossils are footprints|Muscles, skin and colours hardly ever survive.
e|What is a mass extinction?|Many species dying out in a short time|One species dying out slowly|Many animals moving to a new place|One species changing into another|There have been five big ones.
h|Which mass extinction killed the dinosaurs, except for birds?|Cretaceous–Palaeogene|Permian–Triassic|End of the Ordovician|End of the Devonian|It is written K/Pg for short, and happened 66 million years ago.
m|Where is the crater of the asteroid linked to the end of the dinosaurs?|Mexico|India|Russia|South Africa|It is called Chicxulub, and is about 180 kilometres wide.
h|Which volcanic eruptions may also have helped to end the age of the dinosaurs?|Flood basalts in India|Vesuvius in Italy|Krakatoa in Indonesia|Hekla in Iceland|They are called the Deccan Traps.
h|Which metal, rare on Earth but common in asteroids, is found in the layer at the end of the Cretaceous?|Iridium|Iron|Copper|Tin|A thin clay layer rich in it is found all over the world.
h|Which mass extinction was the worst of all?|The one at the end of the Permian|The one at the end of the Cretaceous|The one at the end of the Triassic|The one at the end of the Ordovician|About 252 million years ago, most kinds of sea creature died out.
m|What is a mould fossil?|The hollow shape left when a shell dissolves|The original shell, kept unchanged in rock|Minerals that have filled a hollow shape|A thin film of carbon left by a leaf|If minerals fill the hollow, the copy is called a cast.
m|Finding a marine fossil on top of a mountain tells you what?|The rock formed under the sea and was lifted up|The sea was once as deep as the mountain is high|A flood carried the fossil up the mountain|The fossil is younger than the mountain|There are sea fossils near the top of Mount Everest.
h|Fossils in a limestone are broken into tiny pieces. What does this suggest?|Waves or currents had a lot of energy|The water was completely still|The animals were very old|The rock was melted|Whole, unbroken fossils suggest quiet water.
`,
  },
  geomet: {
    name: 'Metamorphic rocks and structures',
    rows: `
e|How do metamorphic rocks form?|Rock is changed by heat or pressure without melting|Rock melts completely, and then cools into crystals|Rock is broken up, carried away and cemented|Rock dissolves in the sea and is left as it dries|If it melted, the new rock would be igneous.
m|What happens to the minerals during metamorphism?|They recrystallise|They wash away|They melt completely|They turn into fossils|New crystals grow while the rock is still solid.
e|Which metamorphic rock is made from limestone?|Marble|Slate|Schist|Metaquartzite|It still fizzes with acid, because it is still made of calcite.
h|Which metamorphic rock is made from sandstone?|Metaquartzite|Marble|Slate|Schist|The quartz grains grow into each other and lock together.
e|Which metamorphic rock is made from shale or mudstone?|Slate|Marble|Metaquartzite|Granite|With more heat and pressure it becomes schist.
e|What is slate often used for?|Roof tiles|Road salt|Window glass|Pencil leads|It splits into thin, strong, waterproof sheets.
h|What does foliated mean?|The minerals are lined up in layers|The rock contains leaves|The crystals are all round|The rock has holes in it|Pressure from one direction makes flat minerals such as mica line up.
m|Which of these rocks is foliated?|Schist|Marble|Metaquartzite|Limestone|Its large mica crystals make it sparkle.
h|Which of these rocks is not foliated?|Marble|Slate|Schist|Phyllite|Calcite crystals are not flat, so they do not line up.
h|What is slaty cleavage?|The way slate splits along lined-up minerals|The layers in which the mud was laid down|Cracks made by frost|A type of fault|It forms at right angles to the pressure, and often cuts across the old bedding.
m|What is contact metamorphism caused by?|Heat from magma nearby|The weight of a glacier|Pressure from colliding plates only|Acid rain|It affects a fairly small area around an intrusion.
h|What is a metamorphic aureole?|The baked zone around an intrusion|A ring of coral|The rim of a volcano|A circle of folded mountains|It is wider around large intrusions, because they stay hot for longer.
m|What is regional metamorphism caused by?|Heat and pressure over a large area as mountains form|Heat from one intrusion baking the rock beside it|Pressure from the weight of a thick ice sheet|Hot water moving through a single crack|It affects huge areas where plates collide.
h|Which rock shows the highest grade of metamorphism?|Schist|Slate|Shale|Mudstone|The order is shale, slate and then schist.
h|A slate contains a squashed trilobite. What does this prove?|It was once a sedimentary rock|It was once lava|It formed on the Moon|It has never been heated|Fossils can survive gentle metamorphism, but they are often bent out of shape.
h|Why does marble have no fossils, when limestone often does?|Recrystallising destroys them|Marble is always older|Marble forms on land|Acid dissolves them|The calcite grows into new, interlocking crystals.
e|What makes rocks fold?|Compression|Tension|Rain|Sunlight|They are squeezed slowly from the sides while they are deep down and warm.
e|What is an upfold shaped like an arch called?|Antiform|Synform|Fault|Graben|Think of the letter A, which is an arch.
e|What is a downfold shaped like a trough called?|Synform|Antiform|Sill|Dyke|Think of a sink.
m|What are the sides of a fold called?|Limbs|Legs|Wings|Walls|They meet at the hinge.
h|What does the axial plane of a fold do?|It divides the fold into two halves|It joins two faults|It marks the top of a bed|It shows where rock melted|Its line on a map is called the axial plane trace.
e|What is a fault?|A crack where rock has moved|A bend in the layers|A mistake on a map|A gap between two beds|If there has been no movement, it is called a joint.
m|What is the difference between a joint and a fault?|Rock has moved along a fault, but not along a joint|Rock has moved along a joint, but not along a fault|Joints are always larger|Faults are only found in limestone|Both of them are cracks.
m|Which type of force makes a normal fault?|Tension|Compression|Shear|Gravity alone|The rock is pulled apart, and one side slips down.
m|Which type of force makes a reverse fault?|Compression|Tension|Shear|Friction|The rock is squeezed, and one side is pushed up over the other.
m|Which type of force makes a strike-slip fault?|Shear|Tension|Compression|Buoyancy|The two sides slide past each other sideways.
h|What is a thrust fault?|A reverse fault at a low angle|A steep normal fault|A fault with no movement|A fault under the sea|Rock can be pushed for many kilometres. The Moine Thrust in Scotland is famous.
m|In a normal fault, what happens to the block above the fault?|It moves down|It moves up|It moves sideways|It stays still|The block above the sloping fault is called the hanging wall.
h|How does a normal fault change the length of the crust?|It makes it longer|It makes it shorter|It makes no difference|It makes it thicker|Beds are pulled apart, which leaves a gap when you look from above.
h|A borehole goes through the same bed twice. Which fault could explain it?|A reverse fault|A normal fault|A joint|A strike-slip fault|One side has been pushed on top of the other, so the bed is repeated.
m|What is the dip of a bed?|The steepest angle at which it slopes|The compass direction of a level line on it|The thickness from top to bottom|The angle between two joints in it|You measure it with a clinometer.
h|What is the strike of a bed?|The direction of a level line along it|The angle at which it slopes|The speed at which it formed|The force that bent it|It is at right angles to the direction of dip.
h|What is the angle between strike and dip direction?|90°|45°|60°|180°|Water poured on the bed would run down the dip direction.
m|Which tool measures dip and strike?|Compass clinometer|Seismometer|Barometer|Hand lens|The compass part gives the strike, and the clinometer part gives the dip.
h|A geologist writes 188/42/E. What is the dip?|42°|188°|90°|18°|188 is the strike, 42 is the dip in degrees, and E is the direction of dip.
m|What is the dip of a bed that is completely flat?|0°|45°|90°|180°|A vertical bed has a dip of 90°.
h|What is apparent dip?|A smaller angle seen when a cliff is not in line with the true dip|The largest angle that can be measured anywhere on the bed|The angle of a bed before it was tilted by earth movements|The angle between a bed and the fault that cuts across it|True dip is always the largest angle that you can measure.
h|What is an unconformity?|A gap in the rock record|A very straight fault|A fold that has turned over|A layer of volcanic ash|Time is missing, because rock was worn away or was never laid down.
h|What is the correct order of events for an angular unconformity?|Deposit, tilt and lift, erode, deposit again|Deposit, erode, tilt and lift, melt|Erode, deposit, deposit again, tilt and lift|Tilt and lift, deposit, deposit again, erode|The older beds slope at a different angle from the younger ones on top.
h|Where did James Hutton see a famous unconformity in 1788?|Siccar Point|Stonehenge|Ben Nevis|Lyme Regis|It is on the coast of south-east Scotland.
m|Which is the most important rule for safe fieldwork at the coast?|Check the tide times|Climb the cliff for a better view|Work alone|Stand under overhangs|You should also wear a helmet near cliffs, and tell somebody where you are.
m|Which safety item should you wear when hammering rock?|Goggles|Sunglasses|Ear muffs|A scarf|Splinters of rock can fly into your eyes. Only hammer where you are allowed to.
`,
  },
  geoplate: {
    name: 'Plate tectonics',
    rows: `
e|What are the three main layers of the Earth, from the outside in?|Crust, mantle, core|Mantle, crust, core|Core, crust, mantle|Crust, core, mantle|These are based on what each layer is made of.
e|Which is the thinnest layer of the Earth?|The crust|The mantle|The outer core|The inner core|If the Earth were an apple, the crust would be about as thick as its skin.
m|What is the core of the Earth mostly made of?|Iron and nickel|Granite|Lead and gold|Peridotite|Iron meteorites give us a clue about this.
m|Which part of the Earth is liquid?|The outer core|The inner core|The crust|The whole mantle|The inner core is solid because of the enormous pressure.
h|What is the lithosphere?|The rigid outer layer, made of crust and upper mantle|The weaker layer below the plates, which can flow slowly|The outer part of the core, made of liquid iron and nickel|The thin outer skin only, made of granite and basalt|It is broken up into the tectonic plates.
h|What is the asthenosphere?|The weaker layer under the lithosphere|The outer part of the core|The layer of air near the ground|The ocean floor|It is solid, but it can flow very slowly.
h|How does oceanic crust compare with continental crust?|Thinner and denser|Thicker and denser|Thinner and less dense|Thicker and less dense|It is made of basalt, and continental crust is mostly like granite.
m|About how thick is oceanic crust?|7 km|70 km|700 km|70 m|Continental crust is about 35 km on average, and up to about 70 km under mountains.
e|About how fast do tectonic plates move?|A few centimetres a year|A few metres a day|A few kilometres a year|They do not move|That is about as fast as your fingernails grow.
m|Who suggested the idea of continental drift in the early 1900s?|Alfred Wegener|Charles Darwin|James Hutton|Harry Hess|He published his famous book about it in 1915.
h|What was wrong with Wegener's idea, according to other scientists?|He could not explain how continents moved|He had no evidence at all|He thought that the Earth was flat|He used fossils that were fake|A good explanation only came in the 1960s.
h|What did Harry Hess suggest in about 1960?|The sea floor spreads apart|Continents are made of basalt|The Earth is shrinking|Volcanoes are caused by burning coal|New crust forms at ocean ridges and moves away on both sides.
h|What did Vine and Matthews explain in 1963?|Magnetic stripes on the sea floor|The jigsaw fit of the continents|The age of the Earth|How fossils form|Rocks record the direction of the Earth's magnetic field when they cool.
h|Which geologist described transform faults in 1965?|J. Tuzo Wilson|Alfred Wegener|Arthur Holmes|Mary Anning|He also helped to explain hot spots such as Hawaii.
m|Which two continents fit together best like a jigsaw?|South America and Africa|North America and Australia|Europe and Antarctica|Asia and South America|The fit is even better at the edge of the continental shelf.
m|How do fossils support the idea that continents have moved?|The same land animals are found on continents far apart|Every continent has its own fossils, found nowhere else|Fossils of sea creatures are found in every ocean|Older fossils are always found nearer to the Equator|Mesosaurus, a small reptile, is found in both Brazil and southern Africa.
m|What do magnetic stripes on the sea floor look like?|A matching pattern on each side of the ridge|A different pattern on each side of the ridge|Circles that spread out from each island|Stripes that all have the same direction|The Earth's magnetic field has flipped many times.
m|Where is the youngest rock on the ocean floor?|At the ocean ridge|Next to the continents|In the trenches|In the middle of the abyssal plain|It gets older as you move away on either side.
h|About how old is the oldest ocean floor in the main oceans?|Under 200 million years|About 4,600 million years|About 2 million years|About 1,000 million years|Older ocean floor has been destroyed at subduction zones.
h|How can GPS show that plates are moving?|It measures tiny changes in position over years|It records the waves made by earthquakes|It measures the heat coming from the rocks|It photographs magma under the ridges|Satellites can measure movements of just a few millimetres.
e|What happens at a divergent plate boundary?|Plates move apart|Plates move together|Plates slide past each other|Plates stop moving|New crust is made there.
e|What happens at a convergent plate boundary?|Plates move together|Plates move apart|Plates slide past each other|Plates spin|One plate may sink, or both may crumple into mountains.
e|What happens at a conservative plate boundary?|Plates slide past each other|Plates move apart|Plates move together|Plates melt|Crust is neither made nor destroyed.
m|Which is an example of a divergent boundary?|The Mid-Atlantic Ridge|The Andes|The Himalayas|The San Andreas Fault|It rises above the sea in Iceland.
m|Which is an example of a conservative boundary?|The San Andreas Fault|The Mid-Atlantic Ridge|The Andes|Java and Sumatra|It is in California.
m|Which mountains formed where two continents collided?|The Himalayas|The Andes|Hawaii|The Mid-Atlantic Ridge|India has been pushing into Asia for about 50 million years.
m|Which mountains formed where an ocean plate sinks under a continent?|The Andes|The Himalayas|The Alps|The Pennines|The Nazca plate is sinking under South America.
m|Which feature forms where one ocean plate sinks under another?|An island arc and a trench|A rift valley|A shield of old rock|A coral reef|Java and Sumatra, and parts of the Caribbean, are examples.
m|What is subduction?|One plate sinking beneath another|Two plates pulling apart|A volcano collapsing|Sediment filling a sea|The denser plate goes down into the mantle.
h|Why does oceanic crust sink under continental crust?|It is denser|It is lighter|It is wetter|It is thicker|Oceanic crust is basalt, and continental crust is less dense.
m|What marks the place where a plate begins to sink?|An ocean trench|An ocean ridge|A rift valley|A shield volcano|The Mariana Trench is nearly 11 km deep.
h|What is the Benioff zone?|A sloping zone of earthquakes along a sinking plate|A line of volcanoes along the top of an ocean ridge|A flat zone of weak rock at the bottom of the plates|A strip of baked rock around a large intrusion|The earthquakes get deeper as you move away from the trench.
h|Which type of magma is common at subduction zones?|Andesitic|Only basaltic|Pure iron|None at all|It is more viscous than basalt, so eruptions are often violent.
h|Why are there few volcanoes at conservative boundaries?|No plate is sinking or pulling apart to make magma|The plates there are too cold to have any magma below|The plates move too quickly for magma to rise|The crust there is made of granite, which cannot melt|They can still have very powerful earthquakes.
h|Why are there no active volcanoes in the Himalayas?|Two continents are colliding, and neither sinks deep enough|Two plates are sliding past each other without any friction|The mountains are so high that magma freezes inside them|The plates there are moving apart, so there is no pressure|Some crust melts deep down and makes granite.
m|Which rock erupts at ocean ridges?|Basalt|Granite|Andesite|Limestone|It often forms pillow lavas, because it erupts under water.
m|Where is heat flow from the Earth highest?|At ocean ridges|At ocean trenches|In the middle of old continents|At the North Pole|Hot mantle is close to the surface there.
m|What is a rift valley?|Land that sinks between faults as a continent pulls apart|A U-shaped valley that was carved out by a glacier|A deep trench made where one plate sinks under another|A V-shaped valley that was cut down by a fast river|The East African Rift is an example.
h|What is slab pull?|A sinking plate dragging the rest of it along|A plate being pushed by the wind|A glacier pulling rock|A volcano sucking in magma|It is thought to be the strongest force that moves plates.
h|What is ridge push?|Gravity making a plate slide off a high ridge|Magma exploding and forcing the plates apart|A sinking plate dragging the rest behind it|Sea water pressing down on the ocean floor|Ocean ridges stand high because the rock there is hot.
h|What does seismic tomography do?|Uses earthquake waves to picture the inside of the Earth|Uses radioactive elements to work out the age of rocks|Uses satellites to measure how quickly plates move|Uses magnets to find ores that are near the surface|It works a bit like a hospital scanner.
m|Why do ships such as the JOIDES Resolution drill into the ocean floor?|To collect cores of rock and sediment|To release pressure and stop earthquakes|To pump carbon dioxide into the mantle|To search for oil under the ice caps|The cores show the age and history of the sea floor.
m|What is Pangaea?|A single continent that existed long ago|A single ocean that existed long ago|The plate under the Pacific Ocean|The southern half of the Earth's crust|It began to break up about 200 million years ago.
m|How did the Hawaiian islands form?|A plate moved over a hot spot|Two continents collided|A plate split in half|Coral grew on sand|They are in the middle of the Pacific plate, far from its edges.
h|A plate moves 5 cm a year. How far does it move in 1 million years?|50 km|5 km|500 km|5,000 km|5 cm × 1,000,000 = 5,000,000 cm, which is 50 km.
m|What do most of the world's earthquakes and volcanoes line up with?|Plate boundaries|The Equator|Large rivers|Country borders|The Ring of Fire runs around the Pacific.
h|Two places on opposite sides of a ridge are 200 km apart, and that sea floor took 5 million years to form. What is the full spreading rate?|4 cm a year|0.4 cm a year|40 cm a year|10 cm a year|200 km is 20,000,000 cm. Divide by 5,000,000 years to get 4 cm a year.
m|What are abyssal plains?|Very flat areas of deep ocean floor|High flat land on continents|The tops of ocean ridges|Beaches made of mud|Fine sediment has slowly buried the bumps.
`,
  },
  geotime: {
    name: 'The rock cycle and deep time',
    rows: `
e|What does the rock cycle show?|How rocks change from one type to another|How water moves between sea, air and land|How old each type of rock is|How deep each type of rock is found|It has no beginning and no end.
e|Which process turns an igneous rock into sediment?|Weathering and erosion|Melting|Heat and pressure|Crystallising|The sediment can then become a sedimentary rock.
e|What must happen to a metamorphic rock before it can become igneous?|It must melt|It must be weathered|It must be folded|It must be buried in sand|The magma then has to cool and crystallise.
m|What turns loose sediment into rock?|Compaction and cementation|Melting and cooling|Folding and faulting|Freezing and thawing|Water is squeezed out, and minerals glue the grains together.
m|What drives the sedimentary part of the rock cycle?|The water cycle|The Earth's core|The Moon's light|Magnetism|Energy from the Sun lifts water, and gravity brings it back down.
m|What drives the igneous and metamorphic parts of the rock cycle?|Heat inside the Earth and moving plates|Energy from the Sun and the water cycle|The pull of the Moon on the tides|Wind and rain wearing away the land|Much of that heat comes from radioactive decay.
m|Which geological event takes only seconds?|A meteorite impact|The growth of a mountain range|The wearing down of a valley|The opening of an ocean|Most geological changes are much slower.
m|What is catastrophism?|The idea that sudden disasters shaped the Earth|The idea that slow changes shaped the Earth|The study of earthquakes|The idea that the Earth never changes|Today we know that both sudden and slow changes matter.
m|What is gradualism?|The idea that slow, steady changes shaped the Earth|The idea that floods shaped the Earth|The study of graded beds|The idea that rocks never move|A river cutting its valley over millions of years is a good example.
m|What does "the present is the key to the past" mean?|Processes we see today also happened long ago|Processes today are faster than they used to be|Only sudden disasters shaped the ancient Earth|Young rocks hold more fossils than old rocks|The idea is called uniformitarianism.
h|Which principle says that processes today are like those of the past?|Uniformitarianism|Superposition|Lateral continuity|Catastrophism|James Hutton and Charles Lyell made it famous.
e|What does the law of superposition say?|Lower layers are older, unless they were turned over|Lower layers are younger, unless they were turned over|Thicker layers took longer to form, so they are older|Layers are always the same age if they look the same|New layers are laid down on top of old ones.
m|What does original horizontality mean?|Sediments are first laid down flat|All rocks are flat today|Lava flows up and down|Faults are always level|If beds are tilted, something moved them later.
h|What does lateral continuity mean?|A bed spreads out sideways until it thins out or meets an edge|A bed is always exactly the same thickness wherever it is found|A bed is laid down flat, and it may be tilted later on|A bed that is cut by a fault must be older than the fault|So matching beds on two sides of a valley were once joined up.
m|A dyke cuts across a bed of sandstone. Which is younger?|The dyke|The sandstone|They are the same age|You cannot tell|Whatever does the cutting is younger. This is the law of cross-cutting relationships.
h|A fault cuts beds 1 to 4, but not bed 5 on top. When did the fault move?|After bed 4 and before bed 5|After bed 5|Before bed 1|Between beds 1 and 2|If it had moved later, it would have cut bed 5 as well.
h|A conglomerate contains pebbles of granite. Which is older?|The granite|The conglomerate|They are the same age|You cannot tell|Pieces inside a rock must be older than the rock that holds them.
m|What does relative dating tell you?|Which rock is older or younger|The exact age in years|The temperature of the rock|How hard the rock is|Superposition, cross-cutting and fossils are all used.
m|What does absolute dating tell you?|The age in years|The order of events only|The type of rock|The number of fossils|Radiometric dating is the main method.
m|What is a half-life?|The time for half of the parent atoms to decay|Half the age of the Earth|The time for all of the atoms to decay|The time a fossil takes to form|Each radioactive element has its own fixed half-life.
h|After two half-lives, how much of the parent element is left?|One quarter|One half|One eighth|None|Half is left after one half-life, and half of that after two.
h|A mineral has 1 parent atom for every 7 daughter atoms. How many half-lives have passed?|3|1|2|7|One eighth of the parent is left, and ½ × ½ × ½ = ⅛.
h|A mineral has equal amounts of parent and daughter atoms, and a half-life of 700 million years. How old is it?|700 million years|350 million years|1,400 million years|2,100 million years|Equal amounts mean that exactly one half-life has passed.
h|One quarter of the parent is left, and the half-life is 50 million years. How old is the rock?|100 million years|50 million years|150 million years|200 million years|One quarter left means that two half-lives have passed.
h|Which type of rock is best for radiometric dating?|Igneous|Sedimentary|Any fossil|Loose sand|The clock starts when crystals form. Grains in a sedimentary rock come from older rocks.
e|About how old is the Earth?|4.6 billion years|4.6 million years|46 million years|46 billion years|Meteorites of the same age have helped to show this.
m|Who worked out from the Bible that the Earth began in 4004 BC?|Archbishop James Ussher|James Hutton|Lord Kelvin|Arthur Holmes|He published it in 1650.
m|Who saw "no vestige of a beginning, no prospect of an end" in the rocks?|James Hutton|Lord Kelvin|Alfred Wegener|John Joly|He lived in Edinburgh in the 1700s, and is often called the father of geology.
h|How did Lord Kelvin estimate the age of the Earth?|From how long it would take to cool|From the saltiness of the sea|From counting fossils|From the Bible|His answer was far too young, because he did not know about heat from radioactivity.
h|How did John Joly estimate the age of the Earth?|From how long the sea took to become salty|From how long it took to cool|From radioactive decay|From tree rings|His figure of about 90 million years was far too small.
m|Who was a pioneer of using radioactivity to date rocks?|Arthur Holmes|James Ussher|Alfred Wegener|William Smith|He was British, and he also supported the idea of moving continents.
h|Which is the correct order of eras, oldest first?|Palaeozoic, Mesozoic, Cenozoic|Mesozoic, Palaeozoic, Cenozoic|Cenozoic, Mesozoic, Palaeozoic|Palaeozoic, Cenozoic, Mesozoic|The names mean old life, middle life and recent life.
m|In which era did the dinosaurs live?|Mesozoic|Palaeozoic|Cenozoic|Precambrian|It is made up of the Triassic, Jurassic and Cretaceous periods.
m|Which era are we living in?|Cenozoic|Mesozoic|Palaeozoic|Jurassic|It began 66 million years ago.
m|Which period is named after coal?|Carboniferous|Cretaceous|Cambrian|Permian|The name means coal-bearing. Much of Britain's coal formed then.
m|Which period is named after chalk?|Cretaceous|Carboniferous|Triassic|Silurian|Creta is the Latin word for chalk.
h|Which period is named after an English county?|Devonian|Permian|Jurassic|Cambrian|It is named after Devon.
h|Which two periods are named after ancient Welsh tribes?|Ordovician and Silurian|Permian and Triassic|Jurassic and Cretaceous|Devonian and Carboniferous|Cambrian comes from an old name for Wales itself.
m|Which period are we living in now?|Quaternary|Cretaceous|Palaeogene|Permian|It began about 2.6 million years ago, and includes the ice ages.
h|When did the Cambrian period begin, with an explosion of new animals?|About 540 million years ago|About 66 million years ago|About 4,600 million years ago|About 2 million years ago|Hard shells and skeletons became common then.
m|If the Earth's history were one day, when would modern humans appear?|In the last few seconds|At midday|At 6 in the morning|At 10 at night|People have been here for only about 300,000 years.
h|What does Ma mean after a number, such as 320 Ma?|Million years ago|Thousand years ago|Billion years ago|Metres above sea level|Ga means billion years ago.
m|Which English geologist drew the first geological map of a whole country, in 1815?|William Smith|Charles Darwin|Mary Anning|James Hutton|He noticed that layers of rock could be matched by their fossils.
`,
  },
  geoclim: {
    name: 'Past climates and sea level',
    rows: `
m|What is an icehouse Earth?|A time with large ice sheets|A time with no ice at all|A house made of ice|A time with many volcanoes|We are in one now, because there are ice sheets on Greenland and Antarctica.
m|What is a greenhouse Earth?|A time when it was warm, with little or no ice|A time with ice sheets at both poles|A time without any plants|A time without an atmosphere|The Cretaceous period was one.
h|Tillite is found near the Equator today. What is the best explanation?|The land was once near a pole, or ice reached much further|Glaciers often form at sea level in hot, wet countries|Large rivers carried the boulders there from the poles|Volcanoes near the Equator threw out clay and boulders|It is evidence both for climate change and for moving continents.
m|What does thick chalk of Cretaceous age in Britain tell us?|It was covered by a warm sea|It was covered by ice|It was a desert|It was a high mountain|Sea levels were very high at that time.
h|What was Britain like about 370 million years ago, in the Devonian?|Mostly hot desert|Covered in ice|A deep ocean only|A coal swamp|Red sandstone formed then. Britain was about 30° south of the Equator.
m|Where was Britain about 320 million years ago, in the Carboniferous?|Near the Equator|Near the North Pole|Near the South Pole|Where it is today|That is why we have coral limestone, and coal from tropical swamps.
m|What was Britain like about 280 million years ago, in the Permian?|A hot desert|A tropical swamp|An ice sheet|A deep ocean|Red sandstone and salt formed. Britain was about 30° north by then.
m|In which direction has Britain moved over the last 400 million years?|North|South|It has not moved|Around in a circle|It has gone from south of the Equator to more than 50° north.
m|Which sediment covers much of Britain from the last 2 million years?|Boulder clay left by glaciers|Coral limestone|Desert sandstone|Rock salt|It is also called till.
m|What are drowned forests evidence of?|Sea level rising compared with the land|Sea level falling|Trees that grow in salt water|A very dry climate|You can see old tree stumps at low tide at Borth in Wales.
m|What are raised beaches evidence of?|Land rising compared with the sea|Land sinking compared with the sea|Storm waves throwing up sand|Rivers leaving sand on hills|Parts of Scotland are still rising after the weight of the ice was removed.
h|Why is sea level change often called relative?|Both the land and the sea can go up or down|It depends on who measures it|It only happens near relatives|It is always the same everywhere|You often need more evidence to tell which one moved.
e|What happens to sea level when ice sheets on land melt?|It rises|It falls|It stays the same|It freezes|Water that was stored on land flows into the sea.
h|How much lower was sea level at the coldest part of the last ice age?|About 120 metres|About 1 metre|About 10 metres|About 1,000 metres|People could walk from Britain to the rest of Europe.
m|Which was the land that once joined Britain to Europe, now under the North Sea?|Doggerland|Pangaea|Gondwana|Atlantis|It was flooded by about 8,000 years ago.
m|Which natural process releases carbon dioxide from inside the Earth?|Volcanic eruptions|Rainfall|Earthquakes alone|Glaciers|Burning fossil fuels now releases far more each year than volcanoes do.
m|What is the main reason for the rise in carbon dioxide over the last 200 years?|Burning fossil fuels|More volcanoes|The Sun getting closer|Melting ice|Volcanoes give out only about 1% as much each year.
m|How do scientists know how much carbon dioxide was in the air long ago?|From bubbles in ice cores|From old photographs|From the colour of granite|From the tides|Ice in Antarctica has trapped air for hundreds of thousands of years.
h|How can layers in an ice core be dated by geologists?|From volcanic ash in the ice|From fossils of fish|From the hardness of the ice|From the saltiness|The ash can be dated by its radioactive elements. Yearly layers can also be counted.
h|What is albedo?|How much sunlight a surface reflects|How much heat a rock holds|How salty the sea is|How thick the ice is|Fresh snow has a high albedo, and the dark sea has a low one.
h|What is positive feedback?|A change that causes more of the same change|A change that cancels itself out|Good news for the climate|A change that happens only once|Positive does not mean good here.
m|Which is an example of positive feedback?|Ice melts, so less sunlight is reflected, and more ice melts|The sea warms, more shells grow, and carbon is locked away|Carbon dioxide rises, plants grow faster, and they take it in|Rain weathers rock, which takes carbon dioxide out of the air|The dark sea and land soak up more heat than ice does.
h|What is negative feedback?|A change that slows itself down|A change that speeds itself up|A change that is always harmful|A change with no effect|Carbon dioxide dissolving in the sea is an example.
m|Which rock stores huge amounts of carbon?|Limestone|Basalt|Rock salt|Granite|Sea creatures use carbon to build their shells of calcium carbonate.
h|How does the weathering of rocks affect carbon dioxide?|It removes some from the air|It adds large amounts to the air|It has no effect|It turns it into oxygen|Rain with carbon dioxide in it reacts with rock, and the carbon ends up in the sea.
h|How can carbon in limestone get back into the air?|It is subducted and released by volcanoes|It is buried and slowly turns into coal|It is lifted up and turns into marble|It is taken in by corals on a reef|This is part of the slow carbon cycle, which takes millions of years.
m|What is carbon capture and storage?|Trapping carbon dioxide and pumping it underground|Trapping methane from landfill and burning it as fuel|Planting forests so that they take in carbon dioxide|Keeping coal and oil in the ground for the future|It keeps the gas out of the atmosphere.
m|Where can captured carbon dioxide be stored?|In empty oil and gas reservoirs|In coal mines that are still in use|In rivers|In volcanoes|These rocks held oil and gas for millions of years, so they should not leak.
h|What must lie above the rock where carbon dioxide is stored?|An impermeable cap rock|A permeable sandstone|A river|A layer of gravel|It stops the gas from rising back to the surface.
m|Which gas traps heat in the atmosphere?|Carbon dioxide|Nitrogen|Oxygen|Argon|Methane and water vapour are greenhouse gases too.
m|How do coal seams show that a place was once warm and wet?|They formed in swampy forests|They formed in deserts|They formed under ice|They formed in deep seas|Some of the trees were giant club mosses.
m|Which rock would show that a place was once hot and dry?|Rock salt|Coal|Tillite|Coral limestone|Desert sandstone is another good clue.
m|What do scratches on bedrock show, when they were made by stones in ice?|The direction in which a glacier moved|The direction in which a desert wind blew|The direction in which a river flowed|The direction in which a fault slipped|They are called striations.
h|A graph shows carbon dioxide at 280 ppm in 1800 and 420 ppm in 2022. What was the percentage rise?|50%|14%|33%|140%|The rise is 140, and 140 ÷ 280 = 0.5, which is 50%.
`,
  },
  geoplan: {
    name: 'Planets, Moon and meteorites',
    rows: `
e|Which rocky planet has moving tectonic plates today?|Earth|Mars|Venus|Mercury|It may be the only planet that has them.
m|Why did Mars cool faster than the Earth?|It is smaller|It is closer to the Sun|It has more water|It has more moons|Small objects lose their heat more quickly.
m|What are the dark patches on the Moon called?|Maria|Craters|Rilles|Poles|Maria is the Latin word for seas, but they are really plains of basalt.
m|What are the lunar maria made of?|Basalt lava|Granite|Ice|Sandstone|Runny lava flooded huge craters billions of years ago.
m|What are the pale areas of the Moon called?|Highlands|Maria|Trenches|Ridges|They are older, and have many more craters.
h|How do geologists know that the lunar highlands are older than the maria?|They have more craters|They are darker|They are smoother|They are closer to Earth|The longer a surface has been there, the more often it has been hit.
m|Why are there so few craters on Earth compared with the Moon?|Erosion and moving plates destroy them|No rocks ever hit the Earth|The Earth is much harder|The Moon protects us from them all|Many small ones also burn up in our atmosphere.
m|Why do footprints on the Moon last for so long?|There is no wind or rain|The dust is frozen|The gravity is stronger|The ground is made of metal|There is almost no atmosphere, so there is very little weathering.
m|How strong is gravity on the Moon compared with Earth?|About one sixth|About a half|About the same|About twice as strong|Astronauts could jump much higher there.
m|How do most scientists think the Moon formed?|Something the size of Mars hit the young Earth|It was a comet that got caught|It broke off from the Pacific Ocean|It formed around the Sun and drifted here|It happened about 4.5 billion years ago.
e|What is a meteorite?|A rock from space that has landed on Earth|A rock thrown out by a volcano|A star that has died|A planet's moon|Most of them come from the asteroid belt between Mars and Jupiter.
m|What do iron meteorites tell us about?|The Earth's core|The Earth's crust|The oceans|The atmosphere|They are thought to be pieces of the cores of small, broken planets.
h|What do stony meteorites tell us about?|The Earth's mantle|The Earth's magnetic field|The Moon's surface only|The age of the Sun's light|Many contain minerals such as olivine.
h|Why are meteorites useful for finding the age of the Earth?|They have hardly changed since the Solar System formed|They come from the surface of the Sun, which never changes|They contain fossils that are older than any on Earth|They are pieces of the first crust that formed on Earth|The oldest rocks on Earth itself have been destroyed or changed.
m|What is the largest volcano in the Solar System?|Olympus Mons|Mauna Loa|Mount Etna|Vesuvius|It is a shield volcano on Mars, about 22 km high.
h|Why could Olympus Mons grow so large?|Mars has no moving plates, so it stayed over one hot spot|Mars has stronger gravity, so more magma was pulled up|Mars has very sticky lava, which piles up in steep cones|Mars has faster plates, so it was fed by many hot spots|On Earth, a plate carries each volcano away from its hot spot.
h|What is Valles Marineris?|An enormous canyon system on Mars|A sea on the Moon|A volcano on Venus|A mountain range on Mercury|It is about 4,000 km long.
m|What is the evidence that water once flowed on Mars?|Dry river channels and rounded pebbles|Dark plains of basalt inside craters|Large shield volcanoes near the equator|Red dust blown about by strong winds|The Curiosity rover found an ancient stream bed in 2012.
m|How do geologists understand landforms on other planets?|By comparing them with ones on Earth|By measuring how brightly they shine|By dating the fossils found in them|By listening for earthquakes from Earth|This uses the idea that the same processes work everywhere.
m|What would cross-bedded sandstone on Mars suggest?|Wind or water once moved sand there|Lava once cooled slowly deep underground|Ice sheets once covered the whole planet|Meteorites once melted the surface rock|It forms in the same way as on Earth.
m|What decides how large an impact crater is?|The size and speed of the object|The colour of the object|The time of day|The age of the planet|Most craters are 10 to 20 times wider than the object that made them.
m|Which of these is a short-term effect of a huge meteorite impact?|Wildfires and tsunamis|New oceans opening|Mountains slowly forming|Coal turning to diamond everywhere|Dust can then block the Sun and cool the planet for years.
h|Why might dust from a huge impact cause extinctions?|It blocks sunlight, so plants cannot grow|It heats the sea until all the water boils|It takes the oxygen out of the air|It makes the Earth spin more slowly|Without plants, plant eaters starve, and then so do meat eaters.
m|Which is the hottest planet, because of its thick carbon dioxide atmosphere?|Venus|Mercury|Mars|Earth|Its surface is about 465°C, which is hot enough to melt lead.
m|Why is Mars red?|Its surface is rusty with iron oxide|It is covered in lava|It reflects the Sun's red light only|It is very hot|The same mineral makes desert sandstones on Earth red.
m|What is a caldera on Mars like, compared with one on Earth?|Similar, but often much larger|Similar, but always much smaller|Different, because it is made by impacts|Different, because it is made by ice|Both form when a magma chamber empties and the roof falls in.
m|Which missions brought rocks back from the Moon with astronauts?|Apollo|Voyager|Curiosity|Hubble|They brought back 382 kg of rock and dust between 1969 and 1972.
h|Meteor Crater in Arizona is 1.2 km wide. What made it?|An iron meteorite about 50 m across|A stony meteorite about 5 km across|A volcano that blew itself apart|A cave in limestone that fell in|It happened about 50,000 years ago.
m|Which of these would you NOT find on the Moon?|Limestone with fossils|Basalt|Impact craters|Dust|Limestone needs water and life.
`,
  },
  geohaz: {
    name: 'Earthquakes, volcanoes and landslides',
    rows: `
e|What is the focus of an earthquake?|The point underground where it starts|The town with the most damage|The point on the surface above it|The end of the fault|The point on the surface directly above it is the epicentre.
e|What is the epicentre of an earthquake?|The point on the surface above the focus|The point underground where it starts|The centre of the Earth|The machine that records it|Shaking is usually strongest near it.
e|Which instrument records earthquake waves?|Seismometer|Barometer|Tiltmeter|Clinometer|The record that it makes is called a seismogram.
m|Which earthquake waves arrive first?|P waves|S waves|Surface waves|Sound waves|P stands for primary.
h|Which earthquake waves cannot pass through liquid?|S waves|P waves|All of them|None of them|This is how we know that the outer core is liquid.
m|What does the Richter scale measure?|The magnitude, or energy, of an earthquake|The damage to buildings in each town|The depth of the focus below the ground|The time that the shaking goes on for|Each whole step means about 32 times more energy.
m|What does the Mercalli scale measure?|The effects on people and buildings|The energy released at the focus|The speed of the P and S waves|The distance to the epicentre|It uses Roman numerals from I to XII.
h|How much larger is the shaking on a seismogram for each whole step on the Richter scale?|10 times|2 times|5 times|100 times|A magnitude 7 makes waves 100 times larger than a magnitude 5.
m|What is a tsunami?|A series of long waves, often caused by an undersea earthquake|A very high tide, caused by the pull of the Moon and the Sun|A large wave, caused by strong winds during a tropical storm|A sudden flood, caused by a river bursting its banks after rain|They can also be started by landslides and volcanoes.
m|How fast can a tsunami travel across a deep ocean?|About as fast as a jet plane|About as fast as a bicycle|About as fast as a car in town|At the speed of light|It slows down and grows taller near the shore.
m|What warning sign may appear on a beach before a tsunami?|The sea suddenly goes out a long way|The waves slowly get closer together|The sea becomes completely flat|The tide comes in an hour early|If you see it, run to high ground at once.
m|What is a pyroclastic flow?|A fast cloud of hot gas, ash and rock|A slow river of runny basalt lava|A flood of cold ash and rain water|A shower of ash falling from the sky|It can travel at over 100 km/h, and be hotter than 500°C.
m|Which volcanic hazard destroyed Pompeii in AD 79?|Ash and pyroclastic flows|Slow lava flows|A tsunami|A landslide of clay|The volcano was Vesuvius, in Italy.
m|What is a volcanic mudflow called?|A lahar|A caldera|A sill|A geyser|Ash mixes with rain or melted snow, and rushes down valleys like wet concrete.
m|Why do lava flows usually kill few people?|They move slowly enough to escape|They are not hot|They only happen at sea|They stop after a few metres|They can still destroy homes, roads and farms.
m|Which type of magma is linked to the most explosive volcanoes?|Andesitic|Basaltic|Runny lava low in silica|There is no difference|It is sticky, so gas gets trapped.
m|Which is generally easier to predict?|A volcanic eruption|An earthquake|Both are exactly predictable|Neither ever gives any signs|Volcanoes often give warning signs for days or weeks.
h|What does a tiltmeter measure?|Tiny changes in the slope of the ground|Tiny changes in the gases from a vent|The strength of the shaking in a quake|The angle at which a bed of rock dips|A volcano can swell as magma rises inside it.
m|Which gas do scientists measure to see if a volcano may erupt?|Sulphur dioxide|Oxygen|Nitrogen|Helium in balloons|More of it often means that magma is rising.
h|What is a seismic gap?|Part of a fault that has not moved for a long time|The time between the P waves and the S waves arriving|A place where two plates are moving apart quickly|An area too far from an earthquake to feel any shaking|Stress may be building up there, so it could be due for an earthquake.
h|How might groundwater change before an earthquake?|Water levels in wells may rise or fall|It turns to steam|It becomes salty everywhere|It disappears for ever|Cracks open and close as stress builds. This is not a reliable way to predict one, though.
m|Why can two earthquakes of the same size cause very different numbers of deaths?|Buildings, population and planning are different|The magnitude scale is different in each country|Earthquakes are stronger in the daytime|The waves only travel in one direction|Poorer countries often have weaker buildings and fewer emergency services.
m|How can buildings be made safer in earthquakes?|With shock absorbers and steel frames|By making them of heavy bricks alone|By painting them|By building them on soft clay|Rubber pads under a building let the ground move without it.
h|What is liquefaction?|Wet, loose ground turning runny when it is shaken|Solid rock melting when pressure falls in the mantle|Ice on a volcano melting and mixing with fresh ash|Gas coming out of magma as it rises to the surface|Buildings can sink or tip over.
m|What often triggers a landslide?|Heavy rain|Bright sunshine|A light breeze|Growing trees|Water adds weight, and makes it easier for the rock or soil to slip.
h|Which slope is the most likely to slide?|Beds that dip towards the valley|Beds that dip into the hillside|Beds that are flat|Solid granite with no cracks|The beds act like a slide, especially if there is wet clay between them.
m|What disaster happened at the Vaiont Dam in Italy in 1963?|A landslide fell into the reservoir and sent a wave over the dam|An earthquake cracked the dam wall and the whole reservoir emptied|Water leaked through limestone until the reservoir was dry|A volcano nearby sent a mudflow down the valley and buried the dam|About 2,000 people died. The dam itself is still standing.
m|What is subsidence?|The ground sinking|The ground rising|A wave of sand|A type of earthquake|Old mines, dissolved limestone or salt, and shrinking clay can all cause it.
m|What happened at Aberfan in Wales in 1966?|A coal waste tip slid onto a school and houses|A flooded mine fell in under the village street|A gas explosion destroyed the village coal mine|A reservoir dam failed after days of heavy rain|144 people died, and 116 of them were children. The laws on tips were changed because of it.
m|How can engineers make a slope safer?|Drain the water and add bolts or walls|Cut away the bottom of the slope|Add more weight to the top|Take away the plants|Plants help too, because their roots hold the soil together.
m|What does risk depend on, as well as the hazard itself?|How many people live there and how well prepared they are|How large the hazard is, and nothing else at all|How long ago the last disaster happened there|How far the place is from the nearest ocean|An earthquake in an empty desert is a hazard, but the risk is low.
m|Why do people live near volcanoes?|The soil is good for farming|They are always safe|The air is cleaner|It never rains|There are jobs in tourism, and heat energy as well.
m|What should you do indoors during an earthquake?|Drop, cover and hold on|Run outside at once|Stand by a window|Use the lift|Falling objects are the greatest danger.
m|Which volcano's ash cloud stopped flights across Europe in 2010?|Eyjafjallajökull|Vesuvius|Krakatoa|Kilauea|It is in Iceland. Ash can melt inside jet engines and stop them.
m|Which was one of the best predicted eruptions, in 1991?|Pinatubo|Vesuvius|Mount Pelée|Krakatoa|Tens of thousands of people in the Philippines were moved to safety in time.
h|How many seismometers do you need, at least, to find an epicentre?|3|1|2|10|Draw a circle around each one. The epicentre is where the three circles meet.
h|P waves reach a station 30 seconds before S waves. At another they arrive 60 seconds before. Which is nearer the earthquake?|The one with the 30-second gap|The one with the 60-second gap|They are the same distance|You cannot tell|The gap gets longer as the waves travel further.
m|Are there earthquakes in Britain?|Yes, but most are small|No, never|Yes, one large one every year|Only in Scotland|There are hundreds each year, but only about 20 to 30 are felt by people.
`,
  },
  geores: {
    name: 'Resources and engineering',
    rows: `
m|What is a geological resource?|A useful material that occurs naturally|Only the part that makes a profit|A machine used in a mine|Any rock in a museum|A reserve is the part that is worth taking out now.
m|What is a geological reserve?|The part of a resource that is worth extracting now|The total amount of a material in the Earth's crust|An area where mining is not allowed by law|The rock that is thrown away after mining|Reserves can grow if prices go up or technology improves.
h|What might turn a resource into a reserve?|A higher price for it|A lower price for it|Heavy rain|A new name|It then becomes worth the cost of digging it up.
e|What is limestone used for in building?|Cement and crushed stone|Making glass bottles only|Electric wires|Fuel|Crushed stone used for roads and concrete is called aggregate.
e|Which metal comes from haematite?|Iron|Lead|Copper|Tin|Most of it is made into steel.
e|Which metal comes from galena?|Lead|Iron|Gold|Aluminium|It often contains a little silver as well.
m|What is uranium used for?|Fuel for nuclear power stations|Crushed stone for new roads|Steel for bridges and ships|Fertiliser for farmers' fields|Atoms of uranium are split to release heat.
e|What are oil and natural gas mostly made from?|Tiny sea creatures buried in mud|Large dinosaurs buried in sand|Trees buried in swamps|Gas trapped in cooling lava|Coal comes from land plants instead.
m|What is a source rock?|The rock in which oil and gas form|The rock that stops them from escaping|The rock that holds them|The first rock in a quarry|It is often a black shale, rich in the remains of plankton.
m|What is needed to turn dead plankton into oil?|Burial, heat and time|Sunlight and air|Cold and ice|Strong winds|Too little heat makes no oil, and too much makes only gas.
m|What makes a good reservoir rock for oil?|It is porous and permeable|It is impermeable|It is full of clay|It has no pores|Sandstone and some limestones are good ones.
h|What makes a good cap rock?|It is impermeable|It is very porous and permeable|It dissolves in water|It is full of cracks|Shale and rock salt are common cap rocks.
m|Why does oil move upwards through rock?|It is less dense than water|It is hotter than lava|It is pulled by magnets|It is heavier than water|It rises until an impermeable rock stops it.
m|Which of these can trap oil and gas?|An anticline|A synform|A river valley|A cliff|Oil collects at the top of the arch, under the cap rock.
h|Which list contains only types of oil trap?|Anticline, fault, unconformity, salt dome|Dyke, sill, lava flow, crater|Beach, dune, reef, delta|Joint, vein, geode, nodule|Each one stops the oil from rising any further.
h|In an oil trap, what is the order of fluids from top to bottom?|Gas, oil, water|Water, oil, gas|Oil, gas, water|Gas, water, oil|The least dense is at the top.
h|How does a salt dome trap oil?|Rising salt bends the layers and blocks the way|Salt dissolves in the oil and makes it too heavy to rise|Salt has large pores that soak up the oil|Salt melts and carries the oil down with it|Salt is weak and light, so it slowly pushes upwards.
m|What is fracking?|Pumping fluid into rock to crack it and release gas|Digging coal from an open pit|Breaking rocks with explosives in a quarry|Filling a mine with water|It is used for gas in shale. People worry about water pollution and small earthquakes.
m|What happened in the Gulf of Mexico in 2010?|An oil rig exploded and oil leaked for months|A tanker hit rocks and spilled oil near Alaska|A pipeline froze and the oil supply stopped|Fracking caused a large earthquake at sea|The rig was called Deepwater Horizon.
m|What is a seismic survey?|Sending sound waves into the ground and recording the echoes|Measuring small changes in the Earth's magnetic field|Testing soil and stream sediment for traces of metal|Drilling a line of boreholes and matching up the layers|It gives a picture of the layers without any digging.
h|What can a magnetic survey help to find?|Iron ore and some igneous rocks|Fresh water held in chalk|Fossils in limestone beds|Natural gas in sandstone|Some minerals change the Earth's magnetic field a little.
m|What is ground-penetrating radar good for?|Finding things buried a few metres down|Finding oil several kilometres down|Measuring the thickness of the crust|Working out the age of a rock|Archaeologists use it as well as geologists.
m|How can sediment in a stream help you to find an ore?|It may carry tiny amounts of metal washed from upstream|It may be warm if there is an ore deep under the stream|It may be magnetic only when gold is close by|It may show the exact depth at which the ore lies|You sample upstream until the traces stop.
h|How do microfossils help oil companies?|They match layers between boreholes|They show where the oil will rise|They stop oil leaking from the rock|They tell you how much oil there is|They are so small that they survive in tiny chips of rock.
e|What is an aquifer?|Rock that stores water and lets it flow|Rock that stops water from passing|A place where water comes out of a hill|The level below which rock is full of water|Chalk and sandstone are important aquifers in England.
m|Which rock is the main aquifer under London?|Chalk|Granite|Clay|Slate|The London Clay above it stops water from getting out.
m|Which rock is the main aquifer under Nottingham?|Desert sandstone|Chalk|Granite|Shale|It formed in the Triassic period, when the area was a hot desert.
m|What is the water table?|The top of the rock that is full of water|The bottom of the rock that is full of water|The layer of clay that water cannot pass|The height of the nearest river or lake|It rises in wet weather and falls in dry weather.
m|What must a well reach to give water?|Below the water table|The top of the hill|Solid granite|The bottom of the crust|If the water table drops too far, the well runs dry.
h|Where does a spring often form?|Where permeable rock meets impermeable rock|At the top of a mountain only|Inside solid granite|In the middle of a desert dune|Water cannot go down any further, so it comes out at the side.
h|What can happen if too much water is pumped from an aquifer near the sea?|Salt water gets in|The sea dries up|The rock melts|It starts to rain|It also makes the water table fall.
m|Which rock is best under a landfill site?|Clay|Chalk|Gravel|Sandstone with cracks|It is impermeable, so dirty water cannot leak into the groundwater.
m|What is a geomembrane?|A strong plastic sheet that lines a landfill|A thick bed of clay under a landfill|A pipe that takes gas out of a landfill|A layer of soil on top of a landfill|It is an extra barrier against leaks.
m|What is leachate?|Dirty liquid that drains from rubbish|Gas made by rotting rubbish|Clay used to line a landfill|Clean water pumped from a well|It must be collected and treated.
m|Which gas made by rotting rubbish can be used as fuel?|Methane|Oxygen|Neon|Helium|If it is not collected, it can explode, and it is a strong greenhouse gas.
h|Why must nuclear waste be stored in very stable rock?|It stays dangerous for thousands of years|It turns into gas when it gets wet|It slowly dissolves any type of rock|It becomes more radioactive with time|Engineers need rock with few faults and little moving water.
m|Which rock would be best for the floor of a reservoir?|An impermeable one, such as shale|A permeable one, such as chalk|Loose gravel|Limestone full of caves|Otherwise the water would leak away.
m|Why should a dam not be built across an active fault?|Movement could crack the dam|Faults make the water warm|Fish cannot cross a fault|Faults are always at the bottom of hills|Water can also leak along the broken rock.
h|Through which rock was most of the Channel Tunnel dug?|Chalk marl|Granite|Sandstone|Basalt|It is soft enough to cut, strong enough to stand, and lets little water through.
m|Which problem can faults and joints cause in a tunnel?|Water and loose rock can come in|The tunnel becomes too bright|The rock becomes harder|The air gets thinner|Engineers map them before the work begins.
m|Why might engineers put steel nets on a road cutting?|To catch falling rock|To keep animals warm|To hold up the traffic lights|To measure earthquakes|They also use rock bolts and sprayed concrete.
m|What is a quarry?|A place where rock is dug from the surface|A deep tunnel for coal|A place where fossils are sold|A type of dam|Old ones can become lakes, nature reserves or climbing centres.
m|Which rock is best for building a sea wall?|Granite|Chalk|Shale|Rock salt|Its interlocking crystals make it strong and hard to wear away.
m|Why is slate good for roofs?|It splits into thin sheets and is waterproof|It is full of holes, so it is very light|It is soft, so it can be bent into shape|It reacts with rain and seals itself|Much of it came from quarries in North Wales.
h|An ore is 2% copper. How much copper is in 500 tonnes of it?|10 tonnes|1 tonne|100 tonnes|250 tonnes|2% of 500 is 10.
`,
  },
  geoskill: {
    name: 'Fieldwork, maps and maths',
    rows: `
e|What is a hand lens used for?|Looking closely at grains and crystals|Measuring the dip and strike of beds|Finding the density of a mineral|Testing the hardness of a rock|Hold it close to your eye, and then bring the rock towards you.
m|What does a geological map show?|Which rocks are at the surface|Only the height of the land|The weather|The deepest mines|Each colour stands for a rock type or age.
m|What is a cross-section?|A side view through the rocks|A view from directly above|A photograph of a fossil|A list of minerals|It shows what the layers do under the ground.
m|What does the key on a geological map tell you?|What each colour and symbol means|How far one centimetre is in real life|Which way is north on the map|How high the land is above sea level|The rocks are usually listed with the youngest at the top.
h|A map has a scale of 1:25,000. How far is 4 cm on the map in real life?|1 km|100 m|4 km|25 km|4 × 25,000 = 100,000 cm, which is 1 km.
h|A map has a scale of 1:50,000. How far is 2 cm on the map in real life?|1 km|2 km|500 m|50 km|2 × 50,000 = 100,000 cm, which is 1 km.
h|How accurate is a six-figure grid reference?|To the nearest 100 metres|To the nearest 1 metre|To the nearest 10 kilometres|To the nearest 1 kilometre|A four-figure reference gives a square one kilometre wide.
e|In a grid reference, which number comes first?|The one along the bottom|The one up the side|The larger one|The smaller one|Remember: along the corridor, and then up the stairs.
h|On a graphic log with a scale of 1:10, how long would you draw a bed that is 50 cm thick?|5 cm|50 cm|0.5 cm|10 cm|50 ÷ 10 = 5.
m|What is a graphic log?|A drawing of the layers in order, with grain size and features|A map that shows which rocks are found at the surface|A diagram that shows the directions of ancient currents|A chart that shows how living things are related to each other|It makes it easy to compare two cliffs or boreholes.
h|What does a rose diagram show?|Directions, such as the way currents flowed|The percentage of each mineral in a rock|How something changes as time passes|The thickness of each bed in a cliff|The longest petal points in the most common direction.
m|You measure five pebbles: 20, 24, 26, 30 and 50 mm. What is the mean?|30 mm|26 mm|50 mm|25 mm|They add up to 150, and 150 ÷ 5 = 30.
m|You measure five pebbles: 20, 24, 26, 30 and 50 mm. What is the median?|26 mm|30 mm|24 mm|50 mm|The median is the middle value when they are in order.
m|Why should you measure many pebbles, and not just one?|To get a more reliable average|To make the bag heavier|To find the oldest one|To use up time|One pebble might be unusual.
h|How do you write 4,600,000,000 years in standard form?|4.6 × 10⁹|4.6 × 10⁶|46 × 10⁹|4.6 × 10¹²|Move the decimal point nine places.
m|How do you write 66 million in standard form?|6.6 × 10⁷|6.6 × 10⁶|66 × 10⁷|6.6 × 10⁸|66,000,000 is 6.6 with the point moved seven places.
h|A thickness of 1/16 mm is about how much as a decimal?|0.06 mm|0.16 mm|0.6 mm|1.6 mm|1 ÷ 16 = 0.0625.
m|How do you rearrange density = mass ÷ volume to find mass?|Mass = density × volume|Mass = density ÷ volume|Mass = volume ÷ density|Mass = density + volume|Granite with a density of 2.7 g/cm³ and a volume of 10 cm³ has a mass of 27 g.
h|A granite cube has sides of 10 cm and a density of 2.7 g/cm³. What is its mass?|2,700 g|27 g|270 g|27,000 g|Its volume is 1,000 cm³, and 1,000 × 2.7 = 2,700 g.
m|Lava travels 600 m in 20 minutes. What is its speed?|30 m per minute|12 m per minute|3 m per minute|300 m per minute|600 ÷ 20 = 30.
m|What does a scatter graph help you to see?|If two things are linked|The names of rocks|The layers in a cliff|The parts of a whole|A line of best fit shows the pattern.
h|A river cuts down 2 mm a year. How deep is the valley after 100,000 years?|200 m|20 m|2 m|2,000 m|2 × 100,000 = 200,000 mm, which is 200 m.
m|What is the best first step in describing a rock?|Look at its colour, grain size and texture|Break it with a hammer to see if it is hard|Put acid on it before you look at it|Decide on its name and then find evidence|Then test its hardness and its reaction to acid.
m|A rock is made of interlocking crystals of different minerals, in no pattern. What type is it?|Igneous|Sedimentary|Metamorphic and foliated|Fossil|Grains that are cemented together suggest a sedimentary rock.
m|A rock is made of rounded grains held together by cement. What type is it?|Sedimentary|Igneous|Metamorphic|Volcanic glass|You may also see layers or fossils.
m|A rock has shiny mica crystals all lined up in wavy layers. What is it?|Schist|Granite|Sandstone|Limestone|Lined-up minerals show that it was squeezed.
m|How far apart are samples taken in a systematic sample along a line?|At equal distances|Wherever you like|Only at the start|Only where the rock looks nice|For example, every 10 metres along a tape measure.
m|Why should you draw a scale on a field sketch or photograph?|To show the real size of what you saw|To make it look pretty|To show which way is north|To show the date|A coin, a hammer or a person is often used.
m|What does GIS stand for?|Geographic information system|Geological iron survey|Global ice sheet|Ground inspection service|It lets you put different layers of map data on top of each other.
m|How can you make a timing in the jelly lava test more reliable?|Repeat it and take a mean|Do it once, very carefully|Change the slope each time|Use a different jelly each time|Repeating also helps you to spot odd results.
`,
  },
  geogen: {
    name: 'Geology of Britain and the world',
    rows: `
e|What are the White Cliffs of Dover made of?|Chalk|Limestone with corals|White sandstone|Rock salt|The chalk formed in the Cretaceous period, from the remains of tiny algae.
e|Where is the Giant's Causeway?|Northern Ireland|Cornwall|The Isle of Wight|Norfolk|It has about 40,000 columns of basalt.
m|What is the coast of Dorset and East Devon known as?|The Jurassic Coast|The Granite Coast|The Fossil Shore|The Chalk Path|It shows about 185 million years of history.
m|Which fossil hunter worked at Lyme Regis in the early 1800s?|Mary Anning|Marie Curie|Ada Lovelace|Florence Nightingale|She found the first ichthyosaur to be widely recognised, and the first complete plesiosaur.
m|Which rock makes the tors on Dartmoor?|Granite|Chalk|Slate|Sandstone|It cooled deep underground about 280 million years ago, and erosion has since uncovered it.
m|What is Edinburgh Castle built on?|The remains of an old volcano|The remains of a coral reef|A thick bed of chalk|A ridge left by a glacier alone|Castle Rock and Arthur's Seat both date from the Carboniferous period.
m|Which National Park is famous for limestone caves and pavements?|The Yorkshire Dales|Dartmoor|The Broads|The New Forest|Rainwater slowly dissolves the limestone.
e|What hangs down from the roof of a limestone cave?|A stalactite|A stalagmite|A sill|A tor|Stalactites hold tight to the ceiling. Stalagmites might grow up to meet them.
m|Which is the highest mountain in the UK, and is an ancient collapsed volcano?|Ben Nevis|Snowdon|Scafell Pike|Pen y Fan|It is 1,345 metres high.
m|In which part of Britain are the oldest rocks found?|North-west Scotland|South-east England|East Anglia|Cornwall|The Lewisian gneiss is up to about 3 billion years old.
m|Where in Britain are the youngest rocks mostly found?|The south-east|The north-west of Scotland|North Wales|The Lake District|In general, the rocks get older as you travel north and west.
m|What is Cheddar Gorge cut into?|Limestone|Granite|Slate|Basalt|It is in Somerset, and has famous caves.
m|Which metal was mined in Cornwall for thousands of years?|Tin|Gold|Aluminium|Uranium only|It was mixed with copper to make bronze.
m|Stonehenge's smaller bluestones came from where?|West Wales|France|Kent|Norfolk|They were moved about 225 kilometres from the Preseli Hills.
m|What is the Great Glen in Scotland, where Loch Ness lies?|A huge fault|An old crater|A dried-up sea|A man-made canal only|The two sides have slid past each other.
m|What are the Alps mainly the result of?|Africa pushing into Europe|A hot spot|Two plates pulling apart|A meteorite|The Weald in south-east England was gently folded by the same movements.
m|Which country is being pulled apart by the Mid-Atlantic Ridge?|Iceland|Ireland|Portugal|Canada|It sits on both the North American and Eurasian plates.
m|What cut the Grand Canyon?|The Colorado River|A glacier|An earthquake|The sea|It shows almost 2 billion years of rock.
m|What is Uluru, in Australia, made of?|Sandstone|Granite|Basalt|Marble|Its layers have been tilted until they are nearly vertical.
m|What was Michelangelo's statue of David carved from?|Marble|Granite|Slate|Sandstone|The marble came from Carrara in Italy.
m|What is the Taj Mahal covered in?|White marble|White chalk|Limestone with fossils|Granite|Marble is limestone that has been changed by heat and pressure.
m|Which gemstones are both forms of the mineral corundum?|Ruby and sapphire|Emerald and diamond|Pearl and amber|Opal and jade|Tiny amounts of other elements give them their colours.
m|What is amber?|Fossil tree resin|A type of quartz|Melted sand|A yellow diamond|It sometimes has insects trapped inside.
m|Where do most diamonds form?|Deep in the mantle|In rivers|In coal mines|In coral reefs|Rare volcanic pipes, called kimberlites, bring them up.
m|What is flint?|A hard form of silica found in chalk|A soft form of clay found in chalk|A hard form of iron found in sandstone|A glass that forms when lava cools fast|People in the Stone Age made tools from it.
m|What is pyrite's nickname?|Fool's gold|Black gold|White gold|Devil's silver|It is iron sulphide. Its streak is black, but real gold has a golden streak.
m|What does a geologist at the BGS work for?|The British Geological Survey|The Big Gem Shop|The Bureau of Global Sands|The British Granite Society|It was started in 1835, and is the oldest national survey of its kind.
m|Which rock is sprinkled on icy roads in winter?|Rock salt|Chalk|Pumice|Gypsum|Much of it comes from a mine under Cheshire.
m|What is plaster of Paris made from?|Gypsum|Quartz|Chalk|Slate|It is used for plasterboard and for broken bones.
m|What is glass mostly made from?|Sand|Clay|Limestone alone|Coal|The sand is nearly pure quartz. Some limestone is added too.
m|What are bricks usually made from?|Clay|Sand|Granite|Chalk|The clay is shaped and then baked in a kiln.
m|What is a geode?|A hollow rock lined with crystals|A rounded pebble from a desert|A fossil shaped like a ball|A bubble of gas trapped in ice|The outside looks dull, but the inside can sparkle.
m|Which is the most common mineral in the Earth's crust?|Feldspar|Gold|Calcite|Halite|It makes up about half of the crust. Quartz is the next best known.
m|Which two elements make up about three quarters of the Earth's crust?|Oxygen and silicon|Iron and nickel|Carbon and hydrogen|Gold and lead|Minerals made with them are called silicates.
m|What is the deepest hole that people have ever drilled?|About 12 km|About 1 km|About 100 km|About 6,000 km|The Kola borehole in Russia did not even get through the crust.
`,
  },
  geoenv: {
    name: 'Exam skills: reading the rocks',
    rows: `
e|What does the texture of a sedimentary rock mean?|The size, shape and sorting of its grains|The colour and taste of its minerals|The age and thickness of its beds|The place where it was found|Say all three when you are asked to describe a texture.
m|You are asked to describe a rock's texture for 3 marks. Which answer is best?|Medium-grained, well rounded and well sorted|Pale brown, heavy and very old|Made of calcite, and it fizzes with acid|Found in thick beds near the sea|Size, shape and sorting are worth a mark each.
m|Grains in a sandstone are 1 mm across. A graphic log has columns for fine, medium and coarse. Which one is it?|Medium-grained|Coarse-grained|Fine-grained|Glassy|On a log, medium is from 1/16 mm to 2 mm. The data sheet splits sand up further.
m|Grains in a rock are 0.03 mm across. Which column of a graphic log is that?|Fine-grained|Medium-grained|Coarse-grained|Mixed-grained|1/16 mm is about 0.06 mm, so 0.03 mm is smaller than that.
m|Most pieces in a rock are 20 mm across. Which column of a graphic log is that?|Coarse-grained|Medium-grained|Fine-grained|Glassy|Anything larger than 2 mm is coarse.
m|What are ooliths (ooids)?|Small round balls of calcite, built up in layers|Small round pebbles of quartz, worn by the wind|Tiny holes left by gas in cooling lava|Tiny fossils shaped like coiled shells|They look like fish eggs. The name means egg stone.
m|How do ooliths form?|They roll about in warm, shallow, moving sea water|They settle slowly in deep, cold, still sea water|They are scraped off rocks by a moving glacier|They are blown out of a volcano as drops of lava|Calcite coats them evenly because waves keep them rolling.
m|What is a limestone made of ooliths called?|Oolitic limestone|Shelly limestone|Chalk|Reef limestone|Bath stone is a famous example.
m|A limestone contains ooliths and corals. Where did it most likely form?|In a warm, shallow, clear sea|In a deep, dark, cold ocean|In a hot, dry, sandy desert|In a muddy swamp on a delta|Both clues agree, and that makes your answer stronger.
m|A rock is made of only one mineral, and it fizzes with acid. Which mineral is it?|Calcite|Quartz|Halite|Feldspar|The rock is probably a limestone.
h|Why do reef-building corals need shallow, clear water?|Tiny algae inside them need sunlight|They need strong winds to feed them|They need fresh water from the rain|They would melt in deeper water|The algae make food for the coral, using sunlight.
m|What is a colonial coral?|Many corals joined and living together|One coral living alone on the sea bed|A coral that lived in fresh water|A coral that could swim in the sea|Each star shape in the fossil held one small animal.
m|A fossil shows many star shapes packed side by side, with thin walls like spokes. What is it?|A coral|A trilobite|An ammonite|A graptolite|The spokes are called septa.
h|A photograph is marked "scale × 1". How big was the real fossil?|The same size as in the picture|Ten times larger than the picture|Half the size of the picture|You cannot tell from the picture|If it were × 2, you would halve your measurement.
m|A mineral can be scratched by a fingernail and tastes salty. What is it?|Halite|Calcite|Quartz|Gypsum|Gypsum is soft as well, but it does not taste salty.
m|What is the correct name for cracks that form when mud dries out?|Desiccation cracks|Desecration cracks|Deposition cracks|Decomposition cracks|Desiccation means drying out. Watch the spelling: one s and two c’s.
m|Which list explains how desiccation cracks form, in the right order?|Wet mud is laid down, dries out, shrinks and cracks|Dry mud is laid down, gets wet, swells and cracks|Wet mud is laid down, freezes, melts and cracks|Hot mud is laid down, cools, hardens and folds|Each step can earn a mark, so write them all.
h|How are desiccation cracks kept in the rock record?|New sediment fills and buries them|Rain washes the cracks away|The mud melts and sets again|Calcite makes the mud swell|The filling is often a different size or colour of grain.
m|A red mudstone has beds of halite and desiccation cracks. What was the climate?|Hot and dry|Cold and icy|Warm and very wet|Cool and foggy|Another word for very dry is arid.
h|"Describe the environment, using evidence." Which answer would earn the most marks?|Arid, as halite forms when water evaporates, and mud cracks form as it dries|Arid, because it was very hot and very dry there for a long time|A desert, because the rock is red and deserts are often red|Halite and mud cracks, which can both be seen in the photographs|Name the place, then link each clue to what it shows.
h|Beds of halite and cracked mud suggest which place?|A salt lake that dries up at times|A deep part of the ocean|A fast river in the mountains|A coral reef near the shore|Such a lake is called a playa.
m|How should you draw a poorly sorted rock?|With grains of many different sizes|With grains that are all the same size|With grains that all have sharp corners|With grains that all point the same way|Show large, medium and tiny grains in the same drawing.
m|How should you draw a well-rounded grain?|With a smooth outline and no corners|With sharp corners and straight sides|As a perfect square with thick lines|As a jagged star with many points|It does not have to be a perfect circle.
m|A drawing has a scale bar where 1 cm shows 5 mm. How wide should you draw a grain 10 mm across?|2 cm|1 cm|5 cm|10 cm|10 mm is two lots of 5 mm, so it is two lots of 1 cm.
h|You draw a conglomerate with a mean grain size of 5 mm, poorly sorted. Which grains should you draw?|Some below 5 mm, some near 5 mm, some above|All of them exactly 5 mm, with no others|All of them larger than 5 mm, at any size|All of them smaller than 5 mm, at any size|Mean is the average, so the sizes must spread out around it.
m|Pebbles in a river hit each other and lose their sharp corners. What is this called?|Attrition|Abrasion|Solution|Deposition|Abrasion is when sediment scrapes the river bed or banks.
h|"Describe one process that rounds grains" is worth 2 marks. Which answer is best?|Attrition: grains hit each other, and corners are knocked off|Attrition: it is a type of erosion that happens in rivers|Abrasion and attrition, which are both types of erosion|The grains were moved by water, and so they are now round|One mark is for the name, and the other is for how it works.
m|A bed of shale is followed by a bed of sandstone. What happened to the energy of the water?|It increased|It decreased|It stayed the same|It fell to nothing|Larger grains need faster water to carry them.
m|A bed of sandstone is followed by a bed of shale. What happened to the energy of the water?|It decreased|It increased|It stayed the same|It doubled|Fine mud can only settle when the water is quiet.
m|What does an erosional base to a bed show?|Fast water cut into the layer below first|Still water let mud settle very slowly|The bed was baked by magma from below|The bed was laid down by melting ice|A strong current can scour the bed beneath, then drop its load.
h|A bed goes from conglomerate at its base to sandstone at its top. What does this show?|The current was losing energy|The current was gaining energy|The sea was drying out|The land was being folded|The heaviest pieces are dropped first.
m|A rock has angular pieces of many sizes, up to 5 cm long. What does this tell you?|The pieces were not carried far|The pieces were carried a long way|The pieces grew from salty water|The pieces cooled from hot magma|A long journey would round them and sort them.
m|Before you measure grains in a photograph, what should you check first?|The units on the scale bar|The colour of the grains|The name of the rock|The date it was taken|It is easy to mix up mm and cm, and that makes you ten times out.
m|On a graphic log, which bed is the oldest?|The one at the bottom|The one at the top|The thickest one|The one with the largest grains|This is true unless the rocks have been turned over.
h|On a rose diagram, how do you read how many grains point in one direction?|See which ring the shaded part reaches|Measure the angle between two lines|Count the lines from the centre|Add up all of the ring numbers|The rings are like the scale on the side of a bar chart.
h|A rose diagram shows most long grains lying north to south. What does this suggest?|The current flowed along a north to south line|The current flowed from east to west only|The rock was folded from north to south|There was no current when they settled|Long grains line up with the flow, but they may not show which way it went.
h|20 out of 37 grains point north to south. About what percentage is that?|54%|20%|37%|74%|20 ÷ 37 × 100 is about 54.
h|A crater is 100 km across. What is its area? (Area = πr², and π = 3.142)|7,855 km²|31,420 km²|314 km²|3,142 km²|The radius is half of 100, so 3.142 × 50 × 50.
m|To find the area of a circle from its diameter, what must you do first?|Halve it to get the radius|Double it to get the radius|Square it to get the radius|Multiply it by π to get the radius|Then use area = πr².
h|A question tells you to use π = 3.142. What should you do?|Use 3.142, even if your calculator has π|Use the π button, as it is more exact|Use 3, as it is much quicker|Use 22 ÷ 7, as it is a fraction|Your answer will then match the mark scheme.
m|A small crater lies inside a larger one on Mars. Which is younger?|The small one inside|The large one outside|They must be the same age|You can never tell|The small one was punched into a crater that was already there.
m|Which principle tells you that a crater is younger than the crater it cuts into?|Cross-cutting relationships|Original horizontality|Included fragments|Uniformitarianism|The thing that does the cutting is always the younger one.
h|Which principle would you use for pebbles of granite found inside a sandstone?|Included fragments|Original horizontality|Lateral continuity|Uniformitarianism|The pebbles must be older than the rock that holds them.
m|Why are craters on Mars better preserved than craters on Earth?|Mars has little water, thin air and no moving plates|Mars has more rain, thick air and fast-moving plates|Mars is closer to the Sun, so its rocks are harder|Mars is much younger, so its craters are all new|On Earth, weathering, erosion and plate movements remove them.
h|How does Mars having a thin atmosphere lead to more craters?|Fewer rocks burn up on the way down|Gravity is stronger near the ground|More rocks are made in the thin air|The wind blows more rocks inwards|Earth's thicker air burns up many small space rocks.
h|How do moving plates remove craters on Earth?|Old crust sinks and is recycled|Plates slide and polish them flat|Plates lift them into the air|New craters push old ones away|Most of the ocean floor is less than 200 million years old.
m|Where do most space rocks that hit the Earth land?|In the ocean|On ice sheets|In deserts|In forests|About 70% of the Earth is covered by water, so many craters are never seen.
h|How should you plan a 6-mark "explain why" answer comparing Mars and Earth?|Give a reason, say how it works, then compare both|Write one long sentence about Mars and nothing else|List as many facts about planets as you can remember|Copy out the question and draw a labelled picture|Do this for two or three reasons, using geology words.
m|On the exam data sheet, what are grains between 0.5 mm and 1 mm called?|Coarse sand|Medium sand|Very coarse sand|Granules|Medium sand is smaller than 0.5 mm, and very coarse sand is from 1 mm to 2 mm.
m|On the exam data sheet, what are grains just over 2 mm called?|Granules|Coarse sand|Medium sand|Very coarse sand|Sand stops at 2 mm.
m|What does sphericity tell you about a grain?|How close it is to the shape of a ball|How smooth its edges and corners are|How large it is compared with sand|How hard it is on the Mohs scale|A long grain can be well rounded and still have low sphericity.
h|A grain is long like a sausage, but it has very smooth edges. How do you describe it?|Well rounded, with low sphericity|Well rounded, with high sphericity|Very angular, with low sphericity|Very angular, with high sphericity|Roundness is about the corners. Sphericity is about the whole shape.
h|Which list goes from the sharpest grains to the smoothest?|Angular, subangular, subrounded, rounded|Subangular, angular, rounded, subrounded|Rounded, subrounded, subangular, angular|Angular, subrounded, subangular, rounded|"Sub" means nearly, so subrounded is nearly rounded.
m|On the data sheet, the streak of quartz says "scratches streak plate". Why?|Quartz is harder than the plate|Quartz is softer than the plate|Quartz has a white powder|Quartz dissolves on the plate|Hard minerals mark the tile, and leave no powder of their own.
h|Halite and calcite are both white, glassy and have three cleavages. Which test separates them?|Add acid, as only calcite fizzes|Check streak, as only halite is white|Check lustre, as only calcite is glassy|Count cleavages, as only halite has three|Taste would work too, but never taste samples in class.
h|A mineral is red, glassy, has no cleavage and scratches a streak plate. What is it?|Garnet|Haematite|Feldspar|Calcite|Haematite is metallic or dull, and leaves a red-brown streak.
h|A mineral is black and glassy, with two good cleavages. What is it?|Augite|Galena|Haematite|Olivine|Augite is common in basalt and gabbro.
h|A mineral is grey and metallic, with three good cleavages. What is it?|Galena|Haematite|Mica|Augite|Its grey streak is another clue.
h|A mineral is green and glassy, with no cleavage and a hardness of 6½. What is it?|Olivine|Augite|Mica|Feldspar|It is harder than steel, so a steel pin will not scratch it.
h|A mineral has a hardness of 5½ and leaves a red-brown streak. What is it?|Haematite|Garnet|Augite|Galena|Augite is 5½ as well, but it scratches the streak plate.
m|How many good cleavage directions does mica have?|One|Two|Three|None|That is why it peels into flat sheets.
m|How many good cleavage directions does feldspar have?|Two|One|Three|None|Quartz has none, which helps you to tell them apart in granite.
h|Quartz and feldspar can both be white. Which difference helps you most?|Feldspar has cleavage, but quartz does not|Quartz fizzes in acid, but feldspar does not|Feldspar is metallic, but quartz is glassy|Quartz is scratched by steel, but feldspar is not|Look for flat faces that flash in the light. They belong to feldspar.
m|Which mineral has a hardness of 4 on the Mohs scale?|Fluorite|Apatite|Gypsum|Topaz|It comes between calcite at 3 and apatite at 5.
m|Which mineral has a hardness of 9 on the Mohs scale?|Corundum|Topaz|Diamond|Quartz|Rubies and sapphires are types of corundum.
`,
  },
  geoset: {
    name: 'Where rocks form: rivers to reefs',
    rows: `
m|What does fluvial mean?|To do with rivers|To do with wind|To do with ice|To do with the sea|Aeolian means wind, and marine means the sea.
m|Where does an alluvial fan form?|Where a steep stream reaches flat land|Where a river flows into the sea|Where a river bends across a plain|Where a glacier melts into a lake|The water slows down suddenly and drops its load.
m|Why do mountain streams drop their load on an alluvial fan?|The water suddenly slows down|The water suddenly speeds up|The water becomes salty|The water freezes at night|Slower water has less energy to carry sediment.
m|Where is sand deposited on a river bend?|On the inside, where the water is slowest|On the outside, where the water is fastest|On the outside, where the water is deepest|In the middle, where the water is fastest|The outside of the bend is being worn away.
m|What is a point bar?|Sand left on the inside of a river bend|A bank of mud at the mouth of a river|A ridge of pebbles at the top of a beach|A fan of gravel at the foot of a hill|Point bars often show cross bedding.
h|What is a channel lag?|Coarse sediment left after finer grains wash away|Fine mud left on fields after a river floods|A delay before a river floods after heavy rain|Sand blown into an old river bed by the wind|It is found at the base of a river channel.
m|What is laid down on a flood plain?|Clay and silt|Boulders|Pebbles and gravel|Rock salt|Flood water spreads out and slows down, so the finest grains can settle.
m|What does upward fining mean?|The grains get smaller towards the top|The grains get larger towards the top|The beds get thicker towards the top|The rock gets older towards the top|It shows that the energy was falling with time.
h|What order do you find in a river deposit, from the bottom up?|Gravel, cross-bedded sand, clay, plant roots|Clay, plant roots, cross-bedded sand, gravel|Plant roots, gravel, clay, cross-bedded sand|Cross-bedded sand, clay, gravel, plant roots|The channel moves away, so the water there gets quieter.
h|What is imbricate structure?|Flat pebbles leaning against each other|Sand grains in sloping layers|Mud cracked into many-sided shapes|Pebbles arranged in order of size|A strong current stacks them like fallen dominoes.
h|What can imbricated pebbles tell a geologist?|The direction in which the river flowed|The temperature of the river water|The age of the river in years|The number of times the river froze|The pebbles slope down towards where the water came from.
m|Where does a delta form?|Where a river reaches the sea or a lake|Where two glaciers meet in a valley|Where a stream leaves the mountains|Where a river bends across a plain|The Nile and the Mississippi both have huge ones.
m|Why does a river drop its sediment at a delta?|The water loses speed when it meets the sea|The water gains speed when it meets the sea|The sea water makes the sediment dissolve|The river bed becomes much steeper there|Less speed means less energy.
h|Which part of a delta is coal most likely to form on?|The swampy top|The front slope|The deep mud beyond it|The river channel|Plants grow there, die and are buried as peat.
m|What is the correct order as buried plants change?|Peat, lignite, coal|Coal, lignite, peat|Lignite, peat, coal|Peat, coal, lignite|Time, heat and pressure squeeze out the water.
m|What does aeolian mean?|To do with wind|To do with rivers|To do with ice|To do with volcanoes|It comes from Aeolus, who ruled the winds in Greek myths.
m|Which description fits a sandstone from desert dunes?|Well rounded, very well sorted, and red|Very angular, poorly sorted, and grey|Well rounded, poorly sorted, and black|Very angular, very well sorted, and white|Wind rounds the grains and sorts them by size.
m|Why is desert sandstone often red?|Iron oxide coats the grains|The Sun has burnt the grains|It is made of tiny garnets|It contains old, dried plants|Iron rusts in the dry air.
m|Why are desert sand grains so well rounded?|They hit each other often as wind blows them|They were dissolved slowly by acid rain|They grew as round crystals from salty water|They were rolled along under a heavy glacier|There is no water in between to cushion the blows.
m|What is a wadi?|A desert valley that is usually dry|A desert lake that is always full|A sand dune with curved horns|A crust of salt on flat ground|Rare storms fill it with fast, powerful floods.
h|Why are the conglomerates in a wadi poorly sorted?|Flash floods dump everything at once|Wind carries only one size of grain|Slow rivers drop only the finest mud|Salt water glues grains of one size|The flood starts and stops quickly, so there is no time for sorting.
m|What is a playa?|A desert lake that dries up from time to time|A desert valley that floods from time to time|A desert dune that moves from time to time|A desert spring that never dries up|It leaves layers of salt and cracked mud.
h|Which shape is a barchan dune?|A crescent, with its horns pointing downwind|A crescent, with its horns pointing upwind|A star, with arms pointing in all directions|A long, straight ridge in line with the wind|The gentle side faces the wind, and the steep side is sheltered.
m|Why are fossils rare in desert rocks?|Few things live there, and bodies are rarely buried fast|Desert sand is too old to have any fossils left in it|The desert Sun melts shells and bones into the sand|Fossils only form in water that is very deep and cold|Plants and freshwater animals are sometimes found near old rivers.
m|How is sediment moved along a beach?|By longshore drift|By freeze-thaw|By carbonation|By attrition alone|Waves push it up the beach at an angle, and it rolls straight back down.
m|Where do you usually find the largest pebbles on a beach?|At the back, near the cliff|At the edge of the water|Far out on the sea bed|In the middle of the sand|Powerful storm waves throw them up there.
h|What does the texture of a beach sandstone made almost all of quartz tell you?|Waves broke down the weaker minerals|Wind blew in grains from a volcano|Ice carried the grains to the shore|Rivers dissolved the quartz grains|Quartz is hard and does not dissolve easily, so it is left behind.
m|Ripples have one gentle side and one steep side. What made them?|A current flowing one way|Waves moving to and fro|Mud drying in the Sun|Ice melting on the sand|They are called asymmetrical ripples.
h|On asymmetrical ripples, which way did the current flow?|From the gentle side to the steep side|From the steep side to the gentle side|Along the top of each ripple|In both directions, one after the other|Sand is pushed up the gentle slope and falls down the steep one.
m|Ripples have the same slope on both sides. What made them?|Waves moving to and fro|A river flowing one way|A wind blowing one way|A glacier sliding past|They are called symmetrical ripples.
m|How does sediment change as you go from a beach out to deep water?|It gets finer|It gets coarser|It gets redder|It gets more angular|The water has less energy further out.
m|What sort of water do coral reefs need?|Warm, clear, shallow and salty|Cold, clear, deep and salty|Warm, muddy, shallow and fresh|Cold, muddy, deep and fresh|Mud would block the light and smother the corals.
m|What is bioclastic limestone made of?|Broken shells and other skeletons|Grains of quartz and feldspar|Crystals left by drying water|Pieces of cooled lava|Bio means life, and clastic means broken into pieces.
m|A limestone is full of broken shells. What does this tell you about the water?|It had high energy|It had low energy|It was fresh|It was frozen|Strong waves smashed the shells.
m|What holds the pieces of a shelly limestone together?|Calcite cement|Quartz cement|Iron oxide|Volcanic glass|The whole rock fizzes with acid, cement and all.
m|What is the calm, shallow water behind a reef called?|A lagoon|A trench|A wadi|A moraine|Fine lime mud settles there.
h|What is the correct order as a volcanic island slowly sinks?|Fringing reef, barrier reef, atoll|Atoll, barrier reef, fringing reef|Barrier reef, fringing reef, atoll|Fringing reef, atoll, barrier reef|Charles Darwin worked this out.
m|What is an atoll?|A ring of coral around a lagoon|A ring of ash around a crater|A coral reef touching a coast|A sand dune shaped like a ring|The island in the middle has sunk below the sea.
h|What is at the centre of most ooliths?|A sand grain or a piece of shell|A bubble of trapped gas|A living coral animal|A drop of cooled lava|Calcite builds up around it in thin layers.
h|About how deep is the water where most ooliths form?|Less than 2 m|About 200 m|About 2 km|More than 5 km|Waves have to keep them rolling.
h|Oolitic limestone and chalk are both made of calcite. How did they form differently?|Ooliths grew by a chemical process, and chalk from living things|Chalk grew by a chemical process, and ooliths from living things|Ooliths came from volcanoes, and chalk came from rivers|Chalk formed on land, and ooliths formed in deep oceans|Calcite came straight out of the sea water to make ooliths.
m|What are the tiny plates that make up chalk called?|Coccoliths|Ooliths|Graptolites|Phenocrysts|You need a very powerful microscope to see them.
m|Did chalk form in high or low energy water?|Low, so tiny plates could settle|High, so large grains could settle|High, so shells were smashed|Low, so pebbles were rounded|Waves would keep such tiny pieces floating.
m|What is glacial till?|A mixture of clay, sand and boulders left by ice|A layer of clean, rounded sand left by wind|A bed of pebbles sorted by a fast river|A crust of salt left when a lake dries up|Ice carries all sizes together and drops them together.
m|Which description fits glacial till?|Very poorly sorted, with angular pieces|Very well sorted, with rounded grains|Very well sorted, with angular pieces|Fine-grained, with thin and even layers|Ice does not sort its load, or let the pieces knock together much.
h|How can you tell sand from a melting glacier's stream apart from till?|The stream sand is sorted and layered|The stream sand is a mixture of all sizes|The till is sorted and cross-bedded|The till has much rounder grains|Running water sorts sediment, but ice does not.
m|How common are fossils in glacial till?|Very rare, as few things live on ice|Very common, as ice keeps them safe|Very common, as glaciers pass over reefs|Quite common, but only those of fish|Any fossils in it were usually carried there from older rock.
m|What are evaporites?|Minerals left behind when salty water dries up|Minerals formed when hot magma cools down|Minerals grown by heat and pressure in rock|Minerals that dissolve when they meet the air|Calcite, gypsum and halite can all form this way.
h|In what order do minerals form as sea water evaporates?|Calcite, gypsum, halite, potassium salts|Halite, gypsum, calcite, potassium salts|Potassium salts, halite, gypsum, calcite|Gypsum, potassium salts, calcite, halite|The least soluble mineral comes out first.
h|Why does calcite form before halite when sea water dries up?|It is less soluble|It is more soluble|It is much harder|It is much heavier|Halite dissolves very easily, so it stays in the water for longer.
m|Which mineral makes up most of the salt left by sea water?|Halite|Gypsum|Calcite|Quartz|It makes up about 78% of the salts.
m|About how salty is normal sea water?|35 parts per thousand|3.5 parts per thousand|350 parts per thousand|100 parts per thousand|That is 35 g of salt in each kilogram, or 3.5%.
h|What is a barred basin?|A bay partly cut off from the sea by a ridge|A desert valley blocked by a sand dune|A lake held back by a wall of ice|A river channel blocked by fallen trees|Sea water comes in over the bar, but the salty water is trapped.
h|How do very thick beds of salt build up in a barred basin?|Sea water keeps flowing in and evaporating|One deep sea dries up once, in a single year|Rivers wash in salt that fell as rain|Halite sinks in from the open ocean floor|Drying out one ordinary sea would leave only a thin layer.
h|In a barred basin, what happens to the water as it evaporates?|It becomes saltier and denser, and sinks|It becomes fresher and lighter, and rises|It becomes colder and thinner, and freezes|It becomes muddier, and flows out over the bar|This heavy, salty water is called brine.
h|In a playa lake, where would you find the halite?|In the centre, where the last water dried up|At the edge, where the first water dried up|Under the calcite, at the very bottom|On the hills all around the lake|Calcite forms first around the outside, then gypsum, then halite.
h|You find red cross-bedded sandstone, mud cracks and halite. Which place fits all three?|A hot desert with a playa lake|A warm, shallow sea with a reef|A cold land covered by an ice sheet|A swampy delta by a warm sea|Dunes make the sandstone, and the lake leaves the mud and salt.
h|Which three clues together point to a river?|Cross bedding, pebbles at the base, and plant roots|Ooliths, corals, and pieces of broken shell|Halite, gypsum, and cracks in dried mud|Mixed clay and boulders, on top of scratched rock|Always look for more than one clue.
`,
  },
};
