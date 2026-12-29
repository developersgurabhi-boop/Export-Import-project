import { useEffect, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import { createInterchange } from "./interchange"

const PALETTE = {
    ground: "#2340e0",
    deck: "#4461f5",
    edge: "#7d93ff",
    side: "#172cae",
    pier: "#1a31bb",
    line: "#8fa2ff",
    shadow: "rgba(8, 16, 96, 0.17)",
    vehicleShadow: "rgba(8, 16, 96, 0.4)",
    cargo: "#ffffff",
    cargoSide: "#b9c4ff",
    accent: "#ffd84a",
    accentSide: "#c99a10",
    car: "#0d1a70",
    carSide: "#091250",
}

const BUSY_PACE = 4

const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Decorative traffic model. The traffic speeds up while `busy`. */
const InterchangeScene = ({ busy = false }) => {
    const canvasRef = useRef(null)
    const sceneRef = useRef(null)
    const [paused, setPaused] = useState(prefersReducedMotion)

    useEffect(() => {
        const scene = createInterchange(canvasRef.current, { palette: PALETTE, pace: 0 })
        sceneRef.current = scene
        return () => scene.destroy()
    }, [])

    useEffect(() => {
        sceneRef.current.setPace(paused ? 0 : busy ? BUSY_PACE : 1)
    }, [paused, busy])

    const Icon = paused ? Play : Pause

    return (
        <div className="login-scene">
            <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
            <button
                type="button"
                onClick={() => setPaused(!paused)}
                aria-label={paused ? "Play background animation" : "Pause background animation"}
                className="absolute right-3 bottom-3 flex size-11 items-center justify-center rounded-full bg-(--login-blue-deep) text-white outline-none transition-colors hover:bg-(--login-ink) focus-visible:ring-3 focus-visible:ring-white"
            >
                <Icon className="size-4" aria-hidden="true" />
            </button>
        </div>
    )
}

export default InterchangeScene
