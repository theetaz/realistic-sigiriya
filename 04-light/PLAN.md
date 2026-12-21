# Sigiriya · from rock to water gardens

The goal is one freely viewable Three.js scene with two especially convincing views. The aerial view should let the eye travel from the moat through the gardens to a palace on a massive rock. From the causeway, the important things are the silhouette above the trees, the long path, the scale of the masonry and the reflection of the sky broken up by leaves and fountain rings. There are no people in the scene.

The images are art direction for a fifth-century interpretation. The dressed buildings, roof heights, exact appearance of the lion and planting all involve reconstruction. Keep them editable independently of the underlying site. No image is projected onto the mesh.

## Phase 04 · Light, woodland and the ascent

Open the [interactive reconstruction](./Sigiriya.html) in a browser with WebGL 2. Everything runs locally. The previous [clay study](../01-clay/Sigiriya.html), [stone study](../02-stone/Sigiriya.html) and [garden study](../03-gardens/Sigiriya.html) remain available for comparison.

1. Start in **Gardens** (8). The [camera on the causeway](./renders/Gardens.png) is 1.73 m above the paving. Use the arrows beside the view name or `[` and `]` to step back to the [western gate](./renders/WestGate.png) or forward to the [fountain court](./renders/Fountains.png), garden overview, [fountain stone](./renders/FountainStone.png), [octagonal pool](./renders/Octagon.png), [bathing pavilion](./renders/Pavilion.png) and [boulder arch](./renders/Boulders.png).
2. Click **Late sun** or press **T** to cycle through Daylight and [Dusk](./renders/Dusk.png). Dusk lights the oil bowls beside the [fountains](./renders/FountainDusk.png). Use **SW** to change the sun direction independently. The water button starts or pauses jets, cascades and ripples. The standalone viewer honours the system’s reduced motion setting.
3. Choose **Aerial** (2) to trace the [route from the moat](./renders/Aerial.png) to the foot of the rock. Use **West** (1), **Gallery** (3) and **Detail** (7) to inspect the overhang and its masonry, or **East** (6) to view the estimated reverse face.
4. Choose **Lion Gate** (4) and use the arrows to see the [entrance](./renders/Paws.png) and the [projecting claws](./renders/Carving.png). Try **NW** sunlight. **Summit** (5) starts with the plan. Its arrows visit the [upper residence](./renders/Residence.png), [palace gardens](./renders/Palace.png) and [summit pool](./renders/SummitPool.png).
5. **Nature** controls planting and the surrounding landscape. **Structures** controls the masonry, associated beds and waterworks. **Roofs** controls the proposed buildings. **Stone** switches to clay, and **Wireframe** shows the edges. Selecting **Gardens** restores the layers needed for that view.
6. In **West** and **Aerial**, **Outline** opens the two locked reference comparisons. The solid line traces the visible skyline, the dashed line follows the pictured climb and the circle marks the landing. Switch **Outline** off to orbit.

