/**
 * Draws a four-level highway interchange as a single-colour architectural model,
 * with traffic running through it.
 *
 * Every road is a list of ground points with a height. Each level is painted once
 * to its own bitmap; a frame stacks the bitmaps with the traffic between them, so
 * vehicles pass under the decks (and their shadows) above.
 */

const REACH = 1700
const STEP = 8
const LEVELS = 4
const LEVEL_HEIGHT = 30
const BASE_HEIGHT = 7
const DECK_THICKNESS = 7

// Camera: the ground is turned, then foreshortened.
const TURN = (-33 * Math.PI) / 180
const TILT = 0.66
const COS = Math.cos(TURN)
const SIN = Math.sin(TURN)

/** Converts a direction as seen by the camera into ground coordinates. */
const toGround = (x, y) => [x * COS + y * SIN, -x * SIN + y * COS]
const UP = toGround(0, -0.82 / TILT)
const SHADOW = toGround(0.8, 0.62)

const smoothstep = (from, to, value) => {
    const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
    return t * t * (3 - 2 * t)
}

/* ---------- Geometry ---------- */

const arc = (cx, cy, radius, from, to) => {
    const count = Math.ceil((Math.abs(to - from) * radius) / STEP)
    return Array.from({ length: count + 1 }, (_, i) => {
        const angle = from + ((to - from) * i) / count
        return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]
    })
}

// Shapes for traffic arriving from the west, keeping left. The other three
// directions are quarter turns of these.
const straight = () => [[-REACH, -21], [REACH, -21]]

const nearTurn = () => {
    const lane = 91
    const radius = 210
    const centre = -lane - radius
    return [
        [-REACH, -lane],
        ...arc(centre, centre, radius, Math.PI / 2, 0),
        [-lane, -REACH],
    ]
}

const flyover = () => {
    const lane = 59
    const radius = 400
    return [
        [-REACH, -lane],
        ...arc(-radius, radius, radius + lane, -Math.PI / 2, 0),
        [lane, REACH],
    ]
}

const quarterTurns = (points, turns) =>
    points.map(([x, y]) => {
        for (let i = 0; i < turns; i++) [x, y] = [-y, x]
        return [x, y]
    })

const createRoad = ({ shape, turns, level, width, lanes }) => {
    const corners = quarterTurns(shape, turns)
    const points = []
    for (let i = 1; i < corners.length; i++) {
        const [ax, ay] = corners[i - 1]
        const [bx, by] = corners[i]
        const length = Math.hypot(bx - ax, by - ay)
        const count = Math.max(1, Math.round(length / STEP))
        for (let j = i === 1 ? 0 : 1; j <= count; j++) {
            const x = ax + ((bx - ax) * j) / count
            const y = ay + ((by - ay) * j) / count
            const climb = smoothstep(820, 260, Math.hypot(x, y))
            points.push({ x, y, h: BASE_HEIGHT + level * LEVEL_HEIGHT * climb, d: 0 })
        }
    }
    for (let i = 1; i < points.length; i++) {
        const a = points[i - 1]
        const b = points[i]
        b.d = a.d + Math.hypot(b.x - a.x, b.y - a.y)
    }
    return { points, level, width, lanes, length: points.at(-1).d }
}

const createRoads = () =>
    [0, 1, 2, 3].flatMap((turns) => {
        const crossing = turns % 2
        return [
            { shape: straight(), level: crossing ? 3 : 0, width: 36, lanes: [-8, 8] },
            { shape: flyover(), level: crossing ? 2 : 1, width: 24, lanes: [0] },
            { shape: nearTurn(), level: 0, width: 24, lanes: [0] },
        ].map((road) => createRoad({ ...road, turns }))
    })

/** Position on a road, `side` units off its centre line. */
const locate = ({ points }, distance, side) => {
    let low = 0
    let high = points.length - 1
    while (high - low > 1) {
        const middle = (low + high) >> 1
        if (points[middle].d <= distance) low = middle
        else high = middle
    }
    const a = points[low]
    const b = points[high]
    const span = b.d - a.d
    const t = (distance - a.d) / span
    const nx = -(b.y - a.y) / span
    const ny = (b.x - a.x) / span
    return {
        x: a.x + (b.x - a.x) * t + nx * side,
        y: a.y + (b.y - a.y) * t + ny * side,
        h: a.h + (b.h - a.h) * t,
    }
}

