
import { useEffect, useState } from 'react';
import { withFeedback, reportError } from '../lib/feedback';
import { db } from '../lib/dataService';

const blank = {
  id: '',
  code: '',
  type: 'percentage',
  value: 10,
  minimumAmount: 0,
  expiryDate: '2027-12-31',
  usageLimit: 100,
  usedCount: 0,
  active: true
};

export default function ManageCoupons() {
  const [list, setList] = useState([]);
  const [edit, setEdit] = useState(null);

  const load = withFeedback(() =>
    Promise.resolve(db.getCoupons())
      .then(setList)
      .catch(reportError)
  );

  useEffect(() => {
    load();
  }, []);

  const save = withFeedback(async event => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const code = form.get('code').trim().toUpperCase();

    await db.saveCoupon({
      ...(edit || {}),
      id: edit?.id || code,
      code,
      type: form.get('type'),
      value: Number(form.get('value')),
      minimumAmount: Number(form.get('minimumAmount')),
      expiryDate: form.get('expiryDate'),
      usageLimit: Number(form.get('usageLimit')),
      usedCount: Number(edit?.usedCount || 0),
      active: form.get('active') === 'on'
    });

    setEdit(null);
    load();
  });

  const del = withFeedback(async id => {
    if (window.confirm('Are you sure you want to delete this coupon?')) {
      await db.deleteCoupon(id);
      load();
    }
  });

  return (
    <>
      <div className="admin-title">
        <div>
          <span className="eyebrow">
            BEYOND ATLAS · ADMINISTRATION
          </span>
          <h1>Discount Coupons</h1>
          <p className="muted">
            Create and manage promotional offers for your customers.
          </p>
        </div>

        <button
          className="button"
          onClick={() => setEdit({ ...blank })}
        >
          + Create Coupon
        </button>
      </div>

      {/* Coupon editor */}

      {edit && (
        <form className="admin-editor" onSubmit={save}>

          <h2>{edit.id ? 'Edit Coupon' : 'Create New Coupon'}</h2>

          <div className="form-row">

            <label>
              Coupon Code
              <input
                name="code"
                placeholder="e.g. ATLAS10"
                readOnly={!!edit.id}
                defaultValue={edit.code}
                required
              />
            </label>

            <label>
              Discount Type
              <select name="type" defaultValue={edit.type}>
                <option value="percentage">Percentage Discount</option>
                <option value="fixed">Fixed Amount Discount</option>
              </select>
            </label>

            <label>
              Discount Value
              <input
                type="number"
                name="value"
                min="0"
                defaultValue={edit.value}
                required
              />
            </label>

          </div>

          <div className="form-row">

            <label>
              Minimum Booking Amount (₹)
              <input
                type="number"
                name="minimumAmount"
                min="0"
                defaultValue={edit.minimumAmount}
              />
            </label>

            <label>
              Expiry Date
              <input
                type="date"
                name="expiryDate"
                defaultValue={edit.expiryDate}
                required
              />
            </label>

            <label>
              Maximum Usage Limit
              <input
                type="number"
                name="usageLimit"
                min="1"
                defaultValue={edit.usageLimit}
                required
              />
            </label>

          </div>

          <label className="checkbox-line">
            <input
              type="checkbox"
              name="active"
              defaultChecked={edit.active}
            />
            Active — available for customers
          </label>

          <div className="admin-actions">
            <button className="button" type="submit">
              Save Coupon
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

      {/* Coupon list */}

      <div className="admin-table">

        {list.map(coupon => (
          <div className="admin-row" key={coupon.id}>

            <div>
              <strong>{coupon.code}</strong>

              <small>
                {coupon.type === 'percentage'
                  ? `${coupon.value}% discount`
                  : `₹${coupon.value} discount`}
              </small>
            </div>

            <span>
              Min. ₹{Number(
                coupon.minimumAmount || 0
              ).toLocaleString('en-IN')}
            </span>

            <span>
              Expires {coupon.expiryDate || '—'}
            </span>

            <span
              className={`status ${
                coupon.active
                  ? 'status-paid'
                  : 'status-rejected'
              }`}
            >
              {coupon.active ? 'Active' : 'Inactive'}
            </span>

            <div className="admin-actions">

              <button onClick={() => setEdit({ ...coupon })}>
                Edit
              </button>

              <button onClick={() => del(coupon.id)}>
                Delete
              </button>

            </div>

          </div>
        ))}

        {!list.length && (
          <p className="muted">
            No promotional coupons have been created yet.
          </p>
        )}

      </div>
    </>
  );
}
