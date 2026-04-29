## CONSCIOUSNESS ENERGY GRID ANIMATION

1. Get existing code for rotating a cube (done)
2. Move it into a JS file instead of inline (done)
3. Draw only the planes I want (done)
4. Draw the face again for every iteration
5. Make it the cool guy face instead of the original face
 - don't bother drawing lines behind it
 - maybe even superimpose it over the diminishing grid of cool guy faces


I dropped the Y but that does NOT mimic perspective properly.
I need to reset that, and adjust the rotation algorithm.
... somehow change user Z perspective

YES
but that's in the DRAW phase. The CLOSER we are, the more we SUBTRACT from the y
that could cost a lot of processing, but we'll make it more efficient later if possible.
It would be BEST to make that change in the rotating rather than the drawing.