/* ---------- Traffic ---------- */

// Fixed seed: the scene is composed the same way on every visit.
const createRandom = (seed) => () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
}

const createTraffic = (roads) => {
    const random = createRandom(4217)
    return roads.flatMap((road) =>
        road.lanes.flatMap((side) => {
            const speed = 38 + random() * 14 // one speed per lane, so nobody collides
            const vehicles = []
            let start = random() * 120
            while (start < road.length - 90) {
                const truck = random() < 0.62
                vehicles.push({ road, side, speed, start, truck, accent: random() < 0.16 })
                start += (truck ? 95 : 65) + random() ** 2 * 320
            }
            return vehicles
        })
    )
}

/* ---------- Painting ---------- */

const trace = (ctx, points, lift = 0, cast = 0) => {
    points.forEach(({ x, y, h }, i) => {
        const px = x + UP[0] * (h + lift) * (1 - cast) + SHADOW[0] * h * cast
        const py = y + UP[1] * (h + lift) * (1 - cast) + SHADOW[1] * h * cast
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
    })
}

const stroke = (ctx, points, color, width, lift, cast) => {
    ctx.beginPath()
    trace(ctx, points, lift, cast)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
}

const paintPiers = (ctx, road, roads, palette) => {
    const below = roads.filter((other) => other.level < road.level)
    for (let d = 40; d < road.length; d += 118) {
        const foot = locate(road, d, 0)
        const blocked = below.some((other) =>
            other.points.some((p) => Math.hypot(p.x - foot.x, p.y - foot.y) < other.width / 2 + 9)
        )
        if (blocked || foot.h < 16) continue
        stroke(ctx, [{ ...foot, h: 0 }, foot], palette.pier, 9, 0)
    }
}

const paintLevel = (ctx, level, roads, palette) => {
    const current = roads.filter((road) => road.level === level)

    // Soft shadow edges from a few widening strokes.
    for (const road of current) {
        for (const spread of [8, 3, -2, -7]) {
            stroke(ctx, road.points, palette.shadow, road.width + spread, 0, 1)
        }
    }
    for (const road of current) paintPiers(ctx, road, roads, palette)
    for (const road of current) {
        for (let depth = DECK_THICKNESS; depth > 0; depth--) {
            stroke(ctx, road.points, palette.side, road.width, -depth)
        }
        stroke(ctx, road.points, palette.edge, road.width)
        stroke(ctx, road.points, palette.deck, road.width - 3)
        if (road.lanes.length > 1) {
            ctx.setLineDash([12, 14])
            stroke(ctx, road.points, palette.line, 1.4)
            ctx.setLineDash([])
        }
    }
}

const fillShape = (ctx, corners, color) => {
    ctx.beginPath()
    corners.forEach(([x, y]) => ctx.lineTo(x, y))
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
}

const paintBox = (ctx, { road, side }, from, to, width, height, top, wall) => {
    const back = locate(road, from, side)
    const front = locate(road, to, side)
    const length = Math.hypot(front.x - back.x, front.y - back.y)
    const nx = (-(front.y - back.y) / length) * (width / 2)
    const ny = ((front.x - back.x) / length) * (width / 2)
    const outline = (lift) =>
        [[back, 1], [front, 1], [front, -1], [back, -1]].map(([end, sign]) => [
            end.x + nx * sign + UP[0] * (end.h + lift),
            end.y + ny * sign + UP[1] * (end.h + lift),
        ])
    const base = outline(0)
    const roof = outline(height)
    base.forEach((corner, i) => {
        const next = (i + 1) % 4
        fillShape(ctx, [corner, base[next], roof[next], roof[i]], wall)
    })
    fillShape(ctx, roof, top)
}

