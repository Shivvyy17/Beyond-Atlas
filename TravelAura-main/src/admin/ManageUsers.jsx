
import { useEffect, useState } from 'react';
import { withFeedback, reportError } from '../lib/feedback';
import { db } from '../lib/dataService';
import { useAuth } from '../context/AuthContext';

export default function ManageUsers() {
  const { user } = useAuth();

  const [list, setList] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [edit, setEdit] = useState(null);

  const load = withFeedback(() =>
    Promise.all([
      Promise.resolve(db.getUsers()),
      Promise.resolve(db.getBookings({ admin: true })),
    ])
      .then(([users, allBookings]) => {
        setList(users);
        setBookings(allBookings);
      })
      .catch(reportError)
  );

  useEffect(() => {
    load();
  }, []);

  const save = withFeedback(async (e) => {
    e.preventDefault();

    const form = new FormData(e.currentTarget);

    await db.updateUser(edit.id, {
      name: form.get('name'),
      phone: form.get('phone'),
    });

    setEdit(null);
    load();
  });

  const toggle = withFeedback(async (selectedUser) => {
    if (selectedUser.id === user.id && selectedUser.role === 'admin') {
      alert('You cannot deactivate your own admin account.');
      return;
    }

    await db.updateUser(selectedUser.id, {
      active: selectedUser.active === false,
    });

    load();
  });

  return (
    <>
      <div className="admin-title">
        <div>
          <h1>Manage Users</h1>
          <p>View customer accounts and manage user access for Beyond Atlas.</p>
        </div>
      </div>

      {edit && (
        <form className="admin-editor" onSubmit={save}>
          <h3>Edit User Details</h3>

          <div className="form-row">
            <label>
              Name
              <input
                name="name"
                defaultValue={edit.name}
                required
              />
            </label>

            <label>
              Phone
              <input
                name="phone"
                defaultValue={edit.phone}
              />
            </label>
          </div>

          <div className="admin-actions">
            <button className="button" type="submit">
              Save Changes
            </button>

            <button
              type="button"
              onClick={() => setEdit(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="admin-table">
        {list.length === 0 ? (
          <div className="admin-row">
            <p>No users found.</p>
          </div>
        ) : (
          list.map((u) => {
            const bookingCount = bookings.filter(
              (booking) => booking.userId === u.id
            ).length;

            const isOwnAdmin =
              u.id === user.id && u.role === 'admin';

            return (
              <div className="admin-row" key={u.id}>
                <div>
                  <strong>{u.name}</strong>
                  <small>
                    {u.email}
                    <br />
                    {u.role}
                  </small>
                </div>

                <span>{u.phone || '—'}</span>

                <span>{bookingCount} bookings</span>

                <span
                  className={`status ${
                    u.active === false
                      ? 'status-rejected'
                      : 'status-paid'
                  }`}
                >
                  {u.active === false ? 'Inactive' : 'Active'}
                </span>

                <div className="admin-actions">
                  <button onClick={() => setEdit(u)}>
                    Edit
                  </button>

                  <button
                    disabled={isOwnAdmin}
                    onClick={() => toggle(u)}
                  >
                    {u.active === false ? 'Activate' : 'Deactivate'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}
