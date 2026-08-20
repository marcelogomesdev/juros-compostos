'use strict';

const STORAGE_KEYS = {
  simulations: 'compound-interest-simulations-v1',
  theme: 'compound-interest-theme-v1',
  draft: 'compound-interest-draft-v1'
};

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2
});

const numberFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const elements = {
  form: document.querySelector('#simulationForm'),
  initialValue: document.querySelector('#initialValue'),
  monthlyContribution: document.querySelector('#monthlyContribution'),
  interestRate: document.querySelector('#interestRate'),
  ratePeriod: document.querySelector('#ratePeriod'),
  investmentPeriod: document.querySelector('#investmentPeriod'),
  periodUnit: document.querySelector('#periodUnit'),
  simulationName: document.querySelector('#simulationName'),
  totalInvested: document.querySelector('#totalInvested'),
  totalInterest: document.querySelector('#totalInterest'),
  finalAmount: document.querySelector('#finalAmount'),
  resultPeriod: document.querySelector('#resultPeriod'),
  tableBody: document.querySelector('#monthlyTableBody'),
  tableSearch: document.querySelector('#tableSearch'),
  tableEmptyState: document.querySelector('#tableEmptyState'),
  toggleTableButton: document.querySelector('#toggleTableButton'),
  saveButton: document.querySelector('#saveButton'),
  pdfButton: document.querySelector('#pdfButton'),
  clearButton: document.querySelector('#clearButton'),
  themeToggle: document.querySelector('#themeToggle'),
  savedSimulations: document.querySelector('#savedSimulations'),
  historyEmptyState: document.querySelector('#historyEmptyState'),
  clearHistoryButton: document.querySelector('#clearHistoryButton'),
  toast: document.querySelector('#toast'),
  modal: document.querySelector('#confirmModal'),
  modalMessage: document.querySelector('#modalMessage'),
  modalCancel: document.querySelector('#modalCancel'),
  modalConfirm: document.querySelector('#modalConfirm'),
  chartCanvas: document.querySelector('#evolutionChart')
};

let currentSimulation = null;
let evolutionChart = null;
let showAllRows = false;
let pendingConfirmation = null;
let toastTimer = null;

function parseLocaleNumber(value) {
  if (typeof value === 'number') return value;
  const normalized = String(value)
    .trim()
    .replace(/\s/g, '')
    .replace(/R\$/gi, '')
    .replace(/\./g, '')
    .replace(',', '.');
  return Number(normalized);
}

function formatInputMoney(value) {
  const numericValue = parseLocaleNumber(value);
  if (!Number.isFinite(numericValue)) return '';
  return numberFormatter.format(Math.max(0, numericValue));
}

function formatRate(value) {
  const numericValue = parseLocaleNumber(value);
  if (!Number.isFinite(numericValue)) return '';
  return numberFormatter.format(Math.max(0, numericValue));
}

function getFormData() {
  return {
    initialValue: parseLocaleNumber(elements.initialValue.value),
    monthlyContribution: parseLocaleNumber(elements.monthlyContribution.value),
    interestRate: parseLocaleNumber(elements.interestRate.value),
    ratePeriod: elements.ratePeriod.value,
    investmentPeriod: Number(elements.investmentPeriod.value),
    periodUnit: elements.periodUnit.value,
    name: elements.simulationName.value.trim()
  };
}

function validateForm(data) {
  const errors = {};

  if (!Number.isFinite(data.initialValue) || data.initialValue < 0) {
    errors.initialValue = 'Informe um valor inicial válido, igual ou maior que zero.';
  }
  if (!Number.isFinite(data.monthlyContribution) || data.monthlyContribution < 0) {
    errors.monthlyContribution = 'Informe um aporte mensal válido, igual ou maior que zero.';
  }
  if (data.initialValue === 0 && data.monthlyContribution === 0) {
    errors.initialValue = 'Informe um valor inicial ou um aporte mensal.';
    errors.monthlyContribution = 'Informe um valor inicial ou um aporte mensal.';
  }
  if (!Number.isFinite(data.interestRate) || data.interestRate < 0 || data.interestRate > 1000) {
    errors.interestRate = 'Informe uma taxa entre 0% e 1.000%.';
  }
  if (!Number.isInteger(data.investmentPeriod) || data.investmentPeriod < 1 || data.investmentPeriod > 1200) {
    errors.investmentPeriod = 'Informe um período inteiro entre 1 e 1.200.';
  }

  renderFieldErrors(errors);
  return Object.keys(errors).length === 0;
}

