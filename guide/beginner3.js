// 3x3 Beginner: the words and the example cubes for each stage.
// n = title, body = the text ({alg} shows an algorithm), ask = the question above the cube, tip = the Hint button,
// stuck = the questions at the bottom, end = what it says when the demo finishes, lit = which pieces light up.
// lined = the small picture shows the cube after the first part, once it's lined up.
// each case has a setup (from a solved cube, yellow on top, green in front) and its moves, split into parts with a line for each part.
const beginner3=[
 {
  "n": "Before you start",
  "body": [
   "There are three kinds of piece: centers, edges and corners. Have a look at each one before you go any further, because every stage from here is about one of them."
  ],
  "ask": "What do you want to look at?",
  "tip": "B is the awkward one. Imagine walking round behind the cube and looking at it from there. Clockwise from there is B.",
  "stuck": [
   [
    "I keep turning the wrong way.",
    "Point that face at yourself, turn it like you're tightening a jar lid, then go back to how you were holding it. After a while you'll stop needing to."
   ],
   [
    "What's an algorithm?",
    "It's really just a fancy word for a sequence of moves. You only need a handful for the whole cube, and one of them gets used twice."
   ],
   [
    "Which way round do I hold it?",
    "Yellow on top until the very last stage. When it says to turn the whole cube, yellow stays on top and you're only changing which side is facing you."
   ]
  ],
  "end": "",
  "cases": [
   {
    "id": "letters",
    "name": "The letters",
    "body": [
     "Let's start by holding your cube with the yellow center on top and the green center facing you.",
     "Throughout this guide, you'll see letters telling you which side of the cube to turn.",
     "<span class='letterList'><b>R</b> Right<b>L</b> Left<b>U</b> Up<b>D</b> Down<b>F</b> Front<b>B</b> Back</span>",
     "Each letter is a clockwise quarter turn, as if you were looking directly at that face.",
     "<span class='letterList three'><b>R</b> Turn the right face clockwise<b>R′</b> Turn it counter clockwise<b>R2</b> Turn it twice</span>",
     "That's it. You've just learnt cube notation.",
     "Don't worry about memorizing everything. That's what we're here for.",
     "Have a wee play with the buttons under the cube to see how they work."
    ],
    "setup": "D2 F' L2 B U2 R D' F2 L' B2 U R2 F D L'",
    "parts": [
     [
      "R L U D F B R' U2",
      ""
     ]
    ]
   },
   {
    "id": "centers",
    "name": "Centers",
    "setup": "D2 F' L2 B U2 R D' F2 L' B2 U R2 F D L'",
    "parts": [
     [
      "R U F R' D L2",
      "Watch the centers. They spin, but they never go anywhere."
     ]
    ],
    "lit": {
     "kind": "center",
     "has": [],
     "centers": []
    },
    "note": "The middle piece on each side never moves around, so it tells you what color that side is going to be. Yellow is always opposite white, green is opposite blue and red is opposite orange."
   },
   {
    "id": "edges",
    "name": "Edges",
    "setup": "D2 F' L2 B U2 R D' F2 L' B2 U R2 F D L'",
    "parts": [
     [
      "R U R' U' F2",
      "An edge always lands in another edge spot."
     ]
    ],
    "lit": {
     "kind": "edge",
     "has": [],
     "centers": []
    },
    "note": "Edge pieces are the ones at the edge that aren't corners. They've got two colors, and there are twelve of them."
   },
   {
    "id": "corners",
    "name": "Corners",
    "setup": "D2 F' L2 B U2 R D' F2 L' B2 U R2 F D L'",
    "parts": [
     [
      "R U R' U' F2",
      "Corners only ever swap with other corners."
     ]
    ],
    "lit": {
     "kind": "corner",
     "has": [],
     "centers": []
    },
    "note": "Corner pieces have three colors, and there are eight of them."
   }
  ]
 },
 {
  "n": "The Daisy",
  "body": [
   "Let's make a daisy! Find the four white edge pieces and bring them around the yellow center.",
   "Edge pieces are the ones at the edge that aren't corners. They've got two colors, corners have three.",
   "There's no algorithm for this one. Pick a white edge, work out which of these it looks like, and bring it up. Then do the next one.",
   "It doesn't matter what order the petals go in, and it doesn't matter what else gets mixed up."
  ],
  "ask": "Where's your white edge?",
  "tip": "Turn the top to make room before you bring the next petal up, so you don't knock one out.",
  "stuck": [
   [
    "I keep losing petals.",
    "Before you turn a side, look at what's on top of it. If there's already a petal there, turn the top until there's an empty spot instead."
   ],
   [
    "I've got a white one on top but it's not a petal.",
    "Check it's an edge and not a corner. If it is an edge and white is facing out to the side, that's the \"White on the side\" one."
   ]
  ],
  "end": "That's a beautiful daisy!",
  "lit": {
   "kind": "edge",
   "has": [
    "D"
   ],
   "centers": [
    "U"
   ]
  },
  "cases": [
   {
    "id": "side",
    "name": "In the middle layer",
    "setup": "L' F D' R2 B' F U R U2 F R'",
    "parts": [
     [
      "R",
      "The white sticker is facing you, so turn the side it touches to bring it up."
     ]
    ],
    "note": "The easiest one. The white edge is one turn away from being a petal."
   },
   {
    "id": "under",
    "name": "On the bottom",
    "setup": "B U' R' F' U R' L2 F' U' L' R' U' B F2",
    "parts": [
     [
      "F2",
      "White is facing down, so turn that side twice to bring it all the way up."
     ]
    ],
    "note": "If white is facing the floor, two turns of that side puts it on top."
   },
   {
    "id": "way",
    "name": "A petal's in the way",
    "setup": "U2 R2 D2 L D L2 B2 U' R U",
    "parts": [
     [
      "U'",
      "Turn the top so there's an empty spot above it."
     ],
     [
      "R",
      "Now there's room, so bring it up."
     ]
    ],
    "note": "If you just went for it here, you'd knock out a petal you've already got. Move it out of the way first."
   },
   {
    "id": "flip",
    "name": "White on the side",
    "setup": "F D B D L2 R2 F' B' U' F' R' U F'",
    "parts": [
     [
      "F",
      "White is facing you up here, so it needs to go to the middle layer first. Turn the front once."
     ],
     [
      "U'",
      "Make room so you don't knock a petal out."
     ],
     [
      "R",
      "Now bring it up like any other."
     ]
    ],
    "note": "It's in the top or bottom layer, but the white sticker is facing out instead of up or down. Turn that side once and it's an easy one."
   }
  ]
 },
 {
  "n": "The White Cross",
  "body": [
   "Keeping yellow on top, have a look at the other color of any of your four petals.",
   "Turn the top layer until that color matches the center piece directly below it, then turn that face twice to bring the white edge down to the white center.",
   "Do this for each of your four petals.",
   "Have a look underneath your cube. You should now have a white cross with all four sides matching their centers."
  ],
  "ask": "What have you got?",
  "tip": "If you have a white cross but the colors on the sides don't match their respective centers, you've almost certainly skipped a step somewhere.",
  "stuck": [
   [
    "Does it matter if the sides match?",
    "Aye, it really does. If the sides don't match now, nothing after this will work."
   ],
   [
    "One petal won't match anything.",
    "Keep turning the top, it'll match one of the four. If you're holding it with yellow on top and it still doesn't, make sure you're looking at the petal's side color and not the corner next to it."
   ]
  ],
  "end": "White cross complete!",
  "lit": {
   "kind": "edge",
   "has": [
    "D"
   ],
   "centers": [
    "F",
    "R",
    "B",
    "L"
   ]
  },
  "cases": [
   {
    "id": "all",
    "name": "All four petals",
    "setup": "U' B2 R D2 L2 R U B2 U2 R",
    "parts": [
     [
      "F2",
      "This petal's other color is green and it's already above the green center. Turn that side twice."
     ],
     [
      "U",
      "Perfect! Three petals to go. Turn the top until the orange petal is above the orange center."
     ],
     [
      "R2",
      "They match, so turn that side twice."
     ],
     [
      "B2",
      "Halfway there! This petal's other color is blue and it's already above the blue center. Turn that side twice."
     ],
     [
      "U",
      "Just one more petal to bring down. Turn the top until the red petal is above the red center."
     ],
     [
      "L2",
      "They match, so turn that side twice."
     ]
    ],
    "note": "Here's the whole thing, one petal at a time. Yours will match in a different order, but it's always the same two moves. Line it up, then turn it down."
   },
   {
    "id": "wrong",
    "name": "Sides don't match",
    "setup": "B' U B F U' F2 U' F B U B' F2 U2 R2 U R2 F2",
    "parts": [
     [
      "F2 R2",
      "Neither of these matches its center, so bring both back up. Turn each side twice."
     ],
     [
      "U'",
      "Turn the top until this one matches the center below it."
     ],
     [
      "R2",
      "Send it back down."
     ],
     [
      "U2",
      "Now line up the other one."
     ],
     [
      "F2",
      "And back down. Now all four sides match."
     ]
    ],
    "note": "You've got a white cross, but the colors on the sides don't match their centers. It looks right, but it isn't."
   },
   {
    "id": "flipped",
    "name": "White on the side",
    "setup": "B' U B F U' F2 U' F B U B' F2 R U' R' F",
    "parts": [
     [
      "F'",
      "Turn the front to bring it to the middle layer."
     ],
     [
      "R U R'",
      "Bring it up, turn the top to move it over, then put the right side back how it was."
     ],
     [
      "F2",
      "It's a petal again and it matches, so turn the front twice."
     ]
    ],
    "note": "One of your edges is in the right place but it's the wrong way round, so the white is facing out."
   }
  ]
 },
 {
  "n": "White Corners",
  "body": [
   "We're going to finish off the white layer now.",
   "This is where we're going to introduce our first algorithm, which is really just a fancy word for a sequence of moves.",
   {
    "alg": "R U R' U'"
   },
   "This particular algorithm is called the Righty alg, or the one the community has affectionately come to know as the \"sexy move\"  It's recommended to repeat this series of moves until it becomes muscle memory, as you will be using it a lot.  I'd also recommend you do the same for it's mirror counterpart the lefty alg  (L' U' L U)  as you will be using these two algs a lot.",
   {
    "alg": "L' U' L U"
   },
   "Find a corner piece in the top layer with white on it. The other two colors tell you exactly where that corner belongs. For example, a white, green and orange corner belongs between the white, green and orange centers.",
   "Turn the top layer until the corner is directly above where it belongs, then hold the cube so that corner is at the top right or top left of the face you're looking at.",
   "If the corner is on the right, do the righty alg, if the corner is on the left, do the lefty alg. Repeat this until the corner is facing the bottom! Depending on which way the white sticker is facing, you may need to do the alg up to 5 times"
  ],
  "ask": "When it's above its spot, which way is the white facing?",
  "tip": "If a white corner is stuck in the bottom layer, hold it at the bottom right and perform the algorithm once to bring it back out.",
  "stuck": [
   [
    "My white cross broke!",
    "That's fine. It comes apart partway through and goes back together by the end. Finish all four moves every time and don't stop in the middle."
   ],
   [
    "There are no white corners on top.",
    "Then the ones that are left are stuck in the bottom. Pick \"Stuck in the bottom\" above."
   ],
   [
    "The white side is done but the sides look wrong.",
    "Have a wee look around the cube. Each side should have a full row at the bottom that matches its center. If a corner has the wrong colors, it's in the wrong spot, so bring it back out and put it where it belongs."
   ]
  ],
  "end": "That's your entire first layer solved.",
  "cases": [
   {
    "id": "right",
    "name": "White on the right",
    "setup": "L2 F2 D' U' R2 D B2 U' B2 U' B' F2 R' U' R2 B U' L' U' R'",
    "parts": [
     [
      "U",
      "Turn the top until the corner is directly above where it belongs."
     ],
     [
      "R U R' U'",
      "Do it once and it's in."
     ]
    ],
    "note": "This one only takes the algorithm once.",
    "lit": {
     "kind": "corner",
     "has": [
      "D",
      "F",
      "R"
     ],
     "centers": [
      "F",
      "R",
      "D"
     ]
    },
    "lined": true
   },
   {
    "id": "front",
    "name": "White facing you",
    "setup": "R2 U' B2 U2 B2 U' B2 D L2 U B' U2 L D' B2 R U2 F' U F",
    "parts": [
     [
      "U'",
      "Turn the top until the corner is directly above where it belongs."
     ],
     [
      "R U R' U' R U R' U' R U R' U' R U R' U' R U R' U'",
      "Five times in a row. Keep going until it's in the right way round."
     ]
    ],
    "note": "This one takes the longest. You need to do the algorithm five times, but it does get there.",
    "lit": {
     "kind": "corner",
     "has": [
      "D",
      "F",
      "R"
     ],
     "centers": [
      "F",
      "R",
      "D"
     ]
    },
    "lined": true
   },
   {
    "id": "top",
    "name": "White on top",
    "setup": "F2 U2 R2 U F2 D2 U B2 L U' L2 U' B R B' R' B2 D2 U'",
    "parts": [
     [
      "U2",
      "Turn the top until the corner is directly above where it belongs."
     ],
     [
      "R U R' U' R U R' U' R U R' U'",
      "Three times in a row. Keep going until it's in the right way round."
     ]
    ],
    "note": "White is facing the ceiling, so it takes the algorithm three times.",
    "lit": {
     "kind": "corner",
     "has": [
      "D",
      "F",
      "R"
     ],
     "centers": [
      "F",
      "R",
      "D"
     ]
    },
    "lined": true
   },
   {
    "id": "stuck",
    "name": "Stuck in the bottom",
    "setup": "D' R2 D2 L2 D' R2 B2 U' B2 U B U' B D B L' B2 D' B R U'",
    "parts": [
     [
      "R U R' U'",
      "Do the algorithm once to bring it back out."
     ],
     [
      "R U R' U' R U R' U' R U R' U'",
      "Now it's above its spot like any other corner, so keep going until it's in."
     ]
    ],
    "note": "It's in the bottom layer already, but it's the wrong way round or in the wrong spot. Hold it at the bottom right.",
    "lit": {
     "kind": "corner",
     "has": [
      "D",
      "F",
      "R"
     ],
     "centers": [
      "F",
      "R",
      "D"
     ]
    }
   }
  ]
 },
 {
  "n": "The Middle Layer",
  "body": [
   "With white still on the bottom, find an edge piece in the top layer that doesn't have yellow on it.",
   "Turn the top layer until the color facing you matches the center below it. You should have what looks like an upside down T.",
   "Now look at the color on top of that edge. Does it match the center to your left or your right?",
   {
    "alg": "U R U R' U' y L' U' L U",
    "for": "If it belongs on the right: turn the top away from it, do a righty, turn the whole cube so the next side's facing you, then do a lefty."
   },
   {
    "alg": "U' L' U' L U y' R U R' U'",
    "for": "If it belongs on the left it's the same thing the other way round. Lefty first, then righty."
   },
   "The y in the middle means turn the whole cube, not a side. Yellow stays on top. Do this for all four middle edges."
  ],
  "ask": "Where does your edge need to go?",
  "tip": "If every edge in the top layer has yellow on it but your middle layer isn't solved, one or more of your edges are in the wrong place. Use either algorithm as appropriate to replace one with a yellow edge, freeing it up so you can put it where it belongs.",
  "stuck": [
   [
    "How am I meant to remember these?",
    "It's only your two triggers. Turn the top away from where the edge needs to go, do the trigger on the side it needs to go to, turn the cube to face the gap, and do the other one."
   ],
   [
    "It messed up my white layer.",
    "It does that in the middle and puts it back at the end. If it's still broken when you're done, a move went the wrong way. Fix the white corners and have another go, it won't take long."
   ]
  ],
  "end": "That's two entire layers solved.",
  "cases": [
   {
    "id": "right",
    "name": "Goes to the right",
    "setup": "B2 U2 L2 B2 L2 D' B2 D' F2 D' R' F' R F U' F D' L2 U2",
    "parts": [
     [
      "U2",
      "Turn the top until the color facing you matches the center below it."
     ],
     [
      "U R U R' U' y L' U' L U",
      "It belongs on the right, so use the first algorithm."
     ]
    ],
    "note": "The color on top matches the center on your right.",
    "lit": {
     "kind": "edge",
     "has": [
      "F",
      "R"
     ],
     "centers": [
      "F",
      "R"
     ]
    },
    "lined": true
   },
   {
    "id": "left",
    "name": "Goes to the left",
    "setup": "F2 U L2 R2 U' B2 U R2 D' R2 B' R D2 L2 R F' U",
    "parts": [
     [
      "U",
      "Turn the top until the color facing you matches the center below it."
     ],
     [
      "U' L' U' L U y' R U R' U'",
      "It belongs on the left, so use the second one. Same thing, just mirrored."
     ]
    ],
    "note": "The color on top matches the center on your left.",
    "lit": {
     "kind": "edge",
     "has": [
      "F",
      "L"
     ],
     "centers": [
      "F",
      "L"
     ]
    },
    "lined": true
   },
   {
    "id": "stuck",
    "name": "Nothing to put in",
    "setup": "D B2 D' F2 D B2 D' L2 F U' L' U F' L2 F U' F U2",
    "parts": [
     [
      "U R U R' U' y L' U' L U",
      "Hold the wrong one at the front right and do the right algorithm to swap it for a yellow edge."
     ],
     [
      "y'",
      "Now it's on top. Turn the whole cube back so green's facing you again."
     ],
     [
      "U",
      "Line it up like any other."
     ],
     [
      "U R U R' U' y L' U' L U",
      "It belongs on the right, so put it back in properly."
     ]
    ],
    "note": "Every edge in the top layer has yellow on it, but your middle layer isn't solved. That means one of your edges is in the wrong place, or it's in the right place the wrong way round.",
    "lit": {
     "kind": "edge",
     "has": [
      "F",
      "R"
     ],
     "centers": [
      "F",
      "R"
     ]
    }
   }
  ]
 },
 {
  "n": "The Yellow Cross",
  "yellow": true,
  "body": [
   "We're going to make another cross, although unfortunately there's no daisy this time.",
   "Looking at the yellow face and ignoring the corners entirely, you should have one of four things. A dot, an L shape, a straight line or, if you're particularly fortunate, a cross.",
   "We'll be using the same algorithm for all three unsolved cases.",
   {
    "alg": "F R U R' U' F'"
   },
   "<b>Dot:</b> It doesn't matter which side is facing you.<br><b>L shape:</b> Hold it so the yellow edges are at 9 and 12 o'clock.<br><b>Line:</b> Hold it horizontally.<br><b>Cross:</b> You've managed to skip this stage entirely.",
   "Check which pattern you have after each execution and adjust accordingly."
  ],
  "tip": "You might have yellow corners making all sorts of interesting shapes. Ignore them. We're only interested in the center and the four edges surrounding it.",
  "stuck": [
   [
    "I've got one or three yellow edges.",
    "That can't happen on a normal cube, so count again and make sure you're not counting corners. If it really is one or three, an edge has been flipped, usually from the cube being taken apart or a piece popping out."
   ],
   [
    "I did it and it's still not a cross.",
    "A dot takes three goes, an L takes two and a line takes one. Just check how you're holding it before each go."
   ]
  ],
  "end": "That's your yellow cross.",
  "lit": {
   "kind": "edge",
   "has": [
    "U"
   ],
   "centers": [
    "U"
   ]
  }
 },
 {
  "n": "Matching the Yellow Cross",
  "sidesOnly": true,
  "body": [
   "Much like we did with the white cross, we want the colors on the sides of our yellow edges to match their respective centers.",
   "Turn the top layer until you have at least two matching.",
   "If the two matching edges are next to one another, hold the cube so they're at the back and on the right. If they're opposite one another, hold them at the front and back.",
   {
    "alg": "R U R' U R U2 R' U"
   },
   "If you started with two opposite edges matching, you'll need to find two adjacent matches and perform the algorithm again with those at the back and right."
  ],
  "ask": "Which two match?",
  "tip": "If you've managed to get all four matching simply by turning the top layer, you can move straight on.",
  "stuck": [
   [
    "Only one of mine matches.",
    "Keep turning the top. There's always a spot where at least two match."
   ],
   [
    "The corners are all over the place.",
    "Ignore them for now. We're only looking at the side colors of the four edges and the centers below them. The corners are next."
   ]
  ],
  "end": "Every single edge piece on your cube is now solved.",
  "lit": {
   "kind": "edge",
   "has": [
    "U"
   ],
   "centers": [
    "F",
    "R",
    "B",
    "L"
   ]
  },
  "cases": [
   {
    "id": "two",
    "name": "Two next to each other",
    "setup": "B2 D' F2 D' F2 L2 F2 L2 D2 B2 F' U F R2 U' F R2 F'",
    "parts": [
     [
      "U'",
      "Turn the top until two of them match their centers."
     ],
     [
      "R U R' U R U2 R' U",
      "Now they're at the back and on the right, so do the algorithm."
     ]
    ],
    "note": "This is the one you want. The two that match are next to one another.",
    "lined": true
   },
   {
    "id": "opposite",
    "name": "Two opposite",
    "setup": "D' R2 U R2 U' R2 F2 U' F2 R U' R' D R U R",
    "parts": [
     [
      "R U R' U R U2 R' U",
      "Two opposite ones match, so hold them at the front and back and do the algorithm once."
     ],
     [
      "U'",
      "Turn the top until two of them match again. They'll be next to one another this time."
     ],
     [
      "y'",
      "Turn the whole cube so the matching ones are at the back and on the right."
     ],
     [
      "R U R' U R U2 R' U",
      "Do it again and all four match."
     ]
    ],
    "note": "The two that match are across from one another. You'll need to do the algorithm twice."
   }
  ]
 },
 {
  "n": "Positioning the Yellow Corners",
  "body": [
   "At this point we don't particularly care which way the yellow stickers are facing. We just want the corners in the right places.",
   "Have a look at each of your yellow corners and check whether its three colors match the three centers surrounding it. For example, if the yellow, green and orange corner is between the yellow, green and orange centers, it's in the correct position, regardless of which way it's twisted.",
   "Find a correctly positioned corner and hold it at the top right of the face you're looking at.",
   {
    "alg": "U R U' L' U R' U' L"
   },
   "Check your corners again. You may need to perform the algorithm a second time."
  ],
  "ask": "How many are in the right place?",
  "tip": "If none of your corners are in the correct position, perform the algorithm once from any side with yellow on top. You should then have one to work with.",
  "stuck": [
   [
    "I've got exactly two in the right place.",
    "That can't happen on a normal cube either. Check all three colors on each one, not just two. If it really is two, make sure all four edges still match from the last stage."
   ],
   [
    "Is it meant to look twisted?",
    "Aye. Right place, wrong way round is exactly what you want here. We fix that next."
   ]
  ],
  "end": "Every piece on your cube is now where it belongs.",
  "lit": {
   "kind": "corner",
   "has": [
    "U"
   ],
   "centers": [
    "F",
    "R",
    "B",
    "L"
   ]
  },
  "cases": [
   {
    "id": "once",
    "name": "One correct, once",
    "setup": "U' L2 D' B2 D F2 D' B2 D F2 L U R U' L U R'",
    "parts": [
     [
      "U R U' L' U R' U' L",
      "Keep the correct one at the top right and do the algorithm."
     ]
    ],
    "note": "One corner is in the right place, so hold it at the top right. Once is enough here."
   },
   {
    "id": "twice",
    "name": "One correct, twice",
    "setup": "R2 D' F2 U' L2 U' L2 D R2 F2 R U' R2 F2 R' F2 U R U",
    "parts": [
     [
      "U R U' L' U R' U' L",
      "Keep the correct one at the top right and do the algorithm."
     ],
     [
      "U R U' L' U R' U' L",
      "Still not there, so do it again. Same corner, same grip."
     ]
    ],
    "note": "It starts off looking the same, but the other three need to go round the other way. Check your corners after the first go and do it again."
   },
   {
    "id": "none",
    "name": "None correct",
    "setup": "F2 U2 R2 B2 L2 D L2 B2 R2 U' F' U F' U F U2 F'",
    "parts": [
     [
      "U R U' L' U R' U' L",
      "None of them are right, so do it once from any side."
     ],
     [
      "y",
      "Now one of them is in the right place. Turn the whole cube so it's at the top right."
     ],
     [
      "U R U' L' U R' U' L",
      "Do the algorithm with that corner at the top right."
     ]
    ],
    "note": "It happens. Doing the algorithm once from anywhere gives you one to work with."
   }
  ]
 },
 {
  "n": "Orienting the Yellow Corners",
  "under": true,
  "body": [
   "Right, before we do anything else, there's something fairly important you should know.",
   "<b>Your cube is going to look like you've completely ruined it. You haven't.</b>",
   "Turn your cube upside down, so white is on top and yellow is on the bottom. The good news is you already know this algorithm, it's the same one you used for the white corners.",
   "Hold an unsolved yellow corner (a bottom corner where the yellow ISN'T facing down) at the bottom right of the face you're looking at and repeat it until the yellow sticker is facing down. DO NOT ROTATE THE CUBE YOU ARE SO CLOSE. Keep the same color facing you throughout this process.",
   {
    "alg": "R U R' U'"
   },
   "Make sure you finish all four moves, even if the yellow sticker is already facing down after the third.",
   "Once that's done, turn only the bottom layer to bring another unsolved corner into the same position and repeat the process.",
   "Once all four yellow stickers are facing down, turn the bottom layer to line everything up."
  ],
  "ask": "How many still need turned?",
  "tip": "Seriously, ignore what's happening to the rest of the cube. It'll sort itself out as long as you finish each sequence and keep the same face towards you.",
  "stuck": [
   [
    "How many times do I do it?",
    "Two or four times for each corner, never one or three. If you've done six, that corner's back where it started and you've missed it."
   ],
   [
    "All the yellows are down but the cube's still a mess.",
    "Turn the bottom layer first and see if it all lines up. If it doesn't, one of the goes got cut short or the cube got turned round. Annoyingly, that means going back a few stages. It happens to everyone once."
   ],
   [
    "Only one corner is wrong.",
    "That can't happen on a normal cube. A corner has been twisted by hand, which is easy to do by accident. Twist it back and you're done."
   ]
  ],
  "end": "You've just solved a Rubik's Cube. Take a moment to appreciate that before you inevitably scramble it again.",
  "lit": {
   "kind": "corner",
   "has": [
    "U"
   ],
   "centers": [
    "U"
   ]
  },
  "cases": [
   {
    "id": "two",
    "name": "Two corners left",
    "setup": "D L2 D' R2 D L2 D' R2 U L U' R2 U L' U' R2",
    "parts": [
     [
      "z2",
      "Turn the whole cube upside down. White on top, yellow on the bottom."
     ],
     [
      "R U R' U' R U R' U'",
      "Bottom right corner. Do R U R' U' twice, until yellow is facing down. DO NOT ROTATE THE CUBE!"
     ],
     [
      "D",
      "Turn only the bottom layer to bring the next unsolved corner over."
     ],
     [
      "R U R' U' R U R' U' R U R' U' R U R' U'",
      "Same again, four times for this one."
     ],
     [
      "D'",
      "All four yellow stickers are facing down. Turn the bottom layer to line everything up."
     ]
    ],
    "note": "Two of them already have yellow facing the right way, so leave those alone."
   },
   {
    "id": "three",
    "name": "Three corners left",
    "setup": "B2 L2 D F2 L2 B2 U R2 U2 L' U' L U' R' F2 R",
    "parts": [
     [
      "z2",
      "Turn the whole cube upside down. White on top, yellow on the bottom."
     ],
     [
      "R U R' U' R U R' U'",
      "Bottom right corner. Do R U R' U' twice, until yellow is facing down. DO NOT ROTATE THE CUBE!"
     ],
     [
      "D",
      "Turn only the bottom layer to bring the next unsolved corner over."
     ],
     [
      "R U R' U' R U R' U'",
      "Same again, twice for this one."
     ],
     [
      "D",
      "Turn only the bottom layer to bring the next unsolved corner over."
     ],
     [
      "R U R' U' R U R' U'",
      "Same again, twice for this one."
     ],
     [
      "D2",
      "All four yellow stickers are facing down. Turn the bottom layer to line everything up."
     ]
    ],
    "note": "One corner is already right. The other three all take the same number of goes here."
   },
   {
    "id": "four",
    "name": "All four left",
    "setup": "L2 B2 D B2 L2 U' F2 U2 F2 R2 F U F2 R2 F R2 U' F' U'",
    "parts": [
     [
      "z2",
      "Turn the whole cube upside down. White on top, yellow on the bottom."
     ],
     [
      "R U R' U' R U R' U'",
      "Bottom right corner. Do R U R' U' twice, until yellow is facing down. DO NOT ROTATE THE CUBE!"
     ],
     [
      "D",
      "Turn only the bottom layer to bring the next unsolved corner over."
     ],
     [
      "R U R' U' R U R' U' R U R' U' R U R' U'",
      "Same again, four times for this one."
     ],
     [
      "D",
      "Turn only the bottom layer to bring the next unsolved corner over."
     ],
     [
      "R U R' U' R U R' U'",
      "Same again, twice for this one."
     ],
     [
      "D",
      "Turn only the bottom layer to bring the next unsolved corner over."
     ],
     [
      "R U R' U' R U R' U' R U R' U' R U R' U'",
      "Same again, four times for this one."
     ],
     [
      "D",
      "All four yellow stickers are facing down. Turn the bottom layer to line everything up."
     ]
    ],
    "note": "None of them are right yet. It's longer, but there's nothing new in it."
   }
  ]
 }
]
addGuide(3,0,beginner3,{green:true})
