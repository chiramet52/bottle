// Initialize
let entries = []
let selectedPeriod = "day"
let selectedDate = new Date().toISOString().split("T")[0]

// Load data from localStorage
function loadData() {
  const savedEntries = localStorage.getItem("bottleEntries")
  if (savedEntries) {
    entries = JSON.parse(savedEntries)
  }
  updateStats()
  renderTable()
}

// Save data to localStorage
function saveData() {
  localStorage.setItem("bottleEntries", JSON.stringify(entries))
}

// Set initial date
document.getElementById("selectedDate").value = selectedDate

// Form submission
document.getElementById("entryForm").addEventListener("submit", (e) => {
  e.preventDefault()

  const firstName = document.getElementById("firstName").value
  const lastName = document.getElementById("lastName").value
  const studentId = document.getElementById("studentId").value
  const score = Number(document.getElementById("score").value)
  const bottleCount = Number(document.getElementById("bottleCount").value)
  const bottleType = document.getElementById("bottleType").value
  const bottleSize = document.getElementById("bottleSize").value

  const newEntry = {
    id: Date.now().toString(),
    firstName,
    lastName,
    studentId,
    score,
    bottleCount,
    bottleType,
    bottleSize,
    date: new Date().toISOString().split("T")[0],
    timestamp: Date.now(),
  }

  entries.push(newEntry)
  saveData()
  updateStats()
  renderTable()

  // Reset form except student info
  document.getElementById("score").value = ""
  document.getElementById("bottleCount").value = ""
  document.getElementById("bottleType").value = "พลาสติก"
  document.getElementById("bottleSize").value = "เล็ก"
})

// Period tabs
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"))
    btn.classList.add("active")
    selectedPeriod = btn.dataset.period
    updateStats()
    renderTable()
  })
})

// Date selector
document.getElementById("selectedDate").addEventListener("change", (e) => {
  selectedDate = e.target.value
  updateStats()
  renderTable()
})

// Filter entries by period
function filterEntries(period, date) {
  return entries.filter((entry) => {
    const entryDate = new Date(entry.date)
    const targetDate = new Date(date)

    if (period === "day") {
      return entry.date === date
    } else if (period === "month") {
      return entryDate.getMonth() === targetDate.getMonth() && entryDate.getFullYear() === targetDate.getFullYear()
    } else {
      return entryDate.getFullYear() === targetDate.getFullYear()
    }
  })
}

// Update statistics
function updateStats() {
  const filtered = filterEntries(selectedPeriod, selectedDate)

  const totalScore = filtered.reduce((sum, entry) => sum + entry.score, 0)
  const totalBottles = filtered.reduce((sum, entry) => sum + entry.bottleCount, 0)

  const bottlesByType = {}
  filtered.forEach((entry) => {
    bottlesByType[entry.bottleType] = (bottlesByType[entry.bottleType] || 0) + entry.bottleCount
  })

  document.getElementById("totalScore").textContent = totalScore.toLocaleString()
  document.getElementById("scoreSubtitle").textContent = `${filtered.length} รายการ`
  document.getElementById("totalBottles").textContent = totalBottles.toLocaleString()
  document.getElementById("bottleTypes").textContent = Object.keys(bottlesByType).length

  const bottleTypesDetail =
    Object.entries(bottlesByType)
      .map(([type, count]) => `${type}: ${count}`)
      .join(", ") || "ไม่มีข้อมูล"
  document.getElementById("bottleTypesDetail").textContent = bottleTypesDetail

  renderChart(filtered)
}

