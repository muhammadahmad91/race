"use client"

import { useEffect, useRef, useState } from "react"
import { randomLane, randomId } from "@/lib/engine"
import type { Obstacle } from "@/types"

const HEIGHT = 600

export default function RacingGame() {
  const [carX, setCarX] = useState(140)
  const [obstacles, setObstacles] = useState<Obstacle[]>([])
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)

  const speedRef = useRef(6)
  const frameRef = useRef<number>(0)

  // 🚗 Controls
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        setCarX((p) => Math.max(p - 80, 60))
      }
      if (e.key === "ArrowRight") {
        setCarX((p) => Math.min(p + 80, 220))
      }
    }

    window.addEventListener("keydown", handle)
    return () => window.removeEventListener("keydown", handle)
  }, [])

  // 🧠 GAME LOOP
  useEffect(() => {
    if (gameOver) return

    const loop = () => {
      setObstacles((prev) => {
        let updated = prev.map((o) => ({
          ...o,
          y: o.y + speedRef.current
        }))

        updated = updated.filter((o) => o.y < HEIGHT + 100)

        if (Math.random() < 0.03) {
          updated.push({
            id: randomId(),
            x: randomLane(),
            y: -80
          })
        }

        return updated
      })

      frameRef.current = requestAnimationFrame(loop)
    }

    frameRef.current = requestAnimationFrame(loop)

    return () => cancelAnimationFrame(frameRef.current)
  }, [gameOver])

  // 💥 COLLISION
  useEffect(() => {
    const hit = obstacles.some(
      (o) => o.y > 500 && o.y < 560 && o.x === carX
    )

    if (hit) setGameOver(true)
  }, [obstacles, carX])

  // 📈 SCORE
  useEffect(() => {
    if (gameOver) return

    const timer = setInterval(() => {
      setScore((s) => {
        const newScore = s + 1
        if (newScore % 10 === 0) speedRef.current += 0.5
        return newScore
      })
    }, 500)

    return () => clearInterval(timer)
  }, [gameOver])

  const reset = () => {
    setCarX(140)
    setObstacles([])
    setScore(0)
    setGameOver(false)
    speedRef.current = 6
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center">

      <h1 className="text-3xl font-bold mb-2">PRO Racing Game 🏎️</h1>
      <p className="mb-2">Score: {score}</p>

      {gameOver && (
        <button
          onClick={reset}
          className="mb-4 px-4 py-2 bg-white text-black rounded"
        >
          Restart
        </button>
      )}

      {/* TRACK */}
      <div className="relative w-[300px] h-[600px] bg-gray-900 overflow-hidden rounded-xl border border-zinc-700">

        {/* ROAD LINES */}
        <div className="absolute inset-0">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-10 bg-white opacity-30"
              style={{
                left: "50%",
                top: `${i * 60}px`,
                transform: "translateX(-50%)"
              }}
            />
          ))}
        </div>

        {/* SIDE LINES */}
        <div className="absolute left-[60px] top-0 w-1 h-full bg-yellow-500 opacity-40" />
        <div className="absolute left-[220px] top-0 w-1 h-full bg-yellow-500 opacity-40" />

        {/* 🚗 PLAYER CAR (ICON) */}
        <div
          className="absolute bottom-10 w-10 h-20 rounded-md"
          style={{ left: carX }}
        >
          <div className="w-full h-full bg-gradient-to-b from-blue-400 to-blue-700 rounded-md shadow-lg relative">
            
            {/* windows */}
            <div className="absolute top-2 left-1 w-8 h-4 bg-cyan-200 opacity-60 rounded"></div>

            {/* headlights */}
            <div className="absolute bottom-1 left-1 w-2 h-2 bg-yellow-300 rounded-full"></div>
            <div className="absolute bottom-1 right-1 w-2 h-2 bg-yellow-300 rounded-full"></div>

          </div>
        </div>

        {/* 🚙 ENEMY CARS (ICON) */}
        {obstacles.map((o) => (
          <div
            key={o.id}
            className="absolute w-10 h-20 rounded-md"
            style={{ left: o.x, top: o.y }}
          >
            <div className="w-full h-full bg-gradient-to-b from-red-400 to-red-700 rounded-md shadow-lg relative">
              
              <div className="absolute top-2 left-1 w-8 h-4 bg-white opacity-40 rounded"></div>

              <div className="absolute bottom-1 left-1 w-2 h-2 bg-black rounded-full"></div>
              <div className="absolute bottom-1 right-1 w-2 h-2 bg-black rounded-full"></div>

            </div>
          </div>
        ))}

      </div>

    </div>
  )
}