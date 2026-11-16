import { useState } from "react";
import { Link } from "react-router-dom";
import { Button, Table } from "reactstrap";
import { FaPlus, FaUsers } from "react-icons/fa";
import * as usersApi from "../../services/users";
import "../../static/css/admin/adminPage.css";
import "../../static/css/admin/usersAdmin.css";
import deleteFromList from "../../util/deleteFromList";
import useErrorModal from "../../hooks/useErrorModal";
import useFetchState from "../../hooks/useFetchState";
import UserRow from "./UserRow";

export default function UserListAdmin() {
  const { errorModal, showError } = useErrorModal();
  const [users, setUsers] = useFetchState([], usersApi.getAllUsers, [], {
    onError: showError,
  });
  const [alerts, setAlerts] = useState([]);

  return (
    <main className="admin-page-container users-admin-page">
      {alerts.map((a) => a.alert)}
      {errorModal}
      <section className="users-admin-card">
        <header className="users-admin-header">
          <div className="users-admin-title">
            <FaUsers aria-hidden="true" />
            <div>
              <p>Administración</p>
              <h1>Usuarios</h1>
              <span>Gestiona las cuentas registradas en el sistema.</span>
            </div>
          </div>
          <Button className="users-create-button" tag={Link} to="/users/new">
            <FaPlus aria-hidden="true" /> Crear usuario
          </Button>
        </header>
        <div className="users-admin-table-wrap">
          <Table aria-label="users" className="users-admin-table">
          <thead>
            <tr>
              <th>Nombre de usuario</th>
              <th>Rol</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <UserRow
                key={user.id}
                user={user}
                onDelete={() =>
                  deleteFromList(
                    usersApi.deleteUser,
                    user.id,
                    [users, setUsers],
                    [alerts, setAlerts],
                    { onError: showError }
                  )
                }
              />
            ))}
            {users.length === 0 && (
              <tr><td colSpan="3" className="users-empty-state">Todavía no hay usuarios registrados.</td></tr>
            )}
          </tbody>
          </Table>
        </div>
      </section>
    </main>
  );
}