function renderFieldErrors(errors) {
  ['initialValue', 'monthlyContribution', 'interestRate', 'investmentPeriod'].forEach((field) => {
    const input = elements[field];
    const errorElement = document.querySelector(`#${field}Error`);
    const message = errors[field] || '';
    errorElement.textContent = message;
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  });
}

function calculateSimulation(data) {
  const months = data.periodUnit === 'years' ? data.investmentPeriod * 12 : data.investmentPeriod;
  const monthlyRate = data.ratePeriod === 'annual'
    ? Math.pow(1 + data.interestRate / 100, 1 / 12) - 1
    : data.interestRate / 100;

  let balance = data.initialValue;
  let totalInvested = data.initialValue;
  const rows = [];

  for (let month = 1; month <= months; month += 1) {
    const startingBalance = balance;
    const interest = startingBalance * monthlyRate;
    balance = startingBalance + interest + data.monthlyContribution;
    totalInvested += data.monthlyContribution;

    rows.push({
      month,
      startingBalance,
      contribution: data.monthlyContribution,
      interest,
      totalInvested,
      balance
    });
  }

  return {
    ...data,
    months,
    monthlyRate,
    totalInvested,
    totalInterest: balance - totalInvested,
    finalAmount: balance,
    rows,
    calculatedAt: new Date().toISOString()
  };
}

function renderSimulation(simulation) {
  currentSimulation = simulation;
  elements.totalInvested.textContent = currencyFormatter.format(simulation.totalInvested);
  elements.totalInterest.textContent = currencyFormatter.format(simulation.totalInterest);
  elements.finalAmount.textContent = currencyFormatter.format(simulation.finalAmount);
  elements.resultPeriod.textContent = `Em ${simulation.months} ${simulation.months === 1 ? 'mês' : 'meses'}`;
  renderTable();
  renderChart(simulation);
}

function renderTable() {
  if (!currentSimulation) return;
  const searchTerm = elements.tableSearch.value.trim().toLowerCase();
  let rows = currentSimulation.rows.filter((row) => `mês ${row.month}`.includes(searchTerm) || String(row.month).includes(searchTerm));

  if (!showAllRows && !searchTerm) rows = rows.slice(0, 12);

  elements.tableBody.innerHTML = rows.map((row) => `
    <tr>
      <td>Mês ${row.month}</td>
      <td>${currencyFormatter.format(row.startingBalance)}</td>
      <td>${currencyFormatter.format(row.contribution)}</td>
      <td>${currencyFormatter.format(row.interest)}</td>
      <td>${currencyFormatter.format(row.totalInvested)}</td>
      <td><strong>${currencyFormatter.format(row.balance)}</strong></td>
    </tr>
  `).join('');

  elements.tableEmptyState.hidden = rows.length > 0;
  elements.toggleTableButton.hidden = currentSimulation.rows.length <= 12 || Boolean(searchTerm);
  elements.toggleTableButton.textContent = showAllRows ? 'Mostrar 12 meses' : 'Mostrar todos';
}

