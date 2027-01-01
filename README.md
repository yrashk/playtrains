# Play Trains: Jingle the Christmas Train

Play it: https://yrashk.com/playtrains/

Start the game from this folder, then open http://localhost:8765

    python3 serve.py

(`serve.py` sends two headers that let the speech models use several cores, which makes them about three times faster. On hosts that cannot send them, such as GitHub Pages, `sw.js` adds them.)

Controls: lever or ↑/↓ for speed, picture cards or ←/→ for the track, space to whistle, C for the next view or 1–4 for one of them (following, on top, in the cabin, from the sky), H for the next head control setting, F to fly, P to pause, drag to look around.
The eye button switches between following, on top, in the cabin and from the sky. The map and the round picture always point to the next stop. Small badges on the map are the stations where trains are changed, with a picture of the land they lead to. Tap the map (or say "map") to see the whole world: every country with its rails, the friends found there and where the train is now. Tap a country to look closer.
Head control (face button) has three settings, one press each: off, **look around** (the head only moves the view), and **look and drive** (the head also drives the train). The game remembers which of the two was used last. When driving: turn or nod to look, keep turning to look all the way round, tilt to choose a track, lean in or back for speed, raise eyebrows to whistle. When driving, a still palm stops the train and waving blows the whistle.
Voice control (microphone button): "go", "stop", "faster", "slower", "back", "left", "right", "mountain", "tunnel", "reindeer", "map", "whistle", "poof poof", "change the tune", "start over".
Mountain line: go right at the pond, then right again. Stop at the summit for the bunny, and catch all 12 stars.
Bin button: erase the name, friends and everything else, after a question.

### Saved games

The disk button (in the ••• menu) or "Saved games" on the title screen opens the list, after the same check as for the parents' page (hold for three seconds, then the sum or the PIN). Give the game a name and press Save; a name that exists is saved over after a question. Each game can be opened, saved over, downloaded or deleted. Tick some to download or delete just those, or download all in one file. "Import a file" reads such files back, also on another device; it never replaces a game: a name that is taken gets a number.
The games are in this browser (`jingle-games` in local storage). The bin button erases only the game being played. The play-time settings, and each device's settings for face, voice and driver's desk, are not part of a saved game. An imported file is checked piece by piece in `src/games.js`; a new thing in the save has to be added there too.

### Play time, for parents

Hold the button with two people (in the ••• menu, or on the sleeping screen) for three seconds, then answer the sum. There you can set the play time per day, bedtime hours, and a PIN instead of the sum; add ten minutes; or finish now. Everything is off until you set it.
A small sun sinks as the time runs out. The train says when five minutes are left, evening falls in the last minute, then the train stops and everyone goes to sleep. A flight, a voyage or a finale may end first (two minutes at most). Paused time, the title screen, hidden tabs, and a parked train that nobody has touched for two minutes do not count. A new day begins at four in the night, where she is. After a journey over two or more time zones the day's play time starts again, at most once in 20 hours, so changing the clock there and back gains nothing. Bedtime follows the local clock. Summer time changes nothing; during bedtime hours the train sleeps on.
The settings are in this browser only, apart from the game's save, so the bin button does not give time back. Clearing the browser's data removes them, and that is also the only way to remove a forgotten PIN. For a strict lock use the device's own parental controls.

An internet connection is needed. These load from CDNs and run on the device:
- three.js 0.180.0 (MIT)
- Voices: recorded once with Kokoro-82M (Apache-2.0) and shipped in `voices/`, about 1 MB per country, so phones and tablets speak at once. On computers the model itself (kokoro-js 1.2.1, about 92 MB once) also puts her name into the sentences; phones and tablets leave the name out. `SOUNDS` in `src/voice.js` corrects words the model misreads, such as Fjell and pryvit. After changing a sentence: run `tools/keep-voices.py <folder>`, open `tools/record.html`, then run `tools/pack-voices.py <folder>`
- Whisper base through transformers.js 4.3.2 (Apache-2.0), about 77 MB, loaded behind the title screen when the name is not known yet, or when the microphone is used
- MediaPipe Face and Hand Landmarkers (Apache-2.0), only when head control is on

