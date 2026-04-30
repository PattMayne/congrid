# CONSCIOUSNESS ENERGY GRID ANIMATION

## TO DO:
- make guy wobble
- allow resize of canvas
- put on website
- make webpage-based oscilloscope
    - replace lines with sound wave on each iteration
    - tilt changes based on (bass, amplitude, etc) (from getByteFrequencyData)


## FOR THE OSCILLOSCOPE:
- get the length of each line as the hypoteneuse
    - use the x, y of the line's end points and do pythagoras' theorum
- for each iteration, split the sound wave in half (two arrays)
    - each line is actually split into two lines, remember (for the effect of being drawn behind the face)
    - each line must have MARKED whether it's A or B, and that's permanent
    - for each iteration, we will have the split sound wave array (A & B) to match with the split lines.
- based on the z-index, make the amplitude appear smaller when further away (only slightly)