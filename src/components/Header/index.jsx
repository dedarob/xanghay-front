import { FaAddressBook } from "react-icons/fa";
import { FaMoneyBillTrendUp } from "react-icons/fa6";
import { FaPeopleGroup } from "react-icons/fa6";
import { Link, NavLink } from "react-router-dom";
import { MdManageAccounts } from "react-icons/md";
import { SiCashapp } from "react-icons/si";
import axios from "axios";
import styles from "./Header.module.css";
import { useState } from "react";

function Header() {
  const [valorReceber, setValorReceber] = useState(0);

  const apiPath = "/notas/pegar-recebimento-total";

  const pegarValor = async () => {
    try {
      const response = await axios.get(
        import.meta.env.VITE_BACKEND_KEY + apiPath,
      );

      const valor = response.data;

      setValorReceber(valor);

      alert(`Valor a receber: R$ ${valor.toLocaleString("pt-BR")}`);
    } catch (error) {
      console.log(error.message);
      alert("Erro ao buscar valor a receber");
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.logotipo}>
        <Link to="/">
          <MdManageAccounts /> Xanghay
        </Link>
        <button onClick={pegarValor} className={styles.iconLink}>
          <SiCashapp />
        </button>

        <div className={styles.parteIcones}>
          <div className={styles.iconWrapper}>
            <Link to="/registro-cliente" className={styles.iconLink}>
              <FaAddressBook />
            </Link>
            <span className={styles.tooltip}>Registrar novo cliente</span>
          </div>

          <div className={styles.iconWrapper}>
            <Link to="/add-pag" className={styles.iconLink}>
              <FaMoneyBillTrendUp />
            </Link>
            <span className={styles.tooltip}>Adicionar pagamento de nota</span>
          </div>

          <div className={styles.iconWrapper}>
            <Link to="/ver-clientes" className={styles.iconLink}>
              <FaPeopleGroup />
            </Link>
            <span className={styles.tooltip}>Ver lista de clientes</span>
          </div>
        </div>
      </div>

      <nav className={styles.navLinks}>
        {/* NavLink marca a página aberta (aria-current), que fica sublinhada no topo */}
        <NavLink to="/nota-fin">Modo Financeiro</NavLink>
        <NavLink to="/ver-vendas">Vendas</NavLink>
        <NavLink to="/notas">Ver Notas</NavLink>
        <NavLink to="/criar-nota">Criar Nota</NavLink>
      </nav>
    </header>
  );
}

export default Header;
