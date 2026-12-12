import { FaDollarSign, FaPen, FaPlus, FaTrash } from "react-icons/fa";

import { DataGrid } from "@mui/x-data-grid";
import PropTypes from "prop-types";
import styles from "./Tabela.module.css";
import { useCallback } from "react";

// `pageSize={5}` não existe no DataGrid v8 e era ignorado: a tabela montava até 100 linhas
// de uma vez (com autoHeight não há virtualização). A paginação agora é configurada de verdade.
const PAGINACAO_INICIAL = { pagination: { paginationModel: { pageSize: 25 } } };
const OPCOES_TAMANHO_PAGINA = [10, 25, 50, 100];

// Visual da tabela: só cores, cantos e sombra (as variáveis são as do próprio DataGrid).
// "&&" dá prioridade a estas cores sobre as cores padrão que o DataGrid aplica.
const ESTILO_TABELA = {
  "&&": {
    "--DataGrid-t-color-background-base": "#ffffff",
    "--DataGrid-t-header-background-base": "#f6f7f9",
    "--DataGrid-t-color-border-base": "#dfe3e8",
    "--DataGrid-t-color-interactive-selected": "#2563eb",
    "--DataGrid-t-color-interactive-selected-opacity": "0.2",
    "--DataGrid-t-radius-base": "12px",
    boxShadow: "var(--sombra-1)",
    color: "var(--texto)",
  },
  "& .MuiDataGrid-columnHeaderTitle": {
    color: "#374151",
  },
};

const Tabela = ({
  rows,
  columns,
  onRowClick,
  onAddClick,
  onEditClick,
  onDeleteClick,
  onDollarClick,
  className,
  getRowId,
  getRowClassName,
}) => {
  const classeDaLinha = useCallback(
    (params) => {
      const listra =
        params.indexRelativeToCurrentPage % 2 === 0
          ? styles.rowWhite
          : styles.rowGray;
      const extra = getRowClassName ? getRowClassName(params) : "";
      return extra ? `${listra} ${extra}` : listra;
    },
    [getRowClassName],
  );

  return (
    <div className={className}>
      <div className={styles.around_botoes_acao}>
        {onAddClick && (
          <button onClick={onAddClick} className={styles.botaoAdicionar}>
            <FaPlus className={styles.icon} />
          </button>
        )}
        {onEditClick && (
          <button onClick={onEditClick} className={styles.botaoEditar}>
            <FaPen className={styles.icon} />
          </button>
        )}
        {onDollarClick && (
          <button onClick={onDollarClick} className={styles.botaoDinheiro}>
            <FaDollarSign className={styles.icon} />
          </button>
        )}
        {onDeleteClick && (
          <button onClick={onDeleteClick} className={styles.icon_trash}>
            <FaTrash />
          </button>
        )}
      </div>
      <DataGrid
        rows={rows}
        columns={columns}
        initialState={PAGINACAO_INICIAL}
        pageSizeOptions={OPCOES_TAMANHO_PAGINA}
        autoHeight
        getRowClassName={classeDaLinha}
        onRowClick={onRowClick}
        getRowId={getRowId}
        sx={ESTILO_TABELA}
      />
    </div>
  );
};

Tabela.propTypes = {
  rows: PropTypes.array.isRequired,
  columns: PropTypes.array.isRequired,
  getRowId: PropTypes.func,
  getRowClassName: PropTypes.func,
};

export default Tabela;
