const binId = '69d503f0856a68218909f7f5'; // 你的 Bin ID
const masterKey = '$2a$10$ZF6.ipuaKIsSjeq2V6Yd2O7h/csMCnFKZ4wGgFYb0mO5XKxX7okN2'; // Master Key
const jsonbinUrl = `https://api.jsonbin.io/v3/b/${binId}/latest`;

async function fetchData() {
    try {
        const res = await fetch(jsonbinUrl, { headers: { 'X-Master-Key': masterKey } });
        const data = await res.json();
        return data.record || [];
    } catch (e) {
        console.error(e);
        return [];
    }
}

// 统计前10题
function countAnswers(data) {
    const stats = {};
    for (let i = 1; i <= 10; i++) stats[`问题${i}`] = {};
    stats['问题11'] = [];

    data.forEach((entry, index) => {
        const answers = entry.answers;
        for (let q = 1; q <= 10; q++) {
            const key = `问题${q}`;
            const ans = answers[key] || '未选择';
            stats[key][ans] = (stats[key][ans] || 0) + 1;
        }
        if (answers['问题11'] && answers['问题11'] !== '无') {
            stats['问题11'].push(`${index + 1}: ${answers['问题11']}`);
        }
    });

    return stats;
}

// 渲染图表
function renderCharts(stats) {
    const container = document.getElementById('charts');
    container.innerHTML = '';

    for (let i = 1; i <= 10; i++) {
        const key = `问题${i}`;
        const labels = Object.keys(stats[key]);
        const data = Object.values(stats[key]);

        const canvas = document.createElement('canvas');
        canvas.className = 'chart-container';
        container.appendChild(document.createElement('h2')).textContent = key;
        container.appendChild(canvas);

        new Chart(canvas, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: '人数',
                    data,
                    backgroundColor: 'rgba(54, 162, 235, 0.7)'
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, precision:0 }
                }
            }
        });
    }

    // 问题11列表
    const ul = document.getElementById('open-ended');
    ul.innerHTML = '';
    stats['问题11'].forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
    });
}

async function main() {
    const data = await fetchData();
    const stats = countAnswers(data);
    renderCharts(stats);
}

main();