// the page each effect plays on: one real object, one colour by day, one by night, and a few words
// effect: object, turn, side (l: words left, r: words right, t: words on top), font, day wall, day ink, night wall, night ink, rim light, name, links, headline, line, button, size
const t = `
hammerfall|marble_bust_01|20|l|instrument|#1c3fe0|#ffffff|#0b1350|#dfe5ff|#6f8cff|Forum|Exhibitions,Tickets,Shop|Two thousand<br>years of<br>bad haircuts|Open until nine, every day but Monday.|Book a visit|92
sundae|strawberry_chocolate_cake|0|t|bagel|#f59ac0|#a3123f|#3a0d3a|#ffb8dc|#ff6ac8|Crumb|Cakes,Orders,Hours|Eat it for breakfast||Order one|92
zip|mid_century_lounge_chair|35|l|familjen|#f2641a|#3a0f02|#43101a|#ffd2bd|#ff7a3a|Low Sit|Chairs,Sofas,Repairs|Sit down.<br>Stay down.|Walnut, leather, and no wheels at all.|See the chair|96
symbiote|horse_statue_01|0|l|schibsted|#ee3a26|#4a0a12|#4a0d2a|#ffc9d4|#ff5a7a|Gallop|Lessons,Stables,Prices|Hold on<br>to something|Riding lessons for people who said they could ride.|Saddle up|88
liquid-glass|lambis_shell|0|r|fraunces|#c9b6f2|#2e1463|#1c1450|#dccfff|#8f7bff|Tidal|Finds,Maps,Journal|The sea left<br>you this|A shop of things that washed up.|Look closer|80
meteor|garden_gnome|10|l|bagel|#69c8ff|#0c3452|#14224f|#ffd9c4|#ff8a5a|Gnome & Co|Gnomes,Lawns,Help|He's seen<br>things|Handmade garden company.|Adopt him|88
fetch|football|20|l|rammetto|#3fb56a|#06301a|#0b3026|#c8ffd6|#6affa0|Sunday|Teams,Pitches,Join|He won't<br>give it back|Five a side. Dogs on a lead, please.|Join a team|62
event-horizon|alarm_clock_01|15|l|syne|#ff7a1a|#3a1000|#23124a|#ffd9b0|#ff8a3a|Later|Clocks,Repairs,Hours|You have<br>all day|We sell clocks. We are not in a hurry.|Take your time|96
bubblegum|rubber_duck_toy|-30|l|bagel|#6fd0f7|#0b3c5c|#14235c|#ffd6ee|#ff8ad0|Plonk|Ducks,Soap,Bubbles|Bath time<br>is a sport|Floats. Squeaks. Judges.|Get in|88
joyride|boombox|20|l|syne|#e5352b|#fff0e0|#330b3d|#ffc2f0|#ff4ad0|Loud|Tapes,Radios,Shows|Wake the<br>street|Six batteries. No headphone socket.|Turn it up|54
kintsugi|antique_ceramic_vase_01|0|l|instrument|#efe6d6|#1d2b66|#151d42|#f2e6cf|#ffcf7a|Kiln|Pots,Glazes,Classes|Drop it.<br>We'll fix it|Repairs in clay, glue and gold.|Send the bits|104
pop-art|Megaphone_01|25|l|rammetto|#ffd91a|#d4142c|#2c1160|#ffe45a|#ff5ab0|Oi|News,Shouts,Shop|Say it<br>louder|A newspaper for the back row.|Speak up|88
poster|Megaphone_01|25|l|rammetto|#ffd91a|#d4142c|#2c1160|#ffe45a|#ff5ab0|Oi|News,Shouts,Shop|Say it<br>louder|A newspaper for the back row.|Speak up|88
portal|large_castle_door|0|l|gloock|#9a7bea|#1c0a4a|#21104d|#e2d5ff|#b08aff|Moat|Rooms,Dinner,Ghosts|Knock<br>first|A castle with six rooms and one ghost.|Stay the night|108
webspinner|vintage_grandfather_clock_01|-20|l|gloock|#b9d3b0|#1d3320|#14231f|#d5eccb|#8be0a0|Attic|Clocks,Cabinets,Sell|It was here<br>when we came|Old furniture with opinions.|Look around|86
heat-vision|fire_hydrant|20|l|rammetto|#39c2d8|#062c36|#3a0d0d|#ffd0a8|#ff6a2a|Station 7|Help,Visits,Join|Break<br>glass|Your local fire station, open Sundays.|Say thanks|96
liquid-eclipse|lemon|0|r|dm|#ffd21f|#473000|#1f2a10|#fff2a0|#e8ff5a|Sour|Shop,Recipes,Groves|When life<br>gives you one|Picked this morning in Amalfi.|Squeeze it|80
pin-screen|lion_head|10|l|schibsted|#7cc4f0|#0a2c49|#0c2247|#cfe9ff|#5aa8ff|Mane|Studio,Work,Casting|Hold that<br>pose|Bronze casting for the vain.|Sit for us|92
moonhop|carrot_cake|0|t|bagel|#ff9a3c|#5c2200|#40153a|#ffd0a0|#ff9a5a|Warren|Cakes,Bread,Hours|It counts as a vegetable||Order one|80
basalt|bronze_whale_statue|15|l|dm|#1fa39a|#032b2a|#0a2e44|#c0fff2|#4ae0e0|Deep End|Trips,Boats,Whales|Breathe out<br>slowly|Boats leave at six in the morning.|Come along|84
downpour|lifebuoy|15|l|familjen|#f7c21e|#3a2600|#13305a|#ffe7a0|#ffb04a|Harbour|Ferries,Tides,Tickets|Bring<br>a coat|Ferries in nearly all weather.|Check the sea|108
fluted-glass|food_pomegranate_01|0|l|fraunces|#f7b3c4|#6b0d2b|#3d0d28|#ffc4d6|#ff5a8a|Pip|Juice,Shops,Farms|Worth the<br>stains|Pressed by hand. Wear an apron.|Have a glass|88
hyperjump|Television_01|20|l|familjen|#12a5b5|#04262c|#0c2352|#c4f0ff|#4ad8ff|Channel 9|Tonight,Films,Guide|Nothing on.<br>Watch anyway|All the films you gave up on.|Start watching|70
deadweight|croissant|0|r|dm|#f4d9a4|#4b2a08|#3a2014|#ffe3b5|#ffb060|Flaky|Bread,Coffee,Hours|Just<br>the one|Baked at four. Gone by nine.|Save me one|108
kaleidoscope|food_kiwi_01|0|r|syne|#b4e04a|#24400a|#1a3320|#e4ffb0|#c8ff5a|Fuzz|Fruit,Juice,Farms|Ugly<br>outside|Beautiful in the middle.|Cut one|62
iris|vintage_video_camera|25|l|schibsted|#4f6bff|#ffffff|#121a52|#d7deff|#7a92ff|Second Take|Films,Cameras,Hire|Say that<br>again|Cameras for home movies.|Hire one|96
origami|carved_wooden_elephant|-25|l|fraunces|#f58f6f|#4a1408|#3d1430|#ffd0bb|#ff8a6a|Trunk|Toys,Makers,Gifts|Never<br>forgets|Toys carved from one piece of wood.|Say hello|96
neon|CashRegister_01|25|l|rammetto|#8fe0c0|#083d30|#0c2f3a|#c6ffe9|#4affd0|Ring Ring|Menu,Hours,Jobs|Keep the<br>change|Pancakes until two in the morning.|Get a table|80
block-drop|portable_cassette_player|15|l|syne|#8b5cf6|#ffffff|#1f1150|#ddd0ff|#b08aff|Side B|Tapes,Players,Mixes|Press<br>play|Mixtapes, made by strangers.|Get one|92
paint-job|spray_paint_bottles|0|l|rammetto|#ffe14a|#2b1d00|#2a1552|#ffe98a|#ff8af0|Wet Paint|Colours,Caps,Walls|Don't<br>touch|Sixty four colours, all of them loud.|Pick one|92
tablecloth|tea_set_01|10|t|dm|#d83a34|#fff0e4|#3d0f1a|#ffd2c4|#ff7a5a|Steep|Teas,Cups,Table|Mind the cups||Book a table|100
ink-drop|bronze_shark_statue|15|l|instrument|#8fd6e8|#0a3447|#0c2150|#cdefff|#5ac0ff|Blue Room|Tanks,Times,Tickets|He's had<br>his lunch|The aquarium at the end of the pier.|Come closer|104
first-bloom|watering_can_metal_01|-20|l|dm|#8ccf5f|#173a0c|#123524|#dcffc4|#a8ff7a|Plot|Seeds,Tools,Diary|Mud first,<br>then roses|Everything for a small garden.|Start digging|88
sundown|Ukulele_01|-18|l|bagel|#ff6a4d|#4a0a18|#3a0f4a|#ffc9a8|#ff8a4a|Four Strings|Lessons,Shop,Songs|One more<br>song|Learn three chords by the weekend.|Play along|100
spectrum|vintage_microscope|25|l|schibsted|#b9c8e0|#121a2b|#141a33|#e4ebff|#8aa8ff|Tiny|Slides,Lenses,Club|Look<br>smaller|A club for people who squint.|Join in|96
departures|vintage_suitcase|20|l|schibsted|#4fb0a0|#04302a|#12304a|#ffe9b0|#ffc24a|Window Seat|Flights,Trains,Deals|Go on,<br>then|Cheap tickets for people who pack light.|Pack|108
marbling|spinning_wheel_01|25|l|fraunces|#f2a7ae|#5a0f26|#40102b|#ffd3dc|#ff7a9a|Spun|Wool,Classes,Shop|Pull the<br>other one|Wool, dyed in small loud batches.|Learn to spin|92
night-shift|gothic_statue|-15|l|gloock|#c3cdd8|#1c2733|#1a1c3c|#dbe2ff|#8f9aff|Belfry|Tours,History,Tickets|Mind your<br>head|Tower tours, forty minutes, steep.|Climb up|92
darkroom|filmstrip_projector_8mm|25|l|instrument|#f0c9b8|#47140c|#3a0e14|#ffc9bd|#ff4a3a|Reel Club|Films,Nights,Join|Bring your<br>own popcorn|Every Friday, in somebody's garage.|Save a seat|92
blind|bananas|20|r|bagel|#8ed6ff|#0d3a5a|#173063|#fff0a0|#ffe04a|Bunch|Fruit,Boxes,Farms|Sold by<br>the hand|A box on your step every Monday.|Get a box|92
louvre|gallinera_chair|30|l|dm|#cf6f43|#2e0e02|#3a1620|#ffd2b0|#ff9a5a|Siesta|Rooms,Pool,Bar|Two until<br>five|Eleven rooms and one long lunch.|Lie down|96
ice-over|vintage_electric_kettle|20|l|fraunces|#a9dcea|#0c3c4c|#0e2c45|#d5f4ff|#8ae0ff|Brew|Teas,Kettles,Visit|It's getting<br>cold|Forty teas and somewhere to sit.|Put it on|88
sentinel|bull_head|0|l|schibsted|#ff5a36|#3a0803|#3c0d14|#ffd0bf|#ff7a4a|Bullish|Meals,Tables,Cellar|Stand<br>your ground|Steak, salt and a very long table.|Charge in|92
aperture|Camera_01|25|l|familjen|#e6dfd3|#20190f|#22242b|#f0ebe1|#ffb46a|Ninety|Cameras,Film,Prints|Thirty six<br>chances|Film cameras, cleaned and working.|Load one|92
window-light|potted_plant_01|0|l|fraunces|#f6b48a|#4b1e0a|#3a1a2c|#ffd9c2|#ff9a6a|Sill|Plants,Pots,Care|It only wants<br>the window|Plants that forgive you.|Take one home|80
aurora|wooden_lantern_01|20|l|gloock|#a8d8c6|#103a33|#0c2b38|#cffff0|#4affc0|Northbound|Huts,Trails,Weather|Leave the<br>light on|Cabins at the top of the map.|Find a hut|84
redaction|vintage_stapler|20|l|schibsted|#ecd39a|#33240a|#2b2618|#ffecc0|#ffd27a|Form 12B|Files,Forms,Desks|Keep it<br>together|Office supplies for the worried.|Staple it|96
mercury|vintage_oil_lamp|0|l|dm|#9fc0e0|#0d2440|#101c33|#d7e9ff|#6ab8ff|Three Wishes|Lamps,Oils,Advice|Rub it and<br>find out|No refunds on the third one.|Make a wish|92
pixel-settle|vintage_microwave|20|l|syne|#f05ab8|#3d0530|#33104f|#ffc8ee|#ff6ae0|Ping|Dinners,Times,Help|Nearly<br>ready|Dinner for one, in a box.|Heat it up|76
split|food_avocado_01|0|r|familjen|#dbe8a6|#22380e|#1c3020|#e6f7bb|#b8ff8a|Stone|Toast,Shops,Farms|Ripe for<br>ten minutes|We text you when it's time.|Get the text|88
dusk|Rockingchair_01|30|l|gloock|#ffb26b|#47200a|#35183d|#ffdcb8|#ff9a5a|Porch|Chairs,Blankets,Stories|Nowhere<br>to be|Made for the last hour of the day.|Rock slowly|92
soft-focus|throw_pillows_01|0|l|fraunces|#c8c0ee|#2b2156|#232050|#e0d9ff|#a89aff|Nap|Pillows,Sheets,Sleep|Five more<br>minutes|Pillows for professionals.|Lie down|88
sheet|modern_arm_chair_01|30|l|familjen|#a9bda0|#1f2e1c|#1b2b24|#d9ead2|#9adfb0|Stay In|Chairs,Beds,Rooms|Cancel<br>the plans|Furniture for doing nothing.|Sit here|100
flip-card|chess_set|20|t|instrument|#d9b98c|#3a2208|#2e2018|#f5dfc0|#ffc27a|Your move. Take your time||Play|92
hairline|vintage_pocket_watch|0|l|instrument|#dcd8d0|#1e1c19|#1c1d22|#eceae4|#9fb4ff|Ferrant|Watches,Service,Story|Late since<br>1884|Made by hand, one at a time.|See it tick|108
read-through|mantel_clock_01|15|l|gloock|#7f9a6a|#12200c|#1c2e22|#deedc8|#b0e08a|Quarter Past|Clocks,Repairs,Visit|Read the<br>room|And then the clock.|Wind it|96
tide|rubber_boots|25|l|bagel|#f6b93b|#3c2200|#12304a|#ffe0a0|#ffb04a|Puddle|Boots,Coats,Weather|Ankle<br>deep|Boots for people who go in anyway.|Jump in|104
tectonic|wine_bottles_01|0|l|gloock|#d9503a|#fff0e2|#33101a|#ffcdb8|#ff7a4a|Intertwine|Wines,Tours,Maps|Grown on<br>a volcano|It has been quiet for years.|Pour one|88
stained-glass|brass_candleholders|0|l|instrument|#7fa8e8|#0c1d4a|#16204a|#dbe6ff|#8fb0ff|Vesper|Candles,Stands,Hours|Leave<br>one lit|Beeswax, brass and a little patience.|Light it|112
day-line|vintage_binocular|25|l|dm|#58b8a8|#04302b|#0c2c38|#c4fff0|#4affe0|Bearing|Routes,Maps,Kit|It looked<br>closer|Long walks for people who got lost once.|Set off|92
paper-plane|vintage_binocular|25|l|dm|#7fb8ee|#0d2a55|#101f4e|#d4e4ff|#7aa2ff|Bearing|Routes,Maps,Kit|It looked<br>closer|Long walks for people who got lost once.|Set off|92
combination|treasure_chest|20|l|rammetto|#8bc46a|#14330a|#142c22|#d6ffc0|#a8ff8a|Dibs|Lots,Dates,Sell|Finders<br>keepers|An auction house for things in lofts.|Place a bid|76
ascii|korean_public_payphone_01|15|l|schibsted|#f4e3c0|#33270c|#2a2418|#ffecc0|#ffd27a|Dial Tone|Plans,Coverage,Help|Call<br>your mum|The phone company with one idea.|Ring her|112
skyline|desk_lamp_arm_01|20|l|fraunces|#ff9db0|#5a0c22|#1d1a44|#ffd3dc|#ffb06a|Nightowl|Lamps,Bulbs,Repairs|Up late<br>again|Lamps for one more chapter.|Switch on|112
foil|brass_goblets|0|l|gloock|#cdb0ff|#2b1259|#26124f|#eadcff|#c08aff|Podium|Cups,Medals,Engraving|Winner<br>stays on|Trophies for quite ordinary days.|Claim one|92
pour|jug_01|20|l|dm|#48b4ea|#06304c|#0c2350|#cfeaff|#5ac8ff|Top Up|Jugs,Glasses,Seconds|Say<br>when|Jugs that have never once dripped.|Pour it|124
nebula|vintage_spacecraft_instrument|20|l|familjen|#f0668c|#4a0420|#2a0f4a|#ffcbe0|#ff7ac0|Far Side|Signals,Crew,Log|Anybody<br>out there|We have been listening since 1974.|Tune in|88
iron-filings|Drill_01|20|l|rammetto|#2f6df0|#ffffff|#0d1b4d|#d6e2ff|#6f9cff|Spare Bit|Tools,Hire,Advice|It's just<br>one shelf|Tools for a very short afternoon.|Hire it|76
star-chart|dutch_ship_medium|60|l|instrument|#f0d6a0|#3b240a|#14213f|#ffe9bf|#8fb4ff|Long Way|Ships,Charts,Crew|Turn left<br>at Orion|Slow crossings, no signal, good soup.|Climb aboard|108
glitch|security_camera_01|30|l|schibsted|#ff6f4a|#3d0b02|#3a0d1c|#ffd0c0|#ff7a5a|Blink|Cameras,Locks,Help|We saw<br>nothing|Security, with excellent manners.|Look away|96
ticker|cardboard_box_01|30|l|bagel|#57c98a|#07321c|#0d2f2c|#c8ffdf|#6affb0|Doorstep|Send,Track,Prices|Left with<br>a neighbour|We did knock. Twice, in fact.|Track it|72
ringfall|dartboard|15|l|schibsted|#ff8a3c|#421300|#3a1232|#ffd6b8|#ff9a5a|Oche|Boards,Rounds,Tables|Close<br>enough|A darts bar for generous scorers.|Have a throw|100
clockwork|portable_generator|25|l|familjen|#7bcf9a|#0d3a22|#10302f|#cdf7dc|#7affb0|Plan B|Engines,Hire,Help|Starts on<br>the third pull|Generators with a sense of timing.|Give it a go|70
cube-turn|wooden_crate_01|30|l|rammetto|#8f7bff|#170a4f|#1f1550|#ddd5ff|#a890ff|Dockside|Crates,Ropes,Storage|This way<br>up|Or that way. It is a very strong box.|Ship it|74
carousel|postcard_set_01|0|l|gloock|#f6a9c0|#5a0f30|#36123a|#ffd2e0|#ff8ac0|Elsewhere|Places,Cards,Stamps|Wish you<br>were here|Postcards, actually sent by post.|Send one|84
thunderhead|fishermans_hat|20|l|bagel|#8cc3ea|#0e3350|#142447|#d5ecff|#7ac0ff|Brim|Hats,Sizes,Weather|Hold on<br>to it|Hats for places with opinions.|Try it on|100
first-snow|plastic_thermos|20|l|dm|#e0524a|#fff1e6|#3a0e1c|#ffd0c6|#ff8a7a|Out There|Walks,Huts,Kit|Pack<br>a flask|You will be glad of it by three.|Wrap up|116
diff|standing_chalkboard_01|20|l|instrument|#ff9a72|#471103|#38152a|#ffd5c2|#ff9a7a|Red Pen|Edits,Rates,Hello|Say it<br>shorter|We fix sentences. This one was longer.|Cut it|116
tone|dining_chair_02|30|l|instrument|#cfc6ba|#2a231b|#29242a|#eae2d6|#d0a8ff|Four Legs|Chairs,Wood,Makers|It's just<br>a chair|But look at it.|See all four|108
`;
export const pages = Object.fromEntries(
  t.trim().split("\n").map((l) => {
    const c = l.split("|");
    if (c[0] === "flip-card") c.splice(10, 0, "Rook", "Sets,Clubs,Rules");
    const [id, thing, turn, side, font, day, dayInk, night, nightInk, rim, name, links, head, line, go, size] = c;
    return [id, { id, thing, turn: +turn, side, font, day, dayInk, night, nightInk, rim, name, links: links.split(","), head, line, go, size: +size }];
  }),
);
// painted pages: a world made by paint.py, and one word as big as the page will take standing in it
const painted = {
  'page-turner':{day:'#9fc9ea',night:'#0b2350',name:'Orbital',opts:{pattern:0,one:'#f0a878',two:'#24407c'},font:'instrument',dayInk:'#123a66',nightInk:'#ffc9a0',head:'<span style="left:16px;top:74px;font-size:364px;letter-spacing:-.035em">Lif</span><span style="right:34px;top:74px;font-size:364px;letter-spacing:-.035em">off</span>'},
  'power-cycle':{day:'#3fa7a3',night:'#06323a',name:'Channel 9',font:'schibsted',dayInk:'#06323a',nightInk:'#9ff3e6',head:'<span style="left:12px;top:196px;font-size:350px;letter-spacing:-.065em">Down</span>'},
  'nine-lives':{day:'#ff8a66',night:'#2a1266',thing:'ArmChair_01',turn:28,side:'t',rim:'#ffb066',name:'Mrs. Paws',font:'bagel',dayInk:'#fff1cf',nightInk:'#ffb3c7',head:'<span style="left:0;right:0;text-align:center;top:44px;font-size:372px;letter-spacing:-.02em">Mine</span>'},
};
// effect: word, world, [height, across, foot] of the object, and anything else. the colours stay the ones of the list above
const worlds = {
  hammerfall: ["Forever", "clouds", [0.9, 0.5, 1.06]],
  sundae: ["Eat", "sun", [0.8, 0.5, 1.0]],
  zip: ["Sit", "clouds", [0.66, 0.5, 0.96]],
  symbiote: ["Whoa", "hills", [0.94, 0.5, 1.02]],
  "liquid-glass": ["Listen", "sea", [0.6, 0.5, 0.94], { water: 0.86 }],
  meteor: ["Uh oh", "hills", [0.78, 0.5, 1.0]],
  tide: ["Splash", "sea", [0.72, 0.5, 0.97], { water: 0.84 }],
  fetch: ["Goal", "plume", [0.44, 0.5, 0.68]],
  "event-horizon": ["Later", "plume", [0.5, 0.5, 0.7]],
  bubblegum: ["Plonk", "sea", [0.66, 0.5, 0.95], { water: 0.82 }],
  joyride: ["Loud", "sun", [0.6, 0.5, 0.97]],
  kintsugi: ["Oops", "clouds", [0.62, 0.5, 0.97]],
  "stained-glass": ["Glow", "sun", [0.9, 0.5, 1.02]],
  portal: ["Knock", "clouds", [0.72, 0.5, 0.98]],
  webspinner: ["Hush", "hills", [0.98, 0.5, 1.04]],
  "heat-vision": ["Hot", "plume", [0.56, 0.5, 0.72]],
  "liquid-eclipse": ["Sour", "sun", [0.6, 0.5, 0.96]],
  "pin-screen": ["Roar", "sun", [0.7, 0.5, 0.98]],
  downpour: ["Swim", "sea", [0.62, 0.5, 0.95], { water: 0.8 }],
  pour: ["When", "sea", [0.6, 0.5, 0.95], { water: 0.86 }],
  "fluted-glass": ["Juicy", "sun", [0.62, 0.5, 0.97]],
  poster: ["Oi", "sun", [0.66, 0.5, 0.97]],
  "paper-plane": ["Away", "clouds", [0.6, 0.5, 0.95]],
  hyperjump: ["Static", "plume", [0.42, 0.5, 0.72]],
  deadweight: ["Flaky", "clouds", [0.62, 0.5, 0.86], { wide: 0.74 }],
  foil: ["Winner", "sun", [0.84, 0.5, 1.02]],
  nebula: ["Hello", "plume", [0.38, 0.5, 0.72]],
  iris: ["Action", "sun", [0.7, 0.5, 0.98]],
  origami: ["Trunk", "hills", [0.72, 0.5, 0.97]],
  neon: ["Kaching", "sun", [0.72, 0.5, 0.99]],
  "block-drop": ["Play", "clouds", [0.52, 0.5, 0.95]],
  tablecloth: ["Steady", "clouds", [0.62, 0.5, 0.86], { wide: 0.7 }],
  "ink-drop": ["Lunch", "sea", [0.66, 0.5, 0.94], { water: 0.82 }],
  "day-line": ["Look", "hills", [0.62, 0.5, 0.97]],
  departures: ["Gone", "clouds", [0.5, 0.5, 0.92]],
  marbling: ["Spun", "clouds", [0.88, 0.5, 1.02]],
  louvre: ["Siesta", "hills", [0.84, 0.5, 1.0]],
  sentinel: ["Bull", "sun", [0.84, 0.5, 1.0]],
  combination: ["Dibs", "sea", [0.58, 0.5, 0.95], { water: 0.84 }],
  aperture: ["Cheese", "sun", [0.6, 0.5, 0.96]],
  "window-light": ["Grow", "sun", [0.94, 0.5, 1.02]],
  aurora: ["North", "hills", [0.84, 0.5, 1.0]],
  mercury: ["Wish", "clouds", [0.84, 0.5, 1.0]],
  dusk: ["Evening", "hills", [0.84, 0.5, 1.0]],
  "soft-focus": ["Nap", "clouds", [0.5, 0.5, 0.92]],
  hairline: ["Late", "sun", [0.8, 0.5, 0.98]],
};
for (const [id, [word, world, at, more]] of Object.entries(worlds)) painted[id] = { ...pages[id], word, world, at, ...more };
for (const [id, p] of Object.entries(painted)) pages[id] = { id, poster: true, ...p };
if (process.argv[1]?.endsWith("list.mjs")) console.log(JSON.stringify(pages));
