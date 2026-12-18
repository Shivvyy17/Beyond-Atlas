
import { useEffect, useState } from 'react';
import { withFeedback, reportError } from '../lib/feedback';
import { db } from '../lib/dataService';

const arr = value =>
  (value || '')
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);

const blank = {
  name: '',
  destinationId: '',
  destination: '',
  category: 'Adventure',
  duration: 5,
  pricePerAdult: 9999,
  pricePerChild: 5999,
  maxAdults: 8,
  maxChildren: 4,
  maxRooms: 4,
  rating: 4.7,
  hotel: '3★ hotel',
  meals: 'Breakfast included',
  transport: 'Transfers included',
  activities: [],
  included: [],
  excluded: [],
  availableDates: [],
  images: [],
  itinerary: [],
  active: true
};

export default function ManagePackages() {
  const [list, setList] = useState([]);
  const [dest, setDest] = useState([]);
  const [edit, setEdit] = useState(null);

  const load = withFeedback(() =>
    Promise.all([
      Promise.resolve(db.getPackages({ admin: true })),
      Promise.resolve(db.getDestinations({ admin: true }))
    ])
      .then(([packages, destinations]) => {
        setList(packages);
        setDest(destinations);
      })
      .catch(reportError)
  );

  useEffect(() => {
    load();
  }, []);

  const save = withFeedback(async event => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    const destinationId = form.get('destinationId');

    const destinationName =
      dest.find(item => item.id === destinationId)?.name || '';

    const itinerary = String(form.get('itinerary') || '')
      .split('\n')
      .filter(line => line.trim())
      .map((line, index) => ({
        day: index + 1,
        title: line.trim(),
        description: 'Guided experiences with free time.'
      }));

    let images = [...(edit?.images || []).filter(
      url => url.startsWith('data:')
    )];

    images = [...images, ...arr(form.get('images'))];

    const imageFile = form.get('imageFile');

    if (imageFile && imageFile.size) {
      const imageUrl = await db.uploadFile(
        imageFile,
        `packages/${Date.now()}-${imageFile.name}`
      );

      images = [
        imageUrl,
        ...images.filter(image => image && !image.startsWith('data:'))
      ];
    }

    const packageData = {
      ...(edit || {}),

      name: form.get('name'),
      destinationId,
      destination: destinationName,
      category: form.get('category'),

      duration: Number(form.get('duration')),
      pricePerAdult: Number(form.get('pricePerAdult')),
      pricePerChild: Number(form.get('pricePerChild')),

      maxAdults: Number(form.get('maxAdults')),
      maxChildren: Number(form.get('maxChildren')),
      maxRooms: Number(form.get('maxRooms')),

      rating: Number(form.get('rating')),

      hotel: form.get('hotel'),
      meals: form.get('meals'),
      transport: form.get('transport'),

      activities: arr(form.get('activities')),
      included: arr(form.get('included')),
      excluded: arr(form.get('excluded')),
      availableDates: arr(form.get('availableDates')),

      images,
      itinerary,

      active: form.get('active') === 'on'
    };

    await db.savePackage(packageData);

    setEdit(null);
    load();
  });

  const remove = withFeedback(async id => {
    if (window.confirm('Are you sure you want to delete this package?')) {
      await db.deletePackage(id);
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

          <h1>Travel Packages</h1>

          <p className="muted">
            Create and manage curated travel experiences.
          </p>
        </div>

        <button
          className="button"
          onClick={() => setEdit({ ...blank })}
        >
          + Add Package
        </button>
      </div>

      {/* Package editor */}

      {edit && (
        <form className="admin-editor" onSubmit={save}>

          <h2>
            {edit.id ? 'Edit Travel Package' : 'Create Travel Package'}
          </h2>

          <div className="form-row">

            <label>
              Package Name
              <input
                name="name"
                placeholder="e.g. Bali Escape"
                defaultValue={edit.name}
                required
              />
            </label>

            <label>
              Destination
              <select
                name="destinationId"
                defaultValue={edit.destinationId}
                required
              >
                <option value="">Select destination</option>

                {dest.map(destination => (
                  <option
                    value={destination.id}
                    key={destination.id}
                  >
                    {destination.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Category
              <input
                name="category"
                defaultValue={edit.category}
              />
            </label>

          </div>

          <div className="form-row">

            <label>
              Duration (Days)
              <input
                type="number"
                name="duration"
                min="1"
                defaultValue={edit.duration}
              />
            </label>

            <label>
              Price Per Adult (₹)
              <input
                type="number"
                name="pricePerAdult"
                min="0"
                defaultValue={edit.pricePerAdult}
              />
            </label>

            <label>
              Price Per Child (₹)
              <input
                type="number"
                name="pricePerChild"
                min="0"
                defaultValue={edit.pricePerChild}
              />
            </label>

          </div>

          <div className="form-row">

            <label>
              Maximum Adults
              <input
                type="number"
                name="maxAdults"
                min="1"
                defaultValue={edit.maxAdults}
              />
            </label>

            <label>
              Maximum Children
              <input
                type="number"
                name="maxChildren"
                min="0"
                defaultValue={edit.maxChildren}
              />
            </label>

            <label>
              Maximum Rooms
              <input
                type="number"
                name="maxRooms"
                min="1"
                defaultValue={edit.maxRooms}
              />
            </label>

          </div>

          <div className="form-row">

            <label>
              Rating
              <input
                type="number"
                step="0.1"
                name="rating"
                min="0"
                max="5"
                defaultValue={edit.rating}
              />
            </label>

            <label>
              Hotel Accommodation
              <input
                name="hotel"
                defaultValue={edit.hotel}
              />
            </label>

            <label>
              Meals
              <input
                name="meals"
                defaultValue={edit.meals}
              />
            </label>

          </div>

          <label>
            Transportation
            <input
              name="transport"
              defaultValue={edit.transport}
            />
          </label>

          <label>
            Package Image URLs (comma separated)
            <input
              name="images"
              placeholder="Paste image URLs"
              defaultValue={(edit.images || [])
                .filter(url => !url.startsWith('data:'))
                .join(', ')}
            />
          </label>

          <label>
            Or Upload Package Image
            <input
              type="file"
              name="imageFile"
              accept="image/*"
            />
          </label>

          <label>
            Activities (comma separated)
            <input
              name="activities"
              defaultValue={(edit.activities || []).join(', ')}
            />
          </label>

          <label>
            What's Included
            <input
              name="included"
              defaultValue={(edit.included || []).join(', ')}
            />
          </label>

          <label>
            What's Not Included
            <input
              name="excluded"
              defaultValue={(edit.excluded || []).join(', ')}
            />
          </label>

          <label>
            Available Dates (YYYY-MM-DD, comma separated)
            <input
              name="availableDates"
              defaultValue={(edit.availableDates || []).join(', ')}
            />
          </label>

          <label>
            Day-by-Day Itinerary
            <textarea
              name="itinerary"
              rows="5"
              placeholder={
                'Day 1 - Arrival and check-in\n' +
                'Day 2 - Local sightseeing\n' +
                'Day 3 - Departure'
              }
              defaultValue={(edit.itinerary || [])
                .map(item => item.title)
                .join('\n')}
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
              Save Package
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

      {/* Package listing */}

      <div className="admin-table">

        {list.map(item => (
          <div className="admin-row" key={item.id}>

            <img
              src={item.images?.[0]}
              alt={item.name}
            />

            <div>
              <strong>{item.name}</strong>

              <small>
                {item.destination} · {item.duration} days
              </small>
            </div>

            <span>
              ₹{Number(item.pricePerAdult || 0).toLocaleString('en-IN')}
            </span>

            <div className="admin-actions">

              <button onClick={() => setEdit({ ...item })}>
                Edit
              </button>

              <button onClick={() => remove(item.id)}>
                Delete
              </button>

            </div>

          </div>
        ))}

        {!list.length && (
          <p className="muted">
            No travel packages have been created yet.
          </p>
        )}

      </div>
    </>
  );
}
