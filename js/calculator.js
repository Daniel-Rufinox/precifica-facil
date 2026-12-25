
(function () {
  "use strict";

  function numberValue(value) {
    if (value === null || value === undefined || value === "") {
      return 0;
    }

    return Number(value);
  }

  function calculate(data) {
    const fields = [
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

    const values = {};

    fields.forEach(function (field) {
      values[field] = numberValue(data[field]);
    });

    // VALIDAÇÃO DOS VALORES
    for (const field of fields) {
      if (!Number.isFinite(values[field]) || values[field] < 0) {
        throw new Error(
          "Verifique os valores informados. Não são permitidos números negativos."
        );
      }
    }

    const quantity = values.quantity;

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Informe uma quantidade válida, maior que zero.");
    }

    const fees = values.fees;
    const profitMargin = values.profitMargin;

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

    // CUSTOS DIRETOS
    const directCosts =
      values.materials +
      values.labor +
      values.packaging +
      values.freight +
      values.otherCosts;

    // ENERGIA ELÉTRICA
    const energyCost =
      values.energyKwh * values.energyRate;

    // ÁGUA
    const waterCost =
      values.waterM3 * values.waterRate;

    // GÁS DE COZINHA
    let gasCost = 0;

    if (values.gasHoursUsed > 0) {
      if (
        values.gasCylinderPrice <= 0 ||
        values.gasCylinderHours <= 0
      ) {
        throw new Error(
          "Informe o preço do botijão e sua duração estimada para calcular o gás."
        );
      }

      const gasCostPerHour =
        values.gasCylinderPrice / values.gasCylinderHours;

      gasCost = gasCostPerHour * values.gasHoursUsed;
    }

    // CUSTOS DE CONSUMO
    const resourceCosts =
      energyCost + waterCost + gasCost;

    // DESPESAS FIXAS MENSAIS
    const monthlyFixedCosts =
      values.monthlyRent +
      values.monthlyInternet +
      values.monthlyMaintenance +
      values.monthlyDepreciation +
      values.monthlyOtherFixed;

    let fixedCostPerUnit = 0;

    if (monthlyFixedCosts > 0) {
      if (values.monthlyUnits < 1) {
        throw new Error(
          "Informe a quantidade de unidades ou serviços previstos por mês para distribuir as despesas fixas."
        );
      }

      if (!Number.isInteger(values.monthlyUnits)) {
        throw new Error(
          "A previsão mensal de unidades ou serviços deve ser um número inteiro."
        );
      }

      fixedCostPerUnit =
        monthlyFixedCosts / values.monthlyUnits;
    }

    // RATEIO DAS DESPESAS FIXAS PARA O LOTE
    const allocatedFixedCosts =
      fixedCostPerUnit * quantity;

    // CUSTO TOTAL DA PRODUÇÃO OU SERVIÇO
    const totalCost =
      directCosts +
      resourceCosts +
      allocatedFixedCosts;

    // CUSTO UNITÁRIO
    const unitCost = totalCost / quantity;

    // PREÇO DE EQUILÍBRIO
    const breakEvenPrice =
      unitCost / (1 - feeRate);

    // PREÇO RECOMENDADO
    const recommendedPrice =
      unitCost / (1 - feeRate - marginRate);

    // LUCRO
    const unitProfit =
      recommendedPrice * (1 - feeRate) - unitCost;

    const totalProfit =
      unitProfit * quantity;

    // RESULTADO DETALHADO
    return {
      quantity: quantity,

      directCosts: directCosts,

      energyCost: energyCost,
      waterCost: waterCost,
      gasCost: gasCost,
      resourceCosts: resourceCosts,

      monthlyFixedCosts: monthlyFixedCosts,
      fixedCostPerUnit: fixedCostPerUnit,
      allocatedFixedCosts: allocatedFixedCosts,

      totalCost: totalCost,
      unitCost: unitCost,

      breakEvenPrice: breakEvenPrice,
      recommendedPrice: recommendedPrice,

      unitProfit: unitProfit,
      totalProfit: totalProfit,

      fees: fees,
      profitMargin: profitMargin,

      costBreakdown: {
        materials: values.materials,
        labor: values.labor,
        packaging: values.packaging,
        freight: values.freight,
        otherCosts: values.otherCosts,
        energy: energyCost,
        water: waterCost,
        gas: gasCost,
        fixedExpenses: allocatedFixedCosts
      }
    };
  }

  // FORMATAÇÃO DE MOEDA
  function formatCurrency(value) {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL"
    }).format(value);
  }

  window.PrecificaCalculator = {
    calculate: calculate,
    formatCurrency: formatCurrency
  };

})();