function renderChart(simulation) {
  const labels = ['Início', ...simulation.rows.map((row) => row.month)];
  const investedData = [simulation.initialValue, ...simulation.rows.map((row) => row.totalInvested)];
  const balanceData = [simulation.initialValue, ...simulation.rows.map((row) => row.balance)];
  const css = getComputedStyle(document.documentElement);
  const textColor = css.getPropertyValue('--muted').trim();
  const borderColor = css.getPropertyValue('--border').trim();
  const primaryColor = css.getPropertyValue('--primary').trim();

  if (evolutionChart) evolutionChart.destroy();

  evolutionChart = new Chart(elements.chartCanvas, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Total investido',
          data: investedData,
          borderColor: '#94a3b8',
          backgroundColor: 'rgba(148, 163, 184, 0.10)',
          borderWidth: 2,
          pointRadius: labels.length > 60 ? 0 : 2,
          tension: 0.25,
          fill: false
        },
        {
          label: 'Patrimônio acumulado',
          data: balanceData,
          borderColor: primaryColor,
          backgroundColor: 'rgba(15, 118, 110, 0.12)',
          borderWidth: 3,
          pointRadius: labels.length > 60 ? 0 : 2,
          tension: 0.25,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: (items) => items[0].label === 'Início' ? 'Início' : `Mês ${items[0].label}`,
            label: (context) => `${context.dataset.label}: ${currencyFormatter.format(context.parsed.y)}`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: textColor,
            maxTicksLimit: 12,
            callback(value) {
              const label = this.getLabelForValue(value);
              return label === 'Início' ? label : `${label}m`;
            }
          }
        },
        y: {
          beginAtZero: true,
          grid: { color: borderColor },
          ticks: {
            color: textColor,
            callback: (value) => new Intl.NumberFormat('pt-BR', { notation: 'compact', style: 'currency', currency: 'BRL' }).format(value)
          }
        }
      }
    }
  });
}

function saveDraft() {
  const draft = {
    initialValue: elements.initialValue.value,
    monthlyContribution: elements.monthlyContribution.value,
    interestRate: elements.interestRate.value,
    ratePeriod: elements.ratePeriod.value,
    investmentPeriod: elements.investmentPeriod.value,
    periodUnit: elements.periodUnit.value,
    name: elements.simulationName.value
  };
  localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(draft));
}

function loadDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(STORAGE_KEYS.draft));
    if (!draft) return;
    elements.initialValue.value = draft.initialValue ?? elements.initialValue.value;
    elements.monthlyContribution.value = draft.monthlyContribution ?? elements.monthlyContribution.value;
    elements.interestRate.value = draft.interestRate ?? elements.interestRate.value;
    elements.ratePeriod.value = draft.ratePeriod ?? elements.ratePeriod.value;
    elements.investmentPeriod.value = draft.investmentPeriod ?? elements.investmentPeriod.value;
    elements.periodUnit.value = draft.periodUnit ?? elements.periodUnit.value;
    elements.simulationName.value = draft.name ?? '';
  } catch {
    localStorage.removeItem(STORAGE_KEYS.draft);
  }
}

function getSavedSimulations() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.simulations)) || [];
  } catch {
    return [];
  }
}

function saveCurrentSimulation() {
  if (!currentSimulation) return;
  const saved = getSavedSimulations();
  const record = {
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    name: currentSimulation.name || `Simulação de ${new Date().toLocaleDateString('pt-BR')}`,
    initialValue: currentSimulation.initialValue,
    monthlyContribution: currentSimulation.monthlyContribution,
    interestRate: currentSimulation.interestRate,
    ratePeriod: currentSimulation.ratePeriod,
    investmentPeriod: currentSimulation.investmentPeriod,
    periodUnit: currentSimulation.periodUnit,
    months: currentSimulation.months,
    totalInvested: currentSimulation.totalInvested,
    totalInterest: currentSimulation.totalInterest,
    finalAmount: currentSimulation.finalAmount,
    savedAt: new Date().toISOString()
  };

  saved.unshift(record);
  localStorage.setItem(STORAGE_KEYS.simulations, JSON.stringify(saved.slice(0, 20)));
  renderSavedSimulations();
  showToast('Simulação salva no navegador.');
}

function renderSavedSimulations() {
  const saved = getSavedSimulations();
  elements.historyEmptyState.hidden = saved.length > 0;
  elements.clearHistoryButton.hidden = saved.length === 0;
  elements.savedSimulations.innerHTML = saved.map((item) => `
    <article class="saved-card">
      <div class="saved-card-header">
        <div>
          <h3>${escapeHtml(item.name)}</h3>
          <time datetime="${item.savedAt}">${new Date(item.savedAt).toLocaleString('pt-BR')}</time>
        </div>
      </div>
      <strong>${currencyFormatter.format(item.finalAmount)}</strong>
      <p>${item.months} meses · ${numberFormatter.format(item.interestRate)}% ${item.ratePeriod === 'annual' ? 'a.a.' : 'a.m.'}</p>
      <div class="saved-card-actions">
        <button type="button" data-load-id="${item.id}">Carregar</button>
        <button type="button" class="delete-saved" data-delete-id="${item.id}">Excluir</button>
      </div>
    </article>
  `).join('');
}

