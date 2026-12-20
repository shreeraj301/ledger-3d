# Habitat performance note
## Offline review · 20 December 2026

**60 FPS remains unverified on hardware.** The test browser ran Chromium with ANGLE and SwiftShader, a CPU implementation of Vulkan. Its performance does not predict the frame rate on a particular laptop or phone.

| Check | Result |
|---|---|
| Continuous camera movement, initial software-rendered sample | About 7 FPS |
| Automatic scale adjustment, early retest | About 13 FPS |
| Final continuous orbit sample at 1280 × 800 CSS pixels | About 16 FPS |
| Built-in five-second orbit test at the same resolution | 9.7 FPS |
| Idle scene during a separate 850 ms observation | 0 new frames |
| Mehta ground floor after camera reset, lightweight setting | 65,108 triangles and 52 draw calls reported by the renderer |
| Final camera test | No page exceptions |

These two runs used different camera paths. These are short observations, not a sustained benchmark. The 16 FPS sample used Auto quality, a 3.7-second camera loop and the count of completed JavaScript render calls. It measures application frame submission, not independently verified display presentation or frame-time percentiles.

## Implementation

The model groups meshes by room, floor, finish and visibility. It reuses geometry and a shared WebGL renderer, caches shadow maps between scene changes, and stops requesting frames when the camera settles. Adaptive quality caps the pixel budget. Software graphics temporarily render fewer pixels while moving and restore resolution after motion ends. The intended trade-off is a softer moving image on software-rendered devices. An experimental second set of simplified geometry did not provide a useful gain and was removed.

## Check your device

Open the standalone file in a hardware-accelerated browser. Select the question mark on the camera toolbar, choose Auto, reopen the controls and select Run 5-second orbit test. The figure is shown on the model and stays local. The test respects the device's reduced-motion preference and is unavailable while that preference is enabled. Try the viewing modes and a large drawing as well. The speed of an empty or stationary view should not be used as the navigation frame rate.

Further production validation should cover desktop and mobile GPUs, long sessions and repeated switching between projects. At 60 FPS the frame-time budget is about 16.7 ms. Measure slow frames, memory use and input lag alongside average FPS.
