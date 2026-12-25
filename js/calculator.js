
(function () {
  "use strict";

  function calculate(data) {
    const quantity = Number(data.quantity);
    const materials = Number(data.materials) || 0;
    const labor = Number(data.labor) || 0;
    const packaging = Number(data.packaging) || 0;
    const otherCosts = Number(data.otherCosts) || 0;
    const fixedExpenses = Number(data.fixedExpenses) || 0;
    const fees = Number(data.fees) || 0;
    const profitMargin = Number(data.profitMargin) || 0;

    const values = [
      materials,
      labor,
      packaging,
      otherCosts,
      fixedExpenses,
      fees,
      profitMargin
    ];

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Informe uma quantidade válida.");
    }

    if (values.some(value => !Number.isFinite(value) || value < 0)) {
      throw new Error("Os valores não podem ser negativos ou inválidos.");
    }

    if (fees >= 100 || profitMargin >= 100) {
      throw new Error("Taxas e margem devem ser menores que 100%.");
    }

    const feeRate = fees / 100;
    const marginRate = profitMargin / 100;

    if (feeRate + marginRate >= 1) {
      throw new Error(
        "A soma das taxas e da margem precisa ser menor que 100%."
      );
    }

    const totalCost =
      materials +
      labor +
      packaging +
      otherCosts +
      fixedExpenses;

    const unitCost = totalCost / quantity;

    const recommendedPrice =
      unitCost / (1 - feeRate - marginRate);

    const breakEvenPrice =
      unitCost / (1 - feeRate);

    const unitProfit =
      recommendedPrice * (1 - feeRate) - unitCost;

    const totalProfit = unitProfit * quantity;

    return {
      quantity,
      totalCost,
      unitCost,
      recommendedPrice,
      breakEvenPrice,
      unitProfit,
      totalProfit,
      fees,
      profitMargin
    };
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL"
    }).format(value);
  }

  window.PrecificaCalculator = {
    calculate,
    formatCurrency
  };
})();
