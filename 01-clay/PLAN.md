# Sigiriya · from rock to water gardens

The goal is one freely viewable Three.js scene with two especially convincing views. The aerial view should let the eye travel from the moat through the gardens to a palace on a massive rock. From the causeway, the important things are the silhouette above the trees, the long path, the scale of the masonry and the reflection of the sky broken up by leaves and fountain rings. There are no people in the scene.

The images are art direction for a fifth-century interpretation. The dressed buildings, roof heights, exact appearance of the lion and planting all involve reconstruction. Keep them editable independently of the underlying site. No image is projected onto the mesh.

## First review

Open [the offline study](./Sigiriya.html) in a WebGL 2 browser. Start with **Gardens → Outline**. The solid line follows the visible skyline in the supplied picture, the broken line marks its stair, and the circle marks the landing. Choose **Aerial** to compare the second picture. Switch **Outline** off to orbit, then try **Gallery → Lion Gate → Summit**. Hide **Structures** to inspect the bare landform. The sun button switches the direction of the light.

The [GLB](./Sigiriya.glb) contains the same ten model meshes. The pale plinth is a display cut around the hill, not a feature of the landscape. The water surface is a coloured placeholder. The broader gardens, forest, rock materials, detailed masonry and water simulation remain future work.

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

| 3:2 framing test | Camera XYZ in metres | Vertical field of view | Gatehouse roof | Reference landing |
|---|---|---|---|---|
| Aerial from the southwest | −726, 385, 139 | 40.70° | (938, 381) | ≈ (945, 390) |
| Along the western garden axis | −600, 16.65, 0 | 35.60° | (885, 325) | ≈ (890, 300) |

These are possible camera solutions, not recovered lens settings. The aerial outline camera is deliberately different from the northeast inspection camera, which shows the stair. The southwest camera fits the rock locally but will not place the entire garden as in the picture. The low camera assumes the path is about 15 m above the plain. The next layout pass should test the path and water levels, foreground perspective and horizon together. The main visible mismatches are the northern shoulder extending farther left, the sparser roofline and the route of the upper stair.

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

