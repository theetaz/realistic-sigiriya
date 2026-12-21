# Sigiriya · from rock to water gardens

The goal is one freely viewable Three.js scene with two especially convincing views. The aerial view should let the eye travel from the moat through the gardens to a palace on a massive rock. From the causeway, the important things are the silhouette above the trees, the long path, the scale of the masonry and the reflection of the sky broken up by leaves and fountain rings. There are no people in the scene.

The images are art direction for a fifth-century interpretation. The dressed buildings, roof heights, exact appearance of the lion and planting all involve reconstruction. Keep them editable independently of the underlying site. No image is projected onto the mesh.

## Phase 03 · Rock, forest and water gardens

Open [Sigiriya](./Sigiriya.html) directly in a WebGL 2 browser. The viewer works offline. The [clay study](../01-clay/Sigiriya.html) and [stone study](../02-stone/Sigiriya.html) remain available for comparison.

1. Choose **Gardens** or press **8** for the [view along the causeway](./renders/Gardens.png). The eye is 1.73 m above the paving. Drag to turn around the pools. The water button starts or pauses the jets, cascades and ripples. Motion starts paused if the system requests reduced motion.
2. Choose **Aerial** or press **2** for the [western precinct](./renders/Aerial.png). Follow the bridge over the moat, the cross-shaped causeway and the garden basins toward the foot of the rock. Return to **West** to inspect the whole western face.
3. In **Gallery** or **Detail**, change the sun from **SW** to **NW**. The shadow moves across the ledges while the mineral stains stay put. **Lion Gate** shows the last ascent, **Summit** shows the terrace plan and pool, and **East** shows the estimated reverse face.
4. **Nature** hides the planting and landscape. **Structures** hides the architecture and associated waterworks. **Roofs** controls the proposed buildings. **Stone** switches to clay, and **Wireframe** shows the mesh edges. Selecting **Gardens** restores the layers needed for that view.
5. In **West** and **Aerial**, **Outline** opens the two locked image comparisons. The solid line traces the visible skyline, the dashed line follows the pictured climb and the circle marks the landing. Switch **Outline** off to orbit.

Use **1–8** to select a view, **R** to reset, drag to orbit, scroll or pinch to zoom, and right-drag or use two fingers to pan. The scale bar applies at the orbit centre. The camera pivots 22 m ahead of the eye in the garden, so a small drag stays near the water.

The [GLB](./Sigiriya.glb) includes the rock, buildings, planted hillside, ponds, moat and bridge with standard materials. Use a reader supporting [EXT_mesh_gpu_instancing](https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Vendor/EXT_mesh_gpu_instancing) for the vegetation. The GLB contains still water and the spillway surfaces. The HTML adds moving spray, reflections, changing light, additional mineral detail, surrounding forest, reservoirs, distant hills and sky. The two PNGs are captures of the same WebGL scene at 1536 × 1024 with the controls hidden.

### What the reconstruction assumes