// Render chart (simple bar visualization)
function renderChart(filtered) {
  const canvas = document.getElementById("statsChart")
  const ctx = canvas.getContext("2d")

  // Set canvas size
  canvas.width = canvas.offsetWidth
  canvas.height = 300

  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  if (filtered.length === 0) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.5)"
    ctx.font = "16px sans-serif"
    ctx.textAlign = "center"
    ctx.fillText("ไม่มีข้อมูล", canvas.width / 2, canvas.height / 2)
    return
  }

  // Group by date
  const dataByDate = {}
  filtered.forEach((entry) => {
    if (!dataByDate[entry.date]) {
      dataByDate[entry.date] = { score: 0, bottles: 0 }
    }
    dataByDate[entry.date].score += entry.score
    dataByDate[entry.date].bottles += entry.bottleCount
  })

  const dates = Object.keys(dataByDate).sort()
  const maxScore = Math.max(...dates.map((d) => dataByDate[d].score))
  const maxBottles = Math.max(...dates.map((d) => dataByDate[d].bottles))
  const maxValue = Math.max(maxScore, maxBottles)

  // Draw bars
  const barWidth = Math.min(60, (canvas.width - 100) / dates.length / 2 - 10)
  const chartHeight = canvas.height - 60

  dates.forEach((date, index) => {
    const x = 80 + index * (barWidth * 2 + 20)
    const scoreHeight = (dataByDate[date].score / maxValue) * chartHeight
    const bottlesHeight = (dataByDate[date].bottles / maxValue) * chartHeight

    // Score bar (green)
    ctx.fillStyle = "rgba(132, 204, 22, 0.8)"
    ctx.fillRect(x, canvas.height - 40 - scoreHeight, barWidth, scoreHeight)

    // Bottles bar (blue)
    ctx.fillStyle = "rgba(59, 130, 246, 0.8)"
    ctx.fillRect(x + barWidth + 5, canvas.height - 40 - bottlesHeight, barWidth, bottlesHeight)

    // Date label
    ctx.fillStyle = "white"
    ctx.font = "12px sans-serif"
    ctx.textAlign = "center"
    ctx.fillText(
      new Date(date).toLocaleDateString("th-TH", { day: "2-digit", month: "2-digit" }),
      x + barWidth,
      canvas.height - 20,
    )
  })

  // Legend
  ctx.fillStyle = "rgba(132, 204, 22, 0.8)"
  ctx.fillRect(20, 20, 20, 20)
  ctx.fillStyle = "white"
  ctx.font = "14px sans-serif"
  ctx.textAlign = "left"
  ctx.fillText("คะแนน", 45, 35)

  ctx.fillStyle = "rgba(59, 130, 246, 0.8)"
  ctx.fillRect(20, 50, 20, 20)
  ctx.fillStyle = "white"
  ctx.fillText("ขวด", 45, 65)
}

// Render table
function renderTable() {
  const filtered = filterEntries(selectedPeriod, selectedDate)
  const tableContainer = document.getElementById("dataTable")

  if (filtered.length === 0) {
    tableContainer.innerHTML = '<div class="empty-state">ไม่มีข้อมูลในช่วงเวลาที่เลือก</div>'
    return
  }

  // Group by student
  const studentGroups = {}
  filtered.forEach((entry) => {
    const key = `${entry.firstName}-${entry.lastName}-${entry.studentId}`
    if (!studentGroups[key]) {
      studentGroups[key] = {
        firstName: entry.firstName,
        lastName: entry.lastName,
        studentId: entry.studentId,
        entries: [],
      }
    }
    studentGroups[key].entries.push(entry)
  })

  let html = ""
  Object.values(studentGroups).forEach((group) => {
    html += `
            <div class="student-group">
                <div class="student-header">
                    ${group.firstName} ${group.lastName} (${group.studentId})
                </div>
                ${group.entries
                  .map(
                    (entry) => `
                    <div class="entry-item">
                        <div class="entry-details">
                            <div class="entry-field">
                                <div class="entry-label">วันที่</div>
                                <div class="entry-value">${new Date(entry.date).toLocaleDateString("th-TH")}</div>
                            </div>
                            <div class="entry-field">
                                <div class="entry-label">คะแนน</div>
                                <div class="entry-value">${entry.score}</div>
                            </div>
                            <div class="entry-field">
                                <div class="entry-label">จำนวนขวด</div>
                                <div class="entry-value">${entry.bottleCount}</div>
                            </div>
                            <div class="entry-field">
                                <div class="entry-label">ประเภท</div>
                                <div class="entry-value">${entry.bottleType}</div>
                            </div>
                            <div class="entry-field">
                                <div class="entry-label">ขนาด</div>
                                <div class="entry-value">${entry.bottleSize}</div>
                            </div>
                        </div>
                        <button class="btn-delete" onclick="deleteEntry('${entry.id}')">
                            <svg class="icon-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </button>
                    </div>
                `,
                  )
                  .join("")}
            </div>
        `
  })

  tableContainer.innerHTML = html
}

// Delete entry
function deleteEntry(id) {
  entries = entries.filter((entry) => entry.id !== id)
  saveData()
  updateStats()
  renderTable()
}

// Initialize on load
loadData()