import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import './AnimatedBackground.css'

export default function AnimatedBackground() {
  const canvasRef = useRef(null)
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    if (prefersReducedMotion) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId
    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)
    const isMobile = width < 768
    if (isMobile) return
    const isTablet = width < 1024
    const nodeCount = isTablet ? 24 : 46
    const mouse = { x: width / 2, y: height / 2 }

    const nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.38,
      vy: (Math.random() - 0.5) * 0.38,
      r: Math.random() * 1.8 + 1.2,
    }))

    const onResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }

    const onMouseMove = (e) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
    }

    window.addEventListener('resize', onResize)
    window.addEventListener('mousemove', onMouseMove, { passive: true })

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      const px = (mouse.x / width - 0.5) * 14
      const py = (mouse.y / height - 0.5) * 14

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        n.x += n.vx
        n.y += n.vy
        if (n.x < 0 || n.x > width) n.vx *= -1
        if (n.y < 0 || n.y > height) n.vy *= -1

        const nx = n.x + px
        const ny = n.y + py

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j]
          const dx = nx - (m.x + px)
          const dy = ny - (m.y + py)
          const dist = Math.hypot(dx, dy)
          if (dist < 145) {
            ctx.strokeStyle = `rgba(118, 87, 255, ${(1 - dist / 145) * 0.28})`
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(nx, ny)
            ctx.lineTo(m.x + px, m.y + py)
            ctx.stroke()
          }
        }

        ctx.fillStyle = i % 2 === 0 ? 'rgba(55, 213, 255, 0.75)' : 'rgba(168, 85, 247, 0.75)'
        ctx.beginPath()
        ctx.arc(nx, ny, n.r, 0, Math.PI * 2)
        ctx.fill()
      }

      animId = requestAnimationFrame(draw)
    }

    animId = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('mousemove', onMouseMove)
    }
  }, [prefersReducedMotion])

  return (
    <div className="dm-bg-root" aria-hidden="true">
      <div className="dm-bg-grid" />
      <canvas ref={canvasRef} className="dm-bg-canvas" />

      <div className="dm-3d-stage">
        <motion.div
          className="dm-3d-sphere dm-3d-sphere-1"
          animate={prefersReducedMotion ? undefined : { y: [-12, 14, -12], rotateZ: [0, 10, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="dm-3d-sphere dm-3d-sphere-2"
          animate={prefersReducedMotion ? undefined : { y: [10, -14, 10], scale: [1, 1.06, 1] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="dm-3d-ring"
          animate={prefersReducedMotion ? undefined : { rotateX: [58, 66, 58], rotateZ: [0, 360] }}
          transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="dm-3d-cube"
          animate={prefersReducedMotion ? undefined : { rotateY: [0, 180, 360], y: [-8, 8, -8] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
    </div>
  )
}
