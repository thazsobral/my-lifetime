// A variável do setInterval será guardada para que possamos limpá-la e evitar múltiplos loops.
let intervalId = null;

function orchestrator () {
  // Limpa o intervalo anterior se ele existir
  if (intervalId) {
    clearInterval(intervalId);
  }
  
  // Roda a função init() imediatamente
  init();

  // Configura o novo intervalo de 1 segundo
  intervalId = setInterval(function () {
    init();
  }, 1000);
}

function init () {
  const dateOfBirthInput = document.getElementById('date-of-birth');
  const expectedLifeInput = document.getElementById('expected-life');
  
  const dateOfBirth = new Date(dateOfBirthInput.value);
  const expectedLife = parseInt(expectedLifeInput.value, 10);

  // Se a data de nascimento não for válida, para a execução.
  if (isNaN(dateOfBirth.getTime())) {
    document.getElementById('time-life-board').innerText = 'Digite sua data de nascimento';
    document.getElementById('board').innerText = '';
    document.getElementById('life-graph').innerHTML = ''; // Limpa o gráfico
    return;
  }
  
  const now = new Date();
  const diference = now.getTime() - dateOfBirth.getTime();
  
  // --- Cálculos de Tempo Vivido ---
  const timesArounded = calculeAllTimesArounded(diference);
  printTimesArounded(timesArounded);

  const allIimes = calculeAllTimes(diference);
  const runningTime = calculeRunningTime(allIimes);
  printTotalTime(runningTime);

  // --- Lógica do Gráfico de Bolinhas ---
  if (!isNaN(expectedLife) && expectedLife > 0) {
    createLifeGraph(timesArounded.years, expectedLife);
  } else {
    document.getElementById('life-graph').innerHTML = '';
  }
}

// NOVO: Função para criar o gráfico de bolinhas
function createLifeGraph (yearsLived, expectedLife) {
  const container = document.getElementById('life-graph-container');
  const graphContainer = document.getElementById('life-graph');
  graphContainer.innerHTML = ''; // Limpa o container antes de recriar

  const yearsRemaining = Math.max(0, expectedLife - yearsLived);

  // 1. Bolinhas para Anos Vividos (Cor 1 - Vermelha)
  for (let i = 0; i < yearsLived; i++) {
    const dot = document.createElement('div');
    dot.className = 'life-dot lived';
    dot.title = `Ano ${i + 1} vivido`;
    graphContainer.appendChild(dot);
  }

  // 2. Bolinhas para Anos Restantes (Cor 2 - Cinza)
  for (let i = 0; i < yearsRemaining; i++) {
    const dot = document.createElement('div');
    dot.className = 'life-dot remaining';
    dot.title = `Ano ${yearsLived + i + 1} restante (estimado)`;
    graphContainer.appendChild(dot);
  }
  
  // 3. Adiciona legenda ao gráfico
  const legend = document.createElement('div');
  legend.className = 'graph-legend';
  legend.innerHTML = `
    <span class="legend-item"><span class="legend-color lived"></span> Anos Vividos (${yearsLived})</span>
    <span class="legend-item"><span class="legend-color remaining"></span> Anos Restantes (${yearsRemaining} estimados)</span>
  `;
  graphContainer.prepend(legend);
  container.appendChild(graphContainer);
}


// As funções abaixo permanecem as mesmas ou são levemente ajustadas para melhor prática:

function calculeAllTimesArounded (millisecondes) {
  const timesArounded = {}; // Preferível 'const timesArounded = {}' ao invés de 'new Object'
  
  timesArounded.seconds = aroundFloorTime(millisecondes / 1000);
  timesArounded.minutes = aroundFloorTime(timesArounded.seconds / 60);
  timesArounded.hours = aroundFloorTime(timesArounded.minutes / 60);
  timesArounded.days = aroundFloorTime(timesArounded.hours / 24);
  timesArounded.weeks = aroundFloorTime(timesArounded.days / 7);
  // Cálculo de meses mais preciso: anos * 12
  timesArounded.years = aroundFloorTime(timesArounded.days / 365.25); // Usando 365.25 para considerar bissextos
  timesArounded.months = aroundFloorTime(timesArounded.years * 12);
  
  return timesArounded;
}

