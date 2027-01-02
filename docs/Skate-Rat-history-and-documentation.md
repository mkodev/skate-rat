# Skate Rat: full history and game documentation

This document covers every version of the Skate Rat prototype up to **v62** (January 2, 2027): what was asked for, why, what changed, and how the finished game works. Numbers in the reference half were read from the v54 source code; v55 and v57 to v62 changed only the picture, and v56 added saved characters.

| | |
|---|---|
| Play | https://mkodev.github.io/skate-rat/ |
| Source code | https://github.com/mkodev/skate-rat (versions v37 to v62) |
| Design document | https://claude.ai/artifact/DwhVcEdJbGGp74RmgsszV7 |
| Story and mechanic ideas, not built | https://claude.ai/artifact/QuYANn7RZJ95uPtuDhEbFx |
| Made with | One web page, three.js 0.170.0, about 5,200 lines of source |
| Headed for | Unreal Engine, played on a controller |

All dates and times are New York time. "Claude's choice" marks a detail that the request left open and that was never explicitly confirmed, so it is the first place to look when something should feel different.

## Contents

**Part 1: History**
1. [The idea and the first decisions](#1-the-idea-and-the-first-decisions)
2. [Version history](#2-version-history)
3. [Decisions that were later replaced](#3-decisions-that-were-later-replaced)

**Part 2: The game**

4. [How the game works in one minute](#4-how-the-game-works-in-one-minute)
5. [Controls](#5-controls)
6. [Movement and physics](#6-movement-and-physics)
7. [Tricks](#7-tricks)
8. [Scoring and combos](#8-scoring-and-combos)
9. [Time gems and time powers](#9-time-gems-and-time-powers)
10. [Falls, bumps and obstacles](#10-falls-bumps-and-obstacles)
11. [Modes and levels](#11-modes-and-levels)
12. [Recordings and clips](#12-recordings-and-clips)
13. [Customization and unlocks](#13-customization-and-unlocks)

**Part 3: Look, sound and technology**

14. [Graphics](#14-graphics)
15. [Camera](#15-camera)
16. [Animation](#16-animation)
17. [On-screen display and pop-up words](#17-on-screen-display-and-pop-up-words)
18. [Sound and vibration](#18-sound-and-vibration)
19. [Technical structure](#19-technical-structure)
20. [Testing, known issues and open questions](#20-testing-known-issues-and-open-questions)
21. [Notes for the move to Unreal Engine](#21-notes-for-the-move-to-unreal-engine)

---

# Part 1: History

## 1. The idea and the first decisions

**December 29, 2026.** The project started with a request to research every mechanic in *Blinx: The Time Sweeper* (Xbox) and the *Tony Hawk's Pro Skater* games, and blend them into a game about skateboarding rats that collect gems and bend time. The mechanics had to be settled before anything was built.

The blend that came out of the research:

- **From Tony Hawk:** combos made of linked tricks, a multiplier, two-minute runs, manuals and reverts that keep a combo alive, level goals.
- **From Blinx:** collecting matching symbols to earn a time power, then using that power on the level.
- **The joint between them:** gems sit along trick lines, and *landing the combo* is what turns them into a power.
- **Left out on purpose:** Blinx was criticized for random crystals, mixes that were wiped, and clumsy aiming. Gems here have fixed places and there is nothing to aim.

These were agreed before the first line of code:

| Decision | Why |
|---|---|
| Landing a combo with three matching gems gives that gem's time power | It ties scoring and time powers into one loop |
| Each level has ten goals, any six open the next (three are score targets) | Score matters without being the only goal. The prototype levels have six goals or fewer, and no goal opens another level yet |
| Two-minute runs that gems can extend, plus Free Skate with no clock | Short runs suit score chasing. Free Skate still has the clock today, see [section 20](#20-testing-known-issues-and-open-questions) |
| No limit on rewinding a fall | Falling should not end the fun |
| A rewind also gives the run clock back | Decided against the first draft, where the clock kept running |
| Enemies are robot cats, beaten by doing tricks on them | No separate combat system |
| Build a small browser prototype first: one rat, one storm drain, Pause and Slow | To find out whether landing a combo to earn a power is fun before spending time on art |
| It must play well on a controller, because it will move to Unreal Engine | Every control was designed for a controller first, with keyboard keys alongside |

## 2. Version history

### At a glance

| Version | Date | Headline |
|---|---|---|
| v1 | Dec 29 | First playable storm drain |
| v2 | Dec 29 | Controller, auto-grind, gems as playback symbols |
| v3 | Dec 29 | Variable jump, skate anywhere, push, Fast Forward, Rewind |
| v4 | Dec 29 | Nine grinds |
| v5 | Dec 29 | Speed meter, ragdoll, comic words |
| v6 | Dec 30 | Half pipe tricks, board flip, nose manual, 3D gems |
| v7 | Dec 30 | Landing mid-flip is clean |
| v8 | Dec 30 | 360 Air |
| v9 | Dec 30 | Faster, heavier, longer powers |
| v10 | Dec 30 | Fingerflip |
| v11 | Dec 30 | Light posts, wires, special cheese |
| v12, v13 | Dec 30 | Tutorial |
| v14 | Dec 30 | Smashing, rat traps, speed effects |
| v15 | Dec 30 | Start screen and customization |
| v16, v17 | Dec 30 | Fingerflip fix, button remapping |
| v18 to v20 | Dec 30 | Ground Revert |
| v21 | Dec 30 | Straight rails |
| v22 | Dec 30 | Obstacle switches, more cosmetics |
| v23 to v25 | Dec 30 | Grind Hop |
| v26 | Dec 30 | Story mode in New Rat City |
| v27 | Dec 30 | Close behind camera |
| v28 | Dec 30 | Wizard rat |
| v29, v30 | Dec 30 | Loop rails, street wires, tow trucks |
| v31, v32 | Dec 30 | Pigeons, Varial Fingerflip |
| v33, v34 | Dec 30 | Real kick push, Easy and Hard |
| v35, v36 | Dec 30 | Power picker, upside-down stalls |
| v37 | Dec 30 | Boss mode, combo bursts |
| v38 | Dec 30 | Manual only on RT |
| v39 | Dec 30 | Rollerblading rat |
| v40 | Dec 30 | Two players |
| v41, v42 | Dec 30 | Fast Forward boost, recordings |
| v43, v44 | Dec 30 | Free camera, idle moves, bumps |
| v45 to v47 | Dec 30 | Air Pop Shove-it, half pipe camera |
| v48 | Dec 30 | Rat phrases, cleaner effects |
| v49 | Dec 30 | Move list |
| v50 | Dec 31 | Smaller gems |
| v51 | Dec 31 | Three Cleveland locations |
| v52 | Dec 31 | Crouch speed, higher airs |
| v53 | Dec 31 | Leaving the half pipe, air camera, time sounds |
| v54 | Dec 31 | Directional lip tricks, wall rides |
| v55 | Jan 1 | Smaller rats, more finished objects |
| v56 | Jan 1 | Create, name and save characters |
| v57 | Jan 1 | A more defined rat and board |
| v58 | Jan 1 | New animation for five moves, and a face that moves |
| v59 | Jan 1 | New animation for every other trick, on the board and on rollerblades |
| v60 | Jan 1 | New effects for sparks, dust, landings, speed, time powers and combos, and Graphics options |
| v61 | Jan 1 | New look for the storm drain |
| v62 | Jan 2 | New look for New Rat City |

### Finding the feel (v1 to v10)

**v1, Dec 29, 9:42 PM: first prototype**
- **Why:** to test whether landing a combo to earn a time power is fun.
- **What:** a looping storm drain, one rat, flips, grabs, grinds and manuals, robot cats to bop, a fan you can only pass while time is slowed or paused, a water jet you can grind when it is frozen, Pause and Slow, six goals, and a rewind after a fall. Keyboard only.

**v2, Dec 29, 9:54 PM: controller, auto-grind, symbol gems**
- **Asked for:** gems shaped like rewind, fast forward, pause, slow and record; an automatic grind when the rat is airborne near a rail; an 8BitDo controller that works in the browser.
- **Why:** the symbols say what each gem does, and the game is meant for a controller.
- **Claude's choice:** ramp edges still need a button, because otherwise every jump off a ramp would become a grind.

**v3, Dec 29, 10:19 PM: freedom of movement**
- **Asked for:** hold jump longer to go higher, so you can skip gems on a rail; skate and trick in any direction; a push to speed up; a Fast Forward gem for longer jumps; rewind at any moment, up to 7 seconds, losing the points earned in that time.
- **Why:** choosing which gems to take only works if you control your jump height, and the first version only ran forward.
- **Claude's choice:** Fast Forward burns the run clock twice as fast, as the price for its speed.

**v4, Dec 29, 10:46 PM: nine grinds**
- **Asked for:** the trick button steps through different grinds while on a rail.
- **Claude's choices:** a grind that is new to the combo raises the multiplier and repeats only add points; every switch rocks the balance, so mashing is a gamble.
- **Fixed:** the combo score and trick names were hidden behind the time power panel.

**v5, Dec 29, 11:14 PM: speed meter, ragdoll, comic words**
- **Asked for:** a speed meter, safe landings while holding grab, ragdoll falls, and comic words like "BAM!", "RATASTIC" and "RAT-DICULOUS" with points counting up underneath.
- **Why:** to see what a push or Fast Forward does, to remove falls that felt unfair, and to give landings a payoff.

Shortly after, two new rail moves were suggested on request: a Tail Hang under the rail and a leap to a nearby rail. The Tail Hang was not built. The leap came back in v23. A zip for friends that runs without internet was also made and has been updated with every version since.

**v6, Dec 30, 12:03 AM: half pipe tricks and board flip**
- **Asked for:** "Fast Forward" as the name; the grab button turns the board upside down on a rail; landing sideways skids to a stop instead of a fall; pressing manual again gives a nose manual; 3D gems with thick black lines and a white outline; real half pipe tricks at the edge, from a linked trick guide.
- **What:** all nine tricks of that guide, including Drop In from the upper deck. Upside-down grinds pay more.

**v7, 12:11 AM: clean mid-flip landings**
- **Asked for:** landing in the middle of a flip should count. From here on no landing makes the rat fall.

**v8, 12:21 AM: 360 Air**
- **Asked for:** the grab button above the half pipe spins the rat around its upright axis.
- **Claude's choices:** the spin is timed to finish before the landing, low jumps get a little extra lift, and pressing again on a high jump gives a 720.

**v9, 12:26 AM: faster and heavier**
- **Asked for:** pushes up to 50 mph, a higher default speed, more weight, longer time powers.
- **What:** cruising went from 27 to 30 mph, gravity up about 16% with jump heights kept, Slow 5 to 7 s, Pause 4 to 6 s, Fast Forward 5 to 7 s.

**v10, 12:44 AM: Fingerflip**
- **Asked for:** the grab button on flat ground does a fingerflip, following a linked freestyle guide.
- **Claude's choice:** repeating it in one combo adds points but no extra multiplier.

### Teaching, menus and looks (v11 to v17)

**v11, 12:55 AM: light posts, wires, special cheese**
- **Asked for:** light posts and electric wires you can grind straight up into, and a special cheese that removes the balance meter, gives every time power and makes falling impossible for a while.
- **What:** three post-and-wire lines with a cheese in the middle of each. It lasts 10 seconds and returns after 40.
- **Claude's reading:** "all time abilities" means any of them can be used freely, not that all run at once.

**v12, 1:06 AM: tutorial**
- **Asked for:** a tutorial in the pause menu that walks through every trick, getting over the ramp, and the powers.
- **What:** 23 playable lessons with the right buttons for your device, automatic retries, and the paused run kept as it was. Menus became usable with the stick or D-pad.

**v13, 1:09 AM: wording**
- **Asked for:** "add directional input to your trick" instead of "do a different one", because that is how you actually get another trick.

**v14, 1:29 AM: smashing and speed effects**
- **Asked for:** with the cheese, break through obstacles such as fans and rat traps; pushes up to 60 mph; speed effects on the camera.
- **What:** there were no rat traps yet, so seven were added. Speed lines, a wider view, a lower camera, a slight shake and a lean into turns.

**v15, 1:51 AM: start screen and customization**
- **Asked for:** a start screen with Tutorial, Free Skate and a character editor with name, shirts, hats, glasses, fur and boards.

**v16, 1:57 AM: fingerflip bug**
- **Reported:** the fingerflip had stopped working.
- **Found:** no control had changed, but the auto-grind could grab the rat near a rail and cancel the trick on about 1 in 10 flat spots. That was fixed. A saved button change may also have played a part, which led to the next version.

**v17, 2:06 AM: remapping buttons one by one**
- **Asked for:** reset controls from the pause menu, change each button on its own, never two actions on one button, and a fixed pause button.
- **What:** taking a button that is in use swaps the two actions. Start, Back, the D-pad, P, N, Esc, Enter and the arrow keys are fixed so that the menus can always be used.

### Reverts and rails (v18 to v25)

**v18, 2:16 AM: Ground Revert.** The Y button on the ground became a 180 degree slide worth 120 points that links into other tricks.

**v19, 2:23 AM: facing forward, 70 mph.** The rat had been left riding backwards and kicked from the front of the board, which looked unnatural. Now the board slides round first and the rat then steps round to face forward. Pushes reach 70 mph.

**v20, 2:32 AM: manual swap and revert smash.** A revert in a manual turns it into the other kind in one seamless motion. Reverts also smash cats and the fan, as requested. Rat traps still snap during a revert.

**v21, 2:38 AM: straight rails.** Two rails ran across the storm drain and broke the flow. All rails now point down the level, and the second water jet arcs forward.

**v22, 2:46 AM: obstacle switches and cosmetics.** Cats, traps and fans can be turned off one by one. Pink showing through the back of the ears was fixed. An Extras tab and many new looks were added.

**v23, 2:53 AM: Grind Hop.** Y on a rail jumps to the next nearest place to grind.

**v24, 3:02 AM: reach circle.** The jump now only works inside a radius around the rat, first about 15 feet, and a marker shows where you will land. This kept the jump believable.

**v25, 3:13 AM: bigger and faster.** The radius grew 25% to about 19 feet and the jump became twice as fast, about 0.2 seconds.

### The city (v26 to v32)

**v26, 3:46 AM: Story mode**
- **Asked for:** an open-world first level resembling New York that teaches the basics; cop cats; areas you own by setting a high score, like the old Tony Hawk games; reputation and territory; a rival in big yellow-orange boots; pizza slices that unlock cosmetics.
- **What:** New Rat City with five turfs held by Big Wheat, 60-second score battles, six cop cats, eight slices and six ranks. The turf idea follows Tony Hawk's Graffiti mode.

**v27, 3:59 AM: camera choice.** A low camera right behind the rat, like the game *Skate*, next to the normal third person view.

**v28, 4:12 AM: wizard rat.** Gouda the Timewise teaches the time gems on a practice street and gives an hourglass.

**v29, 4:38 AM: loop rails, wires, tow trucks.** Customize from the pause menu with the run kept. Six rails that go all the way round a place with a bonus per lap, wires across the streets, and five tow trucks whose beds work as ramps.

**v30, 4:47 AM: a believable street.** Lamp posts moved to the sidewalks, and the wires became ten long lines that follow the street and cross it once. Posts with a red base are the ones that take you up.

**v31, 4:54 AM: pigeons.** 24 flocks in the city and 5 in the drain. They react to Pause, Slow and Rewind and never affect the rat.

**v32, 5:11 AM: spark, perched pigeons, Varial Fingerflip.** The jump marker became an orange and red comic spark. Pigeons also sit on wires and rails. Revert and fingerflip together give a shove-it mixed with a kickflip, which research identified as a varial.

### Body, balance and power picker (v33 to v38)

**v33, 5:27 AM: realistic push.** The old push kicked the board instead of the ground. The foot now plants, drives back, trails and returns, with bending knees and swinging arms.

**v34, 5:32 AM: kick side, Easy and Hard.** The push moved to the rat's right side. Easy removes all balancing, Hard is the normal game.

**v35, 5:44 AM: ten stored powers and the picker.** Holding LB stops time and shows the powers around the rat, solid when available and see-through when not.
- **Claude's choices:** the ten is a total for all three powers, and there is no limit on how long time can be held.

**v36, 5:58 AM: quick powers, upside-down stalls, faster birds.** LB with another button fires the power at once without the overlay. Fingerflip plus revert on the way up the half pipe gives five upside-down stalls. Birds leave faster, and in slow motion while Slow runs.

**v37, 6:36 AM: combo bursts, Boss mode, 42 cosmetics**
- **Asked for:** effects when a combo reaches a multiple of 5; a downhill escape from the cat police and a giant cat robot, seen from the front; more to wear.
- **Claude's reading:** "multiple of 5" is the multiplier, so x5, x10, x15 and up, growing each time.
- This is the oldest version whose source code was kept.

**v38, 6:50 AM: no accidental manuals**
- **Reported:** flicking the stick up and down started manuals by mistake.
- **What:** only RT starts a manual. The revert on landing and the upper deck moved to LT. Upside-down stalls only start on the way up. Story mode can be started over without losing unlocked looks. Several fur markings can be combined.

### Two rats, recordings (v39 to v42)

**v39, 7:31 AM: rollerblading rat.** A second character with its own equivalent for every trick, based on aggressive inline skating.

**v40, 7:55 AM: two players.** Split screen, either free or as a two-minute battle.

**v41, 8:21 AM: quick changes.** A smaller time power strip, since the picker already shows the details; options on the left and the rat on the right when customizing; best combo of the session on screen; Pop Shove-it and Heel Click; Fast Forward always shoves the rat forward, even from a standstill.

**v42, 9:25 AM: recordings and clip editor.** LB and jump together record a run with the rewound parts cut out, so only the final take remains. Camera, tracking and angle are chosen afterwards, and clips can be saved as video.

### Camera and polish (v43 to v50)

**v43, 9:20 PM: free camera, blinking, idle moves.** Zoom, turn and tilt, because third person could not zoom at all. Both rats blink, breathe, look around, wave, scratch, stretch and bounce.

**v44, 9:34 PM: the camera stays put, walls only bump.** The camera kept swinging back behind the rat. It now holds a chosen angle until a crash or a minute passes. Running into a wall plays a bump animation and leaves the rat standing.

**v45, 9:47 PM: Pop Shove-it in the air.**

**v46, 9:57 PM: half pipe landing camera.** On the way down the camera goes above and behind the rat, so you can time the landing.

**v47, 10:02 PM: a little earlier.** That move now starts about 20% into the jump instead of 35%, at the same turning speed.

**v48, 10:26 PM: rat phrases, cleaner effects.** A brainstorm of rat puns was approved and added, each at its own moment. Effects moved to the sides so they never cover the combo. Longest combo is shown at the bottom left. The Pop Shove-it moved to jump plus flip together.

**v49, 10:36 PM: move list.** Every trick with buttons and points in the pause menu. Building it revealed that the Cheese Roll could never be done, which was fixed.

Between v49 and v50, story and mechanic ideas were written up but not built. The code went to GitHub for version control, made public on request, and the game became playable on GitHub Pages.

**v50, Dec 31, 2:15 PM: smaller gems.** About a third smaller so they no longer touch and the ground is easier to see. The pickup distance is unchanged.

### Cleveland and the half pipe (v51 to v54)

**v51, 4:11 PM: Cleveland locations**
- **Asked for:** a Locations option with Public Square by Key Tower, Ohio City by the West Side Market, and Wade Oval at University Circle.
- **What:** three free-skate maps based on open map data, each with six goals and five hidden finds.
- **Claude's choices:** about a third smaller than reality so that lines connect, and no clock.

**v52, 6:01 PM: speed from crouching, higher airs**
- **Asked for:** holding the crouch gains speed, and a small height boost on the half pipe.
- **What:** 30 to 37 mph in 0.8 seconds and 48 after 2. A plain roll off the edge at 30 mph rises about 6.6 feet instead of 5. Because both changes add up, a crouched run-up now reaches about 33 feet instead of 19.

**v53, 6:15 PM: leaving the half pipe, air camera, time sounds**
- **Asked for:** push forward to get off the half pipe; the chosen camera angle resets after 30 seconds instead of a minute; the camera always goes above and behind in the air; sounds for rewind, fast forward and slow motion.
- **Claude's choice:** it takes a *new* push forward just after leaving the edge. If holding forward counted, every normal air would end on the deck.

**v54, 6:35 PM: directional lip tricks and wall rides**
- **Asked for:** lip tricks on Y with a direction; wall riding with an ollie off the wall for even more height.
- **What:** eight directions for eight lip tricks. Wall rides work on nearly every wall and tall building, and a full jump off a wall reaches about 26 feet against 12 from the ground. A "RIDE THE WALL" wall was added to the drain.

### The finish, saved characters and new animation (v55 to v60)

**v55, 2:20 AM on January 1: smaller rats, more finished objects**
- **Asked for:** a slightly smaller rat, and more detail and shape on the objects for a slightly finished, polished feel, while staying low poly.
- **What:** both rats are 14% smaller. Edges are cut at an angle so they catch the light, and things get a little darker where they meet the ground. Ramps are made of boards with a steel plate to roll in on; rails have joints, end caps and bolted feet; ledges have steel edges; cars have wheel arches, windows with pillars, bumpers and mirrors; trees have faceted leaves and branches; buildings have window sills, cornices, awnings and things on the roof. The storm drain got lit windows behind the walls, pillars, grates, bridge beams and a real fan. Robot cats got a snout, whiskers, a collar and bolted plates.
- **Claude's choices:** the 14%, and that the menus show the rat at the same size on screen as before. Only the picture changed: speed, jumps, reach and what the rat bumps into are exactly as in v54 (checked with an identical 30-second run in both versions).

**v56, 8:45 PM on January 1: create, name and save characters**
- **Asked for:** the ability to create, name and save customized characters.
- **What:** until now there were two rats, and a new look always replaced an old one. Now there is a list of saved characters, each with its own name, look, and skateboard or rollerblades. New characters can be made from scratch or copied from another one, renamed, and deleted. The start screen and the pause menu step through them, and in Two players each player picks one. Undo brings back how a character looked when the screen was opened.
- **Claude's choices:** up to 30 characters; the two original rats stay and can't be deleted; every change is saved at once, so nothing is lost by leaving the screen; deleting asks first; a character without a name is called "Rat 3" and so on. Starting the story over now takes the earned items off every character, not only the one on show.

**v57, 9:30 PM on January 1: a more defined rat and board**
- **Asked for:** keep the polygon look, but more defined, with better animation and better effects. This became a written plan in five steps, each shown before the next one starts: (A) rat and board, (B) ollie, kickflip, one grab, one grind and one landing, (C) the other moves, then the rollerblades, (D) effects, (E) the storm drain, then the other levels, the cats and the bosses. v57 is step A.
- **What:** the rat has a wedge-shaped snout, brows, cheek fur, a jaw, six whiskers, cupped ears with a rim, hands with a thumb and grouped fingers, elbows, hips, knees, and a tail in nine pieces. The hoodie has a hood, strings, cuffs, a hem and a pocket; shirts have sleeves with hems. Sneakers have soles, toe caps and laces, and the shafts of boots lean with the leg. The feet are held on the deck in every move, where they used to sink through it. The board has a curved nose and tail, visible wood layers, trucks that steer and wheels that spin with the speed. Rats have a thin light edge that lifts them off the background.
- **Claude's choices:** which details were added, and that the rat stands a little taller, because its bent knees now show. Every hat and every other item was checked on the new shape.
- **Unchanged:** controls, speeds, jumps, timing, score and collisions. The same blind 30-second run ends at the same spot with the same score as in v56. A fully dressed rat has about 10,600 triangles in 96 pieces, against about 17,800 in 160 before.

**v58, 10:00 PM on January 1: new animation for five moves**
- **Asked for:** step B of the plan above: the ollie, the kickflip, one grab, one grind and one landing, shown with before and after pictures and approved before the other moves follow.
- **What:** in the ollie the nose comes up while the tail is still on the ground, the front foot drags up to the nose, the knees tuck, and the legs reach for the landing. Holding jump winds the body up with the back foot on the tail. In the kickflip the front foot flicks off the side, the board turns under both feet, and they come back onto it once it is flat. In a grab the board comes up to the hand, and the hand closes on the edge. In a 50-50 the rat sits low over both trucks with its arms out, and they swing harder the closer it is to falling. A harder landing bends the knees deeper. The eyes look at the next gem, rail or landing spot, brows and jaw move, and ears and tail trail behind.
- **Claude's choices:** that the face moves, what the eyes look at, and that all five grabs share one pose until the next step.
- **Unchanged:** controls, speeds, jumps, trick timing, score and collisions. An identical run ends with the same score at the same place as in v57. Everything is worked out from the state of the game, so the moves start in the same frame as the button and run backwards in a rewind. Older recordings still play.

**v59, 10:35 PM on January 1: new animation for all the other tricks**
- **Asked for:** step C of the plan above: the remaining skateboard tricks, then the rollerblades, in the style of the five moves of v58, shown with before and after pictures and approved.
- **Skateboard:** every flip has its own kick, and the feet come back onto the board when it is flat. Each of the five grabs has its own hand and its own shape. In the grinds and slides the wheels, trucks or deck really touch the rail, the rat sits lower, and the arms work for the balance. Manuals, the reverts, the skid, wall rides, airs and the tricks on the edge of the half pipe got the same treatment.
- **Rollerblades:** jumps stretch off the toes, tuck and reach for the ground. Grabs hold the skate they are named for. The eighteen grinds sit lower and wider, with the arms spread across the rail so they can be told apart from behind.
- **Both:** landing backwards, and a revert on the ramp, turn the rat round in a short hop instead of in a single frame. Knees go out to the side when the belly is in the way.
- **Claude's choices:** in a slide the rat looks along the rail; Melon is drawn tweaked like a method. The five upside-down stalls and the flips on rollerblades changed only a little.
- **Unchanged:** controls, speeds, jumps, trick timing, score and collisions. An identical run ends with the same score at the same place as in v58.

**v60, 11:05 PM on January 1: new effects**
- **Asked for:** step D of the plan above: solid faceted pieces that shrink away instead of flat squares, effects that grow with speed and impact, a look of its own for each time power, combo steps at 5, 10 and 20, and options to turn off camera shake and flashes. Shown with before and after pictures and approved.
- **Skating:** sparks fly to both sides of the rail, wheels and pushes raise dust, and a landing throws a ring of dust that grows with the height of the fall. Broken things and robot cats throw plates, cogs and bolts. Speed effects start at 35 mph and are strongest at 70.
- **Time powers:** Rewind leaves ghost copies and tape lines. Slow draws long trails behind the board and the hands. Pause takes the color out of the world in a wave, but not out of the rat. Fast Forward draws orange streaks behind the board.
- **Combos:** one, two and three rings at 5, 10 and 20 tricks, with a bigger combo display at each step. The old bursts covered the rat; the new ones stay around it.
- **Options:** a "Graphics" button in both menus with Camera shake, Flashes, and High or Low quality.
- **Claude's choices:** gems, cheese, pizza and frozen water keep their color in Pause; stars only from 10 tricks on; shake and flashes start off when the computer asks for reduced motion; Low has half the pieces, no small building details, a softer picture and smaller shadows.
- **Unchanged:** controls, speeds, jumps, score and collisions. An identical run ends with the same score at the same place as in v59. Draw calls and triangles stay within 2 percent of v59.

**v61, 11:31 PM on January 1: new look for the storm drain**
- **Asked for:** step E of the plan above, storm drain first: big plain shapes, a few medium ones, small ones only beside the skating lines; a warm sun with cool shadows; the rat, rails and gems with the strongest contrast. Shown with before and after pictures and approved.
- **Ground:** the floor is cut into concrete slabs with cracks, patches and skid marks, and has painted bands, circles and arrows near the ramps and rails. Pool tiles run along the edge of the half pipe.
- **Walls:** eight sections on each side: paintings (SKATE RAT, NO CATS, LAND IT, BEND TIME, cheese), plain concrete with big pipes, brick with arches, and painted stripes.
- **Overhead:** an arched road bridge with a sign, a steel bridge with a waiting train, and girders that now hold up the hanging pipe. They turn to glass when they would hide a landing.
- **Around it:** trees, hanging plants, lamps, new buildings, a pale skyline and clouds. The stream and the water jets have angular highlights.
- **Claude's choices:** everything you can grind is red (rails, ledge edges, the hanging pipe, light posts, the edge of the half pipe); the fan is dark and yellow because it is a danger; the paintings are paler than before.
- **Unchanged:** layout, controls, speeds, jumps, score and collisions. An identical run ends with the same score at the same place as in v60. 12 percent fewer draw calls and 6 percent more triangles than v60.

**v62, 12:08 AM on January 2: new look for New Rat City**
- **Asked for:** step E of the plan above, the second place: the same finish as the storm drain. Shown with before and after pictures and a clip, and approved.
- **Streets:** asphalt and paving cut into large plain shapes, a painted skate lane, street names and signs on the road, and painted circles on the crossings. The lines of a turf are slanted dashes in the color of its owner.
- **Buildings:** brownstones with stoops, stone, brick and glass fronts, 14 kinds of shops with windows of their own, fire escapes, water towers, wall paintings and new billboards. The bridge has stone piers with pointed arches.
- **Parks and river:** lawns with flower beds, a stone fountain, rat heads on the arch, and waves and large words on the river wall. Behind them stand a pale skyline, sailing boats, clouds and cool shadows.
- **Claude's choices:** everything you can grind is red (round rails, ledges, and the first and last light post of every row; yellow and green before); the steps of Crumbs Square are pink so nobody takes them for rails.
- **Unchanged:** layout, controls, speeds, jumps, score and collisions. An identical run of 100 seconds ends with the same score at the same places as in v61. 9 percent fewer triangles than v61 in High and 5 percent more in Low; opening the city takes about 0.4 seconds longer.

## 3. Decisions that were later replaced

| First | Now | Reason |
|---|---|---|
| Cheese as a limited supply for undoing falls | Rewind is free and unlimited. Cheese returned as the "nothing can stop you" item | Falls should not be limited |
| The clock keeps running during a rewind | A rewind gives the time back | Requested |
| Rewind only after a fall, about 3 s | Rewind any time, up to 7 s, losing the points | More freedom, with a price |
| Landing sideways, mid-flip or holding a grab is a fall | No landing is a fall | Falls felt unfair |
| Manual by flicking the stick, and on LT | Manual only on RT | Accidental manuals |
| Edge tricks on the grab button, stepped through | On Y, picked by direction | Direct choice, and the grab button is free for the 360 Air |
| Pop Shove-it on manual plus revert | On jump plus flip | Easier to press |
| Y jumps to the nearest rail at any distance | Only within about 19 feet, twice as fast | Believable, quick jumps |
| The camera always returns behind the rat | It holds your angle for 30 seconds, except in half pipe airs | Free viewing, clear landings |
| Hitting a wall causes a ragdoll | The rat bumps and stays standing | Keeps the flow |
| Large pop-up words in the middle | Smaller signs at the sides | The combo stays readable |
| Rails running across the drain | All rails run down the level | Keeps you moving forward |
| A large time power panel | A small strip, details on LB | Less clutter |

---

# Part 2: The game

## 4. How the game works in one minute

1. **Skate.** Point the stick where you want to go. Hold jump to crouch, gain speed and jump higher.
2. **Link tricks.** Flips, grabs, spins, grinds, lip tricks, wall rides and manuals build one combo of points times multiplier.
3. **Grab gems on the way.** Each gem is the symbol of a time power.
4. **Land it.** The points bank, and three matching gems become a stored power.
5. **Bend time.** Slow makes balance easier, Pause freezes water into rails and stops the clock, Fast Forward shoves you to high speed.
6. **Take it back.** Rewind up to 7 seconds whenever you like, for free, and lose only the points from that time.

## 5. Controls

Buttons are named by Xbox layout. Everything except the fixed buttons can be remapped.

| Action | Controller | Keyboard |
|---|---|---|
| Steer, spin, balance, pick a trick | Left stick or D-pad | W A S D or arrow keys |
| Crouch and ollie (hold for speed and height) | A | Space |
| Push on the ground, flip in the air, switch grind | X | J |
| Fingerflip on the ground, grab in the air, 360 above the half pipe, turn the board over on a rail, drop in from the deck | B | L |
| Ground Revert, lip trick, wall ride, grind an edge, jump to a nearby rail, talk in the story | Y | I |
| Manual, again for Nose Manual | RT | K |
| Revert as you land on a ramp, or onto the upper deck | LT | Shift |
| Rewind (hold) | RB | R |
| Time power picker (hold alone) | LB | T |
| Slow, Pause, Fast Forward at once | LB + X, LB + Y, LB + B | Q, E, F |
| Start or stop a recording | LB + A | T + Space |
| Pop Shove-it | A + X together | Space + J |
| Varial Fingerflip on the ground, upside-down stall on the way up the half pipe | B + Y together | L + I |
| Pause | Start (fixed) | P or Esc (fixed) |
| Skip a lesson, or join your partner in two players | Back (fixed) | N (fixed) |
| Zoom and turn the camera | Right stick | Mouse wheel, or `-` and `=`; drag to turn |
| Tilt the camera | Hold the right stick in and push up or down | Drag up or down |
| Reset the camera | Click the right stick | `0` |

**Timing behind the buttons**

- Jump and flip count as together within 0.1 s. Fingerflip and revert count as together within 0.2 s.
- LB counts as pressed alone after 0.11 s, and only then does the picker open.
- The stick has a dead zone of 18%.
- Remapping changes one action at a time. Choosing a button that is taken swaps the two.
- In menus, A or Enter selects, B goes back, and the stick, D-pad or arrow keys move.

On an 8BitDo controller, use X mode on Windows.

## 6. Movement and physics

The game simulates 120 fixed steps per second. Distances are in meters, speeds shown in mph.

| Property | Value |
|---|---|
| Cruising speed | 30 mph (13.5 m/s) |
| Top speed from pushes | 70 mph (31.3 m/s) |
| One push | +12 mph, at most one every 0.38 s |
| Crouching on the ground | 30 to about 37 mph in 0.8 s, 48 mph after 2 s, up to 70 |
| Fast Forward | At least 47 mph, speeds multiplied by 1.5, so up to about 105 mph |
| Ollie height | About 2 ft for a tap, 12 ft after holding for 0.8 s |
| Gravity in the air / on ramps | 25.5 / 10.8 m/s² |
| Gravity while Slow runs | Half |
| Half pipe boost | Leaves the edge 1.6 m/s faster than it rolled up |
| Airs off the half pipe | About 6.6 ft from a 30 mph roll, 33 ft from a crouched run-up |
| Auto-grind | Dropping close to a rail locks on, except ramp edges, which need Y |
| Grind Hop reach | 5.75 m (about 19 ft), taking at most 0.23 s |
| Wall ride reach | Within 1.6 m of a wall that rises 1.2 m above the rat, at 16 mph or more |

**Crouching** does not speed you up from a standstill, on rails, on ramps or in water. It works at half strength in a manual.

**Leaving the half pipe:** push forward again just after leaving the edge to step onto the upper deck, or hold LT on the way up. Without either, you drop back in.

**Water** slows the wheels. During Pause it is ice and can be skated or ground.

**Landing sideways** scrapes to a halt in just over a second, and the combo's points are kept.

## 7. Tricks

Both rats use the same buttons and earn the same points. The direction is held as the button is pressed.

### Flip tricks: X in the air

| Direction held | Skateboard | Rollerblades | Points |
|---|---|---|---|
| none | Kickflip | Shifty | 100 |
| up | Impossible | Front Flip | 180 |
| down | Tail Shove-it | Backflip | 140 |
| left | Heelflip | Flatspin | 110 |
| right | Whisker Flip | Misty Flip | 160 |

### Grabs: hold B in the air

| Direction held | Skateboard | Rollerblades | Points |
|---|---|---|---|
| none | Cheese Grab | Safety Grab | 150 |
| up | Nose Grab | Rocket Air | 160 |
| down | Tail Grab | Japan Air | 160 |
| left | Melon | Mute Grab | 170 |
| right | Indy | Liu Kang | 170 |

Holding a grab adds 420 points per second.

### Ground and air tricks

| Skateboard | Rollerblades | How | Points |
|---|---|---|---|
| Pop Shove-it | Heel Click | A + X on flat ground or in the air | 200 |
| Ground Revert | Cess Slide (Manual Spin in a manual) | Y on the ground | 120 |
| Fingerflip | Cartwheel | B on flat ground | 150 |
| Varial Fingerflip | Barani | B + Y on flat ground | 300 |
| Manual | Heel Manual | RT | 100, then 160 per second |
| Nose Manual | Toe Manual | RT again, or Y in a manual | 150, then 160 per second |
| 180, 360, 540 Ollie and up | 180, 360, 540 Spin and up | Hold left or right in the air | 60 per half turn. In a combo it adds 0.5 to the multiplier per half turn instead |
| Cheese Roll | Cheese Roll | Rush line at least 90% full, hold B in the air and press X | 1,500 |

### Grinds: land near a rail, then X to switch

| Skateboard | Turned over | Rollerblades | Turned over | Points | Turned over |
|---|---|---|---|---|---|
| 50-50 | Dark 50-50 | Frontside Grind | Backside Grind | 100 | 200 |
| 5-0 | Dark 5-0 | Soul Grind | Topside Soul | 130 | 230 |
| Nosegrind | Dark Nosegrind | Makio | Fishbrain | 140 | 240 |
| Smith | Dark Smith | Mizou | Sweatstance | 160 | 260 |
| Feeble | Dark Feeble | Acid Soul | Topside Acid | 160 | 260 |
| Boardslide | Darkslide | Royale | Backside Royale | 150 | 250 |
| Noseslide | Dark Noseslide | Unity | Savannah | 170 | 270 |
| Tailslide | Dark Tailslide | Torque Soul | Soyale | 170 | 270 |
| Crooked | Dark Crooked | Backslide | Fastslide | 190 | 290 |

- X steps through them in this order. B turns the board over, or changes the stance on rollerblades.
- Staying on adds 220 points per second, or 320 turned over.
- A grind new to the combo adds 1 to the multiplier. Repeats only add points.
- Y jumps to another rail, ledge, wire or ramp edge within reach, marked by the spark: **Grind Hop**, 150 points.

| Special grind | How | Points |
|---|---|---|
| Light Post | Ride into the foot of a post | 400 |
| Live Wire | Carry on along the wire | 500 |
| Frozen Water Grind | Grind a water jet during Pause | 1,000 |
| High Pipe Transfer | Stay on the first jet to the high pipe | 600 |
| Full Lap | Go all the way round a loop rail | 300 plus 5 for every meter of rail |

### Lip tricks: Y at the edge of the half pipe

| Direction held | Skateboard | Rollerblades | Points |
|---|---|---|---|
| none or up | Rock to Fakie | Frontside Stall | 200 |
| down | Tail Stall | Soul Stall | 250 |
| right | Axle Stall | Acid Stall | 250 |
| up and left | Rock and Roll | Makio Stall | 300 |
| left | Nose Stall | Mizou Stall | 300 |
| up and right | Disaster | Royale Stall | 400 |
| down and left | Frontside Smith | Unity Stall | 400 |
| down and right | Blunt | Fishbrain Stall | 500 |

Hold Y to stay up, which adds 260 points per second. Let go to drop back in, press Y again with another direction to change the trick, or jump to leave the edge. Riding mostly along the edge, Y grinds it instead.

### Upside-down stalls: B + Y on the way up

| Direction held | Skateboard | Rollerblades | Points |
|---|---|---|---|
| none | Headplant | Invert | 500 |
| up | Handplant | Spider | 450 |
| down | Sad Plant | Sad Plant | 500 |
| left | Eggplant | Eggplant | 550 |
| right | Andrecht | Hand Spin | 600 |

### Above the half pipe and back in

| Trick | How | Points |
|---|---|---|
| 360 Air | B in the air. Left or right picks the spin | 500 |
| 720 Air and up | B again on a high air | 200 more for each extra turn |
| Revert | LT or Y as you land, keeps the combo alive | 100 |
| Deck Transfer | Push forward again, or LT, to the upper deck | 200 |
| Drop In | B near the edge on the upper deck | 150 |

### Walls: Y beside a wall in the air

| Skateboard | Rollerblades | How | Points |
|---|---|---|---|
| Wallride | Wall Roll | Ollie near a wall and press Y | 250, then 260 per second |
| Wallie Jump | Wall Kick | Jump off it, hold for more | 300 |

A ride lasts about 1.7 seconds, up to 2.4. Each wall counts once per air, but another wall can catch you. Not available in Boss mode.

### Tricks on things

| Trick | How | Points |
|---|---|---|
| Cat Bop / Cat Smash | Land on a cat / hit it with a revert | 400 / 500 |
| Cop Bop / Cop Smash | The same with a cop cat | 500 / 600 |
| Fan Slip | Ride through the fan while time is slowed or paused | 800 |
| Fan Smash | Cheese, or a revert | 1,500 |
| Trap Smash | Cheese or Fast Forward | 400 |
| Pocket Watch | Find it on the high pipe | 2,000 |

## 8. Scoring and combos

**Combo score = points × multiplier.** Each new trick adds 1 to the multiplier.

- **Keeping it going:** a manual or a revert right after a landing. There are about 0.3 s after a normal landing and 0.4 s after a half pipe landing. Without either, the combo banks by itself.
- **Repeats** of the same trick pay 100%, 90%, 75%, 50%, then 25%.
- **Limits:** some ground tricks raise the multiplier only once per combo, so mashing cannot run up a score.
- **Time powers** used in a combo add 1 to the multiplier.
- **Combo bursts** fire each time the multiplier reaches a multiple of 5, and grow.
- **Rush line:** the thin red line fills with banked points (9,000 points fill it) and slowly drains. Almost full, it allows the Cheese Roll, which empties it to half.

**Balance.** Grinds, manuals, lip tricks and upside-down stalls tip the rat to one side, more the longer the combo and the higher the multiplier. Steer against it. Slow halves the speed of the tipping. On Easy, or with the cheese, there is no balancing at all.

**Shown for the session:** best combo by points, and longest combo by number of tricks.

## 9. Time gems and time powers

Gems are solid playback symbols. The gem tray holds the last four gems of the current combo.

| On landing | You get |
|---|---|
| Three of one kind | 1 use of that power |
| Four of one kind | 2 uses |
| Four gems with no three alike | 1,000 points |

Up to **10 uses** can be stored, counted across all powers. Gems come back after 14 seconds. In the storm drain, each use you bank also adds 5 seconds to the run.

| Power | Color | Lasts | What it does |
|---|---|---|---|
| **Slow** | Yellow | 7 s | The level runs at 28% speed, the rat floats at half gravity, and balance tips at half speed. The fan can be passed |
| **Pause** | Blue | 6 s | The level and the run clock stop. Water turns to ice |
| **Fast Forward** | Orange | 7 s | A shove forward from any state, never below 47 mph on the ground. It knocks out cats and smashes traps. The clock runs twice as fast |
| **Rewind** | Purple | Up to 7 s back | Free, any time, needs no gems. Plays back at 2.4 times speed. Undoes the points and returns the clock |
| **Record** | Red | | Symbol only. The gem was planned as a ghost copy and has no gameplay yet |

- **Picker:** holding LB alone freezes everything, including the clock and running powers. Several powers can be used in one hold.
- **After a fall,** a tap on Rewind returns to a steady moment about 3 seconds earlier. Getting up without rewinding scatters the gems and loses the combo and the rush line.

**Special cheese:** 10 seconds without balancing or falling, free use of all three powers, and the ability to smash the fan, traps and cats. It returns after 40 seconds.

## 10. Falls, bumps and obstacles

| What | Effect | How to beat it |
|---|---|---|
| Lost balance | Fall | Steer against the tilt, use Slow, or play on Easy |
| Robot cat | Fall | Land on it, grind into it, revert into it, Fast Forward, cheese |
| Cop cat (city) | Chases at 26 mph when it sees you within about 55 ft. Getting caught costs the combo and 25 reputation | Outrun it, land on it, revert into it |
| Rat trap | Snaps shut, fall | Jump it. Fast Forward and cheese smash it |
| Fan | Blades cause a fall | Slow, Pause, revert, cheese |
| Manhole (Boss) | Fall | Jump it |
| Wall, box, tree, parked car | Bump: the rat stays standing, no control for about half a second, points kept | |

Cats return after 10 seconds, cops after 14, traps and the fan after 25. Cats and cops, traps, and the fan can each be switched off. Goals that need them are then hidden, and lessons keep them.

**Pigeons** are decoration. Flocks take off from the nearest bird outwards, earlier the faster you come, freeze in Pause, slow down in Slow and fly back down in a rewind.

## 11. Modes and levels

### Free Skate: the storm drain

A concrete drain that loops every 280 meters, 22 meters wide with a half pipe and an upper deck on each side. Runs last two minutes and can be extended to four. A combo that is still going when time runs out may be finished.

It has ramps and boxes, straight rails and ledges, a high pipe, two water jets, three light-post wires, five robot cats, seven rat traps, a fan, a wall to ride and five pigeon flocks.

Goals: score 15,000; score 60,000; grind the frozen water; slip through the slowed fan; bop three robot cats in one run; find the pocket watch.

### Tutorial

32 playable lessons, in order or picked from a list. A missed lesson restarts by itself.

- **Basics** (10): Skate around, Push for speed, Ollie, Flip tricks, Grab tricks, Spins, Fingerflip, Ground revert, Varial Fingerflip, Pop Shove-it
- **Combos** (3): Manuals, Combos, Rewind
- **Rails** (5): Grind a rail, More on a rail, Jump between grinds, Light posts and wires, Ride a wall
- **Half pipe** (5): Ramp airs, Over the ramp, Lip tricks, Inverted stalls, Grind the edge
- **Time powers** (5): Gems, Slow, Pause, Fast Forward, Special cheese
- **Obstacles** (4): Robot cats, Rat traps, Revert smash, Smash through

### Story: New Rat City

An open map in the style of New York, 400 meters long and 168 wide, with brownstones, a brick plaza under a bridge, a park with an arch and fountain, a river wall and a square full of billboards.

**The rival:** Big Wheat, a rat in a puffer jacket and very big yellow-orange boots, owns every turf. Talk to him, learn two to four moves, then beat his score within 60 seconds. Only points made inside the painted lines count.

| Turf | Score to beat | What he teaches |
|---|---|---|
| Stoop Street | 1,000 | Push, ollie, flip, rewind |
| The Brick Banks | 3,000 | Grab, manual, a three-trick combo |
| Washington Squeak Park | 5,000 | Grind, switch, jump across |
| The River Wall | 6,000 | Air, 360, revert |
| Crumbs Square | 12,000 | Live wire, bank three gems, use a power |

**The mentor:** Gouda the Timewise, an old wizard rat by the harbor, teaches Slow, Pause and Fast Forward with three rows of gems.

**Reputation:** landed combos give their points divided by 25, a new turf 300, the wizard's lesson 200, a warm-up 50, losing the cops 40. Being caught costs 25, and rewinding takes back what the points had given.

| Rank | Reputation |
|---|---|
| New kid | 0 |
| Stoop rat | 400 |
| Street rat | 1,200 |
| Block boss | 2,600 |
| City legend | 5,000 |
| King Rat | 9,000 |

Also in the city: 8 pizza slices, 6 loop rails, 10 street wires, 5 tow-truck ramps, 17 parked cars, 6 cop cats, 6 robot cats, 8 traps, 24 pigeon flocks and 2 special cheeses. "Start story over" clears progress but keeps unlocked looks.

### Boss: Big Mittens

A downhill chase, seen from the front. Big Mittens, a giant robot cat, and four cop cats follow you down about 2.6 kilometers of street to a low bridge.

- **Five lanes** with cones, cars, barricades, fences, manholes, crates, traps, ramps and rails, laid out anew from a random seed. Paint on the road warns you: yellow means jump, red means go round, blue is a ramp, green is a rail.
- **Attacks:** a laser down a lane, a shockwave to jump, and a giant ball of yarn, every 4.4 seconds at first and every 2.7 near the end.
- **Chase speed:** 41 to 49 mph, with sprints at 20, 40, 60, 80 and 93% of the way.
- **Power-ups:** each time sign is a power at once, no set of three needed, plus 100 points.
- **Tricks help:** a landed combo of 200 points or more gives a speed boost of up to 5 seconds, and each multiple of 5 stuns the robot for 0.8 seconds.
- **Winning** pays 5,000 points and unlocks the Police cap.

| On the hill | Points |
|---|---|
| Car Crunch | 800 |
| Car Hop, bouncing off a car roof | 250 |
| Yarn Smash | 400 |
| Barricade Smash | 300 |
| Crate Smash | 150 |
| Cone Punt | 50 |

### Locations: Cleveland, Ohio

Three real places with no clock, about a third smaller than life. Each has six goals, one of them a 25,000-point combo and one of them five hidden finds.

| | Public Square | Ohio City | Wade Oval |
|---|---|---|---|
| Real place | Downtown, by Key Tower | By the West Side Market | University Circle, by the art museum |
| Rails and edges to grind | 87 | 112 | 109 |
| Landmarks | Key Tower, Terminal Tower, the monument, Old Stone Church, the Mall | Market hall and clock tower, Red Line, Hope Memorial Bridge, Market Square Park | Lagoon, art museum, The Thinker, Steggie the stegosaurus, Severance, botanical garden |
| Hidden finds | 5 lost keys | 5 pierogi | 5 masterpieces |
| Goal | Lap both butterfly wings | Skate through the market hall | Lap the lagoon rail |
| Goal | Wire up the Terminal Tower | Ride up round the clock tower | Cross the frozen lagoon |
| Goal | Lap the top of Key Tower | Grind a Red Line train | Get on the museum roof |
| Goal | Fly over Lakeside Avenue | Lap Market Square Park | Grind Steggie, tail to nose |

Rolling up to a landmark shows its name and a short fact. Finishing all goals of a place shows "CHEESELAND ROCKS!".

Map data © OpenStreetMap contributors and Overture Maps Foundation, under the Open Database License. This credit has to stay in the game.

### Two players

Split screen, one rat each, with two controllers or one controller and the keyboard. Skate freely, or battle for two minutes with up to 15 seconds extra to land a last combo. It works in the storm drain, the city and the three locations.

Each player picks a character with the arrows on the card once there are more than two; the same one can't be picked twice.

- Pause and Slow change the level for both players. Rewind only takes back your own rat.
- Back or N drops you beside your partner at the cost of your combo.
- If the computer cannot keep up with drawing everything twice, sharpness goes down first and shadows last.

### Difficulty and comfort

- **Easy or Hard:** Easy removes all balancing. Hard is the default. Everything else is the same.
- **Obstacle switches,** remappable buttons and adjustable camera.
- **Reduced motion:** the speed and shake effects respect the system setting.

## 12. Recordings and clips

**Recording.** LB + A starts and stops, up to 5 minutes at 30 pictures a second. Rewound parts are cut. It stores movements, not video, so the camera can be chosen later.

**Clip editor,** from the start screen or the pause menu:

| Setting | Choices |
|---|---|
| Tracking | Follow, Fixed angle, Orbit, Tripod, Free |
| Angle | Behind, Side, Front, Low, High, Top |
| Speed | Full, half, quarter |
| Several cameras | With a cut or a 1.2 s glide between them |
| Other | Trim start and end, trick names on or off |

**Save video** makes a 1280 × 720 file with sound, MP4 where the browser can and WebM otherwise. Recordings and clips stay in the browser they were made in.

## 13. Customization and unlocks

The game comes with two rats, and the player can add more characters, up to 30 in all. Each has its own saved name, look and ride. "Characters" on the start screen or in the pause menu opens the list, without ending the run.

- **New character** starts a plain rat in random colors. **Copy this one** starts from the one on show. Both go straight to the name.
- **Delete** asks first. The two original rats can't be deleted.
- **Surprise me** picks a random look, **Undo** goes back to how the character was when the screen was opened, **Reset** goes back to the plain outfit and keeps the name.
- Every change is saved at once, in the browser the game is played in. The web page, the zip and other computers each have their own list. If the browser refuses to store anything, the screen says so.
- Stored under `skaterat.rat` and `skaterat.rat2` (the two original rats, as before v56) and `skaterat.chars` (the others). Saved looks are checked when they load, so unknown items fall back to the plain outfit.

The default skateboarder is gray with a yellow hoodie and a red backwards cap. The default rollerblader is cinnamon with a teal T-shirt, a pink helmet and shades.

| Tab | Setting | Choices |
|---|---|---|
| Characters | Name | Up to 12 characters, typed or picked on screen. Can be printed on the shirt or board |
| Fur | Color | Gray, White, Black, Brown, Cinnamon, Cream, Blue gray, Pink, Purple, Teal, Green, Gold, Red, Orange, Mint, Lavender |
| Fur | Markings: pick as many as you like | None, Light snout, Eye patch, Rosy cheeks, Stripe, Freckles, Buck teeth, Whisker tuft |
| Fur | Ears, nose, paws and tail | Pink, Peach, Rose, Brown, Charcoal, Blue, Purple, Green, Gold, Cream |
| Shirt | Style | Hoodie, T-shirt, Jersey, Tank top, Overalls, Varsity jacket, Puffer vest, No shirt |
| Shirt | Color | The 20 shared colors |
| Shirt | Print | No print, Stripes, Plaid, Cheese, Bolt, Rat skull, Star, Heart, Paw, Rewind, Dots, Camo, Pizza, Flowers, Flames, Checkers, Name |
| Shirt | Print and trim color | The 20 shared colors |
| Pants | Style | Long pants, Shorts, Track pants, Ripped jeans, Kilt |
| Pants | Pants | The 20 shared colors |
| Pants | Shoe style | Sneakers, High tops, Rain boots, Bunny slippers, Wheat boots |
| Pants | Shoes | The 20 shared colors |
| Hat | Style | Backwards cap, Cap, Beanie, Bucket hat, Helmet, Propeller cap, Top hat, Crown, Cheese wedge, Cowboy hat, Wizard hat, Viking helmet, Pirate hat, Party hat, Chef hat, Headphones, Mohawk, Halo, Pizza hat, Liberty crown, Sombrero, Space helmet, Frog hat, Traffic cone, Beret, Santa hat, Flower crown, Ninja headband, Cat ears, Police cap, No hat |
| Hat | Color | The 20 shared colors |
| Glasses | Style | No glasses, Shades, Round, 3D glasses, Goggles, Star shades, Heart shades, Pixel shades, Visor, Monocle, Pirate patch, Aviators, Ski goggles, Swirl specs |
| Glasses | Frame color | The 20 shared colors |
| Extras | On your back | Nothing, Cape, Backpack, Wings, Rocket pack, Pizza box, Guitar, Turtle shell, Boombox, Shark fin |
| Extras | Back color | The 20 shared colors |
| Extras | Around your neck | Nothing, Bandana, Scarf, Chain, Bow tie, Medal, Gold rope, Hourglass, Flower lei, Bell collar, Cheese pendant |
| Extras | Neck color | The 20 shared colors |
| Extras | Paws | Bare paws, Gloves, Fingerless gloves, Boxing gloves, Wristbands |
| Extras | Glove color | The 20 shared colors |
| Extras | Tail | Plain, Gold rings, Bow, Stripes, Fluffy |
| Extras | Tail color | The 20 shared colors |
| Board | What your rat rides | Skateboard, Rollerblades |
| Board | Boots | The 20 shared colors |
| Board | Liner and straps | The 20 shared colors |
| Board | Frames | Steel, or the 20 shared colors |
| Board | Graphic | Plain, Cheese, Flames, Checkers, Bolt, Rat skull, Sunburst, Stars, Hearts, Paws, Time gems, Waves, Dots, Camo, Rainbow, Galaxy, Taxi, Subway, Pizza, Racing stripes, Cat eyes, Skyline, Flowers, Name |
| Board | Graphic color | The 20 shared colors |
| Board | Deck | The 20 shared colors |
| Wheels | Wheels | The 20 shared colors |
| Wheels | Trucks | Steel, or the 20 shared colors |
| Wheels | Grip tape | The 20 shared colors |

Trucks and grip tape apply to the skateboard. Boots, liners and frames apply to the rollerblades.

The 20 shared colors: Cheese, Orange, Red, Pink, Purple, Denim, Blue, Sky, Teal, Green, Lime, White, Gray, Black, Gold, Coral, Mint, Lavender, Navy, Brown.

**Looks that have to be earned**

| Unlock | How |
|---|---|
| Pizza print, Taxi board, Pizza hat, Pizza box, Subway board, Gold rope, Pizza board, Liberty crown | The 1st to 8th pizza slice, in this order |
| Hourglass | Finish the wizard's lesson |
| Wheat boots | Own all five turfs |
| Police cap | Win Boss mode |

---

# Part 3: Look, sound and technology

## 14. Graphics

**Style:** a bright comic book. Flat shading in three steps, thick black outlines, white borders, warm late-afternoon light, and a small palette.

| Color | Hex | Used for |
|---|---|---|
| Ink | `#23202b` | Outlines, text |
| Paper | `#fff6e4` | Panels, borders |
| Red | `#ee4b2b` | Accents, rush line |
| Blue | `#1f8fff` | Pause, accents |
| Yellow | `#ffc21a` | Slow, highlights |
| Teal | `#0f8a8a` | Sky, accents |

**Gems:** Slow `#ffc21a`, Pause `#2f9bff`, Rewind `#a05be0`, Record `#ff4b3e`, Fast Forward `#ff8a1f`.

**How the picture is made**

- **Toon shading:** three brightness steps on every surface.
- **Finish (v55):** angled edges on every box above a small size, slightly lighter than the sides in the built-up maps; soft darkening near the ground; boards, trims, bolts and joints from `polish.js`. Still parts are poured together by material, so the drain needs fewer draw calls than in v54 (413 instead of 609 at the start) although it has more triangles.
- **Light:** one warm sun with soft shadows (2048 × 2048) plus a sky light. The sky fades from teal to cream, and peach fog `#f7c79a` hides the distance between 60 and 165 meters. The storm drain has a light of its own (`DRAINSKY` in `game.js`): a bluer sky, cooler shadows and a slightly stronger sun. New Rat City has one too (`CITYSKY`), where the haze starts at 48 and ends at 215 meters; parts of the city that the haze hides completely are not drawn.
- **No image files for the world:** concrete, brick, murals, signs, shirts and board graphics are painted in code as the game starts.
- **Rats (v57):** built from rings of points joined into flat faces (`rat-model.js`), so every face is a deliberate plane. Worn items are merged by material when the rat is made. A soft light edge is added to the rats only.
- **Shapes:** rats, cats, buildings, trains and pigeons are built in code from simple forms. No imported 3D models.
- **Gems:** thick 3D symbols with black edges and a white outer shell. They face the camera and sway a little.
- **Speed:** each level's fixed parts are merged into a few large pieces, pigeons are drawn together, and a place is only built the first time it opens.
- **Sharpness** is capped at 1.75 times normal to protect the frame rate.

**Effects:** dust from pushes and reverts, sparks on wires, splashes, debris from smashed things, speed lines, a colored glow at the screen edge for a running power, the spark that marks a Grind Hop, and growing combo bursts.

**Level art:** wall paintings in the drain, cut out of flat polygons with letters built from strokes ("SKATE RAT", "NO CATS", "LAND IT", "BEND TIME"); billboards, shop windows, wall paintings, words on the road and the river wall, taxis, steam and a statue in the harbor in the city; fruit stands and a tiled vault in the market hall; rat versions of famous paintings at Wade Oval.

## 15. Camera

| View | Field of view | Distance | Height |
|---|---|---|---|
| Third person (default) | 68° | 7.6 m | 3.5 m |
| Close behind | 72° | 4.5 m | 1.75 m |
| Boss, from the front | 58° | | |

- **Zoom** from 0.4 to 2.4 times the normal distance. Zoom and tilt are remembered for each view, and each player has their own.
- **Follow:** untouched, the camera stays behind the rat. An angle set by hand holds for 30 seconds or until a crash.
- **Half pipe:** in every air the camera goes above and behind the rat and turns the way it will ride in. Turning the camera during that air overrides it.
- **Speed:** the view widens by up to 20°, drops lower, shakes slightly and leans into turns. A push adds a small punch. Slow narrows the view by 8°.
- **Walls:** the camera steps 1.5 m out during a wall ride, is kept out of buildings, and bridges in the way of a landing turn see-through.
- **Talking:** it steps to the side so both rats are visible.

## 16. Animation

Everything is calculated live. There are no recorded animation clips.

- **Legs (v57):** in every move the last step finds the knees from the hips and the feet. While the board is under the rat, the soles are held on the deck through every tilt and turn.
- **Moves from the state of the game (v58, `rat-moves.js`):** each pose is calculated from how long the rat has been in the air, how fast it goes up or down, how long ago the wheels touched and how hard. No pose is a clip that plays by itself. Blends take about a tenth of a second. Hips stay within reach of the board, so soles do not leave it unless the trick says so.
- **Grabs, grinds and edge tricks (v59):** tables in `rat-moves.js` and `blades.js` hold one pose for each trick. Hands are led to a point on the board or the skate, feet to a point on the deck or the rail, and knees and elbows follow from that.
- **Face (v58):** eyes look at the landing spot, the end of the rail, or the next gem or rail ahead. Brows and jaw react to big air, a shaky balance and falls.
- **Push:** the foot steps off, plants, drives back and returns. The knees bend and the arms swing against the legs. Repeated pushes flow into one stride.
- **Ragdoll:** joints fall and bounce freely while the board flies off on its own. A cat throws the rat backwards. The same fall looks the same in a recording.
- **Bump:** nose against the wall, a stagger with flailing arms, a shake of the head, a rub of the nose, all within a second.
- **Revert:** the board turns first and the rat then steps round. In a manual the raised end swings over without touching down.
- **Idle:** breathing and shifting weight, then looking round, waving at the camera, scratching, stretching or bouncing. Any input ends it.
- **Blinking:** both rats, Big Wheat and the wizard. Dark glasses hide it.
- **Accessories:** capes flap faster with speed, wings beat in the air, and the rocket pack fires on pushes and Fast Forward.
- **Rollerblades:** a full skating stride, with the cuffs leaning at the ankle and a grinding gap between the middle wheels.

### Effects (v60, `effects.js`)

- **Pieces:** small solid shapes (shards, dust lumps, plates, wedges, cogs, bolts) from a fixed supply that is used again and again, so nothing new is made during play. They shrink to nothing instead of fading.
- **Own dice:** effects use their own random numbers, so they never change a run. They are calculated from the state of the game and the events of the run, so recordings and two players show them too.
- **Trails:** flat-sided bands behind the board, in the color of the active power or combo step.
- **Pause:** every surface turns gray except materials marked to keep their color (the rats and the things to pick up).
- **Never in the way:** a check measures how much of the rat and of the way ahead the effects cover (`tests/fxc.mjs`).

## 17. On-screen display and pop-up words

| Place | What it shows |
|---|---|
| Top left, center, right | Score and best combo, clock, goals |
| Upper middle, above the rat | Balance meter |
| Bottom center | Current combo, multiplier and trick names |
| Bottom left | Gem tray, longest combo |
| Lower right | Speed dial |
| Bottom left strip | Time powers with counts, and the rush line beneath |
| Top, by mode | Map in the city and locations, distance to Big Mittens in Boss |

Text uses Bowlby One for headlines and Barlow Condensed for everything else.

Trick words appear at the left edge, combo bursts at the right edge. Small tricks get a word from 150 points, and words grow at 700, 2,000 and 5,000.

| Combo | Word |
|---|---|
| 12,000 | RAT-TASTROPHIC! |
| 20,000 | SEWER-IOUSLY?! |
| 35,000 | RATMAGEDDON! |
| 60,000 | RAT-SURRECTION! |
| 100,000 | ALL HAIL THE RAT KING! |

| Moment | Examples |
|---|---|
| Slow, Pause, Fast Forward, Rewind | SLOW-ZARELLA!, PAWS!, FAST FUR-WARD!, SQUEAK-WIND! |
| A power runs out | THYME'S UP, CHEESE! |
| x5, x10, x15 and up | ON FIRE!, BLAZING!, UNREAL!, RAT-POCALYPSE!, LEGENDARY!, INFINITE CHEESE! |
| In the city | SUBWAY SURFUR!, FUHGEDD-ABOUD-CHEESE!, I'M SKATIN' HERE!, BODEGA BOSS!, PIZZA THE ACTION! |
| Cleveland finds | KEY-P IT UP!, HOLY PIEROGI!, MASTER-CHEESE! |

## 18. Sound and vibration

There are no sound files and no music. Every sound is made live from tones and filtered noise.

- **Wheels:** a rolling sound that follows speed and surface, half as high in Slow and one and a half times as high in Fast Forward.
- **Time:** a tape-machine sound for Rewind, Fast Forward and Slow, each with a start, a running and an end part. Pause has its own sound.
- **Combo bursts:** a rising run of notes that grows with the multiplier.
- **World:** grinds, electric wires, water, sirens, smashing, pigeon wings and cooing. Pigeon wings slow down in Slow.
- **Controller vibration** for landings, smashes, falls and other hits, where the browser supports it.

## 19. Technical structure

**Stack:** plain JavaScript and HTML with three.js 0.170.0 for 3D, Web Audio for sound and the browser's Gamepad interface. No game engine, no server, no accounts.

| File in `src/` | Lines | Contents |
|---|---|---|
| `game.js` | 2,887 | Rules, physics, levels, menus, sound, display, drawing |
| `rat.js` | 463 | Skateboarding rat, clothes, ragdoll, idle moves |
| `rat-model.js` | 66 | The shapes of the rat and the board |
| `rat-moves.js` | 187 | The moves on the skateboard and the face |
| `film.js` | 395 | Recordings and clip editor |
| `cleveland.js` | 287 | Layout of the three locations |
| `index.html` | 210 | Page, menus, styles |
| `polish.js` | 87 | The finish on objects: cut edges, boards, rails, cars, trees and buildings |
| `paint.js` | 34 | Painting with flat polygons: letters, rat and cat heads, and shapes cut into a floor |
| `drain-look.js` | 134 | How the storm drain looks: floor, walls, rails, water, bridges, city and clouds |
| `city-look.js` | 231 | How New Rat City looks: streets, buildings, shops, signs, parks, river wall and skyline |
| `effects.js` | 139 | Sparks, dust, broken parts, trails, ghosts and the gray world of Pause |
| `blades.js` | 182 | Rollerblading rat |
| `cleveland-look.js` | 143 | Shared drawing for the locations |
| `duo.js` | 133 | Two players |
| `chars.js` | 38 | The list of saved characters |
| `places.js` | 101 | Location goals, finds, map |
| `look-ohio.js`, `look-square.js`, `look-wade.js` | 203 | The look of each location |
| `placepics.js` | 6 | Menu pictures |

**How a frame works:** input is read, the rules run in fixed 1/120 s steps, and then the picture is drawn. Rules and picture are separate, which is what makes rewind, recordings and automated tests possible.

**Rewind** keeps 30 snapshots a second of the whole game state for the last 7 seconds. In two players it only restores your own rat.

**Saved in the browser:** both rats, chosen rat, best score, goals, lessons, buttons, camera, graphics options, difficulty, obstacles, story, unlocks, Boss, two-player settings, location progress, and recordings. Nothing is sent anywhere. Each web address keeps its own saves, and clearing browser data deletes them.

**Building** (Node.js and Python 3):

| Command | Result |
|---|---|
| `npm install` | Gets the tools |
| `npm run build` | `out/index.html`, loads three.js from the web |
| `npm run pack` | `pack/Skate-Rat.zip`, runs offline by double-clicking |
| `npm run pages` | `docs/index.html`, the page GitHub serves |

**Each release** is one commit on `main` that starts with the version number. GitHub Pages updates within minutes.

## 20. Testing, known issues and open questions

**Testing.** Automated checks (the `tests/` folder holds 197 files) play the game with simulated input, try every rail, wire and wall, finish every lesson, and take pictures for review. Claude only ever tested with simulated controllers. Real 8BitDo testing was done by the game's owner.

**Known issues**
- A full rush line is meant to double the length of a time power. That has never worked and was left alone because it would make the game easier.
- A pigeon may brush through a treetop or the bridge.
- Several gems in a straight line can still hide each other from directly behind.
- Sounds were built and measured but not heard by Claude, so loudness and character need a human ear.
- Turf scores, Boss difficulty and balance strength are first guesses.
- Versions before v37 exist only as descriptions, not as source code.

**Open questions**
- Should Free Skate lose its two-minute clock, as first agreed?
- Should the rush line double time powers?
- Are 33-foot airs from a crouched run-up too high?
- Should turf scores be higher on Easy?
- What should the Record gem do, and does Rewind need a gem at all?

**Ideas that were written up but not built**
- **Story, "One Take":** the cats steal the city's time, and the gems are stolen minutes leaking out. Every run you rewind becomes the Outtake, a gray rat that skates like you and wants to be the one that counts.
- **Second Take:** after a rewind, your erased run skates beside you as a ghost. Beat it to win the points back. This is the suggested first step.
- **Pigeon Rail:** pause time and grind a flock in mid-air.
- **Gaps:** named jumps to find and complete.
- **Tail Hang:** hang under a rail by the tail.
- Six more are in the [ideas document](https://claude.ai/artifact/QuYANn7RZJ95uPtuDhEbFx).

## 21. Notes for the move to Unreal Engine

These are suggestions, not decisions.

- **Carry over the numbers, not the code.** The tables in sections 6 to 11 are the tuned feel of the game. Meters and seconds convert directly (1 meter is 100 Unreal units).
- **Keep fixed steps for the rules.** Jump heights, rewind and recordings were tuned at 120 steps a second.
- **Plan for rewind from the start.** It needs the complete state of the rat and the level in one place, and it is hard to add later.
- **Keep the forgiving input windows** in section 5. They are a large part of why tricks feel reliable.
- **Rails as splines.** Rails are already lines of points with a direction, and some are loops.
- **Art must be made new.** Models, textures, animation and sound are all generated in code. They serve as references for style, not as files to import.
- **Keep the map credit** if the Cleveland layouts are reused.
