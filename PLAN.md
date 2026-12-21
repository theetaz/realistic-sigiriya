# Sigiriya · Explore Lion Rock

[Play in your browser](https://realistic-sigiriya.theekshana2.workers.dev/) or open [Sigiriya.html](./Sigiriya.html) offline. Both versions use WebGL 2. A first visit starts [on the causeway](./renders/Explore.png), looking east through the water gardens towards Lion Rock. The offline file includes the code, textures, landscape, [map](./renders/Map.png) and sounds.

[Watch the gardens · 40 seconds](./WaterGardens.mp4) · [Walk to the summit · 2 min 18 s](./Walkthrough.mp4) · [Start at the outer gate](./Sigiriya.html#walk-gate) · [Static 3D model](./Sigiriya.glb)

## Phase 09 · Playing on the web

Start at the [western gate](https://realistic-sigiriya.theekshana2.workers.dev/#walk-gate), [shallows](https://realistic-sigiriya.theekshana2.workers.dev/#walk-shallows), [frescoes](https://realistic-sigiriya.theekshana2.workers.dev/#walk-paintings) or [Lion Gate](https://realistic-sigiriya.theekshana2.workers.dev/#walk-lion). Each link opens that view even if you have a walk in progress. Switch between English and Sinhala from the loading screen or during play.

**Resume a walk.** After moving or travelling on the map, use the [main link](https://realistic-sigiriya.theekshana2.workers.dev/) to return to the last safe position, view direction and time of day. The game keeps these in this browser when local storage is available. The downloaded copy has separate storage. Press **H** or tap **?** and turn off **Remember my place** to clear the saved walk. **Return to start** takes you to the last map stop you chose.

**Graphics quality.** The same panel offers three settings. **Auto** starts at full resolution. Two slow seconds of continuous movement reduce the 3D resolution one step, first to 86% and then to 72% of each dimension. Seven smooth seconds bring it back up one step. Standing still leaves it alone. Choose **Full detail** to keep full resolution, or **Performance mode** to keep 72%. Text, controls, walking speed and collision surfaces stay the same.

**Loading.** The web version starts with 33 texture maps. Small touch screens and browsers that request reduced data use that set throughout. On larger displays the game replaces 29 maps with sharper versions in the background where the graphics hardware permits. A failed upgrade leaves the smaller texture in place. The progress bar covers the work needed for the first playable frame, including building the terrain and lighting the scene.

## Phase 08 · Living Water Gardens

**For a first visit, open [Shallows](./Sigiriya.html#walk-shallows) and press E.** Look down at the little fish moving above the step. Hold **C** for a closer look. Once you have crouched, aim at the water and press **F**, click or tap. Watch where the [pebble](./renders/Pebble.png) lands. Wait a few seconds for the [ripples](./renders/Ripples.png) to widen and the [shoal](./renders/Shoal.png) to gather again.

If the water is still, use the play button to resume motion. A system preference for reduced motion starts the world paused. The speaker button turns on sound. You can play with the keyboard, mouse or touch.

| Map stop | Where to look |
|---|---|
| [19 · Lotus bank](./Sigiriya.html#walk-lotus) · නෙළුම් ඉවුර | A [white egret](./renders/LotusBank.png) stands on the stone rim to your right. Take a step towards it and [follow its flight](./renders/LivingGardens.png) across the flowers. |
| [20 · Shallows](./Sigiriya.html#walk-shallows) · නොගැඹුරු දිය | You are on a wet tread below the island. From the starting view, turn left towards the [spillway](./renders/Spillway.png). Watch the [egret](./renders/LittleEgret.png) dip its bill. You can also reach this spot by walking down from **3 · Island steps**. |
| [21 · Reservoir shore](./Sigiriya.html#walk-shore) · වැව් ඉවුර | Walk through the [reeds](./renders/ReservoirShore.png) towards the bird. Watch it [lift over the water](./renders/OverWater.png), then follow the bank or wade into the shallows. |

**සිංහලෙන් උයනට යන්න.** සිතියමේ **20 · නොගැඹුරු දිය** තෝරන්න. **පහත් වෙන්න** බොත්තම හෝ **E** ඔබන්න. මාළු රංචුව දෙස බලා ගල් කැටයක් විසි කිරීමට වතුර මත තට්ටු කරන්න. යතුරුපුවරුවේ **F** ඔබන්නත් පුළුවන්. ටික වේලාවක් නිසොල්මන්ව සිටින්න. මාළු ආපසු එන හැටි බලන්න. කොකා ඉගිල යන හැටි බලන්න **19 · නෙළුම් ඉවුර** වෙත ගොස් ඉදිරියට යන්න.

All 21 stops are optional. The new animals, changing water and sound run in the interactive HTML. The static GLB preserves the site geometry and planting from [Phase 07.1](./07-overlook/Sigiriya.html). The locations and behaviour of the animals are artistic choices in this reconstruction.

## Phase 07.1 · The reservoir and the lion’s mane

[Compare the two versions in motion](./OverlookCompare.mp4) · [Reservoir view](./Sigiriya.html#walk-overlook) · [Behind the lion](./Sigiriya.html#walk-mane) · [Phase 07 gallery build](./07-gallery/Sigiriya.html)

Press **M** and choose **17 · Reservoir view** (වැව් දසුන). Walk along the parapet and look over the water. Hold **C** to inspect the inlet. Turn back towards the distant lake, then release the movement keys. The old water surface extended under the hills. At this distance the renderer sometimes chose water and sometimes soil for the very same patch. Water and ground now meet along a shared edge. The trees keep their soft edges as the player comes to a stop.

If walking feels slow, press **H** or tap **?** and choose **Performance mode** (සුමට චලනය). It draws the 3D view at 72% of its normal width and height. Small details can look softer. Near the water, a stationary view targets up to 30 frames per second in this mode. The game remembers your choice when local storage is available.

Choose **18 · Behind the lion** (සිංහ රුව පිටුපස). From the upper stair, follow the carved locks from the crown past the ears and onto the shoulders. Look down at the arch where the stair emerges between the brick walls. Press **L** to compare the masonry. Use **9 · Lion Gate** to see the face from the court. Compare the [previous](./07-gallery/renders/LionGate.png) and [current](./renders/LionGate.png) views. The [mane and rear arch](./study/mane.mjs) are a proposal for the lost figure. The facial features, forepaws and stair route retain their previous design.

| Camera | Phase 07 | Phase 07.1 | Walkable viewpoint |
|---|---|---|---|
| Summit parapet | [Before](./overlook/ReservoirBefore.png) | [After](./overlook/ReservoirAfter.png) | [17 · Reservoir view](./renders/ReservoirView.png) |
| Upper switchback | [Before](./overlook/LionBefore.png) | [After](./overlook/LionAfter.png) | [18 · Behind the lion](./renders/BehindLion.png) |

Each pair uses the same WebGL camera, framing and sunlight, fitted to the corresponding screenshot. The playable viewpoints put both feet on the path and centre the subject for the current screen.

## Phase 07 · The painted gallery and Lion Gate

Choose **සිංහල** or **English** at any time. The selection follows you from the walk to the map, help, close-ups and orbit views. If the browser allows local storage, it also applies the next time you open the file. The game includes the [Sinhala typeface and its licence](./study/fonts/OFL.txt). Both walkthrough subtitle tracks are optional. Choose English or Sinhala in a player that supports MP4 subtitles.

**සිංහලෙන් ගවේෂණය කරන්න.** **සිංහල** තෝරා **සිතියම** විවෘත කරන්න. **සීගිරි සිතුවම්** වෙත ගොස් ගල් බිත්තිය දෙස බලා **E** ඔබන්න. කැටපත් පවුර දෙසට හැරී **E** එබූ විට සිතුවම්වල පිළිබිඹුව දැකගත හැකියි. **සිංහ දොරටුව** අසලදී **L** ඔබා සිංහ රුව ඇති විටත් නැති විටත් පඩිපෙළ සසඳා බලන්න.

The two supplied images guide the light, landscape and silhouette of this fifth-century interpretation. Every direction is rendered from the same Three.js world. There are no human characters walking the site. The painted figures come from photographs of the surviving art. The [historical notes](#what-the-reconstruction-assumes) distinguish what survives from the proposed buildings, furnishings and paths.

### A short walk around the western cliff

1. Open the [map in Sinhala](./renders/SinhalaMap.png) or [English](./renders/Map.png) with **M**. Choose **7 · Mirror Wall** or [start on the gallery](./Sigiriya.html#walk-gallery). Walk north uphill. Look up to your right as the [figures on the cliff](./renders/Figures.png) come into view. The open valley lies beyond the parapet to your left.
2. Choose **8 · Sigiriya frescoes** to [stand under the paintings](./Sigiriya.html#walk-paintings). Face the [painted rock](./renders/FrescoPath.png). Tap **View the frescoes** or press **E**. The first five views show the [offering tray](./renders/Frescoes.png), [lotus buds](./renders/LotusBuds.png), [flower stem](./renders/Stem.png), [gold and green](./renders/Blossoms.png) and [pendant](./renders/Pendant.png). Try switching to [සිංහල](./renders/FrescoSinhala.png) without leaving the view.
3. Return to the path, turn towards the parapet and press **E** for [the reflection](./renders/Reflection.png). This close view lowers the camera to see the image under the rim. Continue to a [photograph of visitors’ writing](./renders/Inscriptions.png) and [Budal’s words](./renders/Budal.png). These two stops introduce later visitors. Closing the gallery restores your position and view.
4. Choose **9 · Lion Gate** or [start on the northern terrace](./Sigiriya.html#walk-lion). Look between the paws and press **L**. The masonry and staircase stay in place as the proposed head and mane are removed. Compare [the entrance in Sinhala](./renders/LionSinhala.png) with the masonry, then climb through it.

### Walkthrough index

Use **M** or **Map** to travel to any of 21 locations. The film cuts between places. The full route can also be walked continuously. Both films start at the causeway. The short film ends after the reservoir. Times below are rounded to the nearest second in the full film.

| Destination | Video | What to try |
|---|---:|---|
| [2 · Water gardens](./Sigiriya.html#walk-gardens) | 0:00 | Start on the causeway facing the rock. |
| [19 · Lotus bank](./Sigiriya.html#walk-lotus) | 0:04 | Face the bird and walk ahead. |
| [20 · Shallows](./Sigiriya.html#walk-shallows) | 0:09 | Watch the egret beside the island. Turn towards the fish at 0:19. |
| [3 · Island steps](./Sigiriya.html#walk-island) | 0:15 | Wade down towards the shoal. Turn towards the spillway at 0:28. |
| [21 · Reservoir shore](./Sigiriya.html#walk-shore) | 0:34 | Look beyond the reeds. |
| [12 · Island pavilion](./Sigiriya.html#walk-pavilion) | 0:40 | Walk across the [woven mat](./renders/IslandPavilion.png). With sound on, listen for the change as you pass through the doorway. |
| [13 · Carved gate](./Sigiriya.html#walk-gateway) | 0:44 | Look up at the [carved lintel](./renders/CarvedGate.png), then turn beside a [folded door](./renders/Door.png) to inspect the timber, bands and metal ring. |
| [14 · Palm walk](./Sigiriya.html#walk-grove) | 0:49 | Walk between the [palm trunks and pools](./renders/PalmWalk.png). Look up at the [split palm leaves](./renders/FanPalm.png), then step into the shade for a view [under the crown](./renders/PalmCrown.png). |
| [4 · Fountain court](./Sigiriya.html#walk-fountains) | 0:54 | Find the water jets in the paving. |
| [6 · Boulder arch](./Sigiriya.html#walk-arch) | 0:57 | Follow the stone stair up to the shaded arch. |
| [7 · Mirror Wall](./Sigiriya.html#walk-gallery) | 1:01 | Look from the painted rock to the opposite face of the parapet. |
| [8 · Sigiriya frescoes](./Sigiriya.html#walk-paintings) | 1:07 | Watch for the reflection at 1:13 and the two painted recesses at 1:17 and 1:22. |
| [9 · Lion Gate](./Sigiriya.html#walk-lion) | 1:26 | Watch the head appear at 1:29 and follow the stair through the jaws at 1:39. |
| [18 · Behind the lion](./Sigiriya.html#walk-mane) | 1:43 | Look down over the mane. Follow the stair back to the arch. |
| [10 · Royal residence](./Sigiriya.html#walk-palace) | 1:49 | Walk from the landing to the door of the palace. |
| [15 · Royal chamber](./Sigiriya.html#walk-hall) | 1:55 | Look past the [curtained divan](./renders/RoyalChamber.png) to the [writing table](./renders/WritingTable.png). Change the light to see the [room at dusk](./renders/ChamberDusk.png) and [fruit and vessels](./renders/Feast.png) by lamplight. |
| [11 · Summit pool](./Sigiriya.html#walk-pool) | 2:00 | Look at the roof reflected in the water. |
| [17 · Reservoir view](./Sigiriya.html#walk-overlook) | 2:05 | Walk along the parapet and follow the edge of the water through the trees. |
| [16 · Stone seat](./Sigiriya.html#walk-seat) | 2:10 | Approach the [seat](./renders/StoneSeat.png) from the open side. Press **E** or tap **Sit down**. Look across the [summit pool](./renders/Overlook.png), try [dusk](./renders/OverlookDusk.png), then stand up or start walking. |

Two more starts are available in the game. Choose [1 · Western gate](./Sigiriya.html#walk-gate) for the full ascent from the bridge or [5 · Octagonal bath](./Sigiriya.html#walk-bath) to explore the northern pool.

### First walk

1. Walk ahead on the causeway and look over the edge at the [lotus flowers](./renders/Lotus.png). Cross to the island, enter its summer house or walk down the [stone bathing steps](./renders/IslandSteps.png). Try the same steps [at dusk](./renders/IslandDusk.png). The clear shallows let you see each tread under the ripples.
2. Continue east past the fountains. Turn north to find the [octagonal bath](./renders/BathingSteps.png) or keep going to the two boulders that frame the climb. You can step off the main avenue, cross the lawns, explore the forest or go back through the gate and over the bridge.
3. Turn left through the gate at the top of the garden stairs. Follow the [Mirror Wall](./renders/MirrorWall.png) around the cliff. At the northern terrace, cross the forecourt. Turn back towards [Lion Gate](./renders/LionGate.png) and press **L** or tap **See masonry** to compare the proposed head with the [brick passage](./renders/LionMasonry.png). The [stair](./renders/LionStair.png) stays open in either view. Try [daylight](./renders/LionDay.png) and [dusk](./renders/LionDusk.png). Turn on [directions](./renders/Directions.png) for the bends.
4. Explore the [royal residence](./renders/Arrival.png), walk through its open doors and take the connecting stairs to the [summit pool](./renders/SummitSteps.png). The stone seat sits on its own landing to the side of the descent.
5. For a quieter walk, start at [Western gate](./Sigiriya.html#walk-gate), turn around and head west across the bridge. Continue a few paces past the last step and bear right through the trees. The [reed beds](./renders/WestShore.png) begin at the western edge of the map. Wade into the [reservoir](./renders/Wading.png) and look back at the [wooded bank](./renders/AcrossLake.png).

| Action | Keyboard and mouse | Touch |
|---|---|---|
| Walk or run | W A S D, hold Shift to run | Left stick, push past the rim to run |
| Look | Drag or use arrow keys. Click to capture the mouse where supported, Esc to release | Drag anywhere clear of the controls |
| Jump | Space | Up arrow |
| Crouch in shallow water or stand up | E when your feet are wet. Movement, Space or Esc also stands you up | Crouch or Stand up |
| Toss a pebble while crouching | Click nearby water or aim with the centre dot and press F | Tap the water. Drag to turn |
| Sit or stand at the stone seat | E. Movement, Space or Esc also stands you up | Sit down or Stand up |
| Change language | Select සිංහල or English | Same control on the walk, map, help, gallery and orbit views |
| Inspect paintings or reflection | Face the rock or the parapet near the frescoes and press E | View the frescoes or See the reflection |
| Browse details | Left and right arrows. C toggles magnification. W A S D or drag to pan. E or Esc closes | Swipe or use arrows. Tap the magnifier, then drag. Close with × |
| Compare the proposed lion with the masonry | L while facing the gate from the terrace or the upper stair | See masonry or Show lion |
| Map, bearings, travel | M opens the map. P toggles directions | Map, then choose a destination or the guide |
| Return to the last starting point | R | Help, then Return to start |
| Light and motion | T changes time of day. The play button controls water, wildlife, wind and flames | Sun and play buttons |
| Sound | Speaker button, initially muted | Speaker button |
| Focus on details | Hold C or the right mouse button | Use Orbit and pinch to inspect |
| Hide the controls | G, then G or Esc to restore | Controls stay visible |
| Graphics and saved walk | H, then choose a quality setting or Remember my place | Question mark, then the same controls |
| Controls and full screen | H, then Full screen where available | Question mark, then Full screen |
| Switch to orbit and come back | O | Orbit, then Walk |

The [guide](./study/trail.mjs) shows the bearing and approximate distance along the main ascent, or back to the western gate from the summit. Off the route it gives a bearing to the nearest part of the path. You still choose how to reach it around a pond, terrace or wall. Switching to orbit preserves the player's position. Selecting a landmark moves the player and changes the return point. Open the main link to resume, or use a location link to start at a specific landmark.

### How movement works

The [controller](./study/walker.mjs) uses a standing eye height of 1.695 m. The body is 1.838 m high and 0.502 m wide. Walking and running speeds are 1.93 and 5.12 m/s. A short jump rises about half a metre. Steps up to 0.348 m are automatic. The camera smooths stair motion. Reduced motion disables head sway, starts the environment paused and skips the turning movement when sitting or crouching. The [seat](./study/rest.mjs) keeps the standing position clear while it turns the view towards the pool. When crouching, the eyes lower to 0.936 m above the tread. If a shoal lies just ahead, the first turn helps you find it. You can look around freely.

The optional [soundscape](./study/sound.mjs) synthesises wind, nearby water and different footfalls on stone, timber, grass and rugs or in shallow water. Near a startled egret you can hear the downstroke of its wings. Inside, the enclosing walls soften the wind. Short echoes depend on the distance to each wall and the direction you face. The open seat has no room effect.

A [spatial index](./study/ground.mjs) tests the actual triangles of the site in local cells, including overlapping stairs and passages under roofs. Feet sample the supporting surface. Shin, body and overhead checks let the player clear low steps and pass under lintels while solid walls stop movement. Tree trunks use simple colliders. Grass, leaves and small shrubs can be walked through. The [plain](./study/valley.mjs) uses the triangles of the visible terrain. The outer landscape is finite and its distant forms are more schematic.

Wading stops around half a metre of water. Steep slopes and drops beyond ordinary stepping distance block a walking player. Jumps also need a safe landing below. There is no swimming, flying or climbing a sheer wall. Ten summit rooms and the island pavilion can be crossed from door to door. Small closed buildings are exterior models. All structural layers are restored on returning to foot so a hidden wall cannot block the player.

### Orbit and compare

Open [the orbit viewer](./Sigiriya.html#orbit) directly, or select **Orbit** during a walk. Earlier versions are preserved in [01 · Clay](./01-clay/Sigiriya.html), [02 · Stone](./02-stone/Sigiriya.html), [03 · Gardens](./03-gardens/Sigiriya.html), [04 · Light](./04-light/Sigiriya.html), [05 · On foot](./05-walk/Sigiriya.html), [06 · The royal residence](./06-palace/Sigiriya.html), [07 · The painted gallery](./07-gallery/Sigiriya.html) and [07.1 · The reservoir and mane](./07-overlook/Sigiriya.html).

1. Start in **Gardens** (8). The [camera on the causeway](./renders/Gardens.png) is 1.73 m above the paving. Use the arrows beside the view name or `[` and `]` to step back to the [western gate](./renders/WestGate.png) or forward to the [fountain court](./renders/Fountains.png), garden overview, [fountain stone](./renders/FountainStone.png), [octagonal pool](./renders/Octagon.png), [bathing pavilion](./renders/Pavilion.png) and [boulder arch](./renders/Boulders.png).
2. Click **Late sun** or press **T** to cycle through Daylight and [Dusk](./renders/Dusk.png). Dusk lights the oil bowls beside the [fountains](./renders/FountainDusk.png). The default late light comes from the northwest. Use **NW** to cycle through the four sun directions. The play button starts or pauses the jets, cascades, ripples, flames and nearby plants. The standalone viewer honours the system’s reduced motion setting.
3. Choose **Aerial** (2) to trace the [route from the moat](./renders/Aerial.png) to the foot of the rock. Use **West** (1), **Gallery** (3) and **Detail** (7) to inspect the overhang and its masonry, or **East** (6) to view the estimated reverse face. **Gallery** has four stops, with views of the [whole passage](./renders/WesternGallery.png), the parapet and both recesses. The [upper recess](./renders/UpperRecess.png) is easiest to see from here.
4. Choose **Lion Gate** (4) and use the arrows to see the [entrance](./renders/Paws.png) and the [projecting claws](./renders/Carving.png). The **L** key also toggles the head here. Try turning the sunlight around to the northeast. **Summit** (5) starts with the plan. Its arrows visit the [upper residence](./renders/Residence.png), [palace gardens](./renders/Palace.png) and [summit pool](./renders/SummitPool.png).
5. **Nature** controls planting and the surrounding landscape. **Structures** controls the masonry, associated beds and waterworks. **Roofs** controls the proposed buildings. **Stone** switches to clay, and **Wireframe** shows the edges. Selecting **Gardens** restores the layers needed for that view.
6. In **West** and **Aerial**, **Outline** opens the two locked reference comparisons. The solid line traces the visible skyline, the dashed line follows the pictured climb and the circle marks the landing. Switch **Outline** off to orbit.

Drag to orbit, scroll or pinch to zoom, and right-drag or use two fingers to pan. **R** resets the current viewpoint. The scale bar applies at the orbit centre, 22 m ahead of the eye in the initial garden view. On a narrow screen, the camera checks the projected roof against the view label and tilts just enough to keep it clear. Open [the western face](./Sigiriya.html#west) directly for an [unobstructed view of the cliff](./renders/West.png).

The [GLB](./Sigiriya.glb) contains the static site, with its carved entrance, two painted recesses, fitted gallery treads, furnished halls, rock seat, pools, planting, flowers, spillways, moat and bridge. The proposed head is a separate node called `Lion Gate · conjectural stucco`. Use a reader supporting [EXT_mesh_gpu_instancing](https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Vendor/EXT_mesh_gpu_instancing) for the plants. The playable HTML adds movement, map, sound, wind, animated water and fire, sky, lighting, close surface effects, grass, surrounding forest, reservoirs and distant hills. The [70 stills](./renders/) are 1536 × 1024 WebGL captures. Some stills include the bilingual interface and detail captions.

### What the reconstruction assumes

The approach follows [the National Trust of Sri Lanka’s account, pp. 6–13](https://thenationaltrust.lk/wp-content/uploads/2018/06/National-Trust-10-sigiriya.pdf#page=6) and [Cooray’s plan](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=164). A stair and triple gateway follow the moat. Four L-shaped ponds enclose a square island. A separate fountain garden leads toward the boulders. The stone outlets have real openings in the mesh. The tall jets and cascades near the island bring the water forward as in the supplied image. The model shows the fountains in operation and does not simulate their water supply.

The [northern pool and southern bath](./study/boulders.mjs) deliberately differ. The layout uses [Cooray’s Fig. 2.15](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=69) and the [site guide, pp. 13–15](https://thenationaltrust.lk/wp-content/uploads/2018/06/National-Trust-10-sigiriya.pdf#page=13). A boulder interrupts the east side of the octagon. The raised pavilion proposes one possible shelter. Two leaning boulders frame the ascent. [Cooray’s Figs. 5.45–46](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=182) help explain the rising approach. The full miniature water garden remains outside this model.

**The gate and plateau.** The ascent follows the western cliff to the north. [Nilan Cooray's description](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=76) gives the terrace as roughly 64 m north–south by 32 m east–west. The entrance faces north and leads towards the cliff. The [plateau plan and photograph](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=78) and [conservation account](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=106) show the forepaws, stepped passage and remains of a U-shaped forecourt. The paws and part of the staircase have themselves undergone conservation. [This front view](https://commons.wikimedia.org/wiki/File:LionPawStairs_Sigiriya.jpg) and [this paw detail](https://commons.wikimedia.org/wiki/File:Sigiriya_0173.jpg) guided the profile of the claws and the raised bands around their bases.

The [game’s staircase](./study/lion.mjs) starts on a semicircular threshold between two broad paws with three projecting claws apiece. It rises through four flights with three intermediate landings. The model has 39 risers, with treads about 1.88 m wide on the lowest flight and 1.76 m on the upper flights. These dimensions, the approaches to the forecourt and the upper zigzag are estimates. The [National Trust of Sri Lanka, pp. 18–19](https://thenationaltrust.lk/wp-content/uploads/2018/06/National-Trust-10-sigiriya.pdf#page=18) describes a crouching lion and a possible route through its mouth. The removable [plastered head and mane](./study/guardian.mjs) explore that reading. The face, ears, teeth, mane, rear opening, proportions and colour remain unknown. **See masonry** reveals the reconstructed stair underneath. It still represents a proposed period building.

From the upper switchback the [mantle of the mane](./study/mane.mjs) continues over the crown, curves behind the ears and settles on the shoulders. The separate locks taper into the plaster. A narrow groove follows each main curve, catching light as you descend. The back of the head now rests on the two walls that flank the stair. A rising vault covers the last seven steps. Fifteen wedge-shaped blocks frame its outer opening between bands of lime plaster. Those details are artistic choices in this reconstruction.

The [summit plans](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=82) and [site guide, pp. 19–20](https://thenationaltrust.lk/wp-content/uploads/2018/06/National-Trust-10-sigiriya.pdf#page=20) informed the high residence on the northwest side and lower gardens to the east. A seat cut into the rock overlooks the terraces. Holes around it suggest a possible canopy. The game places a canopied seat with a view towards the pool. The landing extends to one side to keep the route down the steps clear.

The eleven room arrangements, use of each room, tiled roofs, furnishings, carved doors, textiles and lamp positions are artistic choices. The [painted patterns](./study/paint.mjs) draw on the geometry and curling motifs discussed in [Cooray’s account of the Cobra Hood Cave, PDF p. 229](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=229). The cave decoration offers a visual reference. The interiors and original motifs in the game remain speculative.

**Painted rock and plaster.** The [National Trust guide, pp. 16–18](https://thenationaltrust.lk/wp-content/uploads/2018/06/National-Trust-10-sigiriya.pdf#page=16) describes the wall beside the path and the paintings above it. [Cooray, discussion of the western paintings](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=79) describes 19 surviving figures in two neighbouring hollows and a much larger painted band, estimated at about 140 m long and up to 40 m high. The walk presents five photographed details in [two recesses](./study/pictures.mjs). Their grouping, scale, height and spacing are estimates. This is a selection of surviving imagery, with portions of the missing painted surface left open.

The [texture builder](./study/fresco-map.mjs) adjusts the photographs for colour and light and blends the uneven plaster edges. The [painted mesh](./study/frescoes.mjs) follows the western cliff. The first six [detail views](./study/gallery.mjs) use the lit 3D scene, so changing the time of day changes how you see the work. [Photograph credits, licences, source links and checksums](./study/textures/SOURCES.md) accompany the files. The sources include Rudolph.A.furtado, janakagoon and shankar s. The last photographer’s [Apsara paintings](https://commons.wikimedia.org/wiki/File:Apsara_paintings,_Sigiriya_(7567491584).jpg) and [photograph of the wall](https://www.flickr.com/photos/shankaronline/7567485206/) are used under [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).

The parapet runs along the exposed western edge of the path. Its polished inner lime plaster catches a [soft reflection](./study/lustre.mjs) of the rock opposite. At normal eye height the rim cuts across this reflection. [Cooray’s account of the route](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=199) puts the height near two metres. A [photograph of the gallery](https://commons.wikimedia.org/wiki/File:Sigiriya_mirror_wall_07.JPG) informed its profile. [Evidence for painting on the outer face](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=80) informed the traces of pigment on that side. The reflectance and colours are estimates.

**Visitors wrote on the wall later.** The last two close-ups step outside the fifth-century setting. The photograph shows incisions and modern scratches. The following page sets a published transcription of Budal’s words in modern Sinhala type. The photo illustrates the surface and does not identify a particular inscription. The captions use the National Trust’s [dating of the inscriptions](https://thenationaltrust.lk/wp-content/uploads/2018/06/National-Trust-10-sigiriya.pdf#page=16) and [reading of Budal’s words](https://thenationaltrust.lk/wp-content/uploads/2022/12/nds-nt-sigiriya_compressed.pdf#page=25) together with the [University of Sri Jayewardenepura transcription](https://fhss.sjp.ac.lk/publication-committee/2024/11/04/සිහගිරිය-හා-පරණවිතානයන්/). [Cooray](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=76) gives a wider date range for the graffiti as a whole. The fifth-century parapet itself is left free of later writing.

All distances in this study are approximate. Use a current site map for a real visit.

## What the two pictures tell us

Both originals are 1536 × 1024. The following are hand-read framing guides, with an uncertainty of roughly 5–15 pixels at ambiguous edges. The coordinates are estimates in image pixels.

| Landmark | Aerial | Garden approach |
|---|---|---|
| Sheer upper rock, excluding the lower hill | x ≈ 690–1060, about 24% of frame width | x ≈ 465–1015, about 36% |
| Highest visible roof or tree | y ≈ 120 | y ≈ 30–40 |
| Prominent gate or stair landing on the face | x ≈ 945, y ≈ 390 | x ≈ 890, y ≈ 300 |
| Foreground alignment | Bridge near x ≈ 600, garden path recedes left of the rock | Path converges near x ≈ 755, beneath the crown |

The approach image is the guide to the asymmetric shoulder, deep recess on the left, streaks and warm side light. The aerial image is better for reading depth, roof spacing, retaining walls and the patchwork of fields and trees. Neither observes the reverse side. The two images cannot serve as a calibrated stereo pair.

**The main discrepancy is the climb.** The pictures show a long stair facing the viewer on the right. From the real western approach, north is on the left and the final ascent is around the corner. This version keeps the gallery on the west and Lion Gate on the north. Use the terrace view or the orbit camera to see the entrance. See [the western route, Figs. 2.19–20](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=73) and [the north-facing gate, Figs. 2.26–28](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=78).

### What the camera test showed

Use the southwestern gatehouse as the visible landmark. Its proposed roof already comes near the landing in both pictures, without moving the Lion Gate. The table gives projected image coordinates before the viewer crops in for inspection. The camera fit used the upper rock’s left and right limits and the highest roof. The gatehouse was checked separately. Comparing a roof with a landing is a composition check only.

| 3:2 outline comparison | Camera XYZ in metres | Vertical field of view | Gatehouse roof | Reference landing |
|---|---|---|---|---|
| Aerial from the southwest | −726, 385, 139 | 39.73° | (938, 389) | ≈ (945, 390) |
| Along the western garden axis | −600, 16.65, 0 | 35.09° | (883, 332) | ≈ (890, 300) |

The outline cameras fit the upper silhouette in isolation. Their lens settings are estimates. The garden outline is taken from +16.65 m. The two viewing cameras below show the actual causeway and the surrounding landscape.

| Live preset at 1536 × 1024 | Eye XYZ in metres | Vertical field of view | Upper rock x extent | Topmost roof y | Gatehouse roof |
|---|---|---|---|---|---|
| Aerial | −1386, 324, 160 | 22.48° | 690–1059 (24.0%) | 124 | (950, 352) |
| Gardens | −603, 3.01, 0.07 | 34.79° | 472–1022 (35.8%) | 38 | (890, 324) |

The northern shoulder extends farther left than in the images. The roof spacing and route of the upper stair also differ. In the live presets the gatehouse projects 38 pixels above the marked landing in the aerial and 24 pixels below it in the garden view. These offsets are expected in a single scene seen through different cameras.

## 1 · Establish the rock in metres

Build in a local coordinate system with +X east, +Y up, −Z north, and zero at an approximate plain datum. Work at one unit per metre. Keep the site plan, the proposed fifth-century additions and the camera settings independent.

| Constraint | How to use it | Evidence |
|---|---|---|
| Approximately 180 m of relief above the plain | Include the natural hill in that rise. A 180 m vertical cliff on top of a hill would be too tall. | [UNESCO](https://whc.unesco.org/en/list/202) and [Nilan Cooray, site description](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=65) |
| Upper rock spans approximately 200 m north–south by 120 m east–west | Fit an irregular elongated outline, with a straighter west side and a rounded eastern edge. These are maximum plan spans. | [Cooray, Fig. 5.26 and §5.3](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=162) |
| Recessed middle layer beneath a projecting crown | Sculpt the lip, hollows and thick buttresses as geometry. Under side light they should cast their own shadows. | [Geology and conjectural contours, Fig. 5.9](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=142) |
| Northwest high point, lower eastern shelf, overall fall to the south | Make separate terrace levels and preserve the visible skyline from the west. | [Summit plan and aerial photograph, Figs. 2.30–32](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=81) and [sections, Fig. 5.22](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=157) |
| Lion Plateau about 64 × 32 m, roughly 300 m above sea level | In this local frame the terrace is about +120 m. The SW gatehouse is approximately +70 m. Mark the gallery rising north, the turn and the last zigzags. | [Route description with levels](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=76) |

Use irregular cross-sections at different heights. A terrain height map alone cannot represent the overhang. Vary the major ribs along the face and keep the deepest recesses localized. Place the hill and broken boulders separately. The outline, shelf elevations, and a few landmark positions are constrained. The spaces between them are sculpted estimates. Cooray explicitly labels the natural summit contour study conjectural.

**Shape check.** Hide the buildings. Look from the western approach, northwest, north, overhead and the unseen east. Check the cap width, high point, undercut and the extent of the hill. Turn on the architecture and verify the effect on scale. Keep the same geometry in every view. A reference for the unseen sides exists in [Théo Derory’s 272-photo model](https://sketchfab.com/3d-models/sigiriya-a6abbecafbe54bdc89654688511edad2). No external scan is included. For closer archaeological accuracy, obtain a documented survey or properly licensed multi-view data and refit the estimated sections.

## 2 · Set the architecture and the cameras

1. Place the west gallery and Mirror Wall under the overhang. Follow the terrain around to the north. Include the paws, entrance and switchbacks as separate editable pieces. Leave an explicit distinction between preserved fabric and inferred volumes. See [Sri Lanka’s Central Cultural Fund](https://ccf.gov.lk/heritage-sites/sigiriya-rock-fortress/).
2. Set the main residence high in the northwest, lower garden terraces and the cut pool to the east, and a staggered central path between levels. Use simple roof volumes for scale. Test actual stair landings, foundations, drainage and wall contact before developing ornament.
3. Lay out the causeway, L-shaped pools, pavilions, fountains, octagonal pool, ramparts and moat. Break the symmetry near the boulder garden. The [Central Province garden description](https://tourism.cp.gov.lk/en/destination/matale-district/sigiriya-gardens) and [Cooray’s plan and dimensions](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=164) are useful here.
4. Save two 3:2 cameras. Start the low one at about 1.65 m above the path. Set distance and field of view together so the cap spans about 36% and the path converges beneath it. For the aerial, start obliquely above the west precinct and tune for about 24% width. Move the camera before moving any site feature. Test the path from one camera to the other.

**Review.** Compare full-size screenshots at identical resolution using an outline overlay. Record the pixel errors at the crown, shoulder and gate individually. Do not hide a misplaced landmark in an average score. The live camera measurements above refer to a 3:2 frame. Narrower screens widen the vertical view to preserve the subject.

## 3 · Western cliff and weathering

The second study established the cliff. This pass retains the broad western overhang, a hollow below it, uneven ribs descending from the rim and a stepped northwestern shoulder. The southern buttress, the spur under the Lion Plateau and the clusters of smaller blocks have their own profiles. The summit is cut to receive the terraced foundations. The [National Trust’s route description, pp. 15–16](https://thenationaltrust.lk/wp-content/uploads/2018/06/National-Trust-10-sigiriya.pdf#page=15) places the sheltered gallery on the west and northwest. The model samples the wall at several heights to position the walkway as it turns the corner.

- **Shape.** The overhang, larger fissures and projecting shelves are modelled in [landform.mjs](./study/landform.mjs). Each of the 71 outcrops crosses the hillside. Additional [fallen stones](./study/talus.mjs) sit on the actual terrain triangles and share one mesh.
- **Surface.** [Weathering](./study/stone.mjs) follows distance from the local rim, elevation and slope. Broader dark deposits break up around the ledges, finer cracks cross the stains and flatter surfaces gather green cover. The [material bake](./study/bake.mjs) produces colour and normal maps for the cliff, hill and boulders. [Poly Haven’s CC0 samples](./study/textures/SOURCES.md) supply general material detail. The surface patterns are artistic estimates. No photograph of the monument has been wrapped around the mesh.
- **Light.** Use the compass directions to distinguish cast shadows from dark mineral bands on the stone.
- **Close views.** The [WebGL material](./study/materials.mjs) projects fine grain at two scales using world coordinates. Near the cliff, the [inspection camera](./study/inspection.mjs) changes to optical zoom to avoid driving through the stone. The scale bar applies at the orbit centre.

**Review.** Compare the western and aerial outlines, then travel around the northwest corner. The northern shoulder still projects beyond the generated skyline. In the two locked outline comparisons the prominent western gatehouse sits about 32 pixels below the landing in the approach image and 1 pixel above it in the aerial. The hidden eastern profile remains an estimate.

### Light and materials

[Three lighting presets](./study/lighting.mjs) change sun elevation, warm and cool fill, haze, cloud colour and the brightness of reflected light. The four compass directions can be used with any preset. These are inspection settings. They do not reconstruct an astronomical date. Projected cloud shade breaks up the plain. The mirror pass keeps the reflected light linear until the final surface receives its tone curve.

The [light bake](./study/occlusion.mjs) takes 80 sky samples per vertex for the core, plus a separate version for the terrain without the buildings. Two tighter 42-direction bakes place contact shade around the western entrance and the garden rocks. Two [local shadow cameras](./study/garden-light.mjs) cover the immediate paving and the surrounding court. On foot they move in whole shadow texels. Consistent sample locations and distance fades keep the edge of a shadow from changing pattern with each step. The viewer reuses shadows during orbit unless the light, visibility or local shadow coverage changes.

The [atmosphere](./study/air.mjs) combines low haze, backlit air and sun visibility along the first part of the sightline. It takes eleven samples from the local shadow map on desktop and six in compact mode. Nearby leaves and walls can interrupt the light. The Mirror Wall has a small [second camera](./study/lustre.mjs) that captures a soft image of the opposing cliff for the plaster. It updates as you move along the parapet.

The [oil lamps](./study/lamps.mjs) include 36 bowls along the causeway, six five-wick bowls on the northern terrace and 21 lamps indoors. The outdoor fixtures light up at dusk. Each flame bends around its wick, with a matching glow. The light cast onto other objects uses the mean flame intensity. At rest the renderer reuses the stationary colour and depth while drawing the nearby flames over them.

The [material generator](./study/bake.mjs) lays out staggered brick courses, mortar, softened edges and variation in wear. The [three entrance gates](./study/relief-carving.mjs) have projecting reliefs, lintels, wood panels, metalwork and paired doors. Each flagstone along the causeway has its own outline, joint and orientation of the grain. The gallery turns on 305 shallow steps with three fitted slabs on each.

At close range [weathering](./study/wear.mjs) follows the distance to each block edge. The nearer faces show broken corners, a more polished tread centre and timber grain along each rail. Chamfered stone caps project past the brick risers. The gallery finish, surface wear and nearby grass fade out at distance. [Fine Grained Wood](https://polyhaven.com/a/fine_grained_wood), [White Plaster Rough 01](https://polyhaven.com/a/white_plaster_rough_01) and [Rough Linen](https://polyhaven.com/a/rough_linen) supply surface variation under [CC0](https://polyhaven.com/license).

### Inside the palace

Each [interior](./study/interiors.mjs) uses the floor and wall dimensions of its shell. [Furniture](./study/furnishings.mjs) includes a canopied divan, low tables, a bound leaf manuscript, chests and fruit. Gathered curtains, hanging borders, rugs and their fringes use [folded fabric meshes](./study/textiles.mjs). Separate collision shapes keep the player clear of the furniture while leaving both doors accessible.

During the [lighting bake](./study/lamp-bake.mjs), six views from each oil lamp record nearby surfaces that can block light. Forty directions per room estimate ambient occlusion. [Indoor shading](./study/chamber-light.mjs) uses up to four wicks, light from the openings and separate contact shadows for floor, furniture and objects on the furniture. Only the nearest chamber receives the detailed light calculation. Its contribution fades at the transition to another room.

## 4 · Forest and garden planting

The [planting code](./study/planting.mjs) samples upward-facing triangles, rejects steep or obstructed patches and leaves clear space for paths and roofs. [Fourteen forms](./study/trees.mjs) include broadleaf trees, smaller trees and shrubs, feather palms and fan palms. Up close, [branching stems](./study/branches.mjs) have flared roots, uneven trunks and finer outer branches. Textured leaf sprays use [drawn leaf clusters](./study/canopy-map.mjs). A [view into a palmyra crown](https://propelsteps.wordpress.com/2014/03/05/eco-preservation-palmyra-palm-trees/) and [detail of the leaf bases](https://library.moroyama.saitama.jp/plant/auto-style/holder/Box-ta/tarayou/tarayou-wikipedia.files/ougiyasi7e8.jpg) informed the palm models. The fans open from a common base into folded, tapering segments. Old leaf stalks surround the crown, with narrow scars along the trunk. The feather palms have separate leaflets. These forms serve as visual references for the landscape. Height, width, tint and rotation vary by root. Simpler crowns take over at distance. The [plain and distant hills](./study/valley.mjs) use a coarser mesh with distance and soft shadows projected from the tree crowns.

[Ferns, broad leaves, flower spikes, star-shaped blossoms, sedges, shoots and reeds](./study/ground-plants.mjs) grow in patches. Their placement follows beds, trees and shallow banks. [Wind](./study/wind.mjs) drives foliage and the separately modelled leaves, stems and petals of the [lotuses](./study/lotus.mjs). A [field of grass](./study/meadow.mjs) samples the ground in tiles around the eye. [Bark](./study/understory.mjs), [soil shade and fallen leaves](./study/soil.mjs) add detail at walking distance. [Bark Willow](https://polyhaven.com/a/bark_willow) and [Leafy Grass](https://polyhaven.com/a/leafy_grass) supply general surface textures under [CC0](https://polyhaven.com/license).

The [University of Peradeniya survey, pp. 2–4](https://sci.pdn.ac.lk/botany/phyta/dl/vegetation%20and%20the%20regeneration.pdf#page=3) records modern forest patches around Sigiriya, including *Dimocarpus longan* in the upper canopy. Its descriptions of canopy, smaller trees, shrubs and regeneration informed the layers of vegetation. The models represent general growth forms. The fifth-century species mix and planting locations remain uncertain.

[A view of the western garden](https://commons.wikimedia.org/wiki/File:Sigiriya_WaterGardens.JPG), [tree silhouettes](https://commons.wikimedia.org/wiki/File:Sigiriya_0206.jpg) and [the lower slopes](https://commons.wikimedia.org/wiki/File:Sigiriya_0137.jpg) informed crown width, spacing and the gaps between branches. Low growth keeps the stair visible. The twelve forms use separate branching patterns, with small secondary sprays within larger clusters. The [leaf atlas](./study/canopy-map.mjs) contains eight sprays. On the summit, roots are placed only on exposed bed surfaces. These plants hide with their supporting architecture.

The [visibility pass](./study/tree-visibility.mjs) keeps the original order of visible trees within each batch. Camera and reflection frusta are tested independently. When a pool reflection and a shadow refresh coincide, the renderer keeps the complete set of shadow casters for the light. The mirror then draws only its visible trees. Small shrubs that ordinarily fall below the reflection’s resolution stay out of it during that refresh. [Static landscape batches](./study/stretches.mjs) outside each view can be skipped. Far trees sit on interpolated heights from the same triangles that draw the valley. For background on forest rendering, see [Three.js instancing](https://threejs.org/docs/pages/InstancedMesh.html), [the forest discussion on r/threejs](https://www.reddit.com/r/threejs/comments/1ymco79/keeping_a_full_forest_cheap_in_a_threejs_rally/) and [EZ-Tree](https://github.com/dgreenheck/ez-tree).

## 5 · Water and reflections

The [garden](./study/garden.mjs) uses a common water level of +0.48 m and paving at about +1.28 m. The [summit pool](./study/platforms.mjs) is at +160.98 m. These are working dimensions. Two sheets of water leave stone lips and stretch as they fall. [Spray trajectories](./study/spray.mjs) share the stone openings and impact coordinates with the ripple calculations. Four raised jets mark the island. Four lower fountains each send up water through four holes.

### Fish, birds and contact with the water

The [19 shoals](./study/shoals.mjs) contain 242 fish across the gardens and reservoir. Each fish swims within a patch of open water, turns away from nearby disturbances and gradually returns. Its depth affects where it appears through the moving surface and where its shadow falls. A [small render target](./study/fish-light.mjs) follows the visible fish. The water shader samples that image with the same wave slopes it uses for the submerged stone.

Seven [egrets](./study/egret.mjs) stand along the approach, the baths and the reservoir. Each has a [pair of landing places](./study/waders.mjs). A running approach gives them more warning. Once the bank is quiet and the player has moved away, they can come back. The neck bends to reach the water, the legs draw back in flight and the outer feathers fan apart as the wings open. Their [reflections](./study/reed-light.mjs) update separately from the still landscape.

The [fish model](./study/barb.mjs) takes its proportions and dark mark near the tail from the image of *Dawkinsia singhala* in the [U.S. Fish and Wildlife Service profile, p. 1](https://www.fws.gov/sites/default/files/documents/Ecological-Risk-Screening-Summary-Dawkinsia-singhala-barb.pdf#page=1). The [RSPB little egret guide](https://www.rspb.org.uk/birds-and-wildlife/little-egret) and photographs of [a bird wading at Wilpattu](https://commons.wikimedia.org/wiki/File:WilpattuNationalPark_-_February_2018_-_Little_Egret_%281%29.jpg) and [an egret in flight](https://commons.wikimedia.org/wiki/File:Little_Egret_%28Egretta_garzetta%29_%284%29.jpg) informed the plumage, feet and posture. Both models are built from geometry in the project. These are modern visual references. The species, numbers and behaviour at the ancient pools remain uncertain.

A [pebble](./study/pebbles.mjs) follows a short arc to the point on the water picked by the camera. It must land between 0.22 and 5.5 m away in the same body of water, clear of stonework. A hit, a wet step or a bird touching down starts a wave at that point. Drops rise and fall, leaves nearby move with the ring, and fish scatter. The game synthesises the sound of the splash and wingbeats. The [spillways](./study/cascade.mjs) have moving streaks, spray and foam where the falling water hits the pool.

### Rendering the water

The [water shader](./study/pond.mjs) samples wind slopes at three scales. Each displaced reflection ray uses the depth from a flat mirror view to estimate its distance to the far bank, building or tree. The mirror clips the world at the active waterline. The garden ponds, summit pool and nearby reservoir take turns using one shared colour and depth target. A short forward stride can reuse the previous mirror projection. A stop, change of sun, large turn or new waterline refreshes it.

At low angles a single pixel covers a long strip of water. The shader estimates its footprint, damps waves that would be smaller than a pixel and filters the reflection along its longer axis. It reads a 1088 × 704 mirror on the full setting and 640 × 448 on compact. The [western wall](./study/lustre.mjs) has its own local view so its polish can reflect the paintings without reflecting the valley pools.

Beyond the moat, the model uses a reservoir level of −2.70 m. The [shoreline](./study/banks.mjs) follows the same terrain triangles as the walker. A local depth map lets the shallows show silt, submerged ground and wet margins. Reeds use the height of the actual bank. These lakes and the far landscape are scenic approximations.

The [valley mesh](./study/valley.mjs) splits each triangle that crosses water level once at scene creation. Dry land and water share the same intersections, even where two terrain sectors meet. The original ground heights still drive movement and wading. The water mesh carries the depth of the bed to the shader so the shallows can darken smoothly. The local depth tile fades out with viewing distance. The full model uses 7,773 shared shore segments and 29,641 water triangles. The compact model uses 6,411 segments and 22,182 water triangles.

When the player comes within 42 m of the lion’s centre, the [walking renderer](./study/view.mjs) first draws the depth of the sculpture. Fragments hidden behind the outer locks can then skip the plaster and lighting calculations. The extra pass uses the same geometry and skips reflections, distant views and orbit mode. In the Phase 07.1 test of 60 close frame pairs and six control pairs, toggling this optimization made no pixel changes in Chrome, Firefox or Playwright WebKit. The same check passed in Chrome with touch emulation.

For the island, long ponds, eastern baths and summit pool, [depth tiles](./study/shallows.mjs) rasterise the actual submerged stone geometry. The surface bends a ray through the wave normal and finds the first hit in the tile. The length of that ray controls absorption. Two moving slope fields give the steps broken bands of sunlight. This approximation resolves the upper 1.53 m. The deep beds and open lakes use tint and sky reflection.

Each wet footfall can start a [short-lived wave packet](./study/footfalls.mjs). Up to six recent contacts disturb the slope, highlight and foam at once. The centres stay in world space while you turn. Wake, fountain and wind waves are combined analytically. There is no hydraulic simulation of transfer between pools or rebounding waves.

During movement, a [temporal filter](./study/resolve.mjs) uses scene depth to locate the same surface in the previous view. It tests depth agreement and limits old colour to the range around the current pixel. That lets newly exposed surfaces appear immediately and limits trails on highlights. When the camera moves very slowly, the filter gives a little more weight to distant banks and crowns. A large move, resize or stop discards history. The render targets are shared with the stationary scene cache where possible. Textures on masonry and paving use filtered levels to reduce shimmer along the ground.

When the player stops, a [colour and depth cache](./study/water-frame.mjs) stores the stationary scene. A second draw adds only nearby moving vegetation, lake or pool surfaces, fish, egrets, flying pebbles, spray and flames. The original depth keeps them behind railings and bath walls. The first stopped frame uses the same multisampled target and leaf coverage as the moving frames. Pausing motion releases the extra history buffers. Backgrounding the tab also releases the shared scene buffer. The idle clock normally targets 24 frames per second. During close observations and brief water contacts the target rises to 60 on desktop, or 30 in compact and Performance modes. Actual rates depend on the device.

Useful references include [Three.js Water](https://threejs.org/docs/pages/Water.html), [a reflection discussion on r/WebGL](https://www.reddit.com/r/webgl/comments/2xg5zc/realtime_reflecting_water_surfaces_in_webgl/), [a street-reflection example on r/threejs](https://www.reddit.com/r/threejs/comments/1ynbqfz/), [the Three.js GPU water example](https://threejs.org/examples/webgl_gpgpu_water.html) and [Evan Wallace’s pool](https://madebyevan.com/webgl-water/).

## 6 · Expand and measure

Use [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) on WebGL 2. Some striking [recent environment work](https://www.reddit.com/r/threejs/comments/1yn0isr/improvements_with_mud_sliding_and_horse_riding/) uses WebGPU. The useful lesson is to compare composition, models, lighting and surface work in separate passes. Demo frame rates do not transfer between scenes or devices.

The landscape uses instancing, batched masonry, shared maps and cached shadows. The [lighting code](./study/garden-light.mjs) reuses the directional shadow samples for three scales of detail. Solid walls draw before cutout leaves so hidden foliage can be discarded early. Beyond 74 m the tree shader skips the wind calculation. Compact devices use smaller maps, lighter tree shapes and lower-resolution reflections. The compact viewer decodes up to three maps at a time. The web build resizes them in advance to reduce transfer and memory use. The [asset notes](./study/textures/SOURCES.md) describe the source files and their checksums.

The [build step](./study/distance-bake.mjs) makes shorter index lists for the distant cliff, painted band and lion. They share the original vertices, lighting and textures. The [walking renderer](./study/distance.mjs) uses them only for distant colour passes. Near views, the orbit inspector, contact tests, shadows and the GLB keep the original geometry. The [most distant trees](./study/branches.mjs) retain a woody trunk and branches while using fewer leaf clusters.

### Where to take it next

The next device check is a full climb and descent on physical phones. Measure the first load, frame times, memory and heat over the entire walk. A survey and review by a site specialist would do the most to refine the paw profiles, western cliff and height of the painted band. A Sinhala language review would help with local place names and the tone of the captions.

## Reproduce the study

The editable source and pinned dependencies are in [study](./study/). Both builds use the [dusk render](./renders/Dusk.png) for the loading screen. With Node.js 24 and npm, run these commands from the project directory.

```sh
cd study
npm ci
npm run build
npm test
npm run build:web
npm run test:web
```

The first build writes the offline HTML and the GLB to the root. The [web build](./study/web-build.mjs) writes only the browser game to `dist/`. It compresses the lighting and distant geometry together and gives each asset a content hash. [Cloudflare](./wrangler.jsonc) serves the site with [cache rules](./study/web-headers.txt) that revalidate the entry page and keep unchanged assets for a year. After a release the [deployment check](./study/web-check.mjs) compares the public files with that build and checks that missing assets return 404.

Adjust the [rock](./study/landform.mjs), [terrace levels](./study/platforms.mjs), [architecture](./study/architecture.mjs), [cameras and outline measurements](./study/frames.mjs) or [viewer](./study/view.mjs) independently. The [build](./study/build.mjs) reads the local texture inputs, bakes the maps and sky visibility, embeds Three.js and the textures in the HTML, and exports the glTF binary. When the camera is stationary and wind and water are paused the viewer stops drawing. It reuses the shadow maps while the local coverage remains valid. Edit the [Sinhala strings](./study/sinhala.mjs) alongside the English copy in the [viewer template](./study/view.html) and [gallery captions](./study/gallery.mjs). The [language switch](./study/language.mjs) retains the original control nodes and substitutes text, hints and accessibility labels in place. The stills and videos were captured separately from the build.

## Verification for Phase 08

### Continuous climb

A browser run used the bearing indicator, keyboard and look controls in the standalone file. It started on the [western bridge](./renders/Bridge.png), crossed the [fountain garden](./renders/Approach.png), climbed through the [boulder arch](./renders/ArchStairs.png), turned along the gallery, passed between the lion’s paws and climbed the [upper stair](./renders/UpperStair.png). The [lookout](./renders/Lookout.png) and the [last flight](./renders/LastFlight.png) are from this walk. The map reported the royal residence at +181 m and the guide reported “Summit reached”. The normal walk and run took 236 seconds. A second ascent with Performance mode on took 235 seconds. Both used a 1536 × 1024 viewport and neither used intermediate map travel. The lower resolution drawing buffer was 1105 × 737.

The model’s reference line from the west to the summit is 950 m in plan, or 993 m including changes in height. The western bookmark is about 4 m in from its beginning. These lengths describe the model. The real visitor route differs.

### Movement, geometry and export

- The [wildlife tests](./study/wildlife-check.mjs) checked 720 positions per shoal against the bed and water level, simulated repeated disturbances, tested eye height, aim and pebble contact, and sampled 2,534 positions on the flight paths. They ran with both terrain resolutions. They also checked that a stationary clock held the pebble in place and that each egret could return to its starting point.
- The [geometry check](./study/check.mjs) covered the two outline fits, 19 route views, terrace supports, 71 hillside outcrops, normal and UV data, 128 close camera positions and both types of garden pool. Sampled minimum overhead clearances were 4.06 m in the gallery and 3.99 m under the boulder arch.
- The [gallery check](./study/heritage-check.mjs) verifies support on the cliff and lines of sight to the five painted details. The language tests check 260 Sinhala entries, including the place names, gallery captions and orbit guide.
- The [walk tests](./study/walk-check.mjs) checked all 21 starting points, ascents and descents at both speeds, route bearings in both directions and 39 side trips out and back. They ran 125,070 simulation frames with full detail and 125,039 with compact detail. The controller followed the same paths at 30, 45, 60 and 90 Hz with shifted timestamps. Checks included support underfoot, walls, water depth, wakes, wading along the reservoir and the deep water limit. These samples cover the tested paths through the site.
- All eleven chambers were crossed through both doors. Tests covered changes in room acoustics and footfall surfaces, 168,854 faces in the rooms and canopy, 21 interior lamps and 30 wick positions in the six bowls on the lion terrace. The gallery test sampled 8,182 points on 915 paving slabs. Across the Lion Gate stair, measurements from the tread surfaces found a minimum clearance of 2.782 m beneath the proposed head. Checks also covered the two brick supports, the continuous vault above the upper treads and the closed ends of the sculpted sections.
- All 5,059 roots on the rock, slope and planted courts and 1,261 garden roots passed surface checks. Tests sampled 60 outer forest contacts per terrain resolution and verified the split between moving crowns and cached trees. The foliage test sampled the four surrounding pixels of the texture at each bark vertex, covering 33,040 vertices in the full model and 32,218 in the compact one. The detailed world has 15,471 garden, 40,742 wild and 35,924 bank plants in addition to the trees. The compact version uses the same garden planting with 28,160 wild and 19,180 bank plants.
- The core has 562,729 triangles in 15 meshes. The static GLB has 1,225,986 triangles before instancing. Reimport into Three.js recovered 111 meshes including 20 instanced batches, 6,320 trees and shrubs, 15,159 ground plants and 26 images. With instances expanded, this represents 7,776,448 triangles. The exported transforms and colours were compared with the source records. Khronos glTF Validator 2.0.0-dev.3.10 reported zero errors, zero warnings and 89 informational notices. It does not interpret the instancing extension. One notice names the extension, 80 refer to its accessors and eight refer to texture dimensions.
- A clean install and build under Node.js 24.19.0 reproduced the 32.85 MiB HTML and 100.45 MiB GLB byte for byte. All 32 local [texture input checksums](./study/textures/SOURCES.md) matched. The static GLB matches the [previous model](./07-overlook/Sigiriya.glb) byte for byte.

### Playing offline

- Chrome 159, Firefox 162.0.1 and Playwright WebKit 27.2 opened the file offline. Tests visited every map stop, walked, changed language, opened the painting details, switched the lion, used the seat, crouched, resumed motion and threw a pebble. A paused world displayed the resume prompt. Sinhala control labels changed in place. Separate runs paused a pebble in flight, held the frame, resumed, switched languages while crouching and checked that the map paused the scene. The same interactions passed with emulated touch in Chrome.
- Chrome keyboard and mouse runs used 1440 × 940 and 728 × 470 viewports. Touch emulation used 390 × 844, 844 × 390 and 320 × 730. Checks covered movement and look at once, jumping, travel, the map, sound, daylight changes, resetting and the return from orbit. The orbit test checked all eight main views and 19 nearby views. The map passed 896 layout checks across both languages with desktop and touch controls. The Performance mode switch also worked with local storage blocked.
- Two renders of a paused garden and two renders of the paused summit pool were identical within each pair. With motion enabled, 156,068 pixels changed in the sampled garden pool areas. The sampled sky, rock, gate, pavilion and path stayed fixed after accounting for moving plants. The summit pair changed in 146,626 pixels, all below the upper part of the view.
- The [short film](./WaterGardens.mp4) runs for 39.8 seconds and has 1,194 frames and seven chapters. The [full walk](./Walkthrough.mp4) runs for 137.5 seconds and has 4,125 frames and 27 chapters. Both use the public controls with a fixed presentation clock, 1920 × 1080 at 30 fps and stereo audio from the game. The camera cuts between visits. Both videos decoded fully. A check for black intervals of 0.11 s and freezes of 0.22 s found none. The extracted English and Sinhala subtitles matched the original subtitle files byte for byte. All 79 stills are 1536 × 1024 PNGs from this build.

### Water in motion

I used the summit framing from the reservoir screenshot at 2000 × 786. Across 32 frames per movement I tracked points on the water plane, comparing each middle frame with the mean of its neighbours after accounting for camera motion. A change larger than 15 levels on a 0–255 brightness scale counted as a large change. The same test ran on the earlier build. This measures sudden variation, including real movement at edges.

| View | Phase 07.1 | Phase 08 |
|---|---:|---:|
| Inside the inlet, walking, turning or zoomed in | 0% | 0% |
| Near bank, walking | 0.098% | 0.098% |
| Near bank, turning while walking | 0.615% | 0.615% |
| Near bank, walking with zoom | 0.179% | 0.179% |
| Far water and shoreline, walking | 0.088% | 0.088% |

At 1152 × 720, a separate 38-frame water test with waves and wind gave 0.196% large changes in the water sample and 0.006% at the summit pool steps in both builds. The lotus pad sample went from 1.286% to 1.299%. Shorelines, leaves and moving reflections can still vary. These samples cover particular viewpoints and hardware.

[Earlier garden comparison](./WaterCompare.mp4) · [Earlier reservoir and lion comparison](./OverlookCompare.mp4) · [Phase 07.1 results and test details](./07-overlook/PLAN.md#verification-for-phase-071)

### Rendering time

The opening causeway uses fewer triangles in the walking view. Counting draws in the main walking pass over the same 16 frames at 1920 × 1080 gave about 2.31 million triangles per frame in Phase 07.1 and 1.79 million here. This count excludes additional passes such as reflections.

On this Apple M4 with Chrome 159 and ANGLE Metal, I compared short forward movements in instrumented versions of both builds. The camera, controls, sun and 1920 × 1080 viewport were the same. Each figure is the median of eight batches of 25 frames after warm-up, alternating the order. The clock advanced by 1/60 s per frame. A pixel read at the end of each batch waited for the GPU. Lower numbers mean less time per frame. The final column is calculated from the displayed numbers.

| View | 07.1 in ms | 08 in ms | Change in ms |
|---|---:|---:|---:|
| Water gardens | 11.67 | 10.84 | −0.83 |
| Lotus bank | 9.31 | 9.54 | +0.23 |
| Island steps | 4.68 | 5.05 | +0.37 |
| Shallows | 4.80 | 5.13 | +0.33 |
| Reservoir shore | 4.40 | 4.69 | +0.29 |
| Palm walk | 12.15 | 10.82 | −1.33 |
| Fountain court | 7.38 | 6.73 | −0.65 |
| Boulder arch | 9.67 | 9.20 | −0.47 |
| Lion Gate | 6.29 | 6.31 | +0.02 |
| Reservoir view | 6.04 | 5.91 | −0.13 |

The three new map positions were also used as camera coordinates in the older build. The new water detail has a small cost at these locations. Small differences may reflect run-to-run variation.

### Frame rates while walking

A separate test used the standalone game, moved forward and counted frames reaching the default framebuffer over 120 animation callbacks per visit. It included the time between callbacks, which the batch test above excludes. The viewport was 1920 × 1080 at normal resolution and the Performance mode buffer was 1382 × 777. The touch test emulated 390 × 844 at device scale 2, giving buffers of 663 × 1434 and 477 × 1033. All columns show frames per second. A dash means the setting was not measured.

| Start | Desktop | Desktop performance | Touch emulation | Touch performance |
|---|---:|---:|---:|---:|
| Reservoir view | 59.9 | 60.0 | 60.0 | 60.0 |
| Behind the lion | 60.0 | 60.0 | 60.0 | 60.0 |
| Water gardens | 59.5 | 60.0 | 59.0 | 60.0 |
| Lotus bank | 60.0 | 60.0 | 60.0 | 60.0 |
| Island steps | 60.0 | 60.0 | 60.0 | 60.0 |
| Shallows | 60.0 | 60.0 | 60.0 | 60.0 |
| Reservoir shore | 60.0 | 60.0 | 60.0 | 60.0 |
| Fountain court | 46.1 | 59.0 | 60.0 | — |
| Boulder arch | 41.8 | 49.8 | 60.0 | — |
| Mirror Wall | 59.5 | 60.0 | 57.2 | — |
| Sigiriya frescoes | 60.0 | 60.0 | 60.0 | — |
| Lion Gate | 48.2 | 58.1 | 59.9 | — |
| Summit pool | 55.4 | 60.0 | 60.0 | — |
| Palm walk | 35.7 | 44.2 | 60.0 | 60.0 |
| Island pavilion | 59.5 | 60.0 | 60.0 | — |
| Royal chamber | 46.6 | 59.6 | 60.0 | — |
| Stone seat | 54.6 | 60.0 | 60.0 | — |

For this run, Palm walk was the slowest sample. Turning on Performance mode raised it from 35.7 to 44.2 fps. Frame rates vary with hardware, other activity and temperature. These measurements cover short walks on one Mac. Physical phones, prolonged heat load, Safari itself and other GPUs remain untested.
