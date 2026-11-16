import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "reactstrap";
import { FaArrowLeft, FaEnvelope, FaEye, FaIdBadge, FaInfoCircle, FaPencilAlt, FaShieldAlt, FaTrash, FaUser } from "react-icons/fa";
import * as usersApi from "../../services/users";
import useErrorModal from "../../hooks/useErrorModal";
import useFetchState from "../../hooks/useFetchState";
import "../../static/css/admin/userDetailAdmin.css";

const statusLabels = { ACTIVE: "Activo", SUSPENDED: "Suspendido", BLOCKED: "Bloqueado" };
const roleLabels = { PLAYER: "Jugador", ADMIN: "Administrador" };

export default function UserDetailAdmin() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { errorModal, showError } = useErrorModal();
  const [user] = useFetchState(null, () => usersApi.getUserDetails(id), [id], { onError: showError });
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!window.confirm("¿Eliminar la cuenta de " + user.username + "?")) return;
    setDeleting(true);
    try {
      await usersApi.deleteUser(user.id);
      navigate("/users");
    } catch (error) {
      showError(error.response?.data?.message ?? "No se pudo eliminar el usuario.");
      setDeleting(false);
    }
  }

  const initials = user?.username?.trim().slice(0, 2).toUpperCase() || "?";
  const status = user?.accountStatus || "ACTIVE";
  return (
    <main className="user-detail-page">
      {errorModal}
      {!user ? (
        <section className="user-detail-card user-detail-loading" role="status">Cargando perfil…</section>
      ) : (
        <section className="user-detail-card" aria-labelledby="user-detail-title">
          <header className="user-detail-heading">
            <FaShieldAlt aria-hidden="true" />
            <div><p>Administración</p><h1 id="user-detail-title">Detalle de usuario</h1></div>
          </header>
          <div className="user-detail-content">
            <aside className="user-detail-profile">
              {user.avatar
                ? <img className="user-detail-avatar" src={user.avatar} alt={"Avatar de " + user.username} onError={(event) => { event.currentTarget.hidden = true; }} />
                : <div className="user-detail-avatar user-detail-avatar-placeholder" aria-label="Sin avatar">{initials}</div>}
              <h2>{user.username}</h2>
              <span className={"user-status-badge status-" + status.toLowerCase()}>{statusLabels[status] || status}</span>
            </aside>
            <div className="user-detail-fields">
              <div className="user-detail-row"><span><FaUser />Nombre de usuario</span><strong>{user.username}</strong></div>
              <div className="user-detail-row"><span><FaEnvelope />Correo electrónico</span><strong>{user.email || "No disponible"}</strong></div>
              <div className="user-detail-row"><span><FaShieldAlt />Rol en la plataforma</span><strong>{roleLabels[user.authority] || user.authority || "No disponible"}</strong></div>
              <div className="user-detail-row"><span><FaIdBadge />Identificador</span><strong>#{user.id}</strong></div>
              <div className="user-detail-row"><span><FaEye />Partidas finalizadas</span><strong>{user.finishedGames}</strong></div>
              <div className="user-detail-row"><span><FaShieldAlt />Victorias</span><strong>{user.wins}</strong></div>
              <div className="user-detail-notice"><FaInfoCircle aria-hidden="true" /><span>El estado de la cuenta es <strong>{statusLabels[status] || status}</strong>.</span></div>
            </div>
          </div>
          <footer className="user-detail-actions">
            <Button outline tag={Link} to="/users"><FaArrowLeft aria-hidden="true" />Volver al listado</Button>
            <Button tag={Link} to={"/users/" + user.id + "/edit"} className="user-detail-edit"><FaPencilAlt aria-hidden="true" />Editar usuario</Button>
            <Button color="danger" onClick={handleDelete} disabled={deleting}><FaTrash aria-hidden="true" />{deleting ? "Eliminando…" : "Eliminar cuenta"}</Button>
          </footer>
          <div className="user-detail-divider"><span><FaEye aria-hidden="true" /></span></div>
        </section>
      )}
    </main>
  );
}
