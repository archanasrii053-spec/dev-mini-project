const fileInput = document.getElementById('fileInput');
const loadSample = document.getElementById('loadSample');
const predictBtn = document.getElementById('predictBtn');
const status = document.getElementById('status');
let crimeData = [];
let chart;

// Parse CSV file
function parseCSV(text) {
  const data = Papa.parse(text, { header: true, dynamicTyping: true }).data;
  return data.map(row => ({
    date: new Date(row.date),
    count: Number(row.count)
  })).filter(r => !isNaN(r.date) && !isNaN(r.count));
}

// Draw chart
function drawChart(data) {
  const ctx = document.getElementById('crimeChart').getContext('2d');
  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.map(d => d.date.toISOString().split('T')[0]),
      datasets: [{
        label: 'Crime Count',
        data: data.map(d => d.count),
        borderColor: '#1a73e8',
        fill: false,
        tension: 0.3
      }]
    }
  });
}

// File upload
fileInput.addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = evt => {
    crimeData = parseCSV(evt.target.result);
    drawChart(crimeData);
    status.textContent = '✅ Data Loaded Successfully';
  };
  reader.readAsText(file);
});

// Load sample data
loadSample.addEventListener('click', async () => {
  const response = await fetch('sample_crime.csv');
  const text = await response.text();
  crimeData = parseCSV(text);
  drawChart(crimeData);
  status.textContent = '✅ Sample Data Loaded';
});

// Simple average-based prediction
predictBtn.addEventListener('click', () => {
  if (!crimeData.length) {
    status.textContent = '⚠️ Please load data first!';
    return;
  }
  const lastCount = crimeData.map(d => d.count);
  const avgChange = (lastCount[lastCount.length-1] - lastCount[0]) / lastCount.length;
  const nextMonth = new Date(crimeData[crimeData.length-1].date);
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  const predictedCount = Math.round(lastCount[lastCount.length-1] + avgChange);
  crimeData.push({ date: nextMonth, count: predictedCount });

  drawChart(crimeData);
  status.textContent = `🔮 Predicted crime count for ${nextMonth.toISOString().split('T')[0]}: ${predictedCount}`;
});
