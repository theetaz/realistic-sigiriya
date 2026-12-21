# Sigiriya · Explore Lion Rock

Open [Sigiriya.html](./Sigiriya.html) in a browser with WebGL 2. You start [on the causeway](./renders/Explore.png), looking east through the water gardens towards Lion Rock. The game works offline. The code, textures, landscape, [map](./renders/Map.png) and sounds are inside this single file.

[Watch the 64-second walk](./Walkthrough.mp4) · [Start at the outer gate](./Sigiriya.html#walk-gate) · [Enter the royal chamber](./Sigiriya.html#walk-hall) · [Open the static 3D model](./Sigiriya.glb)

## Phase 06 · The gardens and the royal residence

The two supplied images guide the light, landscape and silhouette of this fifth-century interpretation. Every direction is rendered from the same Three.js world. There are no human characters. The [historical notes](#what-the-reconstruction-assumes) distinguish the archaeological evidence from the proposed buildings, furnishings and paths.

### Five new stops on the map

Press **M** or tap **Map** to start a walk at any of fifteen locations. The last five bring the new work within a few steps. The times below mark the start of each visit in the [walkthrough](./Walkthrough.mp4).

| Destination | Video | What to try |
|---|---:|---|
| [11 · Island pavilion](./Sigiriya.html#walk-pavilion) | 0:10 | Walk across the [woven mat](./renders/IslandPavilion.png). With sound on, listen for the change as you pass through the doorway. |
| [12 · Carved gate](./Sigiriya.html#walk-gateway) | 0:14 | Look up at the [carved lintel](./renders/CarvedGate.png), then turn beside a [folded door](./renders/Door.png) to inspect the timber, bands and metal ring. |
| [13 · Palm walk](./Sigiriya.html#walk-grove) | 0:19 | Walk between the [palm trunks and pools](./renders/PalmWalk.png). Look up at the [split palm leaves](./renders/FanPalm.png), then step into the shade for a view [under the crown](./renders/PalmCrown.png). |
| [14 · Royal chamber](./Sigiriya.html#walk-hall) | 0:47 | Look past the [curtained divan](./renders/RoyalChamber.png) to the [writing table](./renders/WritingTable.png). Change the light to see the [room at dusk](./renders/ChamberDusk.png) and [fruit and vessels](./renders/Feast.png) by lamplight. |
| [15 · Stone seat](./Sigiriya.html#walk-seat) | 0:57 | Approach the [seat](./renders/StoneSeat.png) from the open side. Press **E** or tap **Sit down**. Look across the [summit pool](./renders/Overlook.png), try [dusk](./renders/OverlookDusk.png), then stand up or start walking. |

### First walk

1. Walk ahead on the causeway and look over the edge at the [lotus flowers](./renders/Lotus.png). Cross to the island, enter its summer house or walk down the [stone bathing steps](./renders/IslandSteps.png). Try the same steps [at dusk](./renders/IslandDusk.png). The clear shallows let you see each tread under the ripples.
2. Continue east past the fountains. Turn north to find the [octagonal bath](./renders/BathingSteps.png) or keep going to the two boulders that frame the climb. You can step off the main avenue, cross the lawns, explore the forest or go back through the gate and over the bridge.
3. Turn left through the gate at the top of the garden stairs. Follow the [Mirror Wall](./renders/MirrorWall.png) around the cliff. At the northern terrace, walk out beyond the left paw. Turn back towards [Lion Gate](./renders/LionGate.png) and press **L** or tap **Hide lion** to compare the proposed head with the [brick passage](./renders/LionMasonry.png). The [stair](./renders/LionStair.png) stays open in either view. Try [daylight](./renders/LionDay.png) and [dusk](./renders/LionDusk.png). Turn on [directions](./renders/Directions.png) for the bends.
4. Explore the [royal residence](./renders/Arrival.png), walk through its open doors and take the connecting stairs to the [summit pool](./renders/SummitSteps.png). The stone seat sits on its own landing to the side of the descent.
5. For a quieter walk, start at [Western gate](./Sigiriya.html#walk-gate), turn around and head west across the bridge. Continue a few paces past the last step and bear right through the trees. The [reed beds](./renders/WestShore.png) are just beyond the map. Wade into the [reservoir](./renders/Wading.png) and look back at the [wooded bank](./renders/AcrossLake.png).

| Action | Keyboard and mouse | Touch |
|---|---|---|
| Walk or run | W A S D, hold Shift to run | Left stick, push past the rim to run |
| Look | Drag or use arrow keys. Click to capture the mouse where supported, Esc to release | Drag anywhere clear of the controls |
| Jump | Space | Up arrow |
| Sit or stand at the stone seat | E. Movement, Space or Esc also stands you up | Sit down or Stand up |
| Show or hide the proposed lion head | L while facing the gate from the terrace | Hide lion or Show lion |
| Map, bearings, travel | M opens the map. P toggles directions | Map, then choose a destination or the guide |
| Return to the last starting point | R | Help, then Return to start |
| Light and motion | T changes time of day. The play button controls wind, water and lamp flames | Sun and play buttons |
| Sound | Speaker button, initially muted | Speaker button |
| Focus on details | Hold C or the right mouse button | Use Orbit and pinch to inspect |
| Hide the controls | G, then G or Esc to restore | Controls stay visible |
| Controls and full screen | H, then Full screen where available | Question mark, then Full screen |
| Switch to orbit and come back | O | Orbit, then Walk |

The [guide](./study/trail.mjs) shows the bearing and approximate distance along the main ascent, or back to the western gate from the summit. Off the route it gives a bearing to the nearest part of the path. You still choose how to reach it around a pond, terrace or wall. Switching to orbit preserves the player's position. Selecting a landmark moves the player and changes the return point. Reloading starts a new visit.

### How movement works

The [controller](./study/walker.mjs) uses a standing eye height of 1.695 m. The body is 1.838 m high and 0.502 m wide. Walking and running speeds are 1.93 and 5.12 m/s. A short jump rises about half a metre. Steps up to 0.348 m are automatic. The camera smooths stair motion. Reduced motion disables head sway, starts the environment paused and skips the turning movement when sitting. The [seat](./study/rest.mjs) keeps the standing position clear while it turns the view towards the pool.

The optional [soundscape](./study/sound.mjs) synthesises wind, nearby water and different footfalls on stone, timber, grass and rugs or in shallow water. Inside, the enclosing walls soften the wind. Short echoes depend on the distance to each wall and the direction you face. The open seat has no room effect.

A [spatial index](./study/ground.mjs) tests the actual triangles of the site in local cells, including overlapping stairs and passages under roofs. Feet sample the supporting surface. Shin, body and overhead checks let the player clear low steps and pass under lintels while solid walls stop movement. Tree trunks use simple colliders. Grass, leaves and small shrubs can be walked through. The [plain](./study/valley.mjs) uses the triangles of the visible terrain. The outer landscape is finite and its distant forms are more schematic.

Wading stops around half a metre of water. Steep slopes and drops beyond ordinary stepping distance block a walking player. Jumps also need a safe landing below. There is no swimming, flying or climbing a sheer wall. Ten summit rooms and the island pavilion can be crossed from door to door. Small closed buildings are exterior models. All structural layers are restored on returning to foot so a hidden wall cannot block the player.

### Orbit and compare

Open [the orbit viewer](./Sigiriya.html#orbit) directly, or select **Orbit** during a walk. Earlier versions are preserved in [01 · Clay](../01-clay/Sigiriya.html), [02 · Stone](../02-stone/Sigiriya.html), [03 · Gardens](../03-gardens/Sigiriya.html), [04 · Light](../04-light/Sigiriya.html) and [05 · On foot](../05-walk/Sigiriya.html).

1. Start in **Gardens** (8). The [camera on the causeway](./renders/Gardens.png) is 1.73 m above the paving. Use the arrows beside the view name or `[` and `]` to step back to the [western gate](./renders/WestGate.png) or forward to the [fountain court](./renders/Fountains.png), garden overview, [fountain stone](./renders/FountainStone.png), [octagonal pool](./renders/Octagon.png), [bathing pavilion](./renders/Pavilion.png) and [boulder arch](./renders/Boulders.png).
2. Click **Late sun** or press **T** to cycle through Daylight and [Dusk](./renders/Dusk.png). Dusk lights the oil bowls beside the [fountains](./renders/FountainDusk.png). Use **SW** to change the sun direction independently. The play button starts or pauses the jets, cascades, ripples, flames and nearby plants. The standalone viewer honours the system’s reduced motion setting.
3. Choose **Aerial** (2) to trace the [route from the moat](./renders/Aerial.png) to the foot of the rock. Use **West** (1), **Gallery** (3) and **Detail** (7) to inspect the overhang and its masonry, or **East** (6) to view the estimated reverse face.
4. Choose **Lion Gate** (4) and use the arrows to see the [entrance](./renders/Paws.png) and the [projecting claws](./renders/Carving.png). The **L** key also toggles the head here. Try **NW** sunlight. **Summit** (5) starts with the plan. Its arrows visit the [upper residence](./renders/Residence.png), [palace gardens](./renders/Palace.png) and [summit pool](./renders/SummitPool.png).
5. **Nature** controls planting and the surrounding landscape. **Structures** controls the masonry, associated beds and waterworks. **Roofs** controls the proposed buildings. **Stone** switches to clay, and **Wireframe** shows the edges. Selecting **Gardens** restores the layers needed for that view.
6. In **West** and **Aerial**, **Outline** opens the two locked reference comparisons. The solid line traces the visible skyline, the dashed line follows the pictured climb and the circle marks the landing. Switch **Outline** off to orbit.

Drag to orbit, scroll or pinch to zoom, and right-drag or use two fingers to pan. **R** resets the current viewpoint. The scale bar applies at the orbit centre, 22 m ahead of the eye in the initial garden view. On a narrow screen, the camera checks the projected roof against the view label and tilts just enough to keep it clear. Open [the western face](./Sigiriya.html#west) directly for an [unobstructed view of the cliff](./renders/West.png).

The [GLB](./Sigiriya.glb) contains the static site, with its carved entrance, fitted gallery treads, furnished halls, rock seat, pools, planting, flowers, spillways, moat and bridge. The proposed head is a separate node called `Lion Gate · conjectural stucco`. Use a reader supporting [EXT_mesh_gpu_instancing](https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Vendor/EXT_mesh_gpu_instancing) for the plants. The playable HTML adds movement, map, sound, wind, animated water and fire, sky, lighting, close surface effects, grass, surrounding forest, reservoirs and distant hills. The [53 stills](./renders/) are 1536 × 1024 WebGL captures. Explore, Directions and Map include the interface.

### What the reconstruction assumes

The approach follows [the National Trust of Sri Lanka’s account, pp. 6–13](https://thenationaltrust.lk/wp-content/uploads/2018/06/National-Trust-10-sigiriya.pdf#page=6) and [Cooray’s plan](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=164). A stair and triple gateway follow the moat. Four L-shaped ponds enclose a square island. A separate fountain garden leads toward the boulders. The stone outlets have real openings in the mesh. The tall jets and cascades near the island bring the water forward as in the supplied image. The model shows the fountains in operation and does not simulate their water supply.

The [northern pool and southern bath](./study/boulders.mjs) deliberately differ. The layout uses [Cooray’s Fig. 2.15](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=69) and the [site guide, pp. 13–15](https://thenationaltrust.lk/wp-content/uploads/2018/06/National-Trust-10-sigiriya.pdf#page=13). A boulder interrupts the east side of the octagon. The raised pavilion proposes one possible shelter. Two leaning boulders frame the ascent. [Cooray’s Figs. 5.45–46](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=182) help explain the rising approach. The full miniature water garden remains outside this model.

The [front of the Lion Gate](https://commons.wikimedia.org/wiki/File:LionPawStairs_Sigiriya.jpg) and a [detail of the right paw](https://commons.wikimedia.org/wiki/File:Sigiriya_0173.jpg) informed the toes, claws and plinths. The [National Trust of Sri Lanka, pp. 18–19](https://thenationaltrust.lk/wp-content/uploads/2018/06/National-Trust-10-sigiriya.pdf#page=19) proposes that the steps ran through a stylised lion’s mouth. The removable [stucco head](./study/guardian.mjs) explores that reading. The face, mane, teeth, scale and colours are conjectural. Hiding it shows the underlying game architecture, which is also a reconstruction.

The [summit plans](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=82) and [site guide, pp. 19–20](https://thenationaltrust.lk/wp-content/uploads/2018/06/National-Trust-10-sigiriya.pdf#page=20) informed the high residence on the northwest side and lower gardens to the east. A seat cut into the rock overlooks the terraces. Holes around it suggest a possible canopy. The game places a canopied seat with a view towards the pool. The landing extends to one side to keep the route down the steps clear.

The eleven room arrangements, use of each room, tiled roofs, furnishings, carved doors, textiles and lamp positions are artistic choices. The [painted patterns](./study/paint.mjs) draw on the geometry and curling motifs discussed in [Cooray’s account of the Cobra Hood Cave, PDF p. 229](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=229). The cave decoration offers a visual reference. The interiors and original motifs in the game remain speculative.

The high western parapet has warm plaster facing the walker. The [site guide, p. 16](https://thenationaltrust.lk/wp-content/uploads/2018/06/National-Trust-10-sigiriya.pdf#page=16) describes the polished finish. A [photograph of the gallery](https://commons.wikimedia.org/wiki/File:Sigiriya_mirror_wall_07.JPG) informed its profile. The colour, strength of the reflection, masonry and levels are estimates. We left off the visitor inscriptions because the [published chronology](https://www.nature.com/articles/s40494-025-01745-4) places them in the sixth through fourteenth centuries, later than this setting. All dimensions are approximate. Use a current site map for a real visit.

## What the two pictures tell us

Both originals are 1536 × 1024. The following are hand-read framing guides, with an uncertainty of roughly 5–15 pixels at ambiguous edges. They describe the pictures, not physical measurements.

| Landmark | Aerial | Garden approach |
|---|---|---|
| Sheer upper rock, excluding the lower hill | x ≈ 690–1060, about 24% of frame width | x ≈ 465–1015, about 36% |
| Highest visible roof or tree | y ≈ 120 | y ≈ 30–40 |
| Prominent gate or stair landing on the face | x ≈ 945, y ≈ 390 | x ≈ 890, y ≈ 300 |
| Foreground alignment | Bridge near x ≈ 600, garden path recedes left of the rock | Path converges near x ≈ 755, beneath the crown |

The approach image is the guide to the asymmetric shoulder, deep recess on the left, streaks and warm side light. The aerial image is better for reading depth, roof spacing, retaining walls and the patchwork of fields and trees. Neither observes the reverse side. The two images cannot serve as a calibrated stereo pair.

**The main discrepancy is the climb.** The pictures show a long stair facing the viewer on the right. From the real western approach, north is on the left and the final ascent is around the corner. Preserve the western gallery and northern Lion Plateau. Use a second oblique shot to reveal the gate. If matching the right-hand stair is paramount, treat that as a deliberate alternate reconstruction. A single site cannot satisfy both alignments from the same garden axis. See [the western route, Figs. 2.19–20](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=73) and [the north-facing gate, Figs. 2.26–28](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=78).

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

The [light bake](./study/occlusion.mjs) takes 80 sky samples per vertex for the core, plus a separate version for the terrain without the buildings. Two tighter 42-direction bakes place contact shade around the western entrance and the garden rocks. Two [local shadow cameras](./study/garden-light.mjs) cover the immediate paving and the surrounding court. On foot they follow the player in increments to limit shadow redraws. The viewer reuses shadows during orbit unless the light, visibility or local shadow coverage changes.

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

The [visibility pass](./study/tree-visibility.mjs) keeps the original order of visible trees within each batch. Camera and reflection frusta are tested independently. The renderer restores offscreen shadow casters whenever the light maps need rebuilding. Far trees sit on interpolated heights from the same triangles that draw the valley. For background on forest rendering, see [Three.js instancing](https://threejs.org/docs/pages/InstancedMesh.html), [the forest discussion on r/threejs](https://www.reddit.com/r/threejs/comments/1ymco79/keeping_a_full_forest_cheap_in_a_threejs_rally/) and [EZ-Tree](https://github.com/dgreenheck/ez-tree).

## 5 · Water and reflections

The [garden](./study/garden.mjs) uses a common water level of +0.48 m and paving at about +1.28 m. The [summit pool](./study/platforms.mjs) is at +160.98 m. These are working dimensions. Two sheets of water leave stone lips and stretch as they fall. [Spray trajectories](./study/spray.mjs) share the stone openings and impact coordinates with the ripple calculations. Four raised jets mark the island. Four lower fountains each send up water through four holes.

The [water shader](./study/pond.mjs) samples wind slopes at three scales. Each displaced reflection ray uses the depth from a flat mirror view to estimate its distance to the far bank, building or tree. The mirror clips the world at the active waterline. The garden ponds, summit pool and nearby reservoir take turns using one shared colour and depth target. A short forward stride can reuse the previous mirror projection. A stop, change of sun, large turn or new waterline refreshes it.

Beyond the moat, the model uses a reservoir level of −2.70 m. The [shoreline](./study/banks.mjs) follows the same terrain triangles as the walker. A local depth map lets the shallows show silt, submerged ground and wet margins. Reeds use the height of the actual bank. These lakes and the far landscape are scenic approximations.

For the island, long ponds, eastern baths and summit pool, [depth tiles](./study/shallows.mjs) rasterise the actual submerged stone geometry. The surface bends a ray through the wave normal and finds the first hit in the tile. The length of that ray controls absorption. Two moving slope fields give the steps broken bands of sunlight. This approximation resolves the upper 1.53 m. The deep beds and open lakes use tint and sky reflection.

Each wet footfall can start a [short-lived wave packet](./study/footfalls.mjs). Up to six recent footprints disturb the slope, highlight and foam at once. The centres stay in world space while you turn. Wake, fountain and wind waves are combined analytically. There is no hydraulic simulation of transfer between pools or rebounding waves.

When the player stops, a [colour and depth cache](./study/water-frame.mjs) stores the stationary scene. A second draw adds only nearby moving vegetation, lake or pool surfaces, spray and flames. The original depth keeps them behind railings and bath walls. The cache is released when the tab goes into the background or playback pauses. The idle clock targets 24 frames per second.

Useful references include [Three.js Water](https://threejs.org/docs/pages/Water.html), [a reflection discussion on r/WebGL](https://www.reddit.com/r/webgl/comments/2xg5zc/realtime_reflecting_water_surfaces_in_webgl/), [a street-reflection example on r/threejs](https://www.reddit.com/r/threejs/comments/1ynbqfz/), [the Three.js GPU water example](https://threejs.org/examples/webgl_gpgpu_water.html) and [Evan Wallace’s pool](https://madebyevan.com/webgl-water/).

## 6 · Expand and measure

Use [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) on WebGL 2. Some striking [recent environment work](https://www.reddit.com/r/threejs/comments/1yn0isr/improvements_with_mud_sliding_and_horse_riding/) uses WebGPU. The useful lesson is to compare composition, models, lighting and surface work in separate passes. Demo frame rates do not transfer between scenes or devices.

The landscape uses instancing, batched masonry, shared maps and cached shadows. The [lighting code](./study/garden-light.mjs) reuses the directional shadow samples for three scales of detail. Solid walls draw before cutout leaves so hidden foliage can be discarded early. Beyond 74 m the tree shader skips the wind calculation. Compact devices use smaller maps, lighter tree shapes and lower-resolution reflections. During loading, the compact viewer decodes two large inputs at a time. The larger source images can be released after resampling. The [asset notes](./study/textures/SOURCES.md) describe the source files and their checksums.

### Where to take it next

The next useful test is a complete climb and descent on physical phones. Measure load time, frame intervals, heat and memory before increasing density. Test [KTX2](https://threejs.org/docs/pages/KTX2Loader.html) if texture memory limits the walk. Better survey data could refine the estimated cliff and terrace profiles. A future building pass could open the remaining exterior-only structures.

## Reproduce the study

The study is self-contained and does not require a web server. The editable source and pinned dependencies are in [study](./study/). With Node.js 24 and npm, run the following from the project directory to regenerate both deliverables and check the geometry.

```sh
cd study
npm ci
npm run build
npm test
```

Adjust the [rock](./study/landform.mjs), [terrace levels](./study/platforms.mjs), [architecture](./study/architecture.mjs), [cameras and outline measurements](./study/frames.mjs) or [viewer](./study/view.mjs) independently. The [build](./study/build.mjs) reads the local texture inputs, bakes the maps and sky visibility, embeds Three.js and the textures in the HTML, and exports the glTF binary. When the camera is stationary and wind and water are paused the viewer stops drawing. It reuses the shadow maps while the local coverage remains valid. The reference-sized stills are separate captures of the viewer, outside the build step.

## Verification for Phase 06

### A walk from the bridge to the summit

A continuous browser run started at the [western entrance](./renders/Bridge.png) in the standalone file. Keyboard and look events steered the player using the same bearing indicator available on the map. The run crossed the [fountain garden](./renders/Approach.png), climbed through the [boulder arch](./renders/ArchStairs.png), turned along the gallery, passed between the lion’s paws and climbed the [upper stair](./renders/UpperStair.png). The [lookout](./renders/Lookout.png) and the [last flight](./renders/LastFlight.png) are captures from that trip. The map reported the royal residence at +181 m and the guide reported “Summit reached”. The release test took 3 minutes 56 seconds with a mix of running and walking. No intermediate relocation was used.

The model’s reference line from the west to the summit is 954 m in plan, or 997 m including changes in height. The western bookmark is about 4 m in from its beginning. These lengths describe the model. The real visitor route differs.

### Geometry and movement

- The [geometry check](./study/check.mjs) covered the two outline fits, 15 route views, terrace supports, 71 hillside outcrops, normal and UV data, 128 close camera positions and both types of garden pool. Sampled minimum overhead clearances were 4.06 m in the gallery and 3.99 m under the boulder arch.
- The [walk tests](./study/walk-check.mjs) checked all 15 starting points, ascents and descents at both speeds, route bearings in both directions and 34 side trips out and back. They ran 122,286 simulation frames with full detail and 122,255 with compact detail. Another 184,800 frames covered jumps and obstacle contacts. Checks included support underfoot, walls, water depth, wakes, wading along the reservoir and the deep water limit. These samples cover the tested paths through the site.
- All eleven chambers were crossed through both doors. Tests covered changes in room acoustics and footfall surfaces, 168,854 faces in the rooms and canopy, 21 interior lamps and 30 wick positions in the six bowls on the lion terrace. The gallery test sampled 8,182 points on 915 paving slabs. Across the Lion Gate stair, 909 upward rays found a minimum clearance of 4.989 m beneath the proposed head.
- All 5,044 roots on the rock, slope and planted courts and 1,261 garden roots passed surface checks. Tests sampled 60 outer forest contacts per terrain resolution and verified the split between moving crowns and cached trees. The foliage test sampled the four surrounding pixels of the texture at each bark vertex, covering 32,824 vertices in the full model and 32,218 in the compact one. The detailed world has 15,493 garden, 40,742 wild and 36,762 bank plants in addition to the trees. The compact version uses the same garden planting with 28,160 wild and 19,380 bank plants.
- The core has 522,657 triangles in 12 batches. The static GLB has 1,117,134 triangles before instancing. Reimport into Three.js recovered 108 meshes including 20 instanced batches, 6,305 trees and shrubs, 15,191 ground plants and 25 images. With instances expanded, this represents 7,666,076 triangles. The exported transforms and colours were compared with the source records. Khronos glTF Validator 2.0.0-dev.3.10 reported zero errors, zero warnings and 89 informational notices. It does not interpret the instancing extension. One notice names the extension, 80 refer to its accessors and eight refer to texture dimensions.
- A clean install and build under Node.js 24.19.0 reproduced the 27.90 MiB HTML and 93.83 MiB GLB byte for byte. All 24 local [texture input checksums](./study/textures/SOURCES.md) matched.

### Browser checks

- Separate offline runs of the exported game in Chrome 159, Firefox 162.0.1 and Playwright WebKit 27.2 checked forward movement, all fifteen map destinations, the lion switch, sitting and standing, orbit and return, and the water and wind controls. All three passed with no external requests, JavaScript errors or detected WebGL errors. A separate Chrome check opened the eight links to named views in this guide in fresh tabs and verified their starting locations.
- Chrome opened the game offline at 1440 × 940 and 728 × 470 with keyboard and mouse, and 390 × 844, 844 × 390 and 320 × 730 with touch emulation. The checks included simultaneous movement and look, jumping, focus and mouse capture where available, map travel, direction arrows, light and audio controls, pausing, reset and resuming a walk after orbit. The compact copy was also exercised after its start button. Neither version issued external requests or reported JavaScript or WebGL errors during these tests.
- Orbit checks covered the eight main views, 15 nearby views, both outlines, layers, wireframe, three lighting times, four sun directions and pointer and touch controls. The viewer recovered from simulated WebGL context loss at dusk. The mean absolute channel change was below 0.003 on a 0–255 scale. Reduced motion was also changed while the viewer was running.
- Moving and paused frame pairs were compared in the water gardens and summit pool. The selected sky, rock, gate, path and pavilion regions stayed fixed while leaves and water moved. Both pairs of paused frames were pixel-identical. A separate chamber check confirmed that the oil flames moved and that paused frames matched. An isolated wet landing produced expanding rings. After 3.1 seconds the image matched the same water without that landing.
- The [walkthrough](./Walkthrough.mp4) cuts between thirteen first-person visits. The browser advanced on a fixed clock using the public movement controls. Audio came from the game’s Web Audio mix. The video has 1,932 frames at 1920 × 1080 and 30 fps with 64.4 seconds of stereo audio at 48 kHz. Thirteen chapter marks let you skip between scenes. The captures and movie are separate from the build outputs.

### Performance sample

A local test used the standalone file in Chrome 159 on Apple M4 with ANGLE Metal. The recording was stopped during these measurements. The scene ran for 120 animation frames after warm-up at each starting point with wind and water enabled. The table reports frame timing while the forward key was held and counts all submitted triangles, including mirror and shadow passes. The numbers are short local measurements.

| Starting view at 1920 × 1080 | Mean fps | Median interval | 95th percentile | Mean submitted triangles |
|---|---:|---:|---:|---:|
| Water gardens | 60.2 | 16.7 ms | 21.5 ms | 2.92 M |
| Fountain court | 60.0 | 16.8 ms | 19.2 ms | 1.36 M |
| Boulder arch | 59.9 | 16.7 ms | 18.7 ms | 2.08 M |
| Mirror Wall | 60.0 | 16.6 ms | 19.6 ms | 0.95 M |
| Lion Gate | 60.0 | 16.6 ms | 19.3 ms | 1.08 M |
| Summit pool | 60.1 | 16.8 ms | 19.3 ms | 1.21 M |
| Palm walk | 59.9 | 16.7 ms | 20.0 ms | 2.81 M |
| Island pavilion | 59.9 | 16.7 ms | 19.5 ms | 0.97 M |
| Royal chamber | 60.0 | 16.7 ms | 20.0 ms | 1.22 M |
| Stone seat | 60.0 | 16.6 ms | 19.4 ms | 1.47 M |

Stationary animation ran near the 24 fps target. The same ten moving samples at 390 × 844 CSS pixels used about 0.62–2.00 million triangles per frame. The compact layout ran on the same Mac at 60.0–60.1 fps. Physical phones, longer thermal loads, Safari itself and other GPUs remain unmeasured. Use hardware acceleration for interactive playback.