const paintVehicle = (ctx, vehicle, travelled, palette) => {
    const { road, side, speed, start, truck, accent } = vehicle
    const at = (start + speed * travelled) % (road.length - 50)
    const length = truck ? 40 : 13

    const ground = [locate(road, at, side), locate(road, at + length, side)].map((p) => ({
        ...p, x: p.x + SHADOW[0] * 7, y: p.y + SHADOW[1] * 7,
    }))
    stroke(ctx, ground, palette.vehicleShadow, truck ? 10 : 7, 0)

    if (!truck) {
        paintBox(ctx, vehicle, at, at + length, 7, 5, palette.car, palette.carSide)
        return
    }
    const top = accent ? palette.accent : palette.cargo
    const wall = accent ? palette.accentSide : palette.cargoSide
    // Whichever end is further from the camera is painted first.
    const boxes = [
        () => paintBox(ctx, vehicle, at, at + 29, 10.5, 13, top, wall),
        () => paintBox(ctx, vehicle, at + 31.5, at + 40, 9.5, 9, palette.cargo, palette.cargoSide),
    ]
    const depth = (p) => p.x * SIN + p.y * COS
    if (depth(ground[1]) < depth(ground[0])) boxes.reverse()
    boxes.forEach((paint) => paint())
}

/* ---------- Scene ---------- */

/**
 * Starts the scene on a canvas and keeps it sized to its parent.
 * `setPace(1)` is normal speed, `0` stops the traffic.
 */
export const createInterchange = (canvas, { palette, pace = 1 }) => {
    const ctx = canvas.getContext("2d")
    const roads = createRoads()
    const traffic = createTraffic(roads)
    const trafficByLevel = Array.from({ length: LEVELS }, (_, level) =>
        traffic.filter(({ road }) => road.level === level)
    )

    let layers = []
    let camera = null
    let frame = 0
    let lastTime = 0
    let travelled = 0
    let targetPace = pace
    let currentPace = pace

    const paint = () => {
        if (!camera) return
        layers.forEach((layer, level) => {
            ctx.setTransform(1, 0, 0, 1, 0, 0)
            ctx.drawImage(layer, 0, 0)
            ctx.setTransform(...camera)
            trafficByLevel[level].forEach((vehicle) =>
                paintVehicle(ctx, vehicle, travelled, palette)
            )
        })
    }

    const tick = (time) => {
        const elapsed = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 0
        lastTime = time
        currentPace += (targetPace - currentPace) * Math.min(1, elapsed * 3)
        travelled += elapsed * currentPace
        paint()
        const stopped = targetPace === 0 && currentPace < 0.01
        frame = stopped ? 0 : requestAnimationFrame(tick)
    }

    const run = () => {
        if (frame || (targetPace === 0 && currentPace < 0.01)) return
        lastTime = 0
        frame = requestAnimationFrame(tick)
    }

    const resize = () => {
        const { clientWidth, clientHeight } = canvas.parentElement
        if (!clientWidth || !clientHeight) return
        const ratio = Math.min(2, window.devicePixelRatio || 1)
        const width = Math.round(clientWidth * ratio)
        const height = Math.round(clientHeight * ratio)
        if (canvas.width === width && canvas.height === height && camera) return
        canvas.width = width
        canvas.height = height

        const zoom = Math.max(width / 900, height / 820, 0.62 * ratio)
        camera = [
            zoom * COS, zoom * TILT * SIN,
            -zoom * SIN, zoom * TILT * COS,
            width * 0.5, height * 0.54,
        ]
        layers = Array.from({ length: LEVELS }, (_, level) => {
            const layer = document.createElement("canvas")
            layer.width = width
            layer.height = height
            const layerCtx = layer.getContext("2d")
            if (level === 0) {
                layerCtx.fillStyle = palette.ground
                layerCtx.fillRect(0, 0, width, height)
            }
            layerCtx.setTransform(...camera)
            layerCtx.lineJoin = "round"
            paintLevel(layerCtx, level, roads, palette)
            return layer
        })
        paint()
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas.parentElement)
    resize()
    run()

    return {
        setPace(next) {
            targetPace = next
            run()
        },
        destroy() {
            cancelAnimationFrame(frame)
            observer.disconnect()
        },
    }
}