**Review before detailing.** Hide the buildings. Look from the garden, northwest, north, overhead and the unseen east. Check the cap width, high point, undercut and the extent of the hill. Turn on the architecture and verify the effect on scale. Keep the same geometry in every view. A reference for the unseen sides exists in [Théo Derory’s 272-photo model](https://sketchfab.com/3d-models/sigiriya-a6abbecafbe54bdc89654688511edad2). No external scan is included. For closer archaeological accuracy, obtain a documented survey or properly licensed multi-view data and refit the estimated sections.

## 2 · Set the architecture and the cameras

1. Place the west gallery and Mirror Wall under the overhang. Follow the terrain around to the north. Include the paws, entrance and switchbacks as separate editable pieces. Leave an explicit distinction between preserved fabric and inferred volumes. See [Sri Lanka’s Central Cultural Fund](https://ccf.gov.lk/heritage-sites/sigiriya-rock-fortress/).
2. Set the main residence high in the northwest, lower garden terraces and the cut pool to the east, and a staggered central path between levels. Use simple roof volumes for scale. Test actual stair landings, foundations, drainage and wall contact before developing ornament.
3. Lay out the causeway, L-shaped pools, pavilions, fountains, octagonal pool, ramparts and moat. Break the symmetry near the boulder garden. The [Central Province garden description](https://tourism.cp.gov.lk/en/destination/matale-district/sigiriya-gardens) and [Cooray’s plan and dimensions](https://journals.open.tudelft.nl/abe/article/download/cooray/pdf/307#page=164) are useful here.
4. Save two 3:2 cameras. Start the low one at about 1.65 m above the path. Set distance and field of view together so the cap spans about 36% and the path converges beneath it. For the aerial, start obliquely above the west precinct and tune for about 24% width. Move the camera before moving any site feature. Test the path from one camera to the other.

**Review.** Compare full-size screenshots at identical resolution using an outline overlay. Record the pixel errors at the crown, shoulder and gate individually. Do not hide a misplaced landmark in an average score. The rock-only study uses closer inspection views, so these full-scene percentages are future targets.

## 3 · Finish one piece of cliff

Choose the western recess, including a section of gallery, a sunlit rib and a sheltered wall. Work at three scales. First model the structure and broken ledges. Then bake larger fractures and cavity shading from a denser sculpt into the display mesh. Finally blend fine mineral grain, roughness, runoff and lichen by slope, exposure and drainage. Use world-space triplanar sampling on steep faces and local masks to keep streaks aligned downhill. Preserve dark mineral bands separately from cast shadows. Use licensed texture sources with real-world scale and keep the lighting out of the base colour.

Start with warm directional sunlight from camera right in the garden view, cool sky fill, contact shadows and light distance haze. Test again with the sun reversed and at neutral exposure. The lip must remain legible without painted darkness. Judge in motion for sparkling or sliding textures.

## 4 · Prove trees and grass in one garden bay

Use the [University of Peradeniya study of two forest patches, especially Table 1](https://sci.pdn.ac.lk/botany/phyta/dl/vegetation%20and%20the%20regeneration.pdf) to select local silhouettes. Study *Dimocarpus longan*, *Drypetes sepiaria* and *Diospyros ovalifolia* for trees, and *Glycosmis mauritiana* and *Memecylon umbellatum* for the understory. These are modern observations at Sigiriya. A documented fifth-century planting list would be needed to claim historical species fidelity. For the proof, build a shaded woodland edge, a clipped garden edge and a wet bank as distinct plant communities.

- **Closest trees.** Author several irregular branching silhouettes from site photographs. Try [EZ-Tree](https://github.com/dgreenheck/ez-tree) for trunk and branch variations, then tune the crowns by hand. Use actual trunks, major limbs, small branches and clustered leaf cutouts with softened normals and a restrained backlit response. Keep gaps of sky in each canopy. Vary age, crown height, branch lean and leaf colour together.
- **Forest.** Place groups using repeatable seeds and masks for soil, slope, shade, water and cleared paths. Instance by species and spatial cell. Use simpler crown geometry at middle distance and compare multi-angle impostors against opaque canopy clusters at the horizon. An overhead view needs top faces. Masked leaves can cost more in overlapping pixels than the geometry they replace. Compare both from above. See [the r/threejs forest discussion](https://www.reddit.com/r/threejs/comments/1ymco79/keeping_a_full_forest_cheap_in_a_threejs_rally/) and [Three.js instancing](https://threejs.org/docs/pages/InstancedMesh.html).
- **Ground.** Paint soil, old grass, trampled patches, roots and damp seams first. Add grass clumps in nearby cells only, attach each base to the terrain and bend the tips on the GPU. Use a single world-space wind field at different scales for leaves, grass and the water. Fade fine blades into matched ground colour as they shrink. See [the Codrops grass breakdown](https://tympanus.net/codrops/2025/02/04/how-to-make-the-fluffiest-grass-with-three-js/) and [a practical instancing demo](https://al-ro.github.io/projects/grass/).

**Review.** Walk and fly past the same tree. Look for roots that slide as the camera moves, foliage shadows that disappear, sudden changes of detail, repeated crowns on the skyline and grass growing through steps.

## 5 · Make one shallow pool convincing

1. Model the coping, submerged steps, bed, wet masonry band and shallow edge. Use view-dependent Fresnel reflection with depth-based green-brown absorption and restrained refraction. Looking across the water should reveal sky and pavilion reflections. Looking down should reveal submerged stone near the edge.
2. Render a mirrored camera once for visible pools **at the same elevation**. Exclude the water itself and fine grass from the pass. Reduce its resolution first when GPU time is tight. At other elevations, schedule a separate pass only when important or use a cheaper environment reflection. See [Three.js Water](https://threejs.org/docs/pages/Water.html), [r/WebGL on water shading](https://www.reddit.com/r/webgl/comments/2xg5zc/realtime_reflecting_water_surfaces_in_webgl/) and [the street-reflection example on r/threejs](https://www.reddit.com/r/threejs/comments/1ynbqfz/).
3. Layer fine wind ripples with two different wavelengths and directions. Add expanding, fading rings exactly where each jet lands. Break uniform timing and damp waves at edges. Let those same surface slopes distort the reflection and tilt floating pads. Keep emergent leaves anchored to stems.
4. If the rings need to interact with walls and each other, test a small two-buffer height field for the nearest basin, with a solid boundary mask. Compare it with the simpler rings in a moving shot. The [Three.js GPU water demo](https://threejs.org/examples/webgl_gpgpu_water.html), [Evan Wallace’s pool](https://madebyevan.com/webgl-water/) and [a Three.js port with source](https://github.com/jeantimex/threejs-water) show the technique. Their transparent pools are a poor colour reference for a planted garden.

**Review.** Check the water at grazing and overhead angles. Fountain impact, reflected architecture, shadows and pads should agree. No horizon swelling, reflection leaks, stacked glass layers or rings crossing dry paths. From the aerial view keep reflected sky, tree masses and colour variation, and fade details too small to resolve.

## 6 · Expand and measure

Use [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) on WebGL 2. Some striking [recent environment work](https://www.reddit.com/r/threejs/comments/1yn0isr/improvements_with_mud_sliding_and_horse_riding/) uses WebGPU. The useful lesson is to compare composition, models, lighting and surface work in separate passes. Demo frame rates do not transfer between scenes or devices.

Expand from the tested bay to the precinct and distant landscape. Keep foreground rocks and trees three-dimensional. Use increasingly simple terrain, canopy and reservoir geometry under atmospheric perspective at distance. Stream spatial cells. Batch repeated masonry, cache static shadows and indirect lighting, compress textures with [KTX2](https://threejs.org/docs/pages/KTX2Loader.html), and change detail by projected size with hysteresis. Keep the sky and the shape of the crown stable across quality tiers.

Provisional targets for the **finished** scene are 60 fps at 1920 × 1080 on a chosen desktop and 30 fps at an adaptive resolution on a chosen phone. These are goals, not measurements. Record the device, browser, pixel ratio, frame-time distribution, draw calls, triangles, texture memory estimate, download size and cold start. Capture the two still views, a climb and a full camera transition. Profile with reflections, shadows and foliage independently disabled. Reduce the most expensive pass first. Verify on physical hardware before making a performance claim.

**Next review decision.** Does the west silhouette work, and should the northern stair stay geographically correct or be deliberately moved for a closer match to the generated images? Settle this before detailed carving or planting.

## Reproduce the study

The study is self-contained and does not require a web server. The editable source and pinned dependencies are in [study](./study/). With Node.js 24 and npm, run the following from the project directory to regenerate both deliverables and check the geometry.

```sh
cd study
npm ci
npm run build
npm test
```

The [landform](./study/landform.mjs), [architecture](./study/architecture.mjs), [reference measurements](./study/frames.mjs) and [viewer](./study/view.mjs) can be adjusted independently. The [build](./study/build.mjs) computes diffuse sky visibility offline, merges repeated static parts by purpose, bundles Three.js into the page and exports the same geometry to GLB. The viewer redraws on interaction. There is no texture download, remote service or continuous animation loop in this review.

The model has 212,920 triangles across ten meshes, including hidden backs and the base. Its upper section above the chosen +113 m cutoff measures 202.43 m north–south and 120.41 m east–west. The rock reaches +180 m. These are measurements of the model, not an independent survey. The [checks](./study/check.mjs) cover those dimensions, finite normals and positions, vertex colour ranges, camera framing and samples along the lower path, gallery and upper stair. They do not establish that the stairs are walkable or that all architecture is historically accurate.

For this first study, a clean install and rebuild reproduced both files byte for byte. The Khronos glTF Validator reported zero errors and zero warnings. In offline Chrome, all six views, the two image outlines, the layer controls, lighting, orbit, zoom and reset worked at viewport widths of 1440, 728, 390 and 320 pixels. The two narrow views used emulated touch. Performance on a physical phone remains unmeasured.