function loadSavedSimulation(id) {
  const item = getSavedSimulations().find((saved) => saved.id === id);
  if (!item) return;

  elements.initialValue.value = formatInputMoney(item.initialValue);
  elements.monthlyContribution.value = formatInputMoney(item.monthlyContribution);
  elements.interestRate.value = formatRate(item.interestRate);
  elements.ratePeriod.value = item.ratePeriod;
  elements.investmentPeriod.value = item.investmentPeriod;
  elements.periodUnit.value = item.periodUnit;
  elements.simulationName.value = item.name;
  calculateFromForm();
  document.querySelector('#simulador').scrollIntoView({ behavior: 'smooth' });
  showToast('Simulação carregada.');
}

function deleteSavedSimulation(id) {
  const item = getSavedSimulations().find((saved) => saved.id === id);
  if (!item) return;
  openConfirmation(`Excluir a simulação “${item.name}”?`, () => {
    const updated = getSavedSimulations().filter((saved) => saved.id !== id);
    localStorage.setItem(STORAGE_KEYS.simulations, JSON.stringify(updated));
    renderSavedSimulations();
    showToast('Simulação excluída.');
  });
}

function clearHistory() {
  openConfirmation('Excluir todas as simulações salvas? Esta ação não poderá ser desfeita.', () => {
    localStorage.removeItem(STORAGE_KEYS.simulations);
    renderSavedSimulations();
    showToast('Histórico removido.');
  });
}

function calculateFromForm() {
  const data = getFormData();
  if (!validateForm(data)) {
    showToast('Revise os campos destacados.');
    return false;
  }
  const simulation = calculateSimulation(data);
  renderSimulation(simulation);
  saveDraft();
  return true;
}

function clearForm() {
  openConfirmation('Limpar os campos e restaurar os valores iniciais?', () => {
    elements.form.reset();
    elements.initialValue.value = '10.000,00';
    elements.monthlyContribution.value = '500,00';
    elements.interestRate.value = '10,00';
    elements.investmentPeriod.value = '10';
    elements.simulationName.value = '';
    elements.tableSearch.value = '';
    showAllRows = false;
    localStorage.removeItem(STORAGE_KEYS.draft);
    calculateFromForm();
    showToast('Simulador restaurado.');
  });
}

