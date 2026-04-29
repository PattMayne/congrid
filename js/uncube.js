// Access the canvas element and its 2D rendering context
const canvas = document.getElementById("canvas")
const width = canvas.width // Canvas width
const height = canvas.height // Canvas height
const gl = canvas.getContext("2d") // 2D drawing context
gl.strokeStyle = "#00ff10"  // Set the color for the line
gl.lineWidth = 3  // Set the width of the line

const img_draw_data = {
    x: canvas.width / 4,
    y: canvas.height / 4,
    width: canvas.width / 2,
    height: canvas.height / 2
}

const fake_title = false
const tilt = 0.5

//const conguy = document.getElementById("./img/conguy.png")
let conguy = new Image();
conguy.src = "./img/coolconguy.png"; // You can use any path/URL

const timeout = 60 // Timeout for animation update
const f = 500  // Focal length for 3D projection (larger values make objects smaller)
const D = 450  // Distance from the viewer (larger values make objects appear smaller)

const clearScreen = () => gl.clearRect(0, 0, width, height) // Clear the canvas to prepare for the next frame

function point(x, y, radius = 5, color = "white") {
    gl.fillStyle = color  // Set the color for the point
    gl.beginPath()  // Start a new drawing path
    gl.arc(x, y, radius, 0, 2 * Math.PI, true)  // Draw a circle (point) at (x, y)
    gl.fill()  // Fill the circle with the chosen color
    gl.closePath()  // Close the drawing path
}


function line(x1, y1, x2, y2) {
    gl.beginPath()  // Start a new drawing path
    gl.moveTo(x1, y1)  // Move to the start point
    gl.lineTo(x2, y2)  // Draw a line to the end point
    gl.stroke()  // Apply the stroke to render the line
}


// the vector class to represent a 3D vector (point)
class vector {
    constructor(x, y, z) {
        this.x = x // x-coordinate
        this.y = y // y-coordinate
        this.z = z // z-coordinate
    }


    // Convert a 3D point to a 2D point for drawing
    get_point2d() {
        return project3Dto2D(this.x, this.y, this.z)
    }

    // Draw the point on the canvas
    draw() {
        const pt2d = this.get_point2d() // Get the 2D coordinates
        point(pt2d.x, pt2d.y) // Draw the point on the canvas
    }

    // Rotate the vector around the X-axis
    rotateX(theta) {
        const cosTheta = Math.cos(theta)
        const sinTheta = Math.sin(theta)
        const yNew = this.y * cosTheta - this.z * sinTheta
        const zNew = this.y * sinTheta + this.z * cosTheta
        this.y = yNew
        this.z = zNew
    }

    // Rotate the vector around the Y-axis
    rotateY(theta) {
        const cosTheta = Math.cos(theta)
        const sinTheta = Math.sin(theta)
        const xNew = this.x * cosTheta + this.z * sinTheta
        const zNew = -this.x * sinTheta + this.z * cosTheta
        this.x = xNew
        this.z = zNew
    }

    // Rotate the vector around the Z-axis
    rotateZ(theta) {
        const cosTheta = Math.cos(theta)
        const sinTheta = Math.sin(theta)
        const xNew = this.x * cosTheta - this.y * sinTheta
        const yNew = this.x * sinTheta + this.y * cosTheta
        this.x = xNew
        this.y = yNew
    }

    // Scale the vector by a factor relative to the center
    scale(scaleFactor, center) {
        this.x = (this.x - center.x) * scaleFactor + center.x
        this.y = (this.y - center.y) * scaleFactor + center.y
        this.z = (this.z - center.z) * scaleFactor + center.z
    }
}


function project3Dto2D(x, y, z) {
    const x2D = (x / (z + D)) * f + width / 2
    const y2D = fake_title ? -((y + tilt * z) / (z + D)) * f + height / 2 : (-(y / (z + D)) * f + height / 2)
    return { x: x2D, y: y2D }  // Return the 2D coordinates
}


