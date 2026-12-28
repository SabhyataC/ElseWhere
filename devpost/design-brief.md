---
status: approved
---

# Design brief: ELSEWHERE

## The one spatial moment
Someone has dropped an earring near a chair and is hunting for it in a 2 × 2 m floor area. A small grid of dim dots marks the area; dots fade where the Lens estimates the area has been covered. After checking, the person can pinch **Check my search** to highlight missed patches, see an estimated coverage summary, and follow an arrow to investigate. They can crouch or move around the chair, then pinch **Found it** when they find the item. In the preview, the chair and earring are virtual props.

## Why it belongs on glasses
- Uses: shares the user's view, draws in the world, and leaves the user's body free.
- Why it's better than the phone or laptop version: The grid sits on the real floor around the chair, so the user can keep their attention on the space rather than translating a map on a screen. Their hands remain free for moving around the chair, crouching, or steadying themselves. The grid stays fixed in the room as they turn or move, and the Lens does not require walking back to a separate laptop or holding a phone.

## Product or overlay
- Type: product. The virtual grid and controls are the search-assistance experience.
- What the real version would sense: a floor surface, head direction, accumulated viewing time, distance to floor cells, and occlusion by defined box colliders.
- Stand-in for the preview: A virtual chair and earring are hard-coded preview props. Pinching **Found it** is the stand-in for deciding that the object has been found. The Lens never performs object recognition or claims that the object was seen or is absent.

## Where things live
- Search grid: placed by a pinch on the floor, approximately 0.5 m in front of the user. It is a 2 × 2 m world-anchored square divided into 400 cells of 10 × 10 cm.
- Virtual chair: inside the grid, in the far half and slightly right of centre. Its seat and legs must be represented by defined box colliders for occlusion.
- Three controls: **Check my search**, **Found it**, and **Reset** form a horizontal row just outside the near edge of the grid at approximately waist height, tilted upward toward the user. They remain world-anchored and stationary.
- Estimated coverage summary: compact panel above the controls, visible only after **Check my search** is selected. It reports estimated coverage percentage, covered area in m², and remaining area in m².
- Arrow: points toward missed or under-covered grid areas after checking. It does not appear over the floor grid and does not mark the earring.
- Floor grid: must remain unobstructed; no buttons, panels, labels, or floating UI elements cover the search area.

## Hands and input
- Place: pinch the floor once to place the grid. The grid cannot be repositioned by later floor pinches. Searching begins automatically.
- Check: pinch **Check my search** to calculate and display the estimated coverage state and missed patches.
- Found: pinch **Found it** to end the search and show a success message. This is a user action, not a claim about object recognition.
- Reset: pinch **Reset**, confirm, then clear the current grid and coverage data and return to the initial placement state.
- Preview movement: use walking and crouch-height movement to inspect the floor around and under the chair.
- Targets are big and highlight when aimed at.
- Voice (if any) and the button that does the same job: none; no voice actions are included.

## When things show
- Grid and dim dots: show after the floor is pinned and remain anchored in place throughout the search.
- Dots: fade as a cell reaches the accumulated covered threshold.
- Check summary and missed-patch highlights: show after **Check my search**, and hide or update when the search state changes.
- Found success message: shows only after **Found it** and ends the current search.
- Reset confirmation: shows only after **Reset** is selected.
- If a missed or under-covered area is outside the current view: show a small arrow pointing toward it.

## Coverage behavior
- A cell is estimated covered when it is within 20 degrees of head direction, within 2.0 m, not blocked by a defined box collider, and accumulated for 0.5 s.
- Re-inspecting an already covered cell does not count it twice.
- A check reports only the current estimated coverage; it never determines whether the dropped object is present or visible.

## Done criteria
Each one can be checked in Lens Studio's Interactive Preview.
1. Pinching the floor once shows a 2 × 2 m grid with 400 cells and the virtual chair in its far half, slightly right of centre. Searching starts automatically, and later floor pinches do not move the grid.
2. Walking or moving around the chair and looking away and back leaves the grid and controls anchored to the same room positions.
3. After inspecting only part of the grid, pinching **Check my search** tints searched areas with a light colour, clearly highlights missed patches, and shows estimated coverage percentage, covered area in m², and remaining area in m².
4. Investigating a highlighted patch makes that patch shaded during a later check, increases estimated coverage, decreases remaining area, and does not double-count cells already covered.
5. Pinching **Found it** ends the search and displays a success message. Pinching **Reset** asks for confirmation, clears the grid and coverage data, and returns to initial placement.

## Out of scope
- Real object recognition or vision-based detection of the earring.
- Eye tracking.
- Voice commands.
- Walls or wall occlusion.
- Cloud services.
- Multi-user or connected experiences.
- Persistence between sessions.
- Claims that the object was seen or is absent.

## Risks and open questions
- Estimated coverage depends on head direction and time accumulation rather than confirmed line of sight or object recognition.
- Occlusion is only as complete as the preview chair's defined box colliders.
- Real hand tracking, comfort, crouching, and head-direction behavior remain feel unproven until tested on SPECS hardware.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 2 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
