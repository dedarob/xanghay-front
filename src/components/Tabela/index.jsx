import { FaDollarSign, FaPen, FaPlus, FaTrash } from "react-icons/fa";

import { DataGrid } from "@mui/x-data-grid";
import PropTypes from "prop-types";
import styles from "./Tabela.module.css";

const Tabela = ({
  rows,
  columns,
  onRowClick,
  onAddClick,
  onEditClick,
  onDeleteClick,
  onDollarClick,
  showActions = true,
  className,
  getRowId,
}) => {
  return (
    <div className={className}>
      <div className={styles.around_botoes_acao}>
        {onAddClick && (
          <button onClick={onAddClick}>
            <FaPlus className={styles.icon} />
          </button>
        )}
        {onEditClick && (
          <button onClick={onEditClick}>
            <FaPen className={styles.icon} />
          </button>
        )}
        {onDollarClick && (
          <button onClick={onDollarClick}>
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
        pageSize={5}
        autoHeight
        getRowClassName={(params) =>
          params.indexRelativeToCurrentPage % 2 === 0
            ? styles.rowWhite
            : styles.rowGray
        }
        onRowClick={onRowClick}
        getRowId={getRowId}
      />
    </div>
  );
};

Tabela.propTypes = {
  rows: PropTypes.array.isRequired,
  columns: PropTypes.array.isRequired,
  getRowId: PropTypes.func,
};

export default Tabela;
