# Facet patch notes

## (14 Dec 2026)
- Test branch has been added, so there will be less updates here, patches will come through when features are more solidified rather than whenever I have added, removed, added again, removed, added yet again, then decided to ultimately remove,  or changed something
- 
## 1.14 (13 Dec 2026)
- Added smart training with four stages for each case: Show, Learn, Drill and Check.
  - This is based on a formula which is  effective for flashcard apps   it's an attempt at making it work for cube algs so its in beta for now, and the numbers might feel a bit off, further testing needed
  - It's inspired by FSRS by Jarrett Ye (https://github.com/open-spaced-repetition), which Anki uses, and the older SM-2 
- Spaced repetition checks after 10 mins, 1 hour, 1 day, 3 days, 7 days and 21 days.
- Each case has a memorisation percentage. Once you've memorised it you can start working on fluency and speed.
- Added options for how many times to repeat a case (1 to 5), staying on the same case and training order (Smart, Least known first or Random).
- Added some cube gestures so you don't have to keep touching your phone. R x4 for Ready, L x4 to Skip and D x4 to tell Facet your cube is solved.
- Drill scrambles are now given with yellow on top, the same way you'd normally hold the cube when solving.
- Tap a case in Up next to peek at it: its alg, played over and over on a little cube, with a Play again button. Tap it again to close.
- New memory system for training. Once a case is past Drill it gets a Mastery % (how solid it is, 100% takes about a month of actually remembering the thing) and a Recall % (how likely you aer to get it if i spring it on you right now). Both show on the case cards.
- Checks now come back right when app thinks you are getting rusty, instead of fixed gaps. Remember it after a long break and the next check gets pushed way further out. Doing it 10 times in a row tonight barely counts, sorry.
- A quick, clean go counts for more than a slow one, and slow means slow for you, not some fixed time.
- Forgetting a case knocks it down a bit (more if you forget it twice in a few days), but fumbling a turn on one you clearly know doesn't. Either way it comes back in 10 minutes.
- Spotting and nailing a case in a real solve counts as a check too, with a little bonus. Messing one up in a solve doesn't count against you.
- New app icon: the front of a T perm, headlights and all. (might change this to something rotating, beloved cases etc) 
- "Engage!" joins the lines under the timer.  Good luck Commander

## 1.13 (12 Dec 2026)
- Added levels! You get XP for every solve (a we ebit extra if it beats your recent average), clean training goes, passing recall checks, and practising on a streak of days. Your level and XP bar are at the top of Stats.
- Levelling up unlocks new stuff: cube looks (Carbon, Neon, Flat, Glass), sticker colours (Bright, Pastel, Neon, Muted), celebrations (Stars, Ring, Big burst) and app colours (Teal, Amber, Rose, Blue, Green). Pick them in Settings once they're unlocked.
- Facet now notices which OLL and PLL algs you actually use in your solves. If you use a different one to the saved alg twice in a row, it becomes your alg for that case (M slices included,  does nott matter which side you do it from)
- The old alg isn't lost. It shows under the case in Algs with a Use this button so you can switch back any time.
- "Ready when you are." has been replaced with a random line every time. Good luck, god speed, and may god have mercy on your soul.
- Quick drilling from a solve: tap a stage in the breakdown to highlight it, then Show alg next to the case. Do the alg on your cube and the moves go green, it celebrates when you nail it, then starts again with a count of how many you've done (done x2!, and keep going for a few probably unnecessary surprises). Just practice, nothing's saved.
- Do algs on your cube outside a solve and Facet names them. A label floats up over the cube, hangs about for a sec, then fades (up to 3 at once), and each alg gets a little colored tag underneath with a count (yellow for OLL, green for PLL, pink for triggers like sexy and sledgehammer). Sexy levels up at 10, 25 and 50. More than six tags fold away behind a + button. Longer algs swallow the bits inside them, so a Y perm doesn't also count a sexy and an OLL.
- Alg counts are saved per session. Check them with the Alg count button in Stats, which has its own reset.
- Added a Reset stats button in Stats. It asks first, and you can reset everything or keep your alg count.
- Going off the alg hint mid solve now shows the moves to get back onto it in red, in place of the move list. Same in Show alg on the breakdown. This might be buggy for now and is still in testing
- Added a Cancel solve button while you're solving. You can also cancel from the cube by turning the top layer 8 times the same way, or doing 4 inverse sexies (U R U' R') in a row. Nothing gets saved. will add command section to make these clearer in the future
- Hitting New scramble now closes the solve breakdown.
- Added a Keep replay button to the solve breakdown. Kept solves get a star and always stay in your solves list with their replay, even after loads more solves.
- You can now pick which mode's stats and solves to look at, right in the Statistics title. Before, Stats only showed whatever mode you were last in, so after drilling your full solves seemed to vanish.
- Added a cube orientation check when connecting a cube for the first time. You can turn the cube and check that what you're seeing on screen matches your actual cube. If your cube has a gyro you can calibrate that here too.
- Moved the Reset cube button next to the cube name and battery so you don't have to go looking for it, still working out the button placements as more features get added or taken away
- The cube's battery now shows as a little battery icon next to Calibrate gyro (turns amber under 40% and red under 20%).
- You can check/change your cube orientation again at any point from Settings.
- Fixed solves sometimes not finishing (timer kept going even though the cube was solved). A late reading of the cube's state could sneak in mid solve and throw the apps copy of the cube out of wack.
- The gyro remembers its calibration for each cube now, so you only need to calibrate once instead of after every reconnect. There's also an option in Settings to recalibrate after every scramble (off by default).
- Your solves list in Stats is easier to spot, with a heading, and tapping  opens its replay.
- Replays show the cube turning smoothly the way you were holding it if your cube has a gyro, and each turn animates as it plays instead of jumping.
- The 3D cube now faces you straight on, so green is clearly the front. Before, it was angled with the corner pointing at you, so green and red looked equally "in front". The old corner view and front on views showing a bit of the right or left side are in Settings under Cube view.
- Inspection is now off by default, so the timer starts on your first turn. You can turn the 15 seconds back on in Settings.
- Fixed an issue with 2 look OLL and PLL where the case recognition and alg hint wouldn't update after the first alg. Itll now recognise the new case as soon as you've done it.
- Added the move tracker from training to Solve. Moves turn green as you do them and it'll account for any U turns needed to line up the case. If you deviate from the alg it goes back to plain text. Works between solves too, while the next scramble's waiting.
- Fixed virtual cube drills when holding your cube a different way up. It'll now work out how you're holding it from your first couple of turns, so R no longer shows up as L and every move as a wrong turn.
- It remembers how you held it last time, and the R×4 / L×4 / D×4 gestures follow it too.
- Made the drill screen much more compact. During a case you only see the case name, the moves, a bigger cube and a small timer.
- Up next is folded away during a case, and F2L cases are now numbered so they don't all share the same name.
- Fixed virtual cube drills sometimes showing every move green but leaving the case unsolved (like doing a U perm from the wrong side). It also stops second guessing how you're holding the cube once you're a few moves in.
- Added a little celebration when you get a case right. The cube glows green with a small sprinkle of confetti. Can be turned off in Settings.
- Each case now repeats for however many goes you've set in Repeats, then moves on to the next one by itself.
- Added Stay on this case and Next case buttons to the drill card, plus which go you're on.
- The case picture now shows small next to the case name while drilling.
- Virtual cube cases now show up exactly like their picture while you're learning them, so no surprise U turn needed. Once you've learned a case it shows up at a random angle so you get used to spotting it from any side. You can change this in Settings.
- Ready now works mid go//attempt too. It restarts the case so you can do it from memory, with a Show the alg button if you get stuck.
- Added a Restart case button for Virtual cube drills (4 d moves in a row is a command for this and does the same).
- If you finish all the moves but the case isn't solved, it'll now tell you why instead of just sitting there.

