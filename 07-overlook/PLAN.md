# Sigiriya · Explore Lion Rock

Open [Sigiriya.html](./Sigiriya.html) in a browser with WebGL 2. You start [on the causeway](./renders/Explore.png), looking east through the water gardens towards Lion Rock. The game works offline. The code, textures, landscape, [map](./renders/Map.png) and sounds are inside this single file.

[Watch the 107.7-second walk](./Walkthrough.mp4) · [Compare motion in Phases 06 and 07](./WaterCompare.mp4) · [Start at the outer gate](./Sigiriya.html#walk-gate) · [Open the static 3D model](./Sigiriya.glb)

## Phase 07.1 · The reservoir and the lion’s mane

[Compare the two versions in motion](./OverlookCompare.mp4) · [Reservoir view](./Sigiriya.html#walk-overlook) · [Behind the lion](./Sigiriya.html#walk-mane) · [Previous version](../07-gallery/Sigiriya.html)

Press **M** and choose **17 · Reservoir view** (වැව් දසුන). Walk along the parapet and look over the water. Hold **C** to inspect the inlet. Turn back towards the distant lake, then release the movement keys. The old water surface extended under the hills. At this distance the renderer sometimes chose water and sometimes soil for the very same patch. Water and ground now meet along a shared edge. The trees keep their soft edges as the player comes to a stop.

If walking feels slow, press **H** or tap **?** and turn on **Performance mode** (සුමට චලනය). It draws the 3D view at 72% of its normal width and height. Small details can look softer. Text, controls, movement speed, the water simulation and the sculpture keep their usual settings. Full resolution is the default. The game remembers your choice when local storage is available. Starting and stopping a walk leaves the resolution unchanged.

Choose **18 · Behind the lion** (සිංහ රුව පිටුපස). From the upper stair, follow the carved locks from the crown past the ears and onto the shoulders. Look down at the arch where the stair emerges between the brick walls. Press **L** to compare the masonry. Use **9 · Lion Gate** to see the face from the court. Compare the [previous](../07-gallery/renders/LionGate.png) and [current](./renders/LionGate.png) views. The [mane and rear arch](./study/mane.mjs) are a proposal for the lost figure. The facial features, forepaws and stair route retain their previous design.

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

Use **M** or **Map** to travel to any of 18 locations. The film cuts between places. The full route can also be walked continuously. These times lead to selected chapters.

| Destination | Video | What to try |
|---|---:|---|
| [7 · Mirror Wall](./Sigiriya.html#walk-gallery) | 0:31 | Look from the painted rock to the opposite face of the parapet. |
| [8 · Sigiriya frescoes](./Sigiriya.html#walk-paintings) | 0:37 | Watch for the reflection at 0:43 and the two painted recesses at 0:47. |
| [9 · Lion Gate](./Sigiriya.html#walk-lion) | 0:56 | Watch the head appear at 1:00 and follow the stair through the jaws at 1:09. |
| [12 · Island pavilion](./Sigiriya.html#walk-pavilion) | 0:10 | Walk across the [woven mat](./renders/IslandPavilion.png). With sound on, listen for the change as you pass through the doorway. |
| [13 · Carved gate](./Sigiriya.html#walk-gateway) | 0:14 | Look up at the [carved lintel](./renders/CarvedGate.png), then turn beside a [folded door](./renders/Door.png) to inspect the timber, bands and metal ring. |
| [14 · Palm walk](./Sigiriya.html#walk-grove) | 0:19 | Walk between the [palm trunks and pools](./renders/PalmWalk.png). Look up at the [split palm leaves](./renders/FanPalm.png), then step into the shade for a view [under the crown](./renders/PalmCrown.png). |
| [15 · Royal chamber](./Sigiriya.html#walk-hall) | 1:25 | Look past the [curtained divan](./renders/RoyalChamber.png) to the [writing table](./renders/WritingTable.png). Change the light to see the [room at dusk](./renders/ChamberDusk.png) and [fruit and vessels](./renders/Feast.png) by lamplight. |
| [16 · Stone seat](./Sigiriya.html#walk-seat) | 1:41 | Approach the [seat](./renders/StoneSeat.png) from the open side. Press **E** or tap **Sit down**. Look across the [summit pool](./renders/Overlook.png), try [dusk](./renders/OverlookDusk.png), then stand up or start walking. |
| [17 · Reservoir view](./Sigiriya.html#walk-overlook) | 1:35 | Walk along the parapet and follow the edge of the water through the trees. |
| [18 · Behind the lion](./Sigiriya.html#walk-mane) | 1:13 | Look down over the mane. Follow the stair back to the arch. |

### First walk

1. Walk ahead on the causeway and look over the edge at the [lotus flowers](./renders/Lotus.png). Cross to the island, enter its summer house or walk down the [stone bathing steps](./renders/IslandSteps.png). Try the same steps [at dusk](./renders/IslandDusk.png). The clear shallows let you see each tread under the ripples.
2. Continue east past the fountains. Turn north to find the [octagonal bath](./renders/BathingSteps.png) or keep going to the two boulders that frame the climb. You can step off the main avenue, cross the lawns, explore the forest or go back through the gate and over the bridge.
3. Turn left through the gate at the top of the garden stairs. Follow the [Mirror Wall](./renders/MirrorWall.png) around the cliff. At the northern terrace, cross the forecourt. Turn back towards [Lion Gate](./renders/LionGate.png) and press **L** or tap **See masonry** to compare the proposed head with the [brick passage](./renders/LionMasonry.png). The [stair](./renders/LionStair.png) stays open in either view. Try [daylight](./renders/LionDay.png) and [dusk](./renders/LionDusk.png). Turn on [directions](./renders/Directions.png) for the bends.
4. Explore the [royal residence](./renders/Arrival.png), walk through its open doors and take the connecting stairs to the [summit pool](./renders/SummitSteps.png). The stone seat sits on its own landing to the side of the descent.
5. For a quieter walk, start at [Western gate](./Sigiriya.html#walk-gate), turn around and head west across the bridge. Continue a few paces past the last step and bear right through the trees. The [reed beds](./renders/WestShore.png) are just beyond the map. Wade into the [reservoir](./renders/Wading.png) and look back at the [wooded bank](./renders/AcrossLake.png).

| Action | Keyboard and mouse | Touch |
|---|---|---|
| Walk or run | W A S D, hold Shift to run | Left stick, push past the rim to run |
| Look | Drag or use arrow keys. Click to capture the mouse where supported, Esc to release | Drag anywhere clear of the controls |
| Jump | Space | Up arrow |
| Sit or stand at the stone seat | E. Movement, Space or Esc also stands you up | Sit down or Stand up |
| Change language | Select සිංහල or English | Same control on the walk, map, help, gallery and orbit views |
| Inspect paintings or reflection | Face the rock or the parapet near the frescoes and press E | View the frescoes or See the reflection |
| Browse details | Left and right arrows. C toggles magnification. W A S D or drag to pan. E or Esc closes | Swipe or use arrows. Tap the magnifier, then drag. Close with × |
| Compare the proposed lion with the masonry | L while facing the gate from the terrace or the upper stair | See masonry or Show lion |
| Map, bearings, travel | M opens the map. P toggles directions | Map, then choose a destination or the guide |
| Return to the last starting point | R | Help, then Return to start |
| Light and motion | T changes time of day. The play button controls wind, water and lamp flames | Sun and play buttons |
| Sound | Speaker button, initially muted | Speaker button |
| Focus on details | Hold C or the right mouse button | Use Orbit and pinch to inspect |
| Hide the controls | G, then G or Esc to restore | Controls stay visible |
| Performance mode | H, then Performance mode | Question mark, then Performance mode |
| Controls and full screen | H, then Full screen where available | Question mark, then Full screen |
| Switch to orbit and come back | O | Orbit, then Walk |

The [guide](./study/trail.mjs) shows the bearing and approximate distance along the main ascent, or back to the western gate from the summit. Off the route it gives a bearing to the nearest part of the path. You still choose how to reach it around a pond, terrace or wall. Switching to orbit preserves the player's position. Selecting a landmark moves the player and changes the return point. Reloading starts a new visit.

### How movement works

The [controller](./study/walker.mjs) uses a standing eye height of 1.695 m. The body is 1.838 m high and 0.502 m wide. Walking and running speeds are 1.93 and 5.12 m/s. A short jump rises about half a metre. Steps up to 0.348 m are automatic. The camera smooths stair motion. Reduced motion disables head sway, starts the environment paused and skips the turning movement when sitting. The [seat](./study/rest.mjs) keeps the standing position clear while it turns the view towards the pool.

The optional [soundscape](./study/sound.mjs) synthesises wind, nearby water and different footfalls on stone, timber, grass and rugs or in shallow water. Inside, the enclosing walls soften the wind. Short echoes depend on the distance to each wall and the direction you face. The open seat has no room effect.

A [spatial index](./study/ground.mjs) tests the actual triangles of the site in local cells, including overlapping stairs and passages under roofs. Feet sample the supporting surface. Shin, body and overhead checks let the player clear low steps and pass under lintels while solid walls stop movement. Tree trunks use simple colliders. Grass, leaves and small shrubs can be walked through. The [plain](./study/valley.mjs) uses the triangles of the visible terrain. The outer landscape is finite and its distant forms are more schematic.

Wading stops around half a metre of water. Steep slopes and drops beyond ordinary stepping distance block a walking player. Jumps also need a safe landing below. There is no swimming, flying or climbing a sheer wall. Ten summit rooms and the island pavilion can be crossed from door to door. Small closed buildings are exterior models. All structural layers are restored on returning to foot so a hidden wall cannot block the player.

### Orbit and compare

Open [the orbit viewer](./Sigiriya.html#orbit) directly, or select **Orbit** during a walk. Earlier versions are preserved in [01 · Clay](../01-clay/Sigiriya.html), [02 · Stone](../02-stone/Sigiriya.html), [03 · Gardens](../03-gardens/Sigiriya.html), [04 · Light](../04-light/Sigiriya.html), [05 · On foot](../05-walk/Sigiriya.html), [06 · The royal residence](../06-palace/Sigiriya.html) and [07 · The painted gallery](../07-gallery/Sigiriya.html).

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

The [water shader](./study/pond.mjs) samples wind slopes at three scales. Each displaced reflection ray uses the depth from a flat mirror view to estimate its distance to the far bank, building or tree. The mirror clips the world at the active waterline. The garden ponds, summit pool and nearby reservoir take turns using one shared colour and depth target. A short forward stride can reuse the previous mirror projection. A stop, change of sun, large turn or new waterline refreshes it.

At low angles a single pixel covers a long strip of water. The shader estimates its footprint, damps waves that would be smaller than a pixel and filters the reflection along its longer axis. It reads a 1088 × 704 mirror on the full setting and 640 × 448 on compact. The [western wall](./study/lustre.mjs) has its own local view so its polish can reflect the paintings without reflecting the valley pools.

Beyond the moat, the model uses a reservoir level of −2.70 m. The [shoreline](./study/banks.mjs) follows the same terrain triangles as the walker. A local depth map lets the shallows show silt, submerged ground and wet margins. Reeds use the height of the actual bank. These lakes and the far landscape are scenic approximations.

The [valley mesh](./study/valley.mjs) splits each triangle that crosses water level once at scene creation. Dry land and water share the same intersections, even where two terrain sectors meet. The original ground heights still drive movement and wading. The water mesh carries the depth of the bed to the shader so the shallows can darken smoothly. The local depth tile fades out with viewing distance. The full model uses 7,773 shared shore segments and 29,641 water triangles. The compact model uses 6,411 segments and 22,182 water triangles.

When the player comes within 42 m of the lion’s centre, the [walking renderer](./study/view.mjs) first draws the depth of the sculpture. Fragments hidden behind the outer locks can then skip the plaster and lighting calculations. The extra pass uses the same geometry and skips reflections, distant views and orbit mode. In 60 close frame pairs and six control pairs, toggling this optimization made no pixel changes in Chrome, Firefox or Playwright WebKit. The same check passed in Chrome with touch emulation.

For the island, long ponds, eastern baths and summit pool, [depth tiles](./study/shallows.mjs) rasterise the actual submerged stone geometry. The surface bends a ray through the wave normal and finds the first hit in the tile. The length of that ray controls absorption. Two moving slope fields give the steps broken bands of sunlight. This approximation resolves the upper 1.53 m. The deep beds and open lakes use tint and sky reflection.

Each wet footfall can start a [short-lived wave packet](./study/footfalls.mjs). Up to six recent footprints disturb the slope, highlight and foam at once. The centres stay in world space while you turn. Wake, fountain and wind waves are combined analytically. There is no hydraulic simulation of transfer between pools or rebounding waves.

During movement, a [temporal filter](./study/resolve.mjs) uses scene depth to locate the same surface in the previous view. It tests depth agreement and limits old colour to the range around the current pixel. That lets newly exposed surfaces appear immediately and limits trails on highlights. When the camera moves very slowly, the filter gives a little more weight to distant banks and crowns. A large move, resize or stop discards history. The render targets are shared with the stationary scene cache where possible. Textures on masonry and paving use filtered levels to reduce shimmer along the ground.

When the player stops, a [colour and depth cache](./study/water-frame.mjs) stores the stationary scene. A second draw adds only nearby moving vegetation, lake or pool surfaces, spray and flames. The original depth keeps them behind railings and bath walls. The first stopped frame uses the same multisampled target and leaf coverage as the moving frames. Pausing motion releases the extra history buffers. Backgrounding the tab also releases the shared scene buffer. The idle clock targets 24 frames per second.

Useful references include [Three.js Water](https://threejs.org/docs/pages/Water.html), [a reflection discussion on r/WebGL](https://www.reddit.com/r/webgl/comments/2xg5zc/realtime_reflecting_water_surfaces_in_webgl/), [a street-reflection example on r/threejs](https://www.reddit.com/r/threejs/comments/1ynbqfz/), [the Three.js GPU water example](https://threejs.org/examples/webgl_gpgpu_water.html) and [Evan Wallace’s pool](https://madebyevan.com/webgl-water/).

## 6 · Expand and measure

Use [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) on WebGL 2. Some striking [recent environment work](https://www.reddit.com/r/threejs/comments/1yn0isr/improvements_with_mud_sliding_and_horse_riding/) uses WebGPU. The useful lesson is to compare composition, models, lighting and surface work in separate passes. Demo frame rates do not transfer between scenes or devices.

The landscape uses instancing, batched masonry, shared maps and cached shadows. The [lighting code](./study/garden-light.mjs) reuses the directional shadow samples for three scales of detail. Solid walls draw before cutout leaves so hidden foliage can be discarded early. Beyond 74 m the tree shader skips the wind calculation. Compact devices use smaller maps, lighter tree shapes and lower-resolution reflections. During loading, the compact viewer decodes two large inputs at a time. The larger source images can be released after resampling. The [asset notes](./study/textures/SOURCES.md) describe the source files and their checksums.

### Where to take it next

Check a full climb and descent on physical phones, including load time, frame intervals, heat and memory. Try [KTX2](https://threejs.org/docs/pages/KTX2Loader.html) if texture memory limits the walk. A measured 3D survey and review by a site specialist would do the most to refine the paw profiles, western cliff and height of the painted band. A Sinhala language review would help with local place names and the tone of the captions.

## Reproduce the study

The study is self-contained and does not require a web server. The editable source and pinned dependencies are in [study](./study/). With Node.js 24 and npm, run the following from the project directory to regenerate the HTML and GLB and check the geometry, navigation and language keys.

```sh
cd study
npm ci
npm run build
npm test
```

Adjust the [rock](./study/landform.mjs), [terrace levels](./study/platforms.mjs), [architecture](./study/architecture.mjs), [cameras and outline measurements](./study/frames.mjs) or [viewer](./study/view.mjs) independently. The [build](./study/build.mjs) reads the local texture inputs, bakes the maps and sky visibility, embeds Three.js and the textures in the HTML, and exports the glTF binary. When the camera is stationary and wind and water are paused the viewer stops drawing. It reuses the shadow maps while the local coverage remains valid. Edit the [Sinhala strings](./study/sinhala.mjs) alongside the English copy in the [viewer template](./study/view.html) and [gallery captions](./study/gallery.mjs). The [language switch](./study/language.mjs) retains the original control nodes and substitutes text, hints and accessibility labels in place. The stills and videos were captured separately from the build.

## Verification for Phase 07.1

### A walk from the bridge to the summit

A continuous browser run started at the [western entrance](./renders/Bridge.png) in the standalone file. Keyboard and look events steered the player using the same bearing indicator available on the map. The run crossed the [fountain garden](./renders/Approach.png), climbed through the [boulder arch](./renders/ArchStairs.png), turned along the gallery, passed between the lion’s paws and climbed the [upper stair](./renders/UpperStair.png). The [lookout](./renders/Lookout.png) and the [last flight](./renders/LastFlight.png) are captures from that trip. The map reported the royal residence at +181 m and the guide reported “Summit reached”. The continuous test took four minutes with a mix of running and walking. No intermediate relocation was used. A second continuous ascent with Performance mode on reached the same +181 m destination in 240 seconds on a 1536 × 1024 display with a 1105 × 737 drawing buffer.

The model’s reference line from the west to the summit is 950 m in plan, or 993 m including changes in height. The western bookmark is about 4 m in from its beginning. These lengths describe the model. The real visitor route differs.

### Geometry and movement

At 30, 45 or 90 Hz, rounding when subtracting two frame timestamps could add an extra physics step. The same stride could move the eye a few millimetres farther depending on when the game opened. The controller now allows one nanosecond for rounding when it counts substeps. It still integrates the full frame. In the [movement test](./study/walk-check.mjs), changing the start time three times at each of 30, 45, 60 and 90 Hz produced less than 10⁻⁸ m of eye-position drift across a two-second start and stop at the parapet. A second test replayed a 126-frame walk into the island pavilion with a 1.4624-second clock offset. Before the fix, 96 encoded frames differed. All 126 frames matched after it.

- The [geometry check](./study/check.mjs) covered the two outline fits, 19 route views, terrace supports, 71 hillside outcrops, normal and UV data, 128 close camera positions and both types of garden pool. Sampled minimum overhead clearances were 4.06 m in the gallery and 3.99 m under the boulder arch.
- The [gallery check](./study/heritage-check.mjs) verifies support on the cliff and lines of sight to the five painted details. The language tests check 250 Sinhala entries, including the place names, gallery captions and orbit guide.
- The [walk tests](./study/walk-check.mjs) checked all 18 starting points, ascents and descents at both speeds, route bearings in both directions and 39 side trips out and back. They ran 125,070 simulation frames with full detail and 125,039 with compact detail. Another 221,760 frames covered jumps and obstacle contacts. Checks included support underfoot, walls, water depth, wakes, wading along the reservoir and the deep water limit. These samples cover the tested paths through the site.
- All eleven chambers were crossed through both doors. Tests covered changes in room acoustics and footfall surfaces, 168,854 faces in the rooms and canopy, 21 interior lamps and 30 wick positions in the six bowls on the lion terrace. The gallery test sampled 8,182 points on 915 paving slabs. Across the Lion Gate stair, 2,651 measurements from the tread surfaces found a minimum clearance of 2.782 m beneath the proposed head. Checks also covered the two brick supports, the continuous vault above the upper treads and the closed ends of the sculpted sections.
- All 5,059 roots on the rock, slope and planted courts and 1,261 garden roots passed surface checks. Tests sampled 60 outer forest contacts per terrain resolution and verified the split between moving crowns and cached trees. The foliage test sampled the four surrounding pixels of the texture at each bark vertex, covering 34,472 vertices in the full model and 32,218 in the compact one. The detailed world has 15,471 garden, 40,742 wild and 35,924 bank plants in addition to the trees. The compact version uses the same garden planting with 28,160 wild and 19,180 bank plants.
- The core has 562,729 triangles in 15 meshes. The static GLB has 1,225,986 triangles before instancing. Reimport into Three.js recovered 111 meshes including 20 instanced batches, 6,320 trees and shrubs, 15,159 ground plants and 26 images. With instances expanded, this represents 7,776,448 triangles. The exported transforms and colours were compared with the source records. Khronos glTF Validator 2.0.0-dev.3.10 reported zero errors, zero warnings and 89 informational notices. It does not interpret the instancing extension. One notice names the extension, 80 refer to its accessors and eight refer to texture dimensions.
- A clean install and build under Node.js 24.19.0 reproduced the 32.10 MiB HTML and 100.45 MiB GLB byte for byte. All 32 local [texture input checksums](./study/textures/SOURCES.md) matched.

### Browser and video checks

- The exported game was run offline in Chrome 159, Firefox 162.0.1 and Playwright WebKit 27.2. Tests covered forward movement, all 18 destinations, the Sinhala controls, paintings, wall, inscription, lion comparison, seat, returning from orbit and the water and wind controls. Each engine finished with no external requests, JavaScript errors or detected WebGL errors. Chrome also followed the 13 distinct in-game bookmarks in this guide and checked their destinations.
- Chrome opened the game offline at 1440 × 940 and 728 × 470 with keyboard and mouse, and 390 × 844, 844 × 390 and 320 × 730 with touch emulation. The checks included simultaneous movement and look, jumping, focus and mouse capture where available, map travel, direction arrows, light and audio controls, pausing, reset and resuming a walk after orbit. The compact copy was also exercised after its start button. Neither version issued external requests or reported JavaScript or WebGL errors during these tests.
- The Performance mode switch was checked in English and Sinhala using the keyboard and emulated touch. At 1440 × 900 with a device scale of 2 the drawing buffer changed from 2600 × 1625 to 1872 × 1170, and then back to the original size. The camera lens, control layout and movement rules are independent of this setting. Both choices survived a language switch. With storage denied, the choice worked for the current visit.
- The map was checked in 280 short-window combinations across English and Sinhala, keyboard and emulated touch, plus 44 checks in the compact player. All 18 destination buttons fit in the tested layouts. A separate CSS check covered 11,448 full-player and 744 embedded combinations of size, language, input and prompt. It checked the bounds of the action buttons, joystick, jump, directions and warning together. Live checks included the Sinhala directions and prompts at 320, 391, 667 and 728 pixels wide. The three compact starting points also worked with browser storage denied. Language persistence depends on browser access to site storage.
- Orbit checks covered the eight main views, 19 nearby views, both outlines, layers, wireframe, three lighting times, four sun directions and pointer and touch controls. The viewer recovered from simulated WebGL context loss at dusk. The mean absolute channel change was below 0.001 on a 0–255 scale. Reduced motion was also changed while the viewer was running.
- Facing the parapet and facing the cliff opened the appropriate detail in both languages. The close-up checks included magnification, panning, changing language and returning to the same eye position and direction. There has been no independent language or archaeological review.
- Moving and paused frame pairs were compared in the water gardens and summit pool. Both pairs of paused frames were pixel-identical. With the wind frozen separately, 115,420 pixels changed in the water sample and zero in the selected static regions. An isolated wet landing produced expanding rings. After 3.1 seconds the image matched the same water without that landing.
- The [walkthrough](./Walkthrough.mp4) cuts between first-person visits. The browser advanced on a fixed clock using the public movement controls. Audio came from the game’s Web Audio mix. The video has 3,231 frames at 1920 × 1080, 30 fps, 107.7 seconds of stereo audio at 48 kHz and 22 chapters. The optional Sinhala and English subtitle tracks were extracted again and checked against the originals. The [comparison](./WaterCompare.mp4) has 780 frames at 1536 × 720, 60 fps, with no audio. The [reservoir comparison](./OverlookCompare.mp4) has 960 frames at 1920 × 888, 60 fps, with no audio. All three videos were decoded in full. Replaying the walkthrough from the released game with a fixed presentation clock reproduced all 3,231 source frames byte for byte. All 960 updated frames in the 16-second comparison also matched a fresh render.

### Reservoir motion tests

The [16-second comparison](./OverlookCompare.mp4) shows Phase 07 on the left and Phase 07.1 on the right. The first shot moves along the parapet. At 0:04 the camera turns across the bank with a longer lens. At 0:08 it looks back from the upper stair. At 0:12 a raised camera shows the opening in the back of the lion. Both columns use 60 frames per second with the same light and camera motion.

For the measurements, a second set of renders used the 2000 × 786 framing of the summit screenshot. The initial eye was (−20.903, 182.395, −73.977) m. Yaw was −2.68330 radians, pitch −0.31876. The focal length was 1515.6 pixels, with the optical centre at (984.61, 541.38) pixels. Each pass drew 43 frames at 60 Hz. The tests used Chrome on an Apple M4 with a 24-bit WebGL depth buffer.

A water mask made with a longer near distance marked the edge independently of the visible water shader. Both versions used the same sample locations. The ordinary lens gave 7,267 samples on or within three pixels of the nearer shore, 19,789 inside the water and 2,325 around the farther lake. Each sample followed a point at water level as the camera moved. The test compared a centre pixel with the average brightness one frame before and after, sampling those frames at the corresponding projected locations. It counted differences greater than 15 levels out of 255 across 38 comparisons after warm-up, before video compression.

| Camera motion | Shore, before | Shore, after | Far lake, before | Far lake, after |
|---|---:|---:|---:|---:|
| Walk at 1.86 m/s | 8.086% | 0.065% | 0.986% | 0.037% |
| Run at 4.62 m/s | 11.688% | 0.154% | 1.388% | 0.071% |
| Walk at 1.77× magnification | 7.606% | 0.125% | 0.932% | 0.040% |
| Turn at 2.53°/s | 11.908% | 0.677% | 1.735% | 0.774% |
| Turn at 7.69°/s | 12.801% | 1.061% | 2.995% | 1.114% |

During the walk the water interior went from 0.178% to zero large changes. With wind and waves stopped the shoreline still showed 8.086% in Phase 07 and 0.064% in Phase 07.1. A separate stationary-camera test compared the last moving frame with the first resting frame. Across a 480 × 105 region of water and trees, the fraction changing by over 15 levels fell from 0.849% to 0.020%.

The same walk in Firefox 162.0.1 went from 8.086% to 0.065% at the shore. In Playwright WebKit 27.2 it went from 8.078% to 0.064%. A 1000 × 393 emulated touch viewport used the compact terrain. At that resolution 2,976 bank samples gave 4.162% before and 0.018% after. All four tests used the same Mac.

**Walking with head movement.** A second test used the [player controller](./study/walker.mjs) with acceleration, steps, lateral sway, camera roll and collisions enabled. Each frame used the actual camera transform to track points on the water plane. Old and new camera paths matched. At 2000 × 786 the 65-frame walk covered 1.95 m, and eye height varied by 3.18 cm. The table gives the share of shoreline comparisons above the same 15-level threshold. The 2600-pixel test used the game’s maximum drawing width. The last row compares both versions at the same reduced resolution.

| Drawing size | Shore samples | Walk | Run | Walk and turn |
|---|---:|---:|---:|---:|
| 2000 × 786 | 7,267 | 9.254% → 0.093% | 9.171% → 0.211% | 12.383% → 0.641% |
| 2600 × 1022 | 9,732 | 9.759% → 0.128% | 14.461% → 0.283% | 13.972% → 0.645% |
| 1440 × 565 | 4,885 | 6.549% → 0.055% | 6.218% → 0.135% | 7.704% → 0.621% |

The walk-and-turn pass rotates at 2.92°/s. The first row uses 60 comparisons per run, the other rows 48. At 2000 × 786, walking straight ahead against the parapet gave 8.823% → 0.084%. Walking along the parapet at a simulated 30 Hz gave 8.626% → 0.181%.

A separate test held the eye, water and wind still at 1536 × 972 and compared each frame with and without a shadow-map refresh. In Phase 07, refreshing the shadows changed 1,039 pixels in the Water gardens and 15,045 at Palm walk. In Phase 07.1 all seven tested water views returned identical pixels before, during and after the refresh. This check counted any change in any colour channel, even a one-level difference.

These figures measure local brightness jumps. They include changes from parallax, moving leaves and newly visible detail. A fast turn can still produce some sparkle. Repeating the close-water tests below gave the same results to three decimal places for the garden water, lotus leaves and summit pool.

### Earlier garden motion tests, Phases 06 and 07

[Watch both phases side by side](./WaterCompare.mp4). The left side shows Phase 06, the right Phase 07. The two recordings use the same southwest light, camera, fixed eye height, travel speed and animation clock. Each panel crops 768 × 720 pixels from the same region of a 1152 × 720 drawing buffer, with no scaling. The five shots start at 0, 3, 6, 8.5 and 10.5 seconds. Watch the far bank reflected beside the path, the edges of the lotus leaves and the lintel above the entrance. The clip plays at 60 fps for 13 seconds. Its frame rate comes from the capture clock. The live speed test appears below.

The tests used the original rendered pixels before video encoding. In each region, the camera travelled east by 32 mm per frame for 38 frames. One run advanced the scene clock by 1/60 s per frame. The other held the wind and water still while the camera moved. Both use a southwest sun and a fixed viewing direction. The test samples alternate rows and columns. For each interior frame it projects a point on the local reference plane into the preceding and following frames and bilinearly samples brightness there. It counts a large change when the middle sample differs by more than 15 levels from the mean of those two neighbours, on a 0–255 scale. Brightness weights are 0.26 red, 0.637 green and 0.103 blue.

| Sampled region | 06 animated | 07 animated | 06 paused | 07 paused |
|---|---:|---:|---:|---:|
| Water beside the causeway | 21.184% | 0.890% | 21.460% | 0.878% |
| Side pool | 10.047% | 0.196% | 9.083% | 0.178% |
| Lotus leaves and water | 11.562% | 1.286% | 11.115% | 1.209% |
| Summit pool | 0.706% | 0.006% | 0.587% | 0.001% |
| Path stones | 0.641% | 0.191% | 0.639% | 0.191% |
| Carved lintel | 4.315% | 1.414% | 4.315% | 1.414% |
| Brickwork | 2.416% | 0.718% | 2.416% | 0.718% |
| Grass | 0.355% | 0.082% | 0.306% | 0.059% |
| Tree crowns | 3.070% | 1.257% | 3.070% | 1.257% |
| Upper cliff | 0.107% | 0.070% | 0.107% | 0.070% |

For the first row the initial foot position was (−603, 1.28, 0.028) m, facing east at 0.041 radians above the horizon. The sampled window starts at 1.7% across and 64.3% down from the top left, and spans 15% of the width and 22.4% of the height. The reference level is +0.48 m. The two animated passes each rendered the planar reflection five times in 38 frames. Repeating the paused Phase 06 test with 38 reflection renders still gave 21.955% large changes. More frequent mirror updates alone did little to address this view.

The figures describe those windows over 36 comparisons per pass. Moving ripples, real changes in reflected detail and depth differences inside a window can also contribute. Filtering reduces some of the fine contrast on the water. As a check on softness, mean neighbouring brightness differences summed over the horizontal and vertical directions changed from 28.6 to 13.4 in the animated causeway water and from 16.7 to 13.6 on the path. On the distant cliff that measure stayed near 11. These results give a way to compare builds. They cannot establish that every view is flicker-free.

### Rendering time and the lighter setting

A separate test at 1920 × 1080 compared the same forward steps in three builds on this Mac. Each result is the median of eight batches of 21 frames, after warm-up, alternating the order of the builds. At the end of each batch the test read one pixel back from the GPU so the time included outstanding drawing work. These are elapsed milliseconds per frame without display pacing.

| View | Phase 07 | New mane before the depth pass | Phase 07.1 |
|---|---:|---:|---:|
| Reservoir view | 13.57 | 13.42 | 14.16 |
| Behind the lion | 17.22 | 20.35 | 16.99 |
| Lion Gate | 17.38 | 18.41 | 16.67 |
| Water gardens | 24.96 | 24.75 | 24.90 |
| Palm walk | 35.02 | 35.55 | 34.99 |

The depth pass recovered the cost of the new locks in the two gate views. The full-detail view of the reservoir cost 0.59 ms more than in Phase 07 in this run. The split water mesh adds triangles, but its edge stays fixed against the land.

A paired test varied only the drawing resolution and repeated six batches of 18 frames at each size. At a 1920 × 1080 window, drawing the scene at 72% of each dimension meant 48% fewer pixels. During this test the median time per frame at the reservoir fell from 19.91 to 14.08 ms. Behind the lion it fell from 25.79 to 16.55 ms. In the Water gardens the change was 33.53 to 26.45 ms, and at Palm walk it was 39.64 to 30.47 ms. These timings describe this scene and hardware, and exclude display pacing.

### Playing with Performance mode

This Chrome 159 run on the Apple M4 used the controls in the standalone file during the Performance mode tests, before the final timing correction. The viewport was 1920 × 1080 with ANGLE Metal. The 3D image was 1920 × 1080 at full resolution and 1382 × 777 with Performance mode enabled. Both settings were sampled at each starting point, alternating which ran first. After warm-up, the forward key stayed down for 120 animation frames with the wind and water running. The 95th percentile describes the slower end of the frame intervals. A smaller interval is better.

| Starting view | Full fps | Performance fps | Full 95th percentile | Performance 95th percentile |
|---|---:|---:|---:|---:|
| Reservoir view | 27.5 | 33.1 | 51.2 ms | 44.6 ms |
| Behind the lion | 23.5 | 29.0 | 60.5 ms | 49.6 ms |
| Water gardens | 16.6 | 20.7 | 89.7 ms | 70.3 ms |
| Fountain court | 26.3 | 28.5 | 53.6 ms | 52.5 ms |
| Boulder arch | 22.9 | 26.8 | 56.0 ms | 50.2 ms |
| Mirror Wall | 26.7 | 31.7 | 55.6 ms | 49.3 ms |
| Sigiriya frescoes | 28.1 | 35.9 | 51.2 ms | 46.4 ms |
| Lion Gate | 27.7 | 31.0 | 50.0 ms | 45.9 ms |
| Summit pool | 28.2 | 33.0 | 49.5 ms | 48.4 ms |
| Palm walk | 16.7 | 19.6 | 81.8 ms | 79.0 ms |
| Island pavilion | 28.5 | 35.9 | 49.5 ms | 39.7 ms |
| Royal chamber | 23.5 | 32.6 | 57.0 ms | 47.8 ms |
| Stone seat | 25.5 | 29.8 | 57.4 ms | 52.9 ms |

The actual paths can differ slightly because a slower run covers more ground in 120 frames. The controlled measurements above use equal steps. Load on the Mac varied. For example, the first build with the new sculpture gave 60.0 fps at the reservoir, 59.0 behind the lion and 29.2 at Palm walk. Another full-detail run after the depth optimization gave 34.5, 33.1 and 16.7 fps at those same starts. These figures are local samples and cannot predict a sustained frame rate. The video captures were separate.

With a 390 × 844 touch viewport at device scale 2, the thirteen full-resolution walks averaged 32.5 fps on this Mac, with about 0.19–2.35 million triangles submitted per frame across all passes. At the reservoir the full and lighter modes gave 35.1 and 37.7 fps. Behind the lion they gave 30.9 and 33.2 fps. Stationary animation targets 24 fps. A view with nothing moving can stop drawing altogether. Physical phones, longer thermal loads, Safari itself and other GPUs remain unmeasured. Use hardware acceleration for interactive playback.
