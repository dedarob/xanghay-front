import { Controller, useFieldArray, useWatch } from "react-hook-form";

import DinheiroInput from "../DinheiroInput";
import { FaTrash } from "react-icons/fa";
import { HiPlusSm } from "react-icons/hi";
import styles from "./FormDinamico.module.css";

const calcularTotalItem = (item) =>
  (item?.valorUni || 0) * (item?.quantidade || 0);

// Total de uma linha: só esta célula acompanha a quantidade e o valor da sua linha.
function TotalDaLinha({ control, index }) {
  const [valorUni, quantidade] = useWatch({
    control,
    name: [`arrayNota.${index}.valorUni`, `arrayNota.${index}.quantidade`],
  });
  return (
    <DinheiroInput
      value={calcularTotalItem({ valorUni, quantidade })}
      onValueChange={() => {}}
      disabled
    />
  );
}

// Total geral calculado na hora a partir das linhas (antes um useEffect gravava os totais
// no formulário com setValue, o que provocava renderizações extras a cada tecla).
export function TotalGeral({ control, className }) {
  const linhas = useWatch({ control, name: "arrayNota" });
  const total = (linhas || []).reduce(
    (acc, item) => acc + calcularTotalItem(item),
    0,
  );
  return (
    <DinheiroInput
      className={className}
      value={total}
      onValueChange={() => {}}
      disabled
      placeholder="Total Geral"
    />
  );
}

function FormDinamico({ control, register }) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "arrayNota",
  });
  return (
    <>
      {fields.map((field, index) => (
        <tr key={field.id} className={styles.linhaEscrita}>
          <td>
            <input {...register(`arrayNota.${index}.quantidade`)} />
          </td>
          <td>
            <input {...register(`arrayNota.${index}.produto`)} />
          </td>
          <td>
            <Controller
              control={control}
              name={`arrayNota.${index}.valorUni`}
              render={({ field }) => (
                <DinheiroInput
                  value={field.value}
                  onValueChange={field.onChange}
                />
              )}
            />
          </td>
          <td>
            <TotalDaLinha control={control} index={index} />
          </td>
          <td>
            <button
              className={styles.botaoRemover}
              type="button"
              onClick={() => remove(index)}
            >
              <FaTrash />
            </button>
          </td>
        </tr>
      ))}
      <tr className={styles.areaTotaleAdicionar}>
        <td>
          <button
            className={styles.botaoAddLinha}
            type="button"
            onClick={() =>
              append({
                quantidade: "",
                produto: "",
                valorUni: "",
              })
            }
          >
            <HiPlusSm />
          </button>
        </td>
      </tr>
    </>
  );
}

export default FormDinamico;