function exportPdf() {
  if (!currentSimulation && !calculateFromForm()) return;
  if (!window.jspdf?.jsPDF) {
    showToast('Não foi possível carregar o gerador de PDF. Verifique sua conexão.');
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const title = currentSimulation.name || 'Simulação de Juros Compostos';
  const rateLabel = currentSimulation.ratePeriod === 'annual' ? 'ao ano' : 'ao mês';

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.text(title, 14, 18);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(90);
  doc.text(`Gerado em ${new Date().toLocaleString('pt-BR')}`, 14, 25);

  doc.setTextColor(20);
  doc.setFontSize(11);
  doc.text(`Valor inicial: ${currencyFormatter.format(currentSimulation.initialValue)}`, 14, 36);
  doc.text(`Aporte mensal: ${currencyFormatter.format(currentSimulation.monthlyContribution)}`, 14, 43);
  doc.text(`Taxa: ${numberFormatter.format(currentSimulation.interestRate)}% ${rateLabel}`, 14, 50);
  doc.text(`Período: ${currentSimulation.months} meses`, 14, 57);

  doc.setFillColor(15, 118, 110);
  doc.roundedRect(14, 65, 182, 30, 3, 3, 'F');
  doc.setTextColor(255);
  doc.setFont('helvetica', 'bold');
  doc.text(`Montante final: ${currencyFormatter.format(currentSimulation.finalAmount)}`, 20, 77);
  doc.setFont('helvetica', 'normal');
  doc.text(`Total investido: ${currencyFormatter.format(currentSimulation.totalInvested)}`, 20, 86);
  doc.text(`Total de juros: ${currencyFormatter.format(currentSimulation.totalInterest)}`, 108, 86);

  const chartImage = elements.chartCanvas.toDataURL('image/png', 1.0);
  doc.addImage(chartImage, 'PNG', 14, 103, 182, 72);

  doc.autoTable({
    startY: 184,
    head: [['Mês', 'Saldo inicial', 'Aporte', 'Juros', 'Investido', 'Saldo']],
    body: currentSimulation.rows.map((row) => [
      row.month,
      currencyFormatter.format(row.startingBalance),
      currencyFormatter.format(row.contribution),
      currencyFormatter.format(row.interest),
      currencyFormatter.format(row.totalInvested),
      currencyFormatter.format(row.balance)
    ]),
    styles: { fontSize: 7, cellPadding: 1.7 },
    headStyles: { fillColor: [15, 118, 110] },
    alternateRowStyles: { fillColor: [241, 247, 246] },
    margin: { left: 14, right: 14 }
  });

  const fileName = `${slugify(title) || 'juros-compostos'}-${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(fileName);
  showToast('PDF gerado com sucesso.');
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const dark = theme === 'dark';
  elements.themeToggle.querySelector('.theme-icon').textContent = dark ? '☀' : '☾';
  elements.themeToggle.setAttribute('aria-label', dark ? 'Ativar modo claro' : 'Ativar modo escuro');
  localStorage.setItem(STORAGE_KEYS.theme, theme);
  if (currentSimulation && window.Chart) renderChart(currentSimulation);
}

function initializeTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.theme);
  const preferred = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  applyTheme(saved || preferred);
}

function openConfirmation(message, callback) {
  pendingConfirmation = callback;
  elements.modalMessage.textContent = message;
  elements.modal.hidden = false;
  elements.modalConfirm.focus();
}

function closeConfirmation() {
  elements.modal.hidden = true;
  pendingConfirmation = null;
}

function showToast(message) {
  clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.add('show');
  toastTimer = setTimeout(() => elements.toast.classList.remove('show'), 2800);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function slugify(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function bindEvents() {
  elements.form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (calculateFromForm()) showToast('Simulação atualizada.');
  });

  elements.form.addEventListener('input', saveDraft);
  elements.form.addEventListener('change', saveDraft);

  [elements.initialValue, elements.monthlyContribution].forEach((input) => {
    input.addEventListener('blur', () => { input.value = formatInputMoney(input.value); });
  });
  elements.interestRate.addEventListener('blur', () => { elements.interestRate.value = formatRate(elements.interestRate.value); });

  elements.tableSearch.addEventListener('input', renderTable);
  elements.toggleTableButton.addEventListener('click', () => {
    showAllRows = !showAllRows;
    renderTable();
  });
  elements.saveButton.addEventListener('click', saveCurrentSimulation);
  elements.pdfButton.addEventListener('click', exportPdf);
  elements.clearButton.addEventListener('click', clearForm);
  elements.clearHistoryButton.addEventListener('click', clearHistory);
  elements.themeToggle.addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });

  elements.savedSimulations.addEventListener('click', (event) => {
    const loadButton = event.target.closest('[data-load-id]');
    const deleteButton = event.target.closest('[data-delete-id]');
    if (loadButton) loadSavedSimulation(loadButton.dataset.loadId);
    if (deleteButton) deleteSavedSimulation(deleteButton.dataset.deleteId);
  });

  elements.modalCancel.addEventListener('click', closeConfirmation);
  elements.modalConfirm.addEventListener('click', () => {
    const callback = pendingConfirmation;
    closeConfirmation();
    if (callback) callback();
  });
  elements.modal.addEventListener('click', (event) => {
    if (event.target.matches('[data-close-modal]')) closeConfirmation();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !elements.modal.hidden) closeConfirmation();
  });
}

function initialize() {
  initializeTheme();
  loadDraft();
  bindEvents();
  renderSavedSimulations();

  const tryInitialCalculation = () => {
    if (window.Chart) calculateFromForm();
    else setTimeout(tryInitialCalculation, 80);
  };
  tryInitialCalculation();
}

document.addEventListener('DOMContentLoaded', initialize);
