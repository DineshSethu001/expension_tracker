import React, { useEffect, useRef } from 'react'

export function PieChart({ data, size = 220 }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !data || data.length === 0) return

    const ctx = canvas.getContext('2d')
    const total = data.reduce((sum, item) => sum + item.value, 0)
    const center = size / 2
    const radius = center - 14
    let startAngle = -Math.PI / 2

    ctx.clearRect(0, 0, size, size)

    data.forEach((item) => {
      const slice = (item.value / total) * Math.PI * 2
      ctx.beginPath()
      ctx.moveTo(center, center)
      ctx.arc(center, center, radius, startAngle, startAngle + slice)
      ctx.closePath()
      ctx.fillStyle = item.color
      ctx.fill()

      startAngle += slice
    })

    // draw inner circle for doughnut look
    ctx.fillStyle = '#141416'
    ctx.beginPath()
    ctx.arc(center, center, radius * 0.55, 0, Math.PI * 2)
    ctx.fill()
  }, [data, size])

  if (!data || data.length === 0) {
    return <div className="piechart-empty">No data for chart</div>
  }

  return <canvas className="piechart" width={size} height={size} ref={canvasRef} aria-label="Expense breakdown chart" />
}