// Class to represent a 3D model (collection of points and edges)
class model {
    constructor(name, points, edges = []) {
        this.name = name // Name of the model
        this.points = points // Array of 3D points
        this.edges = edges // Array of edges connecting the points
    }

    // Draw the model on the canvas
    draw() {

        // First, draw the points (actually skip this)
        false && this.points.forEach(this_point => this_point.draw()) // Draw each point using the draw method from the vector class

        // Draw the edges BEHIND the guy
        this.edges.forEach(this_edge => {
            if (this_edge[0].z < 0 && this_edge[1].z < 0) return
            const start = this_edge[0].get_point2d() // Start point of the edge
            const end = this_edge[1].get_point2d() // End point of the edge
            line(start.x, start.y, end.x, end.y) // Draw the line between the two points
        })

        // draw face
        gl.drawImage(conguy, img_draw_data.x, img_draw_data.y, img_draw_data.width, img_draw_data.height)

        // Draw the edges in FRONT of the guy
        this.edges.forEach(this_edge => {
            if (this_edge[0].z <= 0 || this_edge[1].z <= 0) {                
                const start = this_edge[0].get_point2d() // Start point of the edge
                const end = this_edge[1].get_point2d() // End point of the edge
                line(start.x, start.y, end.x, end.y) // Draw the line between the two points
            }
        })

    }

    // Rotate the model around the X-axis
    rotateX(theta) {
        theta = theta * Math.PI / 180
        this.points.forEach(this_point => this_point.rotateX(theta))
    }

    // Rotate the model around the Y-axis
    rotateY(theta) {
        theta = theta * Math.PI / 180
        this.points.forEach(this_point => this_point.rotateY(theta))
    }

    // Rotate the model around the Z-axis
    rotateZ(theta) {
        theta = theta * Math.PI / 180
        this.points.forEach(this_point => this_point.rotateZ(theta))
    }

    // Scale the model by a factor relative to the center of the model
    scale(scaleFactor) {
        this.points.forEach(this_point => this_point.scale(scaleFactor, this.getCenter()))
    }

    // Get the center of the model by averaging all points
    getCenter() {
        let centerX = 0, centerY = 0, centerZ = 0
        this.points.forEach(this_point => {
            centerX += this_point.x
            centerY += this_point.y
            centerZ += this_point.z
        })

        return new vector(
            centerX / this.points.length,
            centerY / this.points.length,
            centerZ / this.points.length
        )
    }
}


const points = [
    // square facing me
    new vector(-100, -100, 0), // Bottom-left 0
    new vector(0, -100, 0), // Bottom-middle
    new vector(100, -100, 0), // Bottom-right
    new vector(100, 0, 0), // Middle-right

    new vector(100, 100, 0), // Top-right 4
    new vector(0, 100, 0), // Top-Middle
    new vector(-100, 100, 0), // Top-left
    new vector(-100, 0, 0), // Middle-left

    new vector(0, 0, 0), // Center 8 // CHANGE "CENTER" TO FAKE CENTER, shorter (each segment needs its OWN)

    // square dissecting me vertically
    new vector(0, -100, -100), // Bottom-front 9
    new vector(0, -100, 0), // Bottom-middle
    new vector(0, -100, 100), // Bottom-back
    new vector(0, 0, 100), // Middle-back

    new vector(0, 100, 100), // Top-back 13
    new vector(0, 100, 0), // Top-middle
    new vector(0, 100, -100), // Top-front
    new vector(0, 0, -100), // Middle-front

    // horizontal square
    new vector(-100, 0, -100), // Left-front 17
    new vector(0, 0, -100), // Middle-front 
    new vector(100, 0, -100), // Right-front 
    new vector(100, 0, 0), // Right-middle

    new vector(100, 0, 100), // Right-back 21
    new vector(0, 0, 100), // Middle-back 
    new vector(-100, 0, 100), // Left-back 
    new vector(-100, 0, 0), // Left-middle 

    // single vertical line
    new vector(0, -100, -0), // Bottom 12
    new vector(0, 100, 0) // Top 13
]


