import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

// ============================================
// FORMAT DATE
// ============================================

const formatDate = (date) => {
  if (!date) {
    return 'Not available';
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Not available';
  }

  return parsedDate.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

// ============================================
// MATCH CLASSIFICATION
// ============================================

const getMatchAppearance = (score) => {
  if (score >= 85) {
    return {
      label: 'Excellent Match',
      className: 'match-excellent',
    };
  }

  if (score >= 70) {
    return {
      label: 'Strong Match',
      className: 'match-strong',
    };
  }

  if (score >= 50) {
    return {
      label: 'Possible Match',
      className: 'match-possible',
    };
  }

  return {
    label: 'Low Match',
    className: 'match-low',
  };
};

// ============================================
// INDIVIDUAL MATCH CARD
// ============================================

const MatchCard = ({ match }) => {
  const [imageFailed, setImageFailed] =
    useState(false);

  const item = match?.item;

  const rawScore = Number(match?.matchScore);

  const score = Number.isFinite(rawScore)
    ? Math.min(100, Math.max(0, Math.round(rawScore)))
    : 0;

  const appearance = getMatchAppearance(score);

  if (!item?._id) {
    return null;
  }

  return (
    <article className="card match-card">

      {/* Item image */}

      <div className="match-image-wrapper">
        {item.imageUrl && !imageFailed ? (
          <img
            src={item.imageUrl}
            alt={item.title || 'Matched item'}
            className="match-item-image"
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="match-image-placeholder">
            No image available
          </div>
        )}
      </div>

      {/* Match card content */}

      <div className="match-card-content">

        {/* Item title and type */}

        <div className="match-card-header">
          <h3>{item.title || 'Untitled Item'}</h3>

          <span
            className={`match-type-badge ${
              item.type === 'found'
                ? 'match-type-found'
                : 'match-type-lost'
            }`}
          >
            {item.type === 'found'
              ? 'Found Item'
              : 'Lost Item'}
          </span>
        </div>

        {/* Match percentage */}

        <div
          className={`match-score-section ${appearance.className}`}
        >
          <div className="match-score-header">
            <strong>
              {match.matchLevel || appearance.label}
            </strong>

            <span className="match-score-value">
              {score}%
            </span>
          </div>

          <div
            className="match-progress-track"
            role="progressbar"
            aria-label="Item similarity score"
            aria-valuenow={score}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={`match-progress-fill ${appearance.className}`}
              style={{ width: `${score}%` }}
            />
          </div>
        </div>

        {/* Item information */}

        <div className="match-item-information">
          <p>
            <strong>Category:</strong>{' '}
            {item.category || 'Not available'}
          </p>

          <p>
            <strong>Location:</strong>{' '}
            {item.location || 'Not available'}
          </p>

          <p>
            <strong>Date:</strong>{' '}
            {formatDate(item.date)}
          </p>
        </div>

        {/* Item description */}

        {item.description && (
          <p className="match-item-description">
            {item.description.length > 150
              ? `${item.description.slice(0, 150)}...`
              : item.description}
          </p>
        )}

        {/* View original item */}

        <div className="match-card-actions">
          <Link
            to={`/items/${item._id}`}
            className="btn"
          >
            View Item Details
          </Link>
        </div>

      </div>
    </article>
  );
};

// ============================================
// MAIN MATCH SUGGESTIONS COMPONENT
// ============================================

const MatchSuggestions = ({
  itemId,
  matches: providedMatches,
  title = 'Potential Matches',
}) => {
  const [fetchedMatches, setFetchedMatches] =
    useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [loadedItemId, setLoadedItemId] =
    useState(null);

  // If matches are supplied by the Dashboard,
  // do not make an unnecessary API request.

  const hasProvidedMatches =
    Array.isArray(providedMatches);

  const matches = hasProvidedMatches
    ? providedMatches
    : fetchedMatches;

  // ============================================
  // FETCH MATCHES FOR A SPECIFIC ITEM
  // ============================================

  useEffect(() => {
    if (hasProvidedMatches || !itemId) {
      return;
    }

    const controller = new AbortController();

    const fetchMatches = async () => {
      setLoading(true);
      setError('');
      setFetchedMatches([]);

      try {
        const response = await api.get(
          `/matches/${itemId}`,
          {
            signal: controller.signal,
          }
        );

        if (controller.signal.aborted) {
          return;
        }

        const results = Array.isArray(
          response.data?.matches
        )
          ? response.data.matches
          : [];

        setFetchedMatches(results);
        setLoadedItemId(itemId);
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          err.response?.data?.message ||
            'Unable to retrieve matching items. Please try again.'
        );

        setLoadedItemId(itemId);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchMatches();

    return () => {
      controller.abort();
    };
  }, [itemId, hasProvidedMatches, refreshKey]);

  // ============================================
  // REFRESH MATCHES
  // ============================================

  const handleRefresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  // ============================================
  // FILTER AND SORT MATCHES
  // ============================================

  const sortedMatches = [...matches]
    .filter(
      (match) =>
        match?.item?._id &&
        Number.isFinite(Number(match.matchScore))
    )
    .sort(
      (first, second) =>
        Number(second.matchScore) -
        Number(first.matchScore)
    );

  const isLoading =
    !hasProvidedMatches &&
    Boolean(itemId) &&
    (loading || loadedItemId !== itemId);

  // ============================================
  // RENDER COMPONENT
  // ============================================

  return (
    <section className="match-suggestions">

      {/* Section header */}

      <div className="match-suggestions-header">
        <div>
          <h2>{title}</h2>

          <p>
            Automatically suggested items based on
            title, category, location and description.
          </p>
        </div>

        {!hasProvidedMatches && itemId && (
          <button
            type="button"
            className="btn match-refresh-btn"
            onClick={handleRefresh}
            disabled={isLoading}
          >
            {isLoading
              ? 'Loading...'
              : 'Refresh Matches'}
          </button>
        )}
      </div>

      {/* Missing source item */}

      {!hasProvidedMatches && !itemId ? (
        <div className="card match-empty-state">
          <h3>No Item Selected</h3>

          <p>
            Select an item to view potential matches.
          </p>
        </div>

      ) : isLoading ? (

        /* Loading state */

        <div
          className="card match-loading-state"
          role="status"
        >
          <div
            className="match-loading-spinner"
            aria-hidden="true"
          />

          <p>Searching for potential matches...</p>
        </div>

      ) : !hasProvidedMatches && error ? (

        /* Error state */

        <div
          className="alert alert-error"
          role="alert"
        >
          <p>{error}</p>

          <button
            type="button"
            className="btn"
            onClick={handleRefresh}
          >
            Try Again
          </button>
        </div>

      ) : sortedMatches.length === 0 ? (

        /* Empty state */

        <div className="card match-empty-state">
          <h3>No Matches Found</h3>

          <p>
            No sufficiently similar items have been
            reported yet.
          </p>

          <p>
            Check again later as new lost and found
            items are reported.
          </p>

          <Link
            to="/browse"
            className="btn"
          >
            Browse Items
          </Link>
        </div>

      ) : (

        /* Matching results */

        <>
          <div className="match-results-summary">
            <p>
              <strong>{sortedMatches.length}</strong>
              {' '}
              potential{' '}
              {sortedMatches.length === 1
                ? 'match'
                : 'matches'}{' '}
              found
            </p>

            <p>Sorted by highest similarity</p>
          </div>

          <div className="match-results-grid">
            {sortedMatches.map((match) => (
              <MatchCard
                key={match.item._id}
                match={match}
              />
            ))}
          </div>

          <div className="match-disclaimer">
            <p>
              <strong>Please note:</strong> Match
              percentages represent item similarity
              and do not confirm ownership. Review
              item details carefully before
              submitting a claim.
            </p>
          </div>
        </>
      )}

    </section>
  );
};

export default MatchSuggestions;
