"use client"

import { useState, useEffect } from "react"

export default function Home() {
  const today = new Date()

  const [year, setYear] = useState(today.getFullYear().toString())
  const [month, setMonth] = useState((today.getMonth() + 1).toString())
  const [names, setNames] = useState<string[]>(["", "", "", "", ""])
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme")
    if (savedTheme === "dark") {
      setDark(true)
      document.body.classList.add("dark")
    }
  }, [])

  const toggleTheme = () => {
    const newTheme = !dark
    setDark(newTheme)

    if (newTheme) {
      document.body.classList.add("dark")
      localStorage.setItem("theme", "dark")
    } else {
      document.body.classList.remove("dark")
      localStorage.setItem("theme", "light")
    }
  }

  const handleGenerate = async () => {
    const filtered = names.filter(n => n.trim() !== "")

    if (!year || !month || filtered.length === 0) {
      alert("Please enter at least one employee name.")
      return
    }

    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        year,
        month,
        names: filtered
      })
    })

    const data = await res.json()

    data.files.forEach((file: any) => {
      const link = document.createElement("a")
      link.href = file.url
      link.download = file.filename
      link.click()
    })
  }

  return (
    <div className="container">
      <div className="header">
        <h1>HUIBOSI Timesheet Generation App</h1>
        <button className="themeBtn" onClick={toggleTheme}>
          {dark ? "Light Mode" : "Dark Mode"}
        </button>
      </div>

      <label>Year</label>
      <input
        type="number"
        value={year}
        onChange={e => setYear(e.target.value)}
      />

      <label>Month</label>
      <input
        type="number"
        value={month}
        onChange={e => setMonth(e.target.value)}
      />

      <h3>Employee Names</h3>

      {names.map((name, i) => (
        <input
          key={i}
          placeholder={`Employee ${i + 1}`}
          value={name}
          onChange={e => {
            const arr = [...names]
            arr[i] = e.target.value
            setNames(arr)
          }}
        />
      ))}

      <button className="generateBtn" onClick={handleGenerate}>
        Generate Timesheets
      </button>
    </div>
  )
}