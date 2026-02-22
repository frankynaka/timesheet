import { NextResponse } from "next/server"
import * as XLSX from "xlsx"
import dayjs from "dayjs"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"

export const runtime = "nodejs"

// Exclude weekends
function isWeekend(date: dayjs.Dayjs) {
  const d = date.day()
  return d === 0 || d === 6
}

// Generate realistic working time
function generateWorkTime() {
  const startHour = 8 + Math.random() * 4   // 8–12
  const workHours = 7.5 + Math.random() * 3 // 7.5–10.5
  const endHour = startHour + workHours

  return {
    start: `${Math.floor(startHour)}:00`,
    end: `${Math.floor(endHour)}:00`,
    hours: parseFloat(workHours.toFixed(2))
  }
}

export async function POST(req: Request) {
  const { year, month, names } = await req.json()
  const files: any[] = []

  for (const name of names) {

    const daysInMonth = dayjs(`${year}-${month}-01`).daysInMonth()
    const rows: any[] = []
    let totalHours = 0

    for (let i = 1; i <= daysInMonth; i++) {
      const date = dayjs(`${year}-${month}-${i}`)
      if (isWeekend(date)) continue

      const { start, end, hours } = generateWorkTime()
      totalHours += hours

      rows.push([
        date.format("YYYY/MM/DD"),
        start,
        end,
        hours
      ])
    }

    totalHours = parseFloat(totalHours.toFixed(2))

    // =========================
    // Excel
    // =========================

    const sheetData = [
      ["MONTHLY TIMESHEET"],
      [],
      ["Employee Name:", name],
      ["Month:", dayjs(`${year}-${month}-01`).format("MMMM YYYY")],
      [],
      ["Date", "Start Time", "End Time", "Working Hours"],
      ...rows,
      [],
      ["Total Monthly Hours", "", "", totalHours]
    ]

    const worksheet = XLSX.utils.aoa_to_sheet(sheetData)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, "Timesheet")

    const xlsxBase64 = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "base64"
    })

    // =========================
    // PDF
    // =========================

    const doc = new jsPDF()
    doc.setFontSize(16)
    doc.text("MONTHLY TIMESHEET", 14, 18)

    doc.setFontSize(12)
    doc.text(`Employee Name: ${name}`, 14, 28)
    doc.text(`Month: ${dayjs(`${year}-${month}-01`).format("MMMM YYYY")}`, 14, 36)

    autoTable(doc, {
      startY: 45,
      head: [["Date", "Start Time", "End Time", "Working Hours"]],
      body: rows,
      foot: [["Total Monthly Hours", "", "", totalHours]]
    })

    const pdfBase64 = doc.output("datauristring")

    files.push({
      filename: `${name}_${year}_${month}.xlsx`,
      url: `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${xlsxBase64}`
    })

    files.push({
      filename: `${name}_${year}_${month}.pdf`,
      url: pdfBase64
    })
  }

  return NextResponse.json({ files })
}