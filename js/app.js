
(function () {
  "use strict";

  const form = document.getElementById("pricingForm");

  if (!form) {
    console.error("Formulário de precificação não encontrado.");
    return;
  }

  const $ = (id) => document.getElementById(id);

  let lastCalculation = null;

  function getFormData() {
    return {
      productName: $("productName").value.trim(),
      businessType: $("businessType").value,
      quantity: $("quantity").value,
      materials: $("materials").value,
      labor: $("labor").value,
      packaging: $("packaging").value,
      otherCosts: $("otherCosts").value,
      fixedExpenses: $("fixedExpenses").value,
      fees: $("fees").value,
      profitMargin: $("profitMargin").value
    };
  }

  function showResult(data, result) {
    $("resultProductName").textContent = data.productName;

    $("recommendedPrice").textContent =
      PrecificaCalculator.formatCurrency(result.recommendedPrice);

    $("unitCost").textContent =
      PrecificaCalculator.formatCurrency(result.unitCost);

    $("breakEvenPrice").textContent =
      PrecificaCalculator.formatCurrency(result.breakEvenPrice);

    $("unitProfit").textContent =
      PrecificaCalculator.formatCurrency(result.unitProfit);

    $("totalProfit").textContent =
      PrecificaCalculator.formatCurrency(result.totalProfit);

    $("resultSection").classList.remove("hidden");

    lastCalculation = {
      ...data,
      ...result
    };

    $("resultSection").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  function updateDashboard() {
    const calculations = PrecificaStorage.getAll();

    $("totalCalculations").textContent = calculations.length;

    if (calculations.length === 0) {
      $("lastPrice").textContent = "R$ 0,00";
      $("lastProfit").textContent = "R$ 0,00";
      return;
    }

    $("lastPrice").textContent =
      PrecificaCalculator.formatCurrency(
        calculations[0].recommendedPrice
      );

    $("lastProfit").textContent =
      PrecificaCalculator.formatCurrency(
        calculations[0].totalProfit
      );
  }

  function renderHistory() {
    const historyList = $("historyList");
    const calculations = PrecificaStorage.getAll();

    historyList.replaceChildren();

    if (calculations.length === 0) {
      const message = document.createElement("p");
      message.textContent = "Nenhum cálculo salvo ainda.";
      historyList.appendChild(message);
      return;
    }

    calculations.forEach((item) => {
      const card = document.createElement("div");
      card.className = "history-item";

      const information = document.createElement("div");
      information.className = "history-info";

      const name = document.createElement("h3");
      name.textContent = item.productName || "Sem nome";

      const date = document.createElement("p");
      date.textContent = item.savedAt
        ? new Date(item.savedAt).toLocaleDateString("pt-BR")
        : "";

      const price = document.createElement("p");
      price.textContent =
        "Preço: " +
        PrecificaCalculator.formatCurrency(item.recommendedPrice);

      const profit = document.createElement("p");
      profit.textContent =
        "Lucro total: " +
        PrecificaCalculator.formatCurrency(item.totalProfit);

      information.append(name, date, price, profit);

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "delete-calculation";
      deleteButton.textContent = "Excluir";

      deleteButton.addEventListener("click", () => {
        const confirmed = window.confirm(
          "Deseja excluir este cálculo do histórico?"
        );

        if (confirmed) {
          PrecificaStorage.remove(item.id);
          renderHistory();
          updateDashboard();
        }
      });

      card.append(information, deleteButton);
      historyList.appendChild(card);
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    try {
      const data = getFormData();

      if (!data.productName) {
        throw new Error("Informe o nome do produto ou serviço.");
      }

      const result = PrecificaCalculator.calculate(data);

      showResult(data, result);
    } catch (error) {
      window.alert(error.message);
    }
  });

  $("saveCalculation").addEventListener("click", () => {
    if (!lastCalculation) {
      window.alert("Faça um cálculo antes de salvar.");
      return;
    }

    try {
      PrecificaStorage.save(lastCalculation);

      updateDashboard();
      renderHistory();

      window.alert("Cálculo salvo com sucesso!");
    } catch (error) {
      window.alert(error.message);
    }
  });

  $("newCalculation").addEventListener("click", () => {
    form.reset();

    lastCalculation = null;

    $("resultSection").classList.add("hidden");

    form.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });

  const menuButton = $("menuButton");
  const navigation = $("navigation");

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const isActive = navigation.classList.toggle("active");

      menuButton.setAttribute("aria-expanded", String(isActive));
    });

    navigation.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        navigation.classList.remove("active");
        menuButton.setAttribute("aria-expanded", "false");
      }
    });
  }

  updateDashboard();
  renderHistory();
})();
