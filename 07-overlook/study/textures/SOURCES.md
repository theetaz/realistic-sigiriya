# Materials for the Sigiriya rock study

The first group consists of general-purpose material samples from [Poly Haven](https://polyhaven.com/). Its [asset licence](https://polyhaven.com/license) is [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The cloud panorama supplies a sky for judging the light. The textures do not document the site, the rock's mineral composition or the original masonry. The cliff profile, boulders, fissures, terrace cuts and staining were built in local site coordinates. The two supplied concept images were used for visual comparison only.

## Poly Haven inputs

| Source | Local files | Use |
|---|---|---|
| [Rock Face 03](https://polyhaven.com/a/rock_face_03) | `rock_face_03.jpg`, `rock_face_03_disp.jpg`, `rock_face_03_nor_gl.jpg` | Larger variations in stone, fine mineral detail and wear on masonry |
| [Rock 06](https://polyhaven.com/a/rock_06) | `rock_06.jpg`, `rock_06_disp.jpg` | Secondary grain and pitting |
| [Mossy Rock](https://polyhaven.com/a/mossy_rock) | `mossy_rock.jpg` | Lichen on upward-facing rock and bare patches in the soil |
| [Leafy Grass](https://polyhaven.com/a/leafy_grass) | `leafy_grass.jpg`, `leafy_grass_nor_gl.jpg` | Fine ground cover and leaf litter in the viewer |
| [Bark Willow](https://polyhaven.com/a/bark_willow) | `bark_willow.jpg`, `bark_willow_nor_gl.jpg` | Close trunk surfaces, used as a general bark texture |
| [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock) | `aerial_grass_rock.jpg` | Ground cover colour |
| [Aerial Ground Rock](https://polyhaven.com/a/aerial_ground_rock) | `aerial_ground_rock.jpg` | Soil variation |
| [Red Bricks 02](https://polyhaven.com/a/red_bricks_02) | `red_bricks_02.jpg` | Brick grain and colour on the gallery, ramparts and gatehouses |
| [Clay Roof Tiles 02](https://polyhaven.com/a/clay_roof_tiles_02) | `clay_roof_tiles_02.jpg`, `clay_roof_tiles_02_nor_gl.jpg` | Roof colour and ridges on both the palace and the pavilions |
| [Red Sandstone Pavement](https://polyhaven.com/a/red_sandstone_pavement) | `red_sandstone_pavement.jpg`, `red_sandstone_pavement_nor_gl.jpg` | Causeway, coping and pool steps |
| [Fine Grained Wood](https://polyhaven.com/a/fine_grained_wood) | `fine_grained_wood.jpg`, `fine_grained_wood_nor_gl.jpg` | Joinery, shutters, rafters and the frames of the divans |
| [Rough Linen](https://polyhaven.com/a/rough_linen) | `rough_linen.jpg`, `rough_linen_nor_gl.jpg` | Grain and relief of upholstery, hanging fabric, borders and rugs |
| [White Plaster Rough 01](https://polyhaven.com/a/white_plaster_rough_01) | `white_plaster_rough_01.jpg`, `white_plaster_rough_01_nor_gl.jpg` | Plastered wall finish and the ground for painted ornament |
| [Kloofendal 48d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | `kloofendal_48d_sky.jpg` | Upper half of the sky panorama, for the HTML viewer |

The surface JPEGs are 1024 × 1024 except for the two 1024 × 1026 linen maps. The original filenames follow `https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{asset}/{asset}_{map}_1k.jpg`. The unqualified filenames here use the `diff` map except for `fine_grained_wood.jpg`, which uses `col`. Other suffixes refer to `disp` for displacement or `nor_gl` for a normal map. For the [tonemapped sky](https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/kloofendal_48d_partly_cloudy_puresky.jpg), the top 8192 × 2048 pixels were resized to 4096 × 1024 and encoded at JPEG quality 90.

The [stone generator](../stone.mjs) blends samples on three axes, varying the direction and scale as it moves over the rock. The main stone samples repeat at roughly 28–31 m, the pitted layer at 16 m and the lichen at 17–18 m. These are artistic scales. The [bake](../bake.mjs) produces the common colour and normal maps for both exports. It also packs two normal channels with mineral grain for the [WebGL shader](../materials.mjs), which repeats that detail at about 23.7 m and 4.7 m. The build reads all inputs locally.

The masonry maps combine the local brick and rock samples with staggered courses, displaced joints, worn corners and normals generated from the same relief. The limestone trim and carved paws share a lighter stone map. The plaster, tile and paving are tinted to work together in the three lighting settings. The [site photographs and plan references](../../PLAN.md#what-the-reconstruction-assumes) guided the shapes. The build does not use them as textures.

The [paint generator](../paint.mjs) draws the medallions, curling plant, rosettes, frieze and hem ornaments, then blends in the surface grain. The patterns, colours and [room layouts](../interiors.mjs) are original interpretations. The [carving generator](../relief-carving.mjs) builds the doors, reliefs and mouldings in three dimensions.

[Branch textures](../canopy-map.mjs) are drawn procedurally from stems, twigs and individual leaves. The [tree generator](../trees.mjs) bends these sprays over tapered branch systems. [Fine branches and palms](../branches.mjs), [ferns and flowering plants](../ground-plants.mjs), [grass](../meadow.mjs), [lotus pads and flowers](../lotus.mjs), [fountain spray](../spray.mjs) and [water slopes](../pond.mjs) are generated from geometry and mathematical functions. The GLB and the viewer use the same local leaf texture. The eight atlas cells hold four close sprays and four distant clusters. The viewer adds lighting, projected cloud shadows, surface weathering, atmospheric haze and animated water.

## Western gallery

These six photographs are supplied in [gallery](./gallery/). Their individual terms follow. The [layout](../pictures.mjs), [atlas builder](../fresco-map.mjs) and [conforming surfaces](../frescoes.mjs) put five groups of figures on two irregular areas of the western rock. The build reorients and resamples the photographs, selects each motif, balances the colour and blends the edges into weathered plaster. The cloud band, extent of paint loss, relative scale and spacing are artistic choices. The source files stay separate from the atlas. The same credits apply to the photographs as they appear in the model, walk, film and stills.

| Local input | Source and credit | Terms on source page |
|---|---|---|
| [tray.jpg](./gallery/tray.jpg) | [Sigiriya Frescos](https://commons.wikimedia.org/wiki/File:Sigiriya_Frescos.jpg) by Rudolph.A.furtado | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [lotus.jpg](./gallery/lotus.jpg) | [SigiriyaFrescos5](https://commons.wikimedia.org/wiki/File:SigiriyaFrescos5.JPG) by janakagoon, via Wikimedia Commons | PD-Art |
| [flowers.jpg](./gallery/flowers.jpg) | [SigiriyaFrescos3](https://commons.wikimedia.org/wiki/File:SigiriyaFrescos3.JPG) by janakagoon, via Wikimedia Commons | PD-Art |
| [blossoms.jpg](./gallery/blossoms.jpg) | [Apsara paintings, Sigiriya](https://commons.wikimedia.org/wiki/File:Apsara_paintings,_Sigiriya_%287567491584%29.jpg) by [shankar s.](https://www.flickr.com/photos/shankaronline/7567491584/) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| [attendant.jpg](./gallery/attendant.jpg) | [SigiriyaFrescos7](https://commons.wikimedia.org/wiki/File:SigiriyaFrescos7.JPG) by janakagoon, via Wikimedia Commons | PD-Art |
| [wall.jpg](./gallery/wall.jpg) | [Prehistoric (and modern) graffiti](https://www.flickr.com/photos/shankaronline/7567485206/) by shankar s. · [Commons record](https://commons.wikimedia.org/wiki/File:Prehistoric_%28and_modern%29_graffiti_%287567485206%29.jpg) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |

The Commons pages explain the limits of their PD-Art designations in different jurisdictions. The photograph of inscriptions appears as a separate, zoomable record in the seventh gallery view. Both old incisions and recent damage are visible. Its published title is retained for attribution. There is no identification of Budal’s inscription in that photograph.

The last gallery view presents a [Sinhala transcription published at the University of Sri Jayewardenepura](https://fhss.sjp.ac.lk/publication-committee/2024/11/04/සිහගිරිය-හා-පරණවිතානයන්/) with line breaks for reading. Compare the [National Trust of Sri Lanka’s reading on page 25](https://thenationaltrust.lk/wp-content/uploads/2022/12/nds-nt-sigiriya_compressed.pdf#page=25). The short explanations in English and Sinhala are paraphrases.

## Sinhala typography

[Noto Sans Sinhala](https://github.com/google/fonts/tree/main/ofl/notosanssinhala), copyright 2022 The Noto Project Authors, is distributed with the [SIL Open Font License 1.1](../fonts/OFL.txt). The [local WOFF2](../fonts/NotoSansSinhala.woff2) was built from the [variable font](https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssinhala/NotoSansSinhala%5Bwdth,wght%5D.ttf) with FontTools. Width is pinned to 100 and weights span 400–700. The shaping tables are retained. The HTML embeds both font and licence.

## SHA-256 of local inputs

```
57b8041bfe0d0f01430e4dbaad45e7ddddf0a9fc97317f90dbc51f7b0d9e1b5d  aerial_grass_rock.jpg
c14761998b32630dd193b0fbfd31c8c6f5a144a701b84f87f9d7c33596cc554f  aerial_ground_rock.jpg
9d5a771315a85c2d890526af9826843e7967ed3330da49bef7e86c3e5a6c0b6a  bark_willow_nor_gl.jpg
c7de3072c2320934a3d9f5bc6c9cb58819952c0b3bd04f4e71b24cf89dbb6ad6  bark_willow.jpg
1548d3ebce335a4590d9e421556c4189a7b63852c793a568c71b9e533f8b62d5  clay_roof_tiles_02_nor_gl.jpg
227a062b38b170e02c27eaa513dae45dc8bc893a62cbd8d0c08e2c32b381fc25  clay_roof_tiles_02.jpg
ba95eadc009818e161d0f753191f1bacc3fc861e593be0bc6d82b437f9ec8044  fine_grained_wood_nor_gl.jpg
d171f45ef01bc6e239b00dfaa4961bcd27f7d8e93e3962da3bd3d0ce703d802c  fine_grained_wood.jpg
5a9a827561521c35be734bbf84715dc242c9ee135349ac3da9bcbd2aaae098bf  kloofendal_48d_sky.jpg
832328216adc0a7e1f70a31d5ee48c9ab7f2152d83816122736cf42ac4b2ebd6  leafy_grass_nor_gl.jpg
cfa40bc9d9417d1852db8753a8d5917f110c40101179f63543c382e39bc05e4a  leafy_grass.jpg
4dbf37f1b0465c9c8914213163923be159716f5b97fb6946437b6c5e143ef540  mossy_rock.jpg
f345db5a50cbbc122d3377079ee8cb9f85fe4191680189c9b53ac19b4ad803d8  red_bricks_02.jpg
f62f68a625e0e14688d23254d38532a61cb1f1ee3e53fe1bb12ed04c620b0fca  red_sandstone_pavement_nor_gl.jpg
7dcb30ec2a5441232be39f24d701c641f1ed0fc62254c6d2e4f1e173ff755ea3  red_sandstone_pavement.jpg
9f6a95b51c201186581bac3e51c772ecb0cd78c9cace2ec905445f3ae078529d  rock_06_disp.jpg
0f9f0fc0438f99cdd9e33cfadc9ba01c527f74c1085fdac425e06e6a808a7736  rock_06.jpg
fb053bfd46cef976da9cfee67f045367469cddd69469dcacd67d3fca4bd41545  rock_face_03_disp.jpg
c6423169583f31715cf0636954bad524e806848a5f2861fcea6794275f726ff0  rock_face_03_nor_gl.jpg
ea48e0e47ad42c8bd312476178b1248ec66f0eb19156a26a1c222f2a40caaf2d  rock_face_03.jpg
e2402166d1a489f7414814e69e1836ab672aa24e30bec2d41fea356f81687e53  rough_linen_nor_gl.jpg
04897d7611d7390ddf5b2c6f7273f448dfc48341fdbd1f4f207fa30b331d7f57  rough_linen.jpg
f9d15f0adb27a3cbcffe11bea7a14d486d036b0251e01ec24c3ca0ae05aef54b  white_plaster_rough_01_nor_gl.jpg
8d3b209ec5bbcee3db7a883c6c2eee982b7c18a268e6f43766ee540c7c28ebcb  white_plaster_rough_01.jpg
655deaaa8d64502850ea543ea67bb714ce62018f168e84b71dc65c874262f252  gallery/attendant.jpg
25e47e96458bbb24dc181b479ced7c64416663f5c4f36754cf8a286fec409de8  gallery/blossoms.jpg
9f29f986f95602375543c8dfc8b65851e30db000bf69de763be65b5b7024ec8a  gallery/flowers.jpg
1a0beaece19fc80739358740868c03a199596b9d257be822c2c4704a321c2996  gallery/lotus.jpg
3a9698cd9d4a15b4f5f84bd102ce9fe886601e7c08dbd839d17db0ee7cb16196  gallery/tray.jpg
ebcd2be7d15bb0a142b917e6bc1f720aeb6539734edbffd624b89fe6b35390f1  gallery/wall.jpg
2d76016d8150d0bea1df572b78af69d5d512eb76360c4f3d29e9f8acddf83fa4  ../fonts/NotoSansSinhala.woff2
2d6f7c43bce61f4b1919379f901bc613484f5285f520b6d29bb7c1f31b17e841  ../fonts/OFL.txt
```