The carols in `src/songs.js` are traditional and arranged for this game.

Camera and microphone data are never uploaded or stored. Her name, progress and voice clips stay in the browser.
See CONCEPT.md for the plan.

## Lands

- **Changing trains:** drive into the tunnel (left at the first split after the forest), stop at the platform in the mountain station and tap the picture of the other train, or say "change". The engineer walks across the bridge.
- **Where the game starts:** from 15 December to 7 January with Jingle in the snow; otherwise where she left off, and new players at the mountain station. Add `?date=2026-07-01` to the address to try another day.
- **Mali's Thailand:** five animals who each teach something, a market that folds away when the train comes, a line across the sea, and a lantern evening.
- **Long's China:** a bridge climbs from Thailand to a station above the clouds. Beyond it: a bamboo wood, tea terraces, the Great Wall with gates for the train, signs whose words are pictures, five lanterns to count, and a dancing dragon at the end.
- **Cedar's Vancouver Island:** in Thailand, the rails run straight onto a ferry that sails across the ocean, past whales and glowing jellyfish. Beyond it: giant cedars, salmon jumping up a river, a high wooden trestle, a lighthouse, floating homes, otters holding hands, and an orca family under the northern lights at the end.
- **Sunny's California:** the coast line leads from Vancouver Island past the redwoods and over a red bridge in the fog. Beyond it: a hill town with a cable car, a pier with a big wheel, sea lions asleep in a pile, houses that wobble, orange poppies, and a desert where the Big Dipper shines.
- **Sonia's Ukraine:** from a hilltop on Vancouver Island, the train rides a ribbon of northern lights over the top of the world. Beyond it: a grand station under a glass roof, fountains and a little railway run by children, an old town with a tram and hot chocolate, golden domes above a river, painted eggs, and sunflowers that glow at the end.
- **Fjell's Norway:** from Ukraine the line runs north and dives into a glass tunnel under the sea, with whales, fish and swimming puffins. Beyond it: a fjord with waterfalls, painted harbour houses, a wooden stave church, a glacier, a rock that turns out to be a troll at dusk, and northern lights at the end.
- **Sakura's Japan:** two ways lead there. In China, the switch by the Great Wall (right) goes down to Sunrise Pier in the sea, where Long and Sakura share a platform. On Vancouver Island, the coast line splits again: left to California, right to Crane Pier, where a flock of paper cranes carries the train over the Pacific to Miyajima. In between: Sapporo's clock tower and ice castles, Tohoku with goldfish lanterns, wish streamers, wooden dolls and a bay of pine islands, Tokyo with its two towers and the crossing where everybody walks at once, Mount Fuji, Kyoto's red gates over the rails, bowing deer in Nara, Osaka's castle and giant octopus, snow monkeys in a hot bath, and the red gate in the sea. At the end, fireworks and cherry petals over Tokyo Station.
- **Luna's Moon:** just before the Reindeer Station in Christmas land, a switch with a rocket on its sign leads (left) to the Moonport. Luna, a silver and gold train on wire wheels, waits across the platform and rolls into the rocket. The countdown goes from ten, and pushing the lever is the lift-off; if she waits, it starts by itself. Friends and toys float in the cars on the way. Up there: a crater without rails where the train floats across, the first landing place with its footprints, a crater that is always dark and full of ice, a telescope hill, and Moon Base with a garden under glass. There is no air, so the whistle is silent: the lights blink and the friends answer by radio. At the end the Earth slides in front of the Sun. The rocket comes home on parachutes.
- **The Garden Planet:** on the Moon, a switch with a flower on its sign leads (left) to a small rocket shaped like a flower bud. On the Moon everything weighs six times less, so a flower is strong enough to pull the whole train, which is also called Garden Planet: yellow-green, softly glowing, with pink flowers on the roof. The way leads out of our galaxy, whose stars slide together into one great whirl, through a kind black hole with a sleepy smile (a pretend short cut, and the train says so), and down to a little green planet wrapped in vines. The rails are vines too; the gates of vines open only for this train. Pink flowers puff out glowing dots, all of them at once when the whistle blows. Five children who can do magic wait on the vines, in purple shirts with their ages on them from 3 to 7, and ride along to the workshop (a tap on a child works the magic: dots in every colour, a golden glow, floating, a thread of light around the train, sparks) in the pink castle. When everybody is there, they build a merry-go-round together, and the giant flower on the tower opens.
- **Ember's Middle of the Earth:** in Christmas land, just before the Christmas tunnel, Ember waits across a platform called Down to the Middle. She is a drill train with heat tiles, a glass roof and glass windows, and plates on the roof like a stegosaurus. She drills down past roots and burrows, the first people with their tools, a frozen mammoth, dinosaur bones, crystals and glowing rock. Down there: a lake of lava, a camp of the first people, a tunnel of giant ribs, a fossil wall, and five little dinosaurs who each look after an egg. At the end the eggs hatch in the Crystal Cave while Mama T. rex watches, and the Earth's heart lights up. Dinosaurs and people in one cave is pretend; the train says how it really was. Say "dinosaurs" or "drill" to go there.
- **Going on where she left off:** the game remembers the land, the train and the exact spot on the rails. Only the first start of a Christmas season (15 December to 7 January) begins with Jingle.
- **Santa's presents:** every visit after a good ride brings another surprise, without repeats until she has them all.
- **Touch:** tap the left or right half of the screen to pick a track. In the air, hold a finger where the train should go.
- **Driver's desk:** on touch screens the desk button (in ••• on small ones) puts the view above and big controls below. On a half-folded phone the split sits on the hinge. Safari does not report the fold, so there it is a button; browsers that do report it switch by themselves.
- **Testing:** `tools/robot.js` drives the train by itself from the browser console.

