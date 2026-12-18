
import { useEffect, useState } from 'react';
import { withFeedback, reportError } from '../lib/feedback';
import { db } from '../lib/dataService';

const blank = {
  name: '',
  country: 'India',
  state: '',
  category: 'Mountains',
  bestTime: '',
  duration: '',
  budget: 0,
  image: '',
  description: '',
  attractions: [],
  thingsToDo: [],
  food: [],
  travelTips: [],
  active: true
};

const arr = value =>
  (value || '')
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);

export default function ManageDestinations() {
  const [list, setList] = useState([]);
  const [edit, setEdit] = useState(null);

  const load = withFeedback(() =>
    Promise.resolve(db.getDestinations({ admin: true }))
      .then(setList)
      .catch(reportError)
  );

  useEffect(() => {
    load();
  }, []);

  const save = withFeedback(async event => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    let image = form.get('image');
    const imageFile = form.get('imageFile');

    if (imageFile && imageFile.size) {
      image = await db.uploadFile(
        imageFile,
        `destinations/${Date.now()}-${imageFile.name}`
      );
    }

    const item = {
      ...(edit || {}),
      name: form.get('name'),
      country: form.get('country'),
      state: form.get('state'),
      category: form.get('category'),
      bestTime: form.get('bestTime'),
      duration: form.get('duration'),
      budget: Number(form.get('budget')),
      image,
      description: form.get('description'),
      attractions: arr(form.get('attractions')),
      thingsToDo: arr(form.get('thingsToDo')),
      food: arr(form.get('food')),
      travelTips: arr(form.get('travelTips')),
      active: form.get('active') === 'on'
    };

    await db.saveDestination(item);

    setEdit(null);
    load();
  });

  const remove = withFeedback(async id => {
    if (window.confirm('Are you sure you want to delete this destination?')) {
      await db.deleteDestination(id);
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

          <h1>Manage Destinations</h1>

          <p className="muted">
            Build and manage your collection of travel destinations.
          </p>
        </div>

        <button
          className="button"
          onClick={() => setEdit({ ...blank })}
        >
          + Add Destination
        </button>
      </div>

      {/* Destination editor */}

      {edit && (
        <form className="admin-editor" onSubmit={save}>

          <h2>
            {edit.id ? 'Edit Destination' : 'Add New Destination'}
          </h2>

          <div className="form-row">

            <label>
              Destination Name
              <input
                name="name"
                placeholder="e.g. Bali"
                defaultValue={edit.name}
                required
              />
            </label>

            <label>
              Country
              <input
                name="country"
                placeholder="Country"
                defaultValue={edit.country}
              />
            </label>

            <label>
              State / Region
              <input
                name="state"
                placeholder="State or region"
                defaultValue={edit.state}
              />
            </label>

          </div>

          <div className="form-row">

            <label>
              Category
              <select
                name="category"
                defaultValue={edit.category}
              >
                {[
                  'Mountains',
                  'Beaches',
                  'Historical',
                  'Adventure',
                  'Religious',
                  'Wildlife',
                  'City',
                  'International'
                ].map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Best Time to Visit
              <input
                name="bestTime"
                placeholder="e.g. October to March"
                defaultValue={edit.bestTime}
              />
            </label>

            <label>
              Recommended Duration
              <input
                name="duration"
                placeholder="e.g. 5 days"
                defaultValue={edit.duration}
              />
            </label>

          </div>

          <div className="form-row">

            <label>
              Starting Budget (₹)
              <input
                type="number"
                name="budget"
                min="0"
                defaultValue={edit.budget}
              />
            </label>

            <label>
              Destination Image URL
              <input
                name="image"
                placeholder="Paste image URL"
                defaultValue={edit.image}
              />
            </label>

          </div>

          <label>
            Or Upload an Image
            <input
              type="file"
              name="imageFile"
              accept="image/*"
            />
          </label>

          <label>
            Destination Description
            <textarea
              name="description"
              rows="4"
              placeholder="Describe this destination..."
              defaultValue={edit.description}
            />
          </label>

          <label>
            Top Attractions (comma separated)
            <input
              name="attractions"
              placeholder="Attraction 1, Attraction 2"
              defaultValue={(edit.attractions || []).join(', ')}
            />
          </label>

          <label>
            Things to Do (comma separated)
            <input
              name="thingsToDo"
              placeholder="Activity 1, Activity 2"
              defaultValue={(edit.thingsToDo || []).join(', ')}
            />
          </label>

          <label>
            Local Food (comma separated)
            <input
              name="food"
              placeholder="Food 1, Food 2"
              defaultValue={(edit.food || []).join(', ')}
            />
          </label>

          <label>
            Travel Tips (comma separated)
            <input
              name="travelTips"
              placeholder="Tip 1, Tip 2"
              defaultValue={(edit.travelTips || []).join(', ')}
            />
          </label>

          <label className="checkbox-line">
            <input
              type="checkbox"
              name="active"
              defaultChecked={edit.active !== false}
            />
            Active — visible on the public website
          </label>

          <div className="admin-actions">

            <button className="button" type="submit">
              Save Destination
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

      {/* Destination listing */}

      <div className="admin-table">

        {list.map(destination => (
          <div className="admin-row" key={destination.id}>

            <img
              src={destination.image}
              alt={destination.name}
            />

            <div>
              <strong>{destination.name}</strong>

              <small>
                {destination.category} · {destination.country}
              </small>
            </div>

            <span>
              ₹{Number(destination.budget || 0).toLocaleString('en-IN')}
            </span>

            <div className="admin-actions">

              <button
                onClick={() => setEdit({ ...destination })}
              >
                Edit
              </button>

              <button
                onClick={() => remove(destination.id)}
              >
                Delete
              </button>

            </div>

          </div>
        ))}

        {!list.length && (
          <p className="muted">
            No destinations have been added yet.
          </p>
        )}

      </div>
    </>
  );
}