Drag to orbit, scroll or pinch to zoom, and right-drag or use two fingers to pan. **R** resets the current viewpoint. The scale bar applies at the orbit centre, 22 m ahead of the eye in the initial garden view. On a narrow screen, the camera checks the projected roof against the view label and tilts just enough to keep it clear. Open [the western face](./Sigiriya.html#west) directly for an [unobstructed view of the cliff](./renders/West.png).

The [GLB](./Sigiriya.glb) includes the rock, buildings, planted slopes, garden boulders, pools, lilies, spillways, moat and bridge. Use a reader supporting [EXT_mesh_gpu_instancing](https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Vendor/EXT_mesh_gpu_instancing) for the plants. The water in the GLB is static. The HTML adds moving spray and water, lighting, lamps, extra mineral detail, the outer forest, reservoirs, distant hills and sky. All the linked stills are 1536 × 1024 captures of this WebGL scene with its controls hidden.

### What the reconstruction assumes

The approach follows [the National Trust of Sri Lanka’s account, pp. 6–13](https://thenationaltrust.lk/wp-content/uploads/2018/06/National-Trust-10-sigiriya.pdf#page=6) and [Cooray’s plan](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=164). A stair and triple gateway follow the moat. Four L-shaped ponds enclose a square island. A separate fountain garden leads toward the boulders. The stone outlets have real openings in the mesh. The tall jets and cascades near the island bring the water forward as in the supplied image. The model shows the fountains in operation and does not simulate their water supply.

The [northern pool and southern bath](./study/boulders.mjs) deliberately differ. The layout uses [Cooray’s Fig. 2.15](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=69) and the [site guide, pp. 13–15](https://thenationaltrust.lk/wp-content/uploads/2018/06/National-Trust-10-sigiriya.pdf#page=13). A boulder interrupts the east side of the octagon. The raised pavilion proposes one possible shelter. Two leaning boulders frame the ascent. [Cooray’s Figs. 5.45–46](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=182) help explain the rising approach. The full miniature water garden remains outside this model.

The [front of the Lion Gate](https://commons.wikimedia.org/wiki/File:LionPawStairs_Sigiriya.jpg) and a [detail of the right paw](https://commons.wikimedia.org/wiki/File:Sigiriya_0173.jpg) informed the toes, claws and plinths. The upper portal is speculative. For the summit, see [Cooray’s Figs. 2.31–32](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=82) and the [site guide, pp. 19–20](https://thenationaltrust.lk/wp-content/uploads/2018/06/National-Trust-10-sigiriya.pdf#page=19). The pool sits below the high western residence. The tiled roofs, joinery, court planting, terrace widths, connecting steps, lamp positions and lighting are artistic choices. The model is a visual interpretation with approximate dimensions.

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

The [light bake](./study/occlusion.mjs) takes 80 sky samples per vertex for the core, plus a separate version for the terrain without the buildings. Two tighter 42-direction bakes place contact shade around the western entrance and the garden rocks. A [local shadow camera](./study/garden-light.mjs) follows the garden inspection point. The viewer reuses shadows during orbit unless the light, visibility or local shadow coverage changes.

At dusk the [36 oil bowls](./study/lamps.mjs) gain flame geometry, warm light on nearby stone and reflected glints. Their light is estimated in the shader. The flames are steady so a paused view needs no continuous draws. The [material generator](./study/bake.mjs) lays out offset brick courses with mortar, softened edges and variation in wear. Projecting cornices, stair rails, column feet, carved claws, layered eaves and roof ridges have actual geometry.

## 4 · Forest and garden planting

The [planting code](./study/planting.mjs) samples upward-facing triangles, rejects steep or obstructed patches and leaves clear space for paths and roofs. [Twelve tree and shrub shapes](./study/trees.mjs) share an [atlas of procedurally drawn leaf clusters](./study/canopy-map.mjs). Branches taper, fork and support curved sprays of leaves. The same geometry can be seen from ground level and from above. Height, width, tint and rotation vary by root. Simpler branches represent the outer forest. The [plain and distant hills](./study/valley.mjs) use a coarser mesh with distance and soft shadows projected from the outer tree crowns.

At the water’s edge, [arched sedges, blades of grass, pads and flowers](./study/lotus.mjs) have separate three-dimensional surfaces. Soil and distant grassy patches use material variation. The vegetation stays still.

The [University of Peradeniya survey, Table 1](https://sci.pdn.ac.lk/botany/phyta/dl/vegetation%20and%20the%20regeneration.pdf) records modern forest patches at Sigiriya. A later pass could compare the crowns with *Dimocarpus longan*, *Drypetes sepiaria* and *Diospyros ovalifolia*, and the understorey with *Glycosmis mauritiana* and *Memecylon umbellatum*. The current silhouettes are general types. Historical species and individual tree locations are unknown.

[A view of the western garden](https://commons.wikimedia.org/wiki/File:Sigiriya_WaterGardens.JPG), [tree silhouettes](https://commons.wikimedia.org/wiki/File:Sigiriya_0206.jpg) and [the lower slopes](https://commons.wikimedia.org/wiki/File:Sigiriya_0137.jpg) informed crown width, spacing and the gaps between branches. Low growth keeps the stair visible. The twelve forms use separate branching patterns, with small secondary sprays within larger clusters. The [leaf atlas](./study/canopy-map.mjs) contains eight sprays. On the summit, roots are placed only on exposed bed surfaces. These plants hide with their supporting architecture.

The [visibility pass](./study/tree-visibility.mjs) keeps the original order of visible trees within each batch. Camera and reflection frusta are tested independently. The renderer restores offscreen shadow casters whenever the light maps need rebuilding. Far trees sit on interpolated heights from the same triangles that draw the valley. For background on forest rendering, see [Three.js instancing](https://threejs.org/docs/pages/InstancedMesh.html), [the forest discussion on r/threejs](https://www.reddit.com/r/threejs/comments/1ymco79/keeping_a_full_forest_cheap_in_a_threejs_rally/) and [EZ-Tree](https://github.com/dgreenheck/ez-tree).

## 5 · Water and reflections

The [garden](./study/garden.mjs) uses a common water level of +0.48 m and paving at about +1.28 m. The [summit pool](./study/platforms.mjs) is at +160.98 m. These are working dimensions. Two sheets of water leave stone lips and stretch as they fall. [Spray trajectories](./study/spray.mjs) share the stone openings and impact coordinates with the ripple calculations. Four raised jets mark the island. Four lower fountains each send up water through four holes.

The [water shader](./study/pond.mjs) samples wind slopes at three scales. Each displaced reflection ray uses the depth from a flat mirror view to estimate its distance to the far bank, building or tree. The mirror clips the world at the active waterline. The garden pools and summit pool take turns using one shared colour and depth target. A camera, light or layer change refreshes the reflection. The sky provides the distant reflections. Shore tint, tread bands, foam and rings suggest depth and flow. Pads stay anchored. Waves do not collide or feed the next pool.

Once the camera stops, a [colour and depth cache](./study/water-frame.mjs) retains the stationary scene. Depth keeps the moving surfaces behind the coping and leaves. Playback redraws only the stored view, water and visible spray. The cache is released when the active water is hidden, the tab goes into the background or playback is paused.

For a closer pass, compare shallow refraction, submerged steps with individual geometry and a boundary-aware height field to the existing analytical rings. Useful references include [Three.js Water](https://threejs.org/docs/pages/Water.html), [a reflection discussion on r/WebGL](https://www.reddit.com/r/webgl/comments/2xg5zc/realtime_reflecting_water_surfaces_in_webgl/), [a street-reflection example on r/threejs](https://www.reddit.com/r/threejs/comments/1ynbqfz/), [the Three.js GPU water example](https://threejs.org/examples/webgl_gpgpu_water.html) and [Evan Wallace’s pool](https://madebyevan.com/webgl-water/).

## 6 · Expand and measure

Use [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) on WebGL 2. Some striking [recent environment work](https://www.reddit.com/r/threejs/comments/1yn0isr/improvements_with_mud_sliding_and_horse_riding/) uses WebGPU. The useful lesson is to compare composition, models, lighting and surface work in separate passes. Demo frame rates do not transfer between scenes or devices.

The current landscape uses instancing, batched masonry, shared maps and cached shadows. Compact devices use smaller maps, lighter tree shapes and lower-resolution reflections. During loading, the compact viewer decodes two large inputs at a time. The larger source images can be released after resampling. The [asset notes](./study/textures/SOURCES.md) describe the source files and their checksums.

**Next iteration.** Place the camera close to the paving and waterline to test shallow refraction, submerged steps and contact shadows against the same view at dusk. Introduce wind in a small set of near leaves and grasses only after measuring the extra rendering it requires. A physical phone test should record memory, heat, time to the first interactive frame and a sustained orbit before adding detail. Consider [KTX2](https://threejs.org/docs/pages/KTX2Loader.html) if texture memory limits that test.

## Reproduce the study

The study is self-contained and does not require a web server. The editable source and pinned dependencies are in [study](./study/). With Node.js 24 and npm, run the following from the project directory to regenerate both deliverables and check the geometry.

```sh
cd study
npm ci
npm run build
npm test
```

Adjust the [rock](./study/landform.mjs), [terrace levels](./study/platforms.mjs), [architecture](./study/architecture.mjs), [cameras and outline measurements](./study/frames.mjs) or [viewer](./study/view.mjs) independently. The [build](./study/build.mjs) reads the local texture inputs, bakes the maps and sky visibility, embeds Three.js and the textures in the HTML, and exports the glTF binary. The viewer redraws on demand except during water playback. It reuses the shadow maps while the local coverage remains valid. The reference-sized stills are separate captures of the viewer, outside the build step.

## Verification for phase 04

- The [geometry tests](./study/check.mjs) measure 446,693 triangles in the 12 core meshes. Above the +113 m cutoff the upper rock spans 200.06 m north–south and 120.10 m east–west. The natural high point is +180 m. These are measurements of the model.
- Both outline fits, 15 route viewpoints, terrace supports, 71 hillside outcrop contacts, texture regions, normals and 128 close camera positions passed. The minimum sampled clearance was 4.06 m on the gallery and 3.99 m under the arch. A separate 768-direction sweep covered all eight main presets. These are camera and centreline tests. Arbitrary pans, collision-free walking and structural engineering remain outside them.
- All 5,011 roots on the rock, hill and planted courts and all 1,249 garden roots passed surface checks. Tests also compare 120 outer forest roots against the triangles in the two landscape resolutions. Mesh tests cover the three portal openings, 36 wicks, 16 holes in four pressure stones, all eight fountain impact areas, both spillways, the crossing paths, the octagon and its southern counterpart.
- A clean build on Node.js 24.19.0 reproduced the 19.63 MiB HTML and 52.82 MiB GLB byte for byte. All 14 source texture checksums matched. Khronos glTF Validator 2.0.0-dev.3.10 reported zero errors, zero warnings and 55 informational notices. It cannot validate the instancing extension. One notice names the extension, 48 refer to its accessors and six describe texture dimensions. An independent check compared exported plant transforms and tints with the generated records. The Three.js reimport recovered 37 meshes including 12 plant batches, 6,260 instances and 17 embedded images. With instances expanded, the GLB represents 1,730,886 triangles.
- Chrome loaded both standalone and compact versions offline at 1,440, 728, 390 and 320 CSS pixels with zero external requests and no page errors. Tests exercised the eight main presets, nearby viewpoints, both outlines, layers, all four sunlight directions, three times of day, water controls, orbit, zoom and reset. The narrow layouts used touch emulation. The standalone viewer also recovered from a simulated WebGL context loss at dusk. The frame before and after restoration was pixel-identical. Changing the system motion preference in the test stopped and restarted the water clock.
- The garden and summit pool each reached the 24 fps water cap after the static cache filled. The garden used three draws and 734 triangles per update. The summit pool used two draws and 14 triangles. Paused pairs of captures were identical and idle views issued no draws. No pixels in the upper test region changed during either water test.
- With visibility filtering enabled and disabled, all 35 comparison captures matched pixel for pixel. On the 1,440-pixel layout, 40 garden orbit samples averaged 1.90 million submitted triangles per frame including the mirror pass, down from 3.46 million. The 390-pixel touch layout averaged 1.13 million, down from 1.93 million.
- The large colour and normal textures and their mipmaps accounted for about 243 MiB at desktop resolution and 82 MiB with the compact settings. This estimate excludes geometry, shadow maps, reflection and frame buffers, image decoding and browser overhead. The same standalone HTML is loaded at both sizes. Hardware performance on a physical phone remains unmeasured.

### Full HD orbit sample

A local test on an Apple M4 with headless Chrome 159 and ANGLE Metal used a 1920 × 1080 drawing buffer, pixel ratio 1 and 120 input steps per preset after warm-up. It oscillated the orbit horizontally with water playback paused. The garden mirror still refreshed on each step. These short frame intervals include browser scheduling and are specific to this machine.

| View | Mean fps | Median interval | 95th percentile | Mean draws | Mean submitted triangles |
|---|---:|---:|---:|---:|---:|
| Gardens | 59.9 | 16.7 ms | 18.2 ms | 84 | 1.77 M |
| Aerial | 60.0 | 16.6 ms | 17.7 ms | 58 | 1.98 M |
| Detail | 59.9 | 16.7 ms | 17.5 ms | 30 | 0.73 M |
| West | 60.0 | 16.7 ms | 18.4 ms | 83 | 2.63 M |