The [National Trust of Sri Lanka, pp. 6–13](https://thenationaltrust.lk/wp-content/uploads/2018/06/National-Trust-10-sigiriya.pdf#page=6) describes the western approach, ramparts, moats, a central island with four L-shaped ponds and a separate fountain garden. [Cooray’s plan](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=164) gives additional spatial context. The model uses that sequence and takes artistic liberties with the distances, roofed pavilions, jet positions, operating fountains, small spillways and planting. The additional jets beside the island bring the water activity forward for the supplied ground view. No surveyed reconstruction or full hydraulic simulation is implied. The octagonal pool and the full miniature water garden remain outside this study.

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

The outline cameras fit the upper silhouette in isolation. Their lens settings are estimates. The garden outline is taken from +16.65 m. The two new viewing cameras below show the actual causeway and the surrounding landscape.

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
- **Light.** An [offline calculation](./study/occlusion.mjs) estimates sky visibility at each vertex from 80 directions, with a second pass for the bare terrain. Dynamic sunlight casts the shadow of the rim and buildings. The four light directions make it possible to distinguish a shadow from a dark mineral band. They are inspection settings, independent of the historical time of day.
- **Close views.** The [WebGL material](./study/materials.mjs) projects fine grain at two scales using world coordinates. Near the cliff, the [inspection camera](./study/inspection.mjs) changes to optical zoom to avoid driving through the stone. The scale bar applies at the orbit centre.

**Review.** Compare the western and aerial outlines, then travel around the northwest corner. The northern shoulder still projects beyond the generated skyline. In the two locked outline comparisons the prominent western gatehouse sits about 32 pixels below the landing in the approach image and 1 pixel above it in the aerial. The hidden eastern profile remains an estimate.

## 4 · Forest and garden planting

The [planting code](./study/planting.mjs) samples upward-facing triangles, rejects steep or obstructed patches and leaves clear space for paths and roofs. [Twelve tree and shrub shapes](./study/trees.mjs) share an [atlas of procedurally drawn leaf clusters](./study/canopy-map.mjs). Branches taper, fork and support curved sprays of leaves. The same geometry can be seen from ground level and from above. Height, width, tint and rotation vary by root. Simpler branches represent the outer forest. The [plain and distant hills](./study/valley.mjs) use a coarser mesh with distance and soft shadows projected from the outer tree crowns.

At the water’s edge, [arched sedges, blades of grass, pads and flowers](./study/lotus.mjs) have separate three-dimensional surfaces. Soil and distant grassy patches use material variation. The vegetation stays still.

The [University of Peradeniya survey, Table 1](https://sci.pdn.ac.lk/botany/phyta/dl/vegetation%20and%20the%20regeneration.pdf) records modern forest patches at Sigiriya. A later pass could compare the crowns with *Dimocarpus longan*, *Drypetes sepiaria* and *Diospyros ovalifolia*, and the understorey with *Glycosmis mauritiana* and *Memecylon umbellatum*. The current silhouettes are general types. Historical species and individual tree locations are unknown.

For closer inspection, test smaller branch clusters, individual leaves on nearby trees and subtle shared wind motion. Compare the cost of overlapping transparent pixels against a denser mesh from both cameras. See [Three.js instancing](https://threejs.org/docs/pages/InstancedMesh.html), [the forest discussion on r/threejs](https://www.reddit.com/r/threejs/comments/1ymco79/keeping_a_full_forest_cheap_in_a_threejs_rally/) and [EZ-Tree](https://github.com/dgreenheck/ez-tree).

## 5 · Water and reflections

The [garden](./study/garden.mjs) uses a common water level of +0.48 m, paving at about +1.28 m and a main bridge over the outer moat. These are working dimensions. Two small sheets of water leave stone lips and fall under gravity. The [spray](./study/spray.mjs) uses ballistic trajectories. Each jet has a central plume, angled drops and a ring of splashes.

The [water shader](./study/pond.mjs) filters a field of short wind waves at three scales. View angle changes the reflection strength. Rings radiate from the impact zones. A reflected camera with a waterline clip plane captures the nearby scene once per camera or lighting change. All nearby pools at the same height share this image. At a distance, and for the summit pool and reservoirs, the shader approximates reflection from the sky. Water colour and edge tint suggest depth. The pads stay anchored, and the ripples do not solve flow or wave collisions.

While the garden camera is still, a [colour and depth cache](./study/water-frame.mjs) retains the rock, planting and architecture. Depth keeps the moving surfaces behind the coping and leaves. Playback redraws only the stored view, water surfaces and spray. The cache is released when the gardens are hidden, the tab goes into the background or playback is paused.

For a closer pass, compare shallow refraction, a visible submerged stair and a boundary-aware height field to the existing analytical rings. Useful references include [Three.js Water](https://threejs.org/docs/pages/Water.html), [a reflection discussion on r/WebGL](https://www.reddit.com/r/webgl/comments/2xg5zc/realtime_reflecting_water_surfaces_in_webgl/), [a street-reflection example on r/threejs](https://www.reddit.com/r/threejs/comments/1ynbqfz/), [the Three.js GPU water example](https://threejs.org/examples/webgl_gpgpu_water.html) and [Evan Wallace’s pool](https://madebyevan.com/webgl-water/).

## 6 · Expand and measure

Use [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) on WebGL 2. Some striking [recent environment work](https://www.reddit.com/r/threejs/comments/1yn0isr/improvements_with_mud_sliding_and_horse_riding/) uses WebGPU. The useful lesson is to compare composition, models, lighting and surface work in separate passes. Demo frame rates do not transfer between scenes or devices.

The current landscape uses instancing, batched masonry, shared maps and cached shadows. The next performance pass should profile spatial culling, compress textures with [KTX2](https://threejs.org/docs/pages/KTX2Loader.html), and change detail by projected size with hysteresis. Keep the sky and the shape of the crown stable across quality tiers.

Provisional targets for the **finished** scene are 60 fps at 1920 × 1080 on a chosen desktop and 30 fps at an adaptive resolution on a chosen phone. These are goals, not measurements. Record the device, browser, pixel ratio, frame-time distribution, draw calls, triangles, texture memory estimate, download size and cold start. Capture the two still views, a climb and a full camera transition. Profile with reflections, shadows and foliage independently disabled. Reduce the most expensive pass first. Verify on physical hardware before making a performance claim.

**Next iteration.** Refine the geometry of the boulder garden, the western entrance and the octagonal pool against documented plans. Compare close tree crowns with site photography, improve the shoreline and test the water under moving light. Profile on a physical phone before increasing scene density.

## Reproduce the study

The study is self-contained and does not require a web server. The editable source and pinned dependencies are in [study](./study/). With Node.js 24 and npm, run the following from the project directory to regenerate both deliverables and check the geometry.

```sh
cd study
npm ci
npm run build
npm test
```

Adjust the [rock](./study/landform.mjs), [terrace levels](./study/platforms.mjs), [architecture](./study/architecture.mjs), [cameras and outline measurements](./study/frames.mjs) or [viewer](./study/view.mjs) independently. The [build](./study/build.mjs) reads the local texture inputs, bakes the maps and sky visibility, embeds Three.js and the textures in the HTML, and exports the glTF binary. The viewer redraws on demand except during water playback. It reuses the shadow maps while orbiting. The two reference-sized stills are separate captures of the viewer, outside the build step.

## Verification for phase 03

- The [geometry tests](./study/check.mjs) measure 395,814 triangles in the 11 core meshes. Above the +113 m cutoff the upper rock spans 200.06 m north–south and 120.10 m east–west. The natural high point is +180 m. These are measurements of the model. The real contours have not been surveyed for this project.
- Checks cover both comparison cameras, route samples, summit supports, 71 outcrop contacts, texture regions, surface normals and 128 close camera positions. The minimum sampled gallery clearance was 4.06 m. A separate sweep tested 768 directions across the eight views. For exterior orbits, the test checks the actual eye-to-pivot segment. For pivots inside the rock, it checks that the eye lies outside the first visible surface. Arbitrary pans, collision-free walking and structural engineering are outside these tests.
- All 4,758 plant roots on the rock and hill and all 600 garden roots passed surface checks. Tests also cover wet and dry points in the four-way garden, both spillways and the eight fountain impact areas.
- With Node.js 24.19.0, a clean installation reproduced the HTML (16.71 MiB) and GLB (36.07 MiB) byte for byte. The Khronos glTF Validator reported zero errors and zero warnings. It does not validate the instancing extension. One informational notice flags the extension, 48 refer to its accessors and six describe texture dimensions. A separate check read the translations, rotations, scales and tints and compared them with the generated plants. Reimporting through Three.js recovered 34 meshes including 12 plant batches, 5,358 instances and 14 embedded images. With instances expanded, the GLB represents 1,599,079 triangles.
- Offline Chrome exercised eight presets, both outlines, the layers, all four sunlight directions, water playback, orbit, zoom and reset at 1440, 728, 390 and 320 CSS pixels. The two narrower sizes used emulated touch. No external HTTP requests or page errors occurred. The two PNGs were captured at the original 1536 × 1024 reference size with motion paused.
- In a stationary garden view, three draws updated the water at the 24 fps cap on this Mac after the cache filled. The upper scene stayed still, the water changed and two paused captures were identical. Other stationary presets issued no draws. The cache is rebuilt when the camera or light changes. The rate measured for still-camera water does not establish a sustained orbit rate.
- The principal colour and normal texture allocations with mipmaps were about 221 MiB on the desktop configuration and 71 MiB on the small touch configuration. This estimate excludes geometry, shadow maps, reflection and frame buffers, image decoding and browser overhead. The same standalone HTML is loaded at both sizes. Hardware performance on a physical phone remains unmeasured.
