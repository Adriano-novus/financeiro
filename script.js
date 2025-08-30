const form = document.getElementById("form-conta");
const lista = document.getElementById("lista-contas");

function salvarContas() {
  localStorage.setItem("contas", lista.innerHTML);
}

function carregarContas() {
  const contasSalvas = localStorage.getItem("contas");
  if (contasSalvas) {
    lista.innerHTML = contasSalvas;
  }
}

carregarContas();

form.addEventListener("submit", function (e) {
  e.preventDefault();

  const nome = document.getElementById("nome").value;
  const valor = parseFloat(document.getElementById("valor").value);
  const vencimento = document.getElementById("vencimento").value;
  const recorrente = document.getElementById("recorrente").value;
  const parcelas = parseInt(document.getElementById("parcelas").value) || 1;

  for (let i = 0; i < parcelas; i++) {
    const vencimentoParcela = new Date(vencimento);
    vencimentoParcela.setMonth(vencimentoParcela.getMonth() + i);

    const item = document.createElement("li");
    item.innerHTML = `
      <span>${nome} - R$${valor.toFixed(2)} - ${vencimentoParcela.toLocaleDateString()} (${recorrente})</span>
      <div>
        <button onclick="marcarPago(this)">✅</button>
        <button onclick="excluirConta(this)">🗑️</button>
      </div>
    `;
    item.dataset.vencimento = vencimentoParcela.toISOString().split("T")[0];

    lista.appendChild(item);
  }

  salvarContas();
  form.reset();
});

function marcarPago(botao) {
  const item = botao.closest("li");
  item.classList.toggle("pago");
  salvarContas();
}

function excluirConta(botao) {
  const item = botao.closest("li");
  item.remove();
  salvarContas();
}

setInterval(() => {
  const hoje = new Date();
  const itens = document.querySelectorAll("#lista-contas li");

  itens.forEach(item => {
    const dataTexto = item.dataset.vencimento;
    if (dataTexto) {
      const dataConta = new Date(dataTexto);
      const diff = Math.floor((dataConta - hoje) / (1000 * 60 * 60 * 24));

      item.classList.remove("alerta", "vencido");

      if (diff === 0) {
        item.classList.add("alerta");
      } else if (diff < 0 && !item.classList.contains("pago")) {
        item.classList.add("vencido");
      }
    }
  });
}, 5000);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js")
    .then(() => console.log("Service Worker registrado"))
    .catch(err => console.error("Erro ao registrar SW:", err));
}