# Sigiriya · Explore Lion Rock

Walk from the western water gardens to the summit of Sigiriya, Sri Lanka. This interactive Three.js reconstruction imagines the royal capital in the fifth century. Play online or offline in English and Sinhala (සිංහල).

**[Play in your browser](https://realistic-sigiriya.theekshana2.workers.dev/)** · [Download for offline play](https://github.com/theetaz/realistic-sigiriya/raw/refs/heads/main/Sigiriya.html) · [Watch the water gardens](./WaterGardens.mp4) · [Full walkthrough](./Walkthrough.mp4) · [Site guide](./PLAN.md)

![An egret rises over the lotus pond beside the causeway to Lion Rock](./renders/LivingGardens.png)

## Play

Open the [water gardens](https://realistic-sigiriya.theekshana2.workers.dev/#walk-gardens), [painted gallery](https://realistic-sigiriya.theekshana2.workers.dev/#walk-paintings) or [Lion Gate](https://realistic-sigiriya.theekshana2.workers.dev/#walk-lion) in a browser with WebGL 2 and hardware acceleration. The [main link](https://realistic-sigiriya.theekshana2.workers.dev/) resumes your last walk in that browser. Turn off **Remember my place** in Help to clear it.

For offline play, save **Sigiriya.html** to your computer and open it. That single file includes the world, textures, fonts and sounds. If the browser displays the source, use **Save link as** on the download link.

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
| Help, graphics and saved walk | H |

On a touch screen, use the left stick to walk and drag the scene to look around. Switch languages at any time. Both walkthroughs include English and Sinhala subtitles.

**Auto** adjusts the 3D resolution during sustained movement. Choose **Full detail** to keep the highest available resolution or **Performance mode** for a lighter fixed setting. On small touch screens the web game downloads smaller textures. On larger displays it adds detail after the first frame.

## Build and test

Use Node.js 24 and npm. The videos and static 3D models use [Git LFS](https://git-lfs.com/). Install Git LFS before cloning to retrieve those files.

```sh
git lfs install
git clone https://github.com/theetaz/realistic-sigiriya.git
cd realistic-sigiriya/study
npm ci
npm run build
npm test
npm run build:web
npm run test:web
```

The build writes [Sigiriya.html](./Sigiriya.html) and [Sigiriya.glb](./Sigiriya.glb) in the repository root. The static model contains the site and planting. The interactive game adds movement, wildlife, animated water and sound.

The web build writes a separate static site to `dist/`. From the repository root, run `npx wrangler@4.176.2 dev --local` to serve it. The [production workflow](./.github/workflows/deploy.yml) tests changes to the game on `main`, deploys only this directory to Cloudflare Workers Static Assets and checks the published files against the build. Its two repository secrets are `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`. The token is scoped to the Sigiriya Worker.

## Project history and credits

The root contains Phase 09. The nine numbered folders preserve earlier versions from [the clay study](./01-clay/) through [Living Water Gardens](./08-living/).

The [reconstruction notes](./PLAN.md#what-the-reconstruction-assumes) distinguish surviving features from interpretations of the lost buildings and lion. See the [material and photograph credits](./study/textures/SOURCES.md), [Noto Sans Sinhala licence](./study/fonts/OFL.txt) and [fflate licence](./study/fflate-LICENSE.txt) for the sources and terms.
