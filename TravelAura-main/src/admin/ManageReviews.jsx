
import { useEffect, useState } from 'react';
import { withFeedback, reportError } from '../lib/feedback';
import { db } from '../lib/dataService';

export default function ManageReviews() {
  const [list, setList] = useState([]);

  const load = withFeedback(() =>
    Promise.resolve(db.getReviews({ admin: true }))
      .then(setList)
      .catch(reportError)
  );

  useEffect(() => {
    load();
  }, []);

  const upd = withFeedback(async (id, updates) => {
    await db.updateReview(id, updates);
    load();
  });

  const del = withFeedback(async (id) => {
    if (confirm('Delete this review?')) {
      await db.deleteReview(id);
      load();
    }
  });

  return (
    <>
      <div className="admin-title">
        <div>
          <h1>Manage Reviews</h1>
          <p>Manage customer feedback and featured reviews for Beyond Atlas.</p>
        </div>
      </div>

      <div className="admin-table">
        {list.length === 0 ? (
          <div className="admin-row">
            <p>No reviews available yet.</p>
          </div>
        ) : (
          list.map((review) => (
            <div className="admin-row" key={review.id}>
              <div>
                <strong>{review.title || 'Review'}</strong>
                <small>
                  {review.userName} · {review.rating}/5
                  <br />
                  {review.comment}
                </small>
              </div>

              <span className={`status status-${review.status}`}>
                {review.status}
              </span>

              <div className="admin-actions">
                {review.status !== 'approved' && (
                  <button
                    onClick={() =>
                      upd(review.id, { status: 'approved' })
                    }
                  >
                    Approve
                  </button>
                )}

                {review.status !== 'rejected' && (
                  <button
                    onClick={() =>
                      upd(review.id, {
                        status: 'rejected',
                        featured: false,
                      })
                    }
                  >
                    Reject
                  </button>
                )}

                <button
                  onClick={() =>
                    upd(review.id, {
                      featured: !review.featured,
                    })
                  }
                >
                  {review.featured ? 'Unfeature' : 'Feature'}
                </button>

                <button onClick={() => del(review.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}