function calculeAllTimes (millisecondes) {
  const allIimes = {}; // Preferível 'const allIimes = {}' ao invés de 'new Object'
  
  allIimes.seconds = millisecondes / 1000;
  allIimes.minutes = allIimes.seconds / 60;
  allIimes.hours = allIimes.minutes / 60;
  allIimes.days = allIimes.hours / 24;
  allIimes.weeks = allIimes.days / 7;
  allIimes.years = allIimes.days / 365.25; // Usando 365.25
  allIimes.months = allIimes.years * 12; // Meses baseado em anos
  
  return allIimes;
}

function calculeRunningTime (times) {
  const runningTime = {}; // Preferível 'const runningTime = {}'
  let timeLeft = times.seconds;

  // Constantes em segundos
  const SECONDS_IN_YEAR = 60 * 60 * 24 * 365.25;
  const SECONDS_IN_MONTH = SECONDS_IN_YEAR / 12; // Mês médio
  const SECONDS_IN_WEEK = 60 * 60 * 24 * 7;
  const SECONDS_IN_DAY = 60 * 60 * 24;
  const SECONDS_IN_HOUR = 60 * 60;
  const SECONDS_IN_MINUTE = 60;
  
  // Ajustando a lógica para ser mais precisa com os valores flutuantes
  // O cálculo de meses, semanas e dias a partir de anos inteiros é complexo.
  // Vou manter sua lógica original, mas usando as constantes para clareza.
  // OBS: Essa forma de calcular meses/semanas/dias residuais não é 100% precisa
  // pois a duração de meses e anos varia, mas reflete sua intenção de quebrar o tempo.

  runningTime.years = aroundFloorTime(timeLeft / SECONDS_IN_YEAR);
  timeLeft -= runningTime.years * SECONDS_IN_YEAR;
  
  // Nota: Meses médios para o cálculo restante
  runningTime.months = aroundFloorTime(timeLeft / SECONDS_IN_MONTH);
  timeLeft -= runningTime.months * SECONDS_IN_MONTH;

  runningTime.weeks = aroundFloorTime(timeLeft / SECONDS_IN_WEEK);
  timeLeft -= runningTime.weeks * SECONDS_IN_WEEK;
  
  runningTime.days = aroundFloorTime(timeLeft / SECONDS_IN_DAY);
  timeLeft -= runningTime.days * SECONDS_IN_DAY;
  
  runningTime.hours = aroundFloorTime(timeLeft / SECONDS_IN_HOUR);
  timeLeft -= runningTime.hours * SECONDS_IN_HOUR;
  
  runningTime.minutes = aroundFloorTime(timeLeft / SECONDS_IN_MINUTE);
  timeLeft -= runningTime.minutes * SECONDS_IN_MINUTE;
  
  runningTime.seconds = aroundFloorTime(timeLeft);

  return runningTime;
}

function aroundFloorTime (value) {
  return Math.floor(value);
}

// A função calculeDiference não está sendo usada e pode ser removida se não for necessária.

function printTimesArounded (times) {
  const text = `Ou seja:\nEm segundos: ${times.seconds.toLocaleString()}\nEm minutos: ${times.minutes.toLocaleString()}\nEm horas: ${times.hours.toLocaleString()}\nEm dias: ${times.days.toLocaleString()}\nEm semanas aprox.: ${times.weeks.toLocaleString()}\nEm meses aprox.: ${times.months.toLocaleString()}\nEm anos aprox.: ${times.years.toLocaleString()}`;
  
  document.getElementById('board').innerText = text;
}

function printTotalTime (times) {
  const text = `Você tem ${times.years} anos, ${times.months} meses, ${times.weeks} semanas, ${times.days} dias, ${times.hours} horas, ${times.minutes} minutos e ${times.seconds} segundos de vida.`;
  
  document.getElementById('time-life-board').innerText = text;
}