## Flying, hills and views

- **Keys:** Enter lets the train roll gently to a stop, from any speed; with a platform just ahead it stops right there (in the air it lands). Up and down (or W and S) move the lever one step (down ends at Stop; once the train stands still, a new press goes backwards), left and right (or A and D) pick a track, space whistles, F flies, C and 1 to 4 change the view, R looks straight ahead again (with head control, the way she holds her head now becomes the middle), H changes the head control, P pauses. "/" (the key with the question mark) shows the keyboard with a picture on every key the game knows, drawn like a Mac or a Windows keyboard; keys pressed there only light up. A new key needs a drawing in `src/key-map.js`. During a story scene Enter skips ahead.
- **Fly:** say "fly", press F or tap the wing button. The train flies for about a minute and glides back onto the track. Turn or tilt your head, use the arrow keys or drag to steer. Lean in or push the lever to fly faster, lean back to fly slower; it never stops in the air. Say "land" or tap again to come down early.
- **Hills:** the train is faster downhill. Stopped on a climb it waits a moment, then rolls backwards until the track is level or the lever moves. Platforms hold it.
- **Home to Christmas:** in Norway the way to the left climbs to the Reindeer Station. Santa's team pulls Fjell over the whole world to a second Reindeer Station south of Jingle's village, and back again.
- **Not hearing itself:** the microphone gets the exact sound the game plays as a reference. `src/echo-worklet.js` learns how the room carries it back, subtracts it, and turns down what is left at just those pitches, so tunes, animals and voices are not taken for orders. `tools/echo-test.js` measures it.
- **Views by voice:** "cabin", "roof", "above", "follow".
- **Tracks:** the cards disappear just before the split, when the rails can no longer move.
- **Power:** 60 pictures a second while something moves, 30 when parked, 12 when another window is in front. Nothing is drawn when the tab is hidden.

Before every commit run `python3 tools/stamp.py`: it gives each file an address with its fingerprint, so nobody gets a mix of old and new files after an update.
