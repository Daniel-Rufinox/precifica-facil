
(function () {
  "use strict";

  const STORAGE_KEY = "precificaFacil_calculations";

  function getAll() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);

      if (!data) {
        return [];
      }

      const calculations = JSON.parse(data);

      return Array.isArray(calculations) ? calculations : [];
    } catch (error) {
      console.error("Erro ao carregar histórico:", error);
      return [];
    }
  }

  function save(calculation) {
    if (!calculation || typeof calculation !== "object") {
      throw new Error("Cálculo inválido.");
    }

    const calculations = getAll();

    const newCalculation = {
      ...calculation,
      id: calculation.id || (
        Date.now().toString() + Math.random().toString(36).slice(2)
      ),
      savedAt: new Date().toISOString()
    };

    calculations.unshift(newCalculation);

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(calculations)
      );

      return newCalculation;
    } catch (error) {
      throw new Error("Não foi possível salvar. Verifique o espaço disponível no navegador.");
    }
  }

  function remove(id) {
    const calculations = getAll().filter(
      item => item.id !== id
    );

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(calculations)
    );

    return calculations;
  }

  function clear() {
    localStorage.removeItem(STORAGE_KEY);
  }

  window.PrecificaStorage = {
    getAll,
    save,
    remove,
    clear
  };
})();
