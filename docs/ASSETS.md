# Character & art assets

## What's there now
`apps/web/public/characters/<kind>.webp` — 8 clay-style character renders (640×640, transparent).
They were generated as one sheet with Gemini (Nano Banana) so the style matches, then cut out with
`scripts/cut_sheet_ai.py` (rembg, `isnet-general-use`). Source sheet: `assets-src/characters-sheet.jpg`.

**These are 2D renders, not 3D models.** The character "animations" today are motion transforms
(breathing, bounce, sway, sleep tilt) plus small prop badges (headphones, laptop, gamepad, book, zzz)
in `src/components/character/character.tsx`.

## Character contract
Any future renderer (R3F + GLB) must keep the `CharacterProps` interface:
`kind`, `state`, `size`, `accessory`, `mirrored`, `reacting`.
States (`src/lib/characters.ts`): idle, sleeping, happy, playing, working, reading, eating, music, away.
Activity → state mapping lives in `stateForActivity()`.

## Requirements for real 3D characters (next step)
Per character, one `.glb` (glTF 2.0, Draco or Meshopt compressed, ≤ 1.5 MB):
- Stylized clay/plush look matching the renders; ~8–15k triangles; one 1024² baked texture (base color + AO), no PBR metal
- Rig: humanoid-lite (root, hips, spine, head, 2 arms, 2 legs, ears/tail where relevant)
- Animation clips (looping unless noted), names exactly:
  `idle`, `sleep`, `happy`, `play`, `work`, `read`, `eat`, `music`, `wave` (one-shot), `hug` (one-shot)
- Accessory sockets: `socket_head`, `socket_neck`
- Origin at the feet, facing +Z, 1 unit ≈ character height

Props (separate small GLBs): mini computer + chair, bed, desk, headphones, book, bowl, gamepad.

Free routes to get them: generate a reference with Gemini → image-to-3D (e.g. TRELLIS on Hugging Face
Spaces, free with queue) → rig + animate in Blender (Rigify / Auto-Rig Pro) → export GLB.
Paid generators (Meshy, Tripo, Higgsfield 3D) are faster but cost credits.