const edges = [
    // Square facing me (outside)
    [points[0], points[1]],
    [points[1], points[2]],
    [points[2], points[3]],
    [points[3], points[4]],
    [points[4], points[5]],
    [points[5], points[6]],
    [points[6], points[7]],
    [points[7], points[0]],
    // Square dissecting me vertically (outside)
    [points[9], points[10]],
    [points[10], points[11]],
    [points[11], points[12]],
    [points[12], points[13]],
    [points[13], points[14]],
    [points[14], points[15]],
    [points[15], points[16]],
    [points[16], points[9]],
    // Horizontal square (outside)
    [points[17], points[18]],
    [points[18], points[19]],
    [points[19], points[20]],
    [points[20], points[21]],
    [points[21], points[22]],
    [points[22], points[23]],
    [points[23], points[24]],
    [points[24], points[17]],


    // inside lines (do later... must not quite reach the center)
]


// THIS is where I cam make different points and edges.
const points_bigsquares = [
    // square facing me
    new vector(-100, -100, 0), // Bottom-left
    new vector(100, -100, 0), // Bottom-right
    new vector(100, 100, 0), // Top-right
    new vector(-100, 100, 0), // Top-left

    // square dissecting me
    new vector(0, -100, -100), // Bottom-front
    new vector(0, -100, 100), // Bottom-back
    new vector(0, 100, 100), // Top-front
    new vector(0, 100, -100), // Top-back

    // horizontal square
    new vector(-100, 0, -100), // Left-front 8
    new vector(100, 0, -100), // Right-front 9
    new vector(-100, 0, 100), // Left-back 10
    new vector(100, 0, 100), // Right-back 11

    // single vertical line
    new vector(0, -100, -0), // Bottom 12
    new vector(0, 100, 0) // Top 13
]


const edges_bigsquares = [
    [points[0], points[1]], [points[1], points[2]], [points[2], points[3]], [points[3], points[0]],  // Square facing me,
    [points[4], points[5]], [points[5], points[6]], [points[6], points[7]], [points[7], points[4]],  // Square dissecting me
    [points[8], points[9]], [points[9], points[11]], [points[11], points[10]], [points[10], points[8]],  // Horizontal square
    //[points[12], points[13]]   // Vertical line
]

// ORIGINAL CUBE STUFF IS OBSOLETE
// Define the points for the cube model (8 vertices of a cube in 3D space)
const points_cube = [
    new vector(-100, -100, -100), // Bottom-left-front
    new vector(100, -100, -100), // Bottom-right-front
    new vector(100, 100, -100), // Top-right-front
    new vector(-100, 100, -100), // Top-left-front

    new vector(-100, -100, 100), // Bottom-left-back
    new vector(100, -100, 100), // Bottom-right-back
    new vector(100, 100, 100), // Top-right-back
    new vector(-100, 100, 100) // Top-left-back
]

// Define the edges connecting the points to form a cube (12 edges)
const edges_cube = [
    [points[0], points[1]], [points[1], points[2]], [points[2], points[3]], [points[3], points[0]],  // Bottom face
    [points[4], points[5]], [points[5], points[6]], [points[6], points[7]], [points[7], points[4]],  // Top face
    [points[0], points[4]], [points[1], points[5]], [points[2], points[6]], [points[3], points[7]]   // Sides
]

// Create the model using the points and edges defined above
const mdl = new model("cube", points, edges)
mdl.scale(1)  // Initial scaling of the model

// Function to update the canvas, clear the screen, and draw the model
function update() {
    clearScreen() // Clear the screen before drawing

    // rotate and draw the model
    mdl.rotateY(5)
    //mdl.rotateZ(-0.5)
    mdl.rotateX(0.25)
    mdl.draw()

    // Continuously update the canvas at the specified timeout interval
    setTimeout(update, timeout)
}

setTimeout(update, timeout)