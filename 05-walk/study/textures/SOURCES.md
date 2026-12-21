# Materials for the Sigiriya rock study

These are general-purpose material samples from [Poly Haven](https://polyhaven.com/). Its [asset licence](https://polyhaven.com/license) is [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The cloud panorama supplies a sky for judging the light. The textures do not document the site, the rock's mineral composition or the original masonry. The cliff profile, boulders, fissures, terrace cuts and staining were built in local site coordinates. The two supplied concept images were used for visual comparison only.

## Inputs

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
| [Kloofendal 48d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | `kloofendal_48d_sky.jpg` | Upper half of the sky panorama, for the HTML viewer |

All surface files are 1024 × 1024 JPEGs. The original filenames follow `https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{asset}/{asset}_{map}_1k.jpg`. The unqualified filenames here use the `diff` map. Other suffixes refer to `disp` for displacement or `nor_gl` for a normal map. For the [tonemapped sky](https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/kloofendal_48d_partly_cloudy_puresky.jpg), the top 8192 × 2048 pixels were resized to 4096 × 1024 and encoded at JPEG quality 90.

The [stone generator](../stone.mjs) blends samples on three axes, varying the direction and scale as it moves over the rock. The main stone samples repeat at roughly 28–31 m, the pitted layer at 16 m and the lichen at 17–18 m. These are artistic scales. The [bake](../bake.mjs) produces the common colour and normal maps for both exports. It also packs two normal channels with mineral grain for the [WebGL shader](../materials.mjs), which repeats that detail at about 23.7 m and 4.7 m. The build reads all inputs locally.

The masonry maps combine the local brick and rock samples with staggered courses, displaced joints, worn corners and normals generated from the same relief. The limestone trim and carved paws share a lighter stone map. The plaster, tile and paving are tinted to work together in the three lighting settings. The [site photographs and plan references](../../PLAN.md#what-the-reconstruction-assumes) guided the shapes. The build does not use them as textures.

[Branch textures](../canopy-map.mjs) are drawn procedurally from stems, twigs and individual leaves. The [tree generator](../trees.mjs) bends these sprays over tapered branch systems. [Grasses, pads and flowers](../lotus.mjs), [fountain spray](../spray.mjs) and [water slopes](../pond.mjs) are generated from geometry and mathematical functions. The GLB and the viewer use the same local leaf texture. The eight atlas cells hold four close sprays and four distant clusters. The viewer adds lighting, projected cloud shadows, surface weathering, atmospheric haze and animated water.

## SHA-256 of local inputs

```
57b8041bfe0d0f01430e4dbaad45e7ddddf0a9fc97317f90dbc51f7b0d9e1b5d  aerial_grass_rock.jpg
c14761998b32630dd193b0fbfd31c8c6f5a144a701b84f87f9d7c33596cc554f  aerial_ground_rock.jpg
c7de3072c2320934a3d9f5bc6c9cb58819952c0b3bd04f4e71b24cf89dbb6ad6  bark_willow.jpg
9d5a771315a85c2d890526af9826843e7967ed3330da49bef7e86c3e5a6c0b6a  bark_willow_nor_gl.jpg
227a062b38b170e02c27eaa513dae45dc8bc893a62cbd8d0c08e2c32b381fc25  clay_roof_tiles_02.jpg
1548d3ebce335a4590d9e421556c4189a7b63852c793a568c71b9e533f8b62d5  clay_roof_tiles_02_nor_gl.jpg
5a9a827561521c35be734bbf84715dc242c9ee135349ac3da9bcbd2aaae098bf  kloofendal_48d_sky.jpg
cfa40bc9d9417d1852db8753a8d5917f110c40101179f63543c382e39bc05e4a  leafy_grass.jpg
832328216adc0a7e1f70a31d5ee48c9ab7f2152d83816122736cf42ac4b2ebd6  leafy_grass_nor_gl.jpg
4dbf37f1b0465c9c8914213163923be159716f5b97fb6946437b6c5e143ef540  mossy_rock.jpg
f345db5a50cbbc122d3377079ee8cb9f85fe4191680189c9b53ac19b4ad803d8  red_bricks_02.jpg
7dcb30ec2a5441232be39f24d701c641f1ed0fc62254c6d2e4f1e173ff755ea3  red_sandstone_pavement.jpg
f62f68a625e0e14688d23254d38532a61cb1f1ee3e53fe1bb12ed04c620b0fca  red_sandstone_pavement_nor_gl.jpg
0f9f0fc0438f99cdd9e33cfadc9ba01c527f74c1085fdac425e06e6a808a7736  rock_06.jpg
9f6a95b51c201186581bac3e51c772ecb0cd78c9cace2ec905445f3ae078529d  rock_06_disp.jpg
ea48e0e47ad42c8bd312476178b1248ec66f0eb19156a26a1c222f2a40caaf2d  rock_face_03.jpg
fb053bfd46cef976da9cfee67f045367469cddd69469dcacd67d3fca4bd41545  rock_face_03_disp.jpg
c6423169583f31715cf0636954bad524e806848a5f2861fcea6794275f726ff0  rock_face_03_nor_gl.jpg
```
