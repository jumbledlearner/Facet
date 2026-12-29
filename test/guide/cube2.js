// 2x2 Beginner. the corners work exactly like they do on a 3x3, so it uses the same examples as beginner3.js with its own words
{
 const from=n=>beginner3.find(s=>s.n===n),cases=(n,names={})=>from(n).cases.map(c=>({...c,...names[c.id]}))
 addGuide(2,0,[
 {n:'The White Side',ask:"When it's above its spot, which way is the white facing?",
 body:["A 2x2 is just the corners of a 3x3. So if you can do a 3x3 you can already do this, and if you can't, it's a great place to start.","Pick any white corner, put it on the bottom with white facing down, and leave it there. That's your first one, and it tells you where the rest go.","Now find another white corner in the top layer. Its other two colors have to match the ones next to it. Turn the top until it's above its spot, and hold it so it's at the top right.",{alg:"R U R' U'"},"Repeat this until the corner's in. Depending on which way the white is facing you may need to do it a few times.","Do that for all four."],
 tip:"There are no centers on a 2x2, so match the corners to each other instead.",
 stuck:[["The white side's done but the sides don't match.","At least one corner's in the wrong spot. Each side should have two of the same color along the bottom. Bring the odd one out and put it where it belongs."],["A white corner's stuck in the bottom.","Hold it at the bottom right and do the algorithm once to bring it back out."]],
 end:"White's finished, and the sides match.",cases:cases('White Corners')},
 {n:'Placing the Yellow Corners',ask:'How many are in the right place?',
 body:["Yellow's on top now. We don't care which way the yellow's facing yet, we just want the corners in the right places.","A corner is in the right place if its colors match the two sides it's sitting on, even if it's twisted. Turn the top and see how many you can get.","You want <b>exactly one</b> in the right place. Hold it at the top right.",{alg:"U R U' L' U R' U' L"},"Check them again. You might need to do it a second time."],
 tip:"If you can get all four right just by turning the top, skip this one.",
 stuck:[["I only ever get two or none.","That happens. Do the algorithm once from anywhere, then turn the top and look again."]],
 end:'All four are in the right place.',cases:cases('Positioning the Yellow Corners')},
 {n:'Twisting the Yellow Corners',under:true,ask:'How many still need turned?',
 body:["<b>Your cube is going to look like you've completely ruined it. You haven't.</b>","Turn it upside down, so white is on top and yellow is on the bottom.","Hold a corner where the yellow ISN'T facing down at the bottom right, and repeat the same algorithm you used for white until the yellow is facing down. DO NOT ROTATE THE CUBE.",{alg:"R U R' U'"},"Make sure you finish all four moves every time.","Then turn only the bottom layer to bring the next one over, and do it again. When they're all done, turn the bottom to line everything up."],
 tip:"Keep the same side facing you the whole time. The white side will fix itself.",
 stuck:[["How many times do I do it?","Two or four times for each corner, never one or three."],["Only one corner is wrong.","That can't happen on a normal cube. It's been twisted by hand, so twist it back and you're done."]],
 end:"You've just solved a 2x2.",cases:cases('Orienting the Yellow Corners')},
 ],{green:true,colors:null})
}