## 1.12.1 (11 Dec 2026)
- Updates now sync automatically to the phone app whenever you're online. It'll also check for updates when you reopen it. Still works offline.

## 1.12 (11 Dec 2026)
- Added live alg tracking to training. Each move turns green as you do it, with amber for the first turn of a double move.
- If you make a wrong turn it'll tell you exactly what moves you need to undo to get back on track.  also works when attempting an alg from memory without giving away the alg itself.
- Accounts for AUF, different cube orientations and slice moves.

## Facet redesign (10 Dec 2026)
- New name and icon!
- Redesigned pretty much the entire UI. Went for something a bit more minimal with a muted violet accent and both light and dark modes.
- Separate tabs for Solve, Train, Stats and Algs.
- Settings and backup code have their own page now.
- Added focus mode so you only see the timer, case and cube while solving. Can be disabled in Settings.
- Grouped some of the less frequently used solve options together to keep things a bit cleaner.

## 1.11 (9 Dec 2026)
- You can now drill cases without having to scramble your physical cube each time. The case is generated on the virtual cube and you just use your actual cube to perform the moves, regardless of its current state.
- Normal scramble based training is still available.

## 1.10 (9 Dec 2026)
placeholder

## 1.9.2 (9 Dec 2026)
- You can now view individual stages on the chart (Cross, F2L, OLL and PLL) or have them all displayed at once.
- Added a trend line comparing your last 12 solves to the previous 12.
- Added ao100.

## 1.9.1 (9 Dec 2026)
- Live case recognition now continues working while waiting to scramble.
- Smoothed out the history chart and added a marker for your best time.
- F2L stats now show the total time as well as the average time per pair.

## 1.9 (9 Dec 2026)
- Added proper random state scrambles using a built in two phase solver, similar to WCA scrambles.
- Scrambles now account for the current state of your cube, which is particularly useful for the trainers.
- The next scramble is generated straight after finishing a solve. You can still override this with "I've scrambled".
- Improved the cube animations, including on phones with reduced motion enabled.

## 1.8 (9 Dec 2026)
- Added an option to hide the timer while solving.
- Added sessions that you can create, rename, switch between and delete.
- Added individual solve breakdowns with replays, +2, DNF, delete and the ability to reuse a scramble.
- History chart with Single, ao5 and ao12.

## App 1.0 (8 Dec 2026)
- Facet is now installable as a phone app with Bluetooth cube support, offline functionality and automatic local saving.

## Case Spotter plugin 1.0 to 1.7.1 (up to 8 Dec 2026)
- Live case recognition for Cross, individual F2L pairs, OLL and PLL.
- Individual stage timings and solve breakdowns.
- Gyro support and alg hints using your own algs.
- Cross, XCross, F2L and individual case trainers.
- Built in Cube Academy algs and recognition tips.
- Added a scramble button for every case.
- Option to enable or disable the timer when using it as a live recognition aid.
