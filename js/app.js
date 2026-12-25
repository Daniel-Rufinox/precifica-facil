
(function () {
  "use strict";

  const $ = function (id) {
    return document.getElementById(id);
  };

  const form = $("pricingForm");

  if (!form) {
    console.error("Formulário não encontrado.");
    return;
  }

  let lastCalculation = null;

  function getFormData() {
    const fields = [
      "productName",
      "businessType",
      "quantity",
      "materials",
      "labor",
      "packaging",
      "freight",
      "otherCosts",
      "energyKwh",
      "energyRate",
      "waterM3",
      "waterRate",
      "gasCylinderPrice",
      "gasCylinderHours",
      "gasHoursUsed",
      "monthlyRent",
      "monthlyInternet",
      "monthlyMaintenance",
      "monthlyDepreciation",
      "monthlyOtherFixed",
      "monthlyUnits",
      "fees",
      "profitMargin"
    ];

    const data = {};

    fields.forEach(function (field) {
      data[field] = $(field).value;
    });

    return data;
  }

  function showResult(data, result) {
    $("resultProductName").textContent =
      data.productName;

    $("recommendedPrice").textContent =
      PrecificaCalculator.formatCurrency(
        result.recommendedPrice
      );

    $("unitCost").textContent =
      PrecificaCalculator.formatCurrency(
        result.unitCost
      );

    $("breakEvenPrice").textContent =
      PrecificaCalculator.formatCurrency(
        result.breakEvenPrice
      );

    $("unitProfit").textContent =
      PrecificaCalculator.formatCurrency(
        result.unitProfit
      );

    $("totalProfit").textContent =
      PrecificaCalculator.formatCurrency(
        result.totalProfit
      );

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

    $("totalCalculations").textContent =
      calculations.length;

    if (calculations.length === 0) {
      $("lastPrice").textContent = "R$ 0,00";
      $("lastProfit").textContent = "R$ 0,00";
      return;
    }

    $("lastPrice").textContent =
      PrecificaCalculator.formatCurrency(
        Number(calculations[0].recommendedPrice) || 0
      );

    $("lastProfit").textContent =
      PrecificaCalculator.formatCurrency(
        Number(calculations[0].totalProfit) || 0
      );
  }

  function createHistoryCard(item) {
    const card = document.createElement("article");

    card.className = "history-item";

    const information = document.createElement("div");

    information.className = "history-info";

    const name = document.createElement("h3");

    name.textContent =
      item.productName || "Sem nome";

    const date = document.createElement("p");

    date.textContent = item.savedAt
      ? new Date(item.savedAt).toLocaleDateString("pt-BR")
      : "Data não disponível";

    const price = document.createElement("p");

    price.textContent =
      "Preço recomendado: " +
      PrecificaCalculator.formatCurrency(
        Number(item.recommendedPrice) || 0
      );

    const cost = document.createElement("p");

    cost.textContent =
      "Custo total: " +
      PrecificaCalculator.formatCurrency(
        Number(item.totalCost) || 0
      );

    const profit = document.createElement("p");

    profit.textContent =
      "Lucro total: " +
      PrecificaCalculator.formatCurrency(
        Number(item.totalProfit) || 0
      );

    information.append(
      name,
      date,
      price,
      cost,
      profit
    );

    // DETALHAMENTO DOS CUSTOS
    const details = document.createElement("details");

    const summary = document.createElement("summary");

    summary.textContent = "Ver composição dos custos";

    details.appendChild(summary);

    const breakdown = item.costBreakdown || {};

    const detailFields = [
      ["Materiais", breakdown.materials],
      ["Mão de obra", breakdown.labor],
      ["Embalagens", breakdown.packaging],
      ["Frete", breakdown.freight],
      ["Outros custos", breakdown.otherCosts],
      ["Energia elétrica", breakdown.energy],
      ["Água", breakdown.water],
      ["Gás", breakdown.gas],
      ["Despesas fixas rateadas", breakdown.fixedExpenses]
    ];

    detailFields.forEach(function (field) {
      const line = document.createElement("p");

      line.textContent =
        field[0] + ": " +
        PrecificaCalculator.formatCurrency(
          Number(field[1]) || 0
        );

      details.appendChild(line);
    });

    information.appendChild(details);

    const deleteButton = document.createElement("button");

    deleteButton.type = "button";

    deleteButton.className = "delete-calculation";

    deleteButton.textContent = "Excluir";

    deleteButton.addEventListener("click", function () {
      const confirmed = window.confirm(
        "Deseja realmente excluir este cálculo?"
      );

      if (!confirmed) {
        return;
      }

      try {
        PrecificaStorage.remove(item.id);

        renderHistory();
        updateDashboard();

      } catch (error) {
        window.alert(error.message);
      }
    });

    card.append(
      information,
      deleteButton
    );

    return card;
  }

  function renderHistory() {
    const historyList = $("historyList");

    const calculations = PrecificaStorage.getAll();

    historyList.replaceChildren();

    if (calculations.length === 0) {
      const empty = document.createElement("div");

      empty.className = "empty-state";

      const icon = document.createElement("span");

      icon.textContent = "📊";

      const message = document.createElement("p");

      message.textContent =
        "Nenhum cálculo salvo até o momento.";

      empty.append(icon, message);

      historyList.appendChild(empty);

      return;
    }

    calculations.forEach(function (item) {
      historyList.appendChild(
        createHistoryCard(item)
      );
    });
  }

  // REALIZAR CÁLCULO
  form.addEventListener("submit", function (event) {
    event.preventDefault();

    try {
      const data = getFormData();

      if (!data.productName.trim()) {
        throw new Error(
          "Informe o nome do produto ou serviço."
        );
      }

      const result =
        PrecificaCalculator.calculate(data);

      showResult(data, result);

    } catch (error) {
      window.alert(error.message);
    }
  });

  // SALVAR CÁLCULO
  $("saveCalculation").addEventListener(
    "click",
    function () {
      if (!lastCalculation) {
        window.alert(
          "Faça um cálculo antes de salvar."
        );

        return;
      }

      try {
        PrecificaStorage.save(lastCalculation);

        updateDashboard();
        renderHistory();

        window.alert(
          "Cálculo salvo com sucesso!"
        );

      } catch (error) {
        window.alert(error.message);
      }
    }
  );

  // NOVO CÁLCULO
  $("newCalculation").addEventListener(
    "click",
    function () {
      form.reset();

      lastCalculation = null;

      $("resultSection").classList.add("hidden");

      form.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  );

  // MENU PARA CELULAR
  const menuButton = $("menuButton");

  const navigation = $("navigation");

  if (menuButton && navigation) {
    menuButton.addEventListener(
      "click",
      function () {
        const active =
          navigation.classList.toggle("active");

        menuButton.setAttribute(
          "aria-expanded",
          String(active)
        );
      }
    );

    navigation.addEventListener(
      "click",
      function (event) {
        if (event.target.closest("a")) {
          navigation.classList.remove("active");

          menuButton.setAttribute(
            "aria-expanded",
            "false"
          );
        }
      }
    );
  }

  // INICIALIZAÇÃO
  updateDashboard();

  renderHistory();

})();
