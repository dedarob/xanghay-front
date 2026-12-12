import React from "react";
import Select from "react-select";

// Mesmas cores do resto do sistema. Só cores e cantos: a altura da caixa não muda.
// A borda fica mais escura que o padrão (que era quase invisível) para achar o campo fácil.
const temaDoSistema = (tema) => ({
  ...tema,
  borderRadius: 8,
  colors: {
    ...tema.colors,
    primary: "#2563eb",
    primary75: "#3b82f6",
    primary50: "#bfdbfe",
    primary25: "#dbeafe",
    neutral20: "#8a94a3",
    neutral30: "#4b5563",
    neutral50: "#6b7280",
    neutral80: "#1f2937",
  },
});

export default function SelectBox({
  options,
  isSearchable,
  onChange,
  value,
  placeholder,
}) {
  return (
    <Select
      options={options}
      isSearchable={isSearchable}
      onChange={onChange}
      value={value}
      placeholder={placeholder}
      theme={temaDoSistema}
    />
  );
}
