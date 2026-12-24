const rangeSelect = document.querySelector('#range-select');
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const exactCurrency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const integer = new Intl.NumberFormat('en-US');

const dailySales = Array.from({ length: 90 }, (_, index) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - (89 - index));
  const wave = Math.sin(index * 0.39) * 0.22 + Math.cos(index * 0.17) * 0.13;
  const weekend = date.getDay() === 0 || date.getDay() === 6 ? 1.18 : 1;
  const revenue = Math.round((185 + index * 2.4 + wave * 115) * weekend);
  return { date, revenue, orders: Math.max(2, Math.round(revenue / (43 + (index % 5) * 3))), items: Math.max(3, Math.round(revenue / 24)) };
});

const products = [
  { name: 'Linen Market Tote', detail: 'Home & accessories', sales: 124, revenue: 4216, icon: '👜', tint: 'sand' },
  { name: 'Ceramic Pour-over Set', detail: 'Kitchen', sales: 87, revenue: 3915, icon: '☕', tint: 'rose' },
  { name: 'Everyday Candle', detail: 'Home fragrance', sales: 73, revenue: 1825, icon: '🕯️', tint: 'lavender' },
  { name: 'Botanical Tea Towel', detail: 'Home & accessories', sales: 61, revenue: 1525, icon: '🌿', tint: 'sage' }
];

const recentOrders = [
  { id: '#1048', date: 'Today, 10:42 AM', customer: 'Olivia Martin', status: 'Paid', total: 86.00 },
  { id: '#1047', date: 'Today, 9:18 AM', customer: 'Noah Williams', status: 'Paid', total: 124.50 },
  { id: '#1046', date: 'Yesterday, 4:31 PM', customer: 'Ava Johnson', status: 'Pending', total: 42.00 },
  { id: '#1045', date: 'Yesterday, 1:07 PM', customer: 'Liam Brown', status: 'Paid', total: 68.25 },
  { id: '#1044', date: 'Dec 21, 11:52 AM', customer: 'Mia Davis', status: 'Paid', total: 95.00 }
];

const formatDate = (date, options) => new Intl.DateTimeFormat('en-US', options).format(date);
const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);
const percentChange = (current, previous) => previous === 0 ? 0 : Math.round(((current - previous) / previous) * 100);

function renderTrend(elementId, change) {
  const element = document.getElementById(elementId);
  const sign = change > 0 ? '+' : '';
  element.textContent = `${sign}${change}%`;
  element.classList.toggle('down', change < 0);
}

function renderChart(rows) {
  const values = rows.map(row => row.revenue);
  const max = Math.ceil(Math.max(...values) / 100) * 100;
  const points = values.map((value, index) => {
    const x = rows.length === 1 ? 380 : (index / (rows.length - 1)) * 760;
    const y = 208 - (value / max) * 196;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  document.getElementById('chart-line').setAttribute('points', points);
  document.getElementById('chart-area').setAttribute('points', `0,208 ${points} 760,208`);
  document.getElementById('y-max').textContent = currency.format(max);
  document.getElementById('y-mid').textContent = currency.format(max / 2);
  const labelIndexes = [...new Set([0, Math.floor((rows.length - 1) / 2), rows.length - 1])];
  document.getElementById('chart-labels').innerHTML = labelIndexes.map(index => `<span>${formatDate(rows[index].date, { month: 'short', day: 'numeric' })}</span>`).join('');
}

function renderProducts() {
  const maxSales = Math.max(...products.map(product => product.sales));
  document.getElementById('product-list').innerHTML = products.map(product => `
    <div class="product-row">
      <div class="product-thumb" aria-hidden="true">${product.icon}</div>
      <div><div class="product-name">${product.name}</div><div class="product-quantity">${product.sales} sold · ${product.detail}</div></div>
      <div class="product-sales">${exactCurrency.format(product.revenue)}</div>
      <div class="product-bar" aria-hidden="true"><span style="width:${Math.round(product.sales / maxSales * 100)}%"></span></div>
    </div>`).join('');
}

function renderOrders() {
  document.getElementById('orders-body').innerHTML = recentOrders.map(order => `
    <tr><td>${order.id}</td><td>${order.date}</td><td>${order.customer}</td><td><span class="status ${order.status.toLowerCase()}">${order.status}</span></td><td class="align-right">${exactCurrency.format(order.total)}</td></tr>`).join('');
}

function renderDashboard() {
  const days = Number(rangeSelect.value);
  const current = dailySales.slice(-days);
  const previous = dailySales.slice(-days * 2, -days);
  const sales = sum(current, 'revenue');
  const orders = sum(current, 'orders');
  const items = sum(current, 'items');
  const priorSales = sum(previous, 'revenue');
  const priorOrders = sum(previous, 'orders');

  document.getElementById('sales-value').textContent = currency.format(sales);
  document.getElementById('orders-value').textContent = integer.format(orders);
  document.getElementById('aov-value').textContent = exactCurrency.format(sales / orders);
  document.getElementById('items-value').textContent = integer.format(items);
  document.getElementById('chart-total').textContent = currency.format(sales);
  document.getElementById('chart-period').textContent = `Last ${days} days`;
  document.getElementById('date-caption').textContent = `Here’s what’s happening with your store over the last ${days} days.`;
  renderTrend('sales-trend', percentChange(sales, priorSales));
  renderTrend('orders-trend', percentChange(orders, priorOrders));
  renderChart(current);
}

function exportReport() {
  const days = Number(rangeSelect.value);
  const rows = dailySales.slice(-days);
  const csv = ['Date,Sales,Orders,Items sold', ...rows.map(row => `${formatDate(row.date, { year: 'numeric', month: '2-digit', day: '2-digit' })},${row.revenue},${row.orders},${row.items}`)].join('\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  link.download = `sample-sales-${days}-days.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

rangeSelect.addEventListener('change', renderDashboard);
document.getElementById('export-button').addEventListener('click', exportReport);
renderProducts();
renderOrders();
renderDashboard();
