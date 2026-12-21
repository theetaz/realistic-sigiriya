# Sigiriya · Explore Lion Rock

Walk from the western water gardens to the summit of Sigiriya, Sri Lanka. This interactive Three.js reconstruction imagines the royal capital in the fifth century. The game runs offline in English and Sinhala (සිංහල).

[Download the game](https://github.com/theetaz/realistic-sigiriya/raw/refs/heads/main/Sigiriya.html) · [Watch the water gardens](./WaterGardens.mp4) · [Full walkthrough](./Walkthrough.mp4) · [Site guide](./PLAN.md)

![An egret rises over the lotus pond beside the causeway to Lion Rock](./renders/LivingGardens.png)

## Play

Save **Sigiriya.html** to your computer and open it in a browser with WebGL 2 and hardware acceleration. That single file includes the world, textures, fonts and sounds. If the browser displays the source, use **Save link as** on the download link.

Walk straight ahead to follow the causeway. For a closer look at the fish, open the map and choose **20 · Shallows**. Crouch and tap the water, or aim at the water and press **F**. If motion starts paused, use the play button.

| Action | Controls |
|---|---|
| Walk or run | W A S D, hold Shift to run |
| Look around | Drag or use the arrow keys |
| Jump | Space |
| Crouch, sit or inspect | E when prompted |
| Look closer | Hold C |
| Open the map or toggle directions | M or P |
| Change the light | T |
| Help and Performance mode | H |

On a touch screen, use the left stick to walk and drag the scene to look around. Switch languages at any time. Both walkthroughs include English and Sinhala subtitles.

## Build and test

Use Node.js 24 and npm. The videos and static 3D models use [Git LFS](https://git-lfs.com/). Install Git LFS before cloning to retrieve those files.

```sh
git lfs install
git clone https://github.com/theetaz/realistic-sigiriya.git
cd realistic-sigiriya/study
npm ci
npm run build
npm test
```

The build writes [Sigiriya.html](./Sigiriya.html) and [Sigiriya.glb](./Sigiriya.glb) in the repository root. The static model contains the site and planting. The interactive game adds movement, wildlife, animated water and sound.

## Project history and credits

The root contains Phase 08, Living Water Gardens. The eight numbered folders preserve earlier versions from [the clay study](./01-clay/) through [the reservoir and lion’s mane](./07-overlook/).

The [reconstruction notes](./PLAN.md#what-the-reconstruction-assumes) distinguish surviving features from interpretations of the lost buildings and lion. See the [material and photograph credits](./study/textures/SOURCES.md) and [Noto Sans Sinhala licence](./study/fonts/OFL.txt) for the sources and terms of the included assets.